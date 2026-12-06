import { performance } from 'node:perf_hooks';
import { createHash, randomUUID } from 'node:crypto';
import type {
  DataArtifact,
  DataResource,
  DataBatch,
  DataOperation,
  DataBatchValue,
  Scalar,
  DataVerb,
} from '@orkobi/sdk-data';
import { DataFault, parseArtifact } from '@orkobi/sdk-data';
import type { SqlClient, SqlPool } from './connection.js';

export function canonicalData(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalData).join(',')}]`;
  if (value && typeof value === 'object')
    return `{${Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => `${JSON.stringify(k)}:${canonicalData(v)}`)
      .join(',')}}`;
  const encoded = JSON.stringify(value);
  if (encoded === undefined) throw new DataFault('invalid_request');
  return encoded;
}
export const dataDigest = (value: unknown) =>
  createHash('sha256').update(canonicalData(value)).digest('hex');
export interface DataBinding {
  readonly resourceId: string;
  readonly connectionId: string;
  readonly physicalName: string;
  readonly structureVersion: number;
  readonly state: 'planned' | 'applied';
  readonly revision: number;
  readonly moduleDigest: string;
  readonly engine: string;
  readonly engineVersion: number;
  readonly adapter: string;
  readonly adapterRevision: string;
  readonly matrixRevision: string;
}
export interface StoredDataModule {
  readonly id: string;
  readonly artifact: DataArtifact;
  readonly digest: string;
  readonly enabled: boolean;
  readonly retired: boolean;
}
export interface DataResourceGrant {
  readonly resource: string;
  readonly operations: readonly DataVerb[];
  readonly readFields: readonly string[];
  readonly writeFields: readonly string[];
}
export class DataControlRepository {
  constructor(private readonly client: SqlClient) {}
  async epoch() {
    // Writers bump this row transactionally; the SHARE lock defines the admission ordering.
    const r = await this.client.query<{ revision: string }>(
      'SELECT orkobi_data.admission_epoch()::text AS revision',
    );
    if (!r.rows[0]) throw new DataFault('unavailable');
    return r.rows[0].revision;
  }
  async access(userId: string, organizationId: string) {
    // Non-locking MVCC snapshot after admission_epoch: no epoch->role lock inversion.
    return (
      await this.client.query<{ roleId: string; permissions: string[] }>(
        `SELECT m.role_id AS "roleId",r.permissions FROM orkobi_core.memberships m JOIN orkobi_core.roles r ON r.organization_id=m.organization_id AND r.id=m.role_id JOIN orkobi_core.organizations o ON o.id=m.organization_id JOIN orkobi_core.users u ON u.id=m.user_id WHERE m.user_id=$1 AND m.organization_id=$2 AND m.active AND o.active AND u.active`,
        [userId, organizationId],
      )
    ).rows[0];
  }
  async module(id: string): Promise<StoredDataModule | undefined> {
    return (
      await this.client.query<StoredDataModule>(
        'SELECT id,artifact,digest,enabled,retired FROM orkobi_data.modules WHERE id=$1',
        [id],
      )
    ).rows[0];
  }
  async modules() {
    return (
      await this.client.query<StoredDataModule>(
        'SELECT id,artifact,digest,enabled,retired FROM orkobi_data.modules WHERE NOT retired ORDER BY id',
      )
    ).rows;
  }
  async bindings(id: string): Promise<DataBinding[]> {
    return (
      await this.client.query<DataBinding>(
        'SELECT b.resource_id AS "resourceId",b.connection_id AS "connectionId",b.physical_name AS "physicalName",b.structure_version AS "structureVersion",b.state,b.revision,m.digest AS "moduleDigest",c.engine,c.server_version AS "engineVersion",c.adapter,c.adapter_revision AS "adapterRevision",c.matrix_revision AS "matrixRevision" FROM orkobi_data.bindings b JOIN orkobi_data.modules m ON m.id=b.module_id JOIN orkobi_data.connections c ON c.id=b.connection_id WHERE b.module_id=$1 ORDER BY b.resource_id',
        [id],
      )
    ).rows;
  }
  async connections() {
    return (
      await this.client.query<{
        id: string;
        engine: string;
        adapter: string;
        enabled: boolean;
        revision: number;
        configRef: string;
      }>(
        'SELECT id,engine,adapter,enabled,revision,config_ref AS "configRef" FROM orkobi_data.connections ORDER BY id',
      )
    ).rows;
  }
  async stage(artifact: DataArtifact, actorId: string, connectionId: string) {
    const previous = await this.module(artifact.manifest.moduleId),
      digest = dataDigest(artifact);
    if (previous?.retired) throw new DataFault('binding_conflict');
    if (previous) {
      if (
        previous.digest !== digest ||
        (await this.bindings(previous.id)).some((b) => b.connectionId !== connectionId)
      )
        throw new DataFault('binding_conflict');
      return { id: previous.id, digest, alreadyInstalled: true };
    }
    const connection = (await this.connections()).find(
      (c) =>
        c.id === connectionId &&
        c.enabled &&
        c.engine === 'postgresql' &&
        c.adapter === 'postgres-jsonb-odp1',
    );
    if (!connection) throw new DataFault('capability_unsatisfied');
    if ((await this.modules()).length >= 100) throw new DataFault('unavailable');
    await this.client.query(
      'INSERT INTO orkobi_data.modules(id,artifact,digest,installed_by) VALUES($1,$2,$3,$4)',
      [artifact.manifest.moduleId, artifact, digest, actorId],
    );
    for (const resource of artifact.manifest.resources) {
      const physicalName = `r_${dataDigest([artifact.manifest.moduleId, resource.id, connectionId]).slice(0, 32)}`;
      await this.client.query(
        'INSERT INTO orkobi_data.bindings(module_id,resource_id,connection_id,physical_name) VALUES($1,$2,$3,$4)',
        [artifact.manifest.moduleId, resource.id, connectionId, physicalName],
      );
    }
    return { id: artifact.manifest.moduleId, digest, alreadyInstalled: false };
  }
  async active(id: string, organizationId: string) {
    return (
      (
        await this.client.query<{ enabled: boolean }>(
          'SELECT enabled FROM orkobi_data.activations WHERE module_id=$1 AND organization_id=$2',
          [id, organizationId],
        )
      ).rows[0]?.enabled === true
    );
  }
  async activate(id: string, organizationId: string, enabled: boolean) {
    if (!(await this.module(id)) || (await this.module(id))?.retired)
      throw new DataFault('invalid_request');
    const bindings = await this.bindings(id);
    if (enabled && (!bindings.length || bindings.some((b) => b.state !== 'applied')))
      throw new DataFault('migration_required');
    await this.client.query('UPDATE orkobi_data.modules SET enabled=$2 WHERE id=$1', [id, true]);
    await this.client.query(
      'INSERT INTO orkobi_data.activations(module_id,organization_id,enabled) VALUES($1,$2,$3) ON CONFLICT(module_id,organization_id) DO UPDATE SET enabled=EXCLUDED.enabled',
      [id, organizationId, enabled],
    );
  }
  async grants(
    id: string,
    organizationId: string,
    roleId: string,
  ): Promise<readonly DataResourceGrant[]> {
    return (
      (
        await this.client.query<{ resources: DataResourceGrant[] }>(
          'SELECT resources FROM orkobi_data.grants WHERE module_id=$1 AND organization_id=$2 AND role_id=$3',
          [id, organizationId, roleId],
        )
      ).rows[0]?.resources ?? []
    );
  }
  async saveGrants(
    id: string,
    organizationId: string,
    roleId: string,
    resources: readonly DataResourceGrant[],
  ) {
    await this.client.query(
      'INSERT INTO orkobi_data.grants(module_id,organization_id,role_id,resources) VALUES($1,$2,$3,$4) ON CONFLICT(module_id,organization_id,role_id) DO UPDATE SET resources=EXCLUDED.resources',
      [id, organizationId, roleId, JSON.stringify(resources)],
    );
  }
}
export interface DataEffect {
  readonly kind: 'resource' | 'successAudit' | 'idempotence';
  readonly resource: string;
  readonly operation: DataVerb;
  readonly fields: readonly string[];
}
export interface DataPlan {
  readonly moduleId: string;
  readonly actorId: string;
  readonly organizationId: string;
  readonly digest: string;
  readonly deadline: number;
  readonly bindingRevision: string;
  readonly batch: DataBatch;
  readonly resources: readonly DataResource[];
  readonly bindings: readonly DataBinding[];
  readonly effects: readonly DataEffect[];
}
export function dataEffects(batch: DataBatch): DataEffect[] {
  const effects: DataEffect[] = [];
  for (const op of batch.operations) {
    const fields =
      op.operation === 'read'
        ? [
            ...op.select.filter((f) => f !== 'id' && f !== 'revision'),
            ...(op.filters ?? []).map((f) => f.field),
          ]
        : op.operation === 'delete'
          ? []
          : Object.keys(op.values);
    effects.push({
      kind: 'resource',
      resource: op.resource,
      operation: op.operation,
      fields: [...new Set(fields)].sort(),
    });
    if (op.operation !== 'read')
      effects.push(
        { kind: 'successAudit', resource: op.resource, operation: op.operation, fields: [] },
        { kind: 'idempotence', resource: op.resource, operation: op.operation, fields: [] },
      );
  }
  return effects;
}
function tableOf(binding: DataBinding) {
  if (!/^r_[a-f0-9]{32}$/u.test(binding.physicalName)) throw new DataFault('binding_conflict');
  return `orkobi_resources.${binding.physicalName}`;
}
export class PostgresDataEngine {
  constructor(private readonly pools: ReadonlyMap<string, SqlPool>) {}
  private pool(id: string) {
    const p = this.pools.get(id);
    if (!p) throw new DataFault('unavailable');
    return p;
  }
  async profile(id: string) {
    const client = await this.pool(id).connect();
    try {
      const r = await client.query<{ version: string; encoding: string; readOnly: string }>(
          `SELECT current_setting('server_version_num') AS version,current_setting('server_encoding') AS encoding,current_setting('transaction_read_only') AS "readOnly"`,
        ),
        row = r.rows[0]!;
      return {
        engine: 'postgresql',
        version: Number(row.version),
        encoding: row.encoding,
        readOnly: row.readOnly !== 'off',
      };
    } finally {
      client.release();
    }
  }
  async rejection(actorId: string, organizationId: string, moduleId: string, code: string) {
    // Separate autocommit: survives rollback of the business transaction; no payload or SQL.
    const c = await this.pool('primary').connect();
    try {
      await c.query(
        'INSERT INTO orkobi_data.audit(id,actor_id,organization_id,module_id,event,reason) VALUES($1,$2,$3,$4,$5,$6)',
        [
          randomUUID(),
          actorId,
          organizationId,
          moduleId,
          code === 'permission_denied' ? 'denied' : 'failed',
          code,
        ],
      );
    } finally {
      c.release();
    }
  }
  async execute(plan: DataPlan, signal?: AbortSignal): Promise<DataBatchValue> {
    if (signal?.aborted || performance.now() >= plan.deadline)
      throw new DataFault('deadline_exceeded');
    const ids = new Set(plan.bindings.map((b) => b.connectionId));
    if (ids.size !== 1) throw new DataFault('binding_conflict');
    const c = await this.pool(plan.bindings[0]!.connectionId).connect();
    let released = false,
      committing = false;
    const abort = () => {
      if (!released) {
        released = true;
        c.release(true);
      }
    };
    const timer = setTimeout(abort, Math.max(1, plan.deadline - performance.now()));
    signal?.addEventListener('abort', abort, { once: true });
    const check = () => {
      if (released || signal?.aborted || performance.now() >= plan.deadline)
        throw new DataFault('deadline_exceeded');
    };
    try {
      check();
      const mutation = plan.batch.operations.some((o) => o.operation !== 'read');
      await c.query(mutation ? 'BEGIN' : 'BEGIN READ ONLY');
      await c.query(
        "SELECT set_config('statement_timeout',$1,true),set_config('lock_timeout','1000ms',true),set_config('transaction_timeout',$1,true)",
        [`${Math.max(1, plan.deadline - performance.now())}ms`],
      );
      const hash = dataDigest({
        digest: plan.digest,
        binding: plan.bindingRevision,
        batch: plan.batch,
      });
      if (mutation) {
        await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [
          `${plan.moduleId}/${plan.organizationId}/${plan.actorId}/${plan.batch.idempotencyKey}`,
        ]);
        check();
        const previous = (
          await c.query<{ request_hash: string; result: DataBatchValue }>(
            'SELECT request_hash,result FROM orkobi_data.operations WHERE module_id=$1 AND organization_id=$2 AND actor_id=$3 AND operation_key=$4',
            [plan.moduleId, plan.organizationId, plan.actorId, plan.batch.idempotencyKey],
          )
        ).rows[0];
        if (previous) {
          if (previous.request_hash !== hash) throw new DataFault('idempotency_conflict');
          await c.query('COMMIT');
          return previous.result;
        }
      }
      const results: DataBatchValue['results'][number][] = [];
      for (const op of plan.batch.operations) {
        check();
        const binding = plan.bindings.find((b) => b.resourceId === op.resource)!;
        results.push(await this.operation(c, plan, op, binding));
      }
      const value = { results };
      if (Buffer.byteLength(JSON.stringify(value)) > 60000) throw new DataFault('invalid_request');
      if (mutation) {
        await c.query(
          "INSERT INTO orkobi_data.audit(id,actor_id,organization_id,module_id,event) VALUES($1,$2,$3,$4,'success')",
          [randomUUID(), plan.actorId, plan.organizationId, plan.moduleId],
        );
        await c.query(
          'INSERT INTO orkobi_data.operations(module_id,organization_id,actor_id,operation_key,request_hash,result) VALUES($1,$2,$3,$4,$5,$6)',
          [
            plan.moduleId,
            plan.organizationId,
            plan.actorId,
            plan.batch.idempotencyKey,
            hash,
            value,
          ],
        );
      }
      check();
      committing = mutation;
      await c.query('COMMIT');
      return value;
    } catch (error) {
      if (!released) await c.query('ROLLBACK').catch(() => {});
      if (committing) throw new DataFault('outcome_unknown');
      if (error instanceof DataFault) throw error;
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        ['57014', '25P03', '55P03'].includes(String(error.code))
      )
        throw new DataFault('deadline_exceeded');
      throw new DataFault(
        released || signal?.aborted || performance.now() >= plan.deadline
          ? 'deadline_exceeded'
          : 'internal_error',
      );
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      if (!released) {
        released = true;
        c.release();
      }
    }
  }
  private async operation(
    c: SqlClient,
    plan: DataPlan,
    op: DataOperation,
    binding: DataBinding,
  ): Promise<DataBatchValue['results'][number]> {
    const table = tableOf(binding),
      org = plan.organizationId;
    if (op.operation === 'read') {
      const params: unknown[] = [org];
      let where = 'organization_id=$1';
      if (op.id) {
        params.push(op.id);
        where += ` AND id=$${params.length}`;
      }
      if (op.after) {
        params.push(op.after);
        where += ` AND id>$${params.length}`;
      }
      for (const f of op.filters ?? []) {
        params.push(JSON.stringify({ [f.field]: 'eq' in f ? f.eq : null }));
        where += ` AND data @> $${params.length}::jsonb`;
      }
      // Projection happens inside SQL: disallowed fields never cross the driver boundary.
      params.push(op.select.filter((f) => f !== 'id' && f !== 'revision'));
      const projection = `coalesce((SELECT jsonb_object_agg(k,data->k) FROM unnest($${params.length}::text[]) AS fields(k)),'{}'::jsonb)`;
      params.push(op.limit);
      const rows = (
        await c.query<{ id: string; revision: number; values: Record<string, Scalar> }>(
          `SELECT id,revision,${projection} AS values FROM ${table} WHERE ${where} ORDER BY id LIMIT $${params.length}`,
          params,
        )
      ).rows;
      return { rows };
    }
    if (op.operation === 'insert') {
      try {
        await c.query(`INSERT INTO ${table}(organization_id,id,data) VALUES($1,$2,$3)`, [
          org,
          op.id,
          op.values,
        ]);
      } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && error.code === '23505')
          throw new DataFault('revision_conflict');
        throw error;
      }
      return { id: op.id, revision: 1 };
    }
    const result =
      op.operation === 'update'
        ? await c.query<{ revision: number }>(
            `UPDATE ${table} SET data=data||$4::jsonb,revision=revision+1 WHERE organization_id=$1 AND id=$2 AND revision=$3 RETURNING revision`,
            [org, op.id, op.expectedRevision, op.values],
          )
        : await c.query(
            `DELETE FROM ${table} WHERE organization_id=$1 AND id=$2 AND revision=$3 RETURNING id`,
            [org, op.id, op.expectedRevision],
          );
    if (result.rows.length !== 1) throw new DataFault('revision_conflict');
    return op.operation === 'update'
      ? { id: op.id, revision: (result.rows[0] as { revision: number }).revision }
      : { id: op.id, removed: true };
  }
}
/** Operator-only migration runner. The HTTP account has no DDL privileges. */
export async function migrateDataModule(
  pool: SqlPool,
  moduleId: string,
  expectedDigest: string,
): Promise<string[]> {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query("SET LOCAL lock_timeout='10s'");
    await c.query("SET LOCAL statement_timeout='15s'");
    await c.query('SELECT pg_advisory_xact_lock(1869769583,2)');
    const control = new DataControlRepository(c),
      stored = await control.module(moduleId);
    if (!stored || stored.retired || stored.digest !== expectedDigest)
      throw new DataFault('binding_conflict');
    const artifact = parseArtifact(stored.artifact),
      bindings = await control.bindings(moduleId),
      applied: string[] = [];
    for (const migration of artifact.manifest.migrations) {
      const resource = artifact.manifest.resources.find((r) => r.id === migration.resource)!,
        binding = bindings.find((b) => b.resourceId === migration.resource)!;
      if (binding.connectionId !== 'primary') throw new DataFault('capability_unsatisfied');
      const checksum = dataDigest({ migration, resource });
      const previous = (
        await c.query<{ checksum: string }>(
          'SELECT checksum FROM orkobi_data.migrations WHERE module_id=$1 AND resource_id=$2 AND version=$3',
          [moduleId, resource.id, migration.version],
        )
      ).rows[0];
      if (previous) {
        if (
          previous.checksum !== checksum ||
          binding.state !== 'applied' ||
          binding.structureVersion !== migration.version ||
          !(
            await c.query<{ present: string | null }>('SELECT to_regclass($1)::text AS present', [
              tableOf(binding),
            ])
          ).rows[0]?.present
        )
          throw new DataFault('binding_conflict');
        continue;
      }
      if (stored.enabled) throw new DataFault('permission_denied');
      const table = tableOf(binding);
      await c.query(
        `CREATE TABLE ${table}(organization_id uuid NOT NULL,id uuid NOT NULL,data jsonb NOT NULL CHECK(jsonb_typeof(data)='object'),revision integer NOT NULL DEFAULT 1 CHECK(revision>0),PRIMARY KEY(organization_id,id))`,
      );
      await c.query(`GRANT SELECT,INSERT,UPDATE,DELETE ON ${table} TO orkobi_app`);
      await c.query(
        "UPDATE orkobi_data.bindings SET structure_version=$3,state='applied',revision=revision+1 WHERE module_id=$1 AND resource_id=$2",
        [moduleId, resource.id, migration.version],
      );
      await c.query(
        'INSERT INTO orkobi_data.migrations(module_id,resource_id,version,checksum) VALUES($1,$2,$3,$4)',
        [moduleId, resource.id, migration.version, checksum],
      );
      applied.push(resource.id);
    }
    await c.query('COMMIT');
    return applied;
  } catch (error) {
    await c.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    c.release();
  }
}
