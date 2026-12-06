import { ModuleManager } from '../modules/manager.js';
import { performance } from 'node:perf_hooks';
import { randomUUID as cryptoId } from 'node:crypto';
import {
  Inject,
  Injectable,
  ForbiddenException,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import type { DataManifest, DataResult } from '@orkobi/sdk-data';
import {
  DataFault,
  parseArtifact,
  parseBatch,
  capabilityAccepted,
  compatibilityMatrix,
  closedObject,
  isUuid,
  ODP_VERSION,
} from '@orkobi/sdk-data';
import type {
  DataBinding,
  DataPlan,
  DataResourceGrant,
  PlatformTransaction,
} from '@orkobi/database';
import { dataDigest, dataEffects } from '@orkobi/database';
import { CoreDatabase } from '../database.service.js';
import { authenticateSession, object } from '../platform/access.js';
import type { PlatformRequest } from '../platform/service.js';
import { runPlugin } from '../plugins/sandbox.js';
import { authorizeDataEffects } from './shield.js';

interface Policy {
  readonly manifest: DataManifest;
  readonly digest: string;
  readonly bindings: readonly DataBinding[];
  readonly grants: readonly DataResourceGrant[];
  readonly permissions: ReadonlySet<string>;
}
@Injectable()
export class DataPlatformService {
  private epoch: string | undefined;
  private readonly cache = new Map<string, Policy>();
  private readonly counters = { hits: 0, misses: 0, invalidations: 0 };
  private executing = 0;
  private readonly auditWindows = new Map<string, { count: number; until: number }>();
  constructor(
    @Inject(CoreDatabase) private readonly database: CoreDatabase,
    @Inject(ModuleManager) private readonly moduleManager: ModuleManager,
  ) {}
  private async auth(
    request: PlatformRequest,
    admin: boolean,
    operation: (
      repo: PlatformTransaction,
      userId: string,
      orgId: string | null,
    ) => Promise<unknown>,
    write = true,
  ) {
    const repository = await this.database.repository();
    return repository.transaction(async (repo) => {
      await repo.lockAdministration();
      const { user, session } = await authenticateSession(repo, request, write);
      if (admin && !user.platformAdmin) throw new ForbiddenException();
      return operation(repo, user.id, session.activeOrganizationId);
    });
  }
  private async validate(artifact: unknown) {
    const parsed = parseArtifact(artifact);
    if (this.executing >= 2) throw new HttpException('Réessayer ultérieurement.', 429);
    this.executing++;
    try {
      await runPlugin(
        {
          code: parsed.code,
          handler: null,
          handlers: parsed.manifest.actions.map((a) => a.key),
          context: {},
          input: {},
          timeoutMs: 500,
          dataProtocol: ODP_VERSION,
        },
        async () => ({ ok: false, error: { code: 'permission_denied' } }),
      );
    } catch {
      throw new DataFault('invalid_request');
    } finally {
      this.executing--;
    }
    return parsed;
  }
  async admin(path: string, request: PlatformRequest): Promise<unknown> {
    try {
      return await this.adminOperation(path, request);
    } catch (error) {
      if (error instanceof DataFault)
        throw new HttpException(
          'Data operation rejected.',
          error.code === 'permission_denied'
            ? 403
            : error.code === 'invalid_request'
              ? 400
              : error.code === 'unavailable'
                ? 503
                : 409,
        );
      throw error;
    }
  }
  private async adminOperation(path: string, request: PlatformRequest): Promise<unknown> {
    await this.auth(request, true, async () => undefined);
    this.database.dataEngine(); // Unsupported engines fail explicitly after authentication.
    const body = object(request.body);
    if (path === 'admin/data/validate' || path === 'admin/data/install') {
      const b = closedObject(
        body,
        path.endsWith('/install')
          ? ['artifact', 'digest', 'confirmId', 'connectionId']
          : ['artifact'],
      );
      const artifact = await this.validate(b.artifact),
        digest = dataDigest(artifact);
      const profile = await this.database.dataEngine().profile('primary'),
        matrix = compatibilityMatrix(profile.engine, profile.version, profile);
      if (path.endsWith('/install'))
        for (const resource of artifact.manifest.resources) {
          const capabilities = [
            ...Object.values(resource.fields).map((f) => `type.${f.type}`),
            'crud.read',
            'crud.insert',
            'crud.update',
            'crud.delete',
            'transaction.atomic',
          ];
          if (
            capabilities.some((c) => !capabilityAccepted(matrix, c, ['Native', 'Translated'])) ||
            resource.requirements.some(
              (q) => !capabilityAccepted(matrix, q.capability, q.acceptedStates),
            )
          )
            throw new DataFault('capability_unsatisfied');
        }

      if (path.endsWith('/validate'))
        return {
          digest,
          manifest: artifact.manifest,
          matrix,
          analysis: {
            protocol: ODP_VERSION,
            dynamicEffects: 'runtime-guarded',
            migrationOperations: artifact.manifest.migrations,
            executionBoundary: 'quickjs-wasm',
            nativeHostAccess: false,
            staticCoverage: 'manifest-and-migration-contracts-only',
          },
        };
      if (
        b.digest !== digest ||
        b.confirmId !== artifact.manifest.moduleId ||
        typeof b.connectionId !== 'string'
      )
        throw new BadRequestException();
      // Validation ran outside SQL; identity and permissions are rechecked before persistence.
      return this.auth(request, true, async (repo, userId) => {
        await this.moduleManager.assertAvailableId(repo, artifact.manifest.moduleId);
        const result = await repo.data().stage(artifact, userId, b.connectionId as string);
        await repo.audit(
          cryptoId(),
          userId,
          'data.module_staged',
          null,
          artifact.manifest.moduleId,
        );
        return result;
      });
    }
    if (path === 'admin/data/state') {
      const b = closedObject(body, ['moduleId', 'organizationId', 'enabled']);
      if (
        typeof b.moduleId !== 'string' ||
        !isUuid(b.organizationId) ||
        typeof b.enabled !== 'boolean'
      )
        throw new BadRequestException();
      return this.auth(request, true, async (repo, userId) => {
        if (!(await repo.organization(b.organizationId as string))?.active)
          throw new BadRequestException();
        await repo
          .data()
          .activate(b.moduleId as string, b.organizationId as string, b.enabled as boolean);
        await repo.audit(
          cryptoId(),
          userId,
          'data.module_state_changed',
          b.organizationId as string,
          b.moduleId as string,
        );
        return { success: true };
      });
    }
    if (path === 'admin/data/grants') {
      const b = closedObject(body, ['moduleId', 'organizationId', 'roleId', 'resources']);
      if (
        typeof b.moduleId !== 'string' ||
        !isUuid(b.organizationId) ||
        !isUuid(b.roleId) ||
        !Array.isArray(b.resources) ||
        b.resources.length > 8
      )
        throw new BadRequestException();
      return this.auth(request, true, async (repo, userId) => {
        const stored = await repo.data().module(b.moduleId as string),
          role = await repo.role(b.organizationId as string, b.roleId as string);
        if (!stored || stored.retired || !role) throw new BadRequestException();
        const manifest = parseArtifact(stored.artifact).manifest,
          grants: DataResourceGrant[] = [];
        for (const raw of b.resources as unknown[]) {
          const g = closedObject(raw, ['resource', 'operations', 'readFields', 'writeFields']);
          const resource = manifest.resources.find((r) => r.id === g.resource);
          if (
            !resource ||
            grants.some((x) => x.resource === g.resource) ||
            ![g.operations, g.readFields, g.writeFields].every(Array.isArray)
          )
            throw new BadRequestException();
          const operations = g.operations as unknown[],
            readFields = g.readFields as unknown[],
            writeFields = g.writeFields as unknown[];
          if (
            operations.length > 4 ||
            new Set(operations).size !== operations.length ||
            operations.some((o) => !['read', 'insert', 'update', 'delete'].includes(String(o))) ||
            [readFields, writeFields].some(
              (fields) =>
                fields.length > 16 ||
                new Set(fields).size !== fields.length ||
                fields.some((f) => typeof f !== 'string' || !Object.hasOwn(resource.fields, f)),
            )
          )
            throw new BadRequestException();
          grants.push({
            resource: resource.id,
            operations: operations as DataResourceGrant['operations'],
            readFields: readFields as string[],
            writeFields: writeFields as string[],
          });
        }
        const keys = grants.flatMap((g) =>
          g.operations.map(
            (op) => manifest.resources.find((r) => r.id === g.resource)!.permissions[op],
          ),
        );
        const permissions = [
          ...new Set([
            ...role.permissions.filter((p) => !p.startsWith(`${manifest.moduleId}:`)),
            ...keys,
          ]),
        ];
        if (permissions.length > 200) throw new BadRequestException();
        await repo.saveRole(role.id, role.organizationId, role.name, permissions, role.builtin);
        await repo.data().saveGrants(manifest.moduleId, role.organizationId, role.id, grants);
        await repo.audit(
          cryptoId(),
          userId,
          'data.permissions_changed',
          role.organizationId,
          manifest.moduleId,
        );
        return { success: true };
      });
    }
    throw new BadRequestException();
  }
  async directory(request: PlatformRequest) {
    return this.auth(
      request,
      true,
      async (repo) => {
        this.database.dataEngine();
        return {
          modules: (await repo.data().modules()).map((m) => ({
            id: m.id,
            name: m.artifact.manifest.name,
            version: m.artifact.manifest.version,
            digest: m.digest,
            enabled: m.enabled,
          })),
          connections: await repo.data().connections(),
          cache: { ...this.counters, entries: this.cache.size },
        };
      },
      false,
    );
  }
  async declaredPermissions(repo: PlatformTransaction): Promise<string[]> {
    if (this.database.engine !== 'postgresql') return [];
    return (await repo.data().modules()).flatMap((module) =>
      parseArtifact(module.artifact).manifest.resources.flatMap((resource) =>
        Object.values(resource.permissions),
      ),
    );
  }
  private async policy(
    repo: PlatformTransaction,
    userId: string,
    organizationId: string,
    moduleId: string,
  ): Promise<Policy> {
    const epoch = await repo.data().epoch();
    if (this.epoch !== epoch) {
      if (this.epoch !== undefined) this.counters.invalidations++;
      this.cache.clear();
      this.epoch = epoch;
    }
    const key = `${userId}/${organizationId}/${moduleId}`,
      cached = this.cache.get(key);
    if (cached) {
      this.counters.hits++;
      this.cache.delete(key);
      this.cache.set(key, cached);
      return cached;
    }
    this.counters.misses++;
    const access = await repo.data().access(userId, organizationId),
      stored = await repo.data().module(moduleId);
    if (
      !access ||
      stored?.retired ||
      !stored?.enabled ||
      !(await repo.data().active(moduleId, organizationId))
    )
      throw new DataFault('permission_denied');

    const artifact = parseArtifact(stored.artifact);
    if (dataDigest(artifact) !== stored.digest) throw new DataFault('binding_conflict');
    const bindings = await repo.data().bindings(moduleId),
      connections = await repo.data().connections();
    if (
      bindings.length !== artifact.manifest.resources.length ||
      bindings.some((b) => b.state !== 'applied' || b.structureVersion !== 1)
    )
      throw new DataFault('migration_required');
    if (
      bindings.some(
        (b) =>
          !connections.some(
            (c) =>
              c.id === b.connectionId &&
              c.enabled &&
              c.engine === 'postgresql' &&
              c.adapter === 'postgres-jsonb-odp1' &&
              c.configRef === 'core',
          ),
      )
    )
      throw new DataFault('unavailable');
    const value: Policy = {
      manifest: artifact.manifest,
      digest: stored.digest,
      bindings,
      permissions: new Set(access.permissions),
      grants: await repo.data().grants(moduleId, organizationId, access.roleId),
    };
    if (this.cache.size >= 256) this.cache.delete(this.cache.keys().next().value!);
    this.cache.set(key, value);
    return value;
  }
  async invoke(
    request: PlatformRequest,
    moduleId: string,
    action: string,
    input: unknown,
  ): Promise<unknown> {
    if (moduleId.length > 80 || action.length > 40) throw new BadRequestException();
    let actorId: string | undefined, organizationId: string | undefined;
    let outcomeMayExist = false;
    try {
      const repository = await this.database.repository();
      const context = await repository.transaction(async (repo) => {
        await repo.lockAdministration();
        const auth = await authenticateSession(repo, request, true);
        actorId = auth.user.id;
        organizationId = auth.session.activeOrganizationId ?? undefined;
        if (!organizationId) throw new DataFault('permission_denied');
        const engine = this.database.dataEngine();
        const p = await this.policy(repo, actorId, organizationId, moduleId),
          stored = (await repo.data().module(moduleId))!;
        const declaration = p.manifest.actions.find((a) => a.key === action);
        if (!declaration) throw new DataFault('permission_denied');
        return {
          engine,
          actorId,
          organizationId,
          artifact: stored.artifact,
          digest: p.digest,
          timeoutMs: declaration.timeoutMs,
        };
      });
      const engine = context.engine;
      if (this.executing >= 2) throw new HttpException('Réessayer ultérieurement.', 429);
      this.executing++;
      const actionDeadline = performance.now() + context.timeoutMs;
      try {
        return await runPlugin(
          {
            code: context.artifact.code,
            handler: action,
            handlers: context.artifact.manifest.actions.map((a) => a.key),
            context: { userId: context.actorId, organizationId: context.organizationId },
            input: object(input),
            timeoutMs: context.timeoutMs,
            dataProtocol: ODP_VERSION,
          },
          async (op, args, signal): Promise<DataResult> => {
            if (op !== 'odp.execute') throw new DataFault('permission_denied');
            try {
              // Probe outside the admission transaction: no guest or data transaction holds the policy lock.
              const profile = await engine.profile('primary'),
                cells = compatibilityMatrix(profile.engine, profile.version, profile);
              const plan = await repository.transaction(async (repo) => {
                await repo.lockAdministration();
                const { user, session } = await authenticateSession(repo, request, true);
                if (
                  user.id !== context.actorId ||
                  session.activeOrganizationId !== context.organizationId
                )
                  throw new DataFault('permission_denied');
                const p = await this.policy(repo, user.id, context.organizationId, moduleId);
                if (p.digest !== context.digest) throw new DataFault('permission_denied');
                const batch = parseBatch(args, p.manifest),
                  resourceIds = new Set(batch.operations.map((o) => o.resource)),
                  bindings = p.bindings.filter((b) => resourceIds.has(b.resourceId));
                if (
                  new Set(bindings.map((b) => b.connectionId)).size !== 1 ||
                  bindings.some(
                    (b) =>
                      b.connectionId !== 'primary' ||
                      b.engineVersion !== profile.version ||
                      b.adapterRevision !== '1' ||
                      b.matrixRevision !== 'odp1-pg18-v1',
                  )
                )
                  throw new DataFault('binding_conflict');
                const resources = p.manifest.resources.filter((r) => resourceIds.has(r.id));
                for (const resource of resources)
                  for (const required of resource.requirements)
                    if (!capabilityAccepted(cells, required.capability, required.acceptedStates))
                      throw new DataFault('capability_unsatisfied');
                const requiredCapabilities = new Set(
                  batch.operations.map((o) => `crud.${o.operation}`),
                );
                for (const resource of resources)
                  for (const field of Object.values(resource.fields))
                    requiredCapabilities.add(`type.${field.type}`);
                if (batch.operations.some((o) => o.operation !== 'read'))
                  requiredCapabilities.add('transaction.atomic');
                for (const capability of requiredCapabilities)
                  if (!capabilityAccepted(cells, capability, ['Native', 'Translated']))
                    throw new DataFault('capability_unsatisfied');
                const effects = dataEffects(batch);
                authorizeDataEffects(p.manifest, p.grants, p.permissions, batch, effects);
                const deadline = Math.min(actionDeadline, performance.now() + 5000);
                if (signal.aborted || deadline <= performance.now())
                  throw new DataFault('deadline_exceeded');
                return {
                  moduleId,
                  actorId: user.id,
                  organizationId: context.organizationId,
                  digest: p.digest,
                  bindingRevision: dataDigest(bindings),
                  deadline,
                  batch,
                  resources,
                  bindings,
                  effects,
                } satisfies DataPlan;
              });
              // The admission transaction is now committed. Revocations may proceed; this lease is bounded.
              if (plan.batch.operations.some((operation) => operation.operation !== 'read'))
                outcomeMayExist = true;
              return { ok: true, value: await engine.execute(plan, signal) };
            } catch (error) {
              const fault = error instanceof DataFault ? error : new DataFault('permission_denied');
              await this.rejection(context.actorId, context.organizationId, moduleId, fault.code);
              return { ok: false, error: { code: fault.code } };
            }
          },
        );
      } finally {
        this.executing--;
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
      const code = outcomeMayExist
        ? 'outcome_unknown'
        : error instanceof DataFault
          ? error.code
          : 'unavailable';
      if (actorId && organizationId) await this.rejection(actorId, organizationId, moduleId, code);
      return { ok: false, error: { code } };
    }
  }
  private async rejection(actor: string, org: string, moduleId: string, code: string) {
    const key = `${actor}/${org}`,
      now = Date.now();
    let window = this.auditWindows.get(key);
    if (!window || window.until <= now) {
      window = { count: 0, until: now + 60000 };
      if (this.auditWindows.size >= 1024)
        this.auditWindows.delete(this.auditWindows.keys().next().value!);
      this.auditWindows.set(key, window);
    }
    if (window.count++ >= 100) return;
    await this.database.dataEngine().rejection(actor, org, moduleId, code);
  }
}
