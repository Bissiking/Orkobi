/** Public, engine-free ODP/1 pilot contract. No identity or destination in requests. */
export const ODP_VERSION = 'odp/1' as const;
export type Scalar = string | boolean | number | null;
export type DataVerb = 'read' | 'insert' | 'update' | 'delete';
export type DataErrorCode =
  | 'invalid_request'
  | 'unsupported_protocol'
  | 'permission_denied'
  | 'unavailable'
  | 'capability_unsatisfied'
  | 'binding_conflict'
  | 'revision_conflict'
  | 'idempotency_conflict'
  | 'deadline_exceeded'
  | 'migration_required'
  | 'internal_error'
  | 'outcome_unknown';
export class DataFault extends Error {
  constructor(readonly code: DataErrorCode) {
    super('Data operation rejected.');
  }
}
export interface DataField {
  readonly type: 'string' | 'boolean' | 'int32';
  readonly nullable: boolean;
  readonly maxLength?: number;
  readonly maxBytes?: number;
}
export interface DataResource {
  readonly id: string;
  readonly scope: 'organization';
  readonly profile: 'relational';
  readonly fields: Readonly<Record<string, DataField>>;
  readonly permissions: Readonly<Record<DataVerb, string>>;
  readonly requirements: readonly {
    readonly capability: string;
    readonly acceptedStates: readonly CompatibilityState[];
  }[];
}
export interface DataManifest {
  readonly formatVersion: 1;
  readonly protocol: typeof ODP_VERSION;
  readonly moduleId: string;
  readonly version: string;
  readonly name: string;
  readonly resources: readonly DataResource[];
  readonly migrations: readonly {
    readonly version: 1;
    readonly resource: string;
    readonly operation: 'createResource';
  }[];
  readonly actions: readonly { readonly key: string; readonly timeoutMs: number }[];
}
export interface DataArtifact {
  readonly manifest: DataManifest;
  readonly code: string;
}
export type DataFilter =
  | { readonly field: string; readonly eq: Exclude<Scalar, null> }
  | { readonly field: string; readonly isNull: true };
export type DataOperation =
  | {
      readonly operation: 'read';
      readonly resource: string;
      readonly select: readonly string[];
      readonly id?: string;
      readonly filters?: readonly DataFilter[];
      readonly after?: string;
      readonly limit: number;
    }
  | {
      readonly operation: 'insert';
      readonly resource: string;
      readonly id: string;
      readonly values: Readonly<Record<string, Scalar>>;
    }
  | {
      readonly operation: 'update';
      readonly resource: string;
      readonly id: string;
      readonly expectedRevision: number;
      readonly values: Readonly<Record<string, Scalar>>;
    }
  | {
      readonly operation: 'delete';
      readonly resource: string;
      readonly id: string;
      readonly expectedRevision: number;
    };
export interface DataBatch {
  readonly protocol: typeof ODP_VERSION;
  readonly operations: readonly DataOperation[];
  readonly idempotencyKey?: string;
}
export interface DataRecord {
  readonly id: string;
  readonly revision: number;
  readonly values: Readonly<Record<string, Scalar>>;
}
export interface DataBatchValue {
  readonly results: readonly {
    readonly rows?: readonly DataRecord[];
    readonly id?: string;
    readonly revision?: number;
    readonly removed?: true;
  }[];
}
export type DataResult =
  | { readonly ok: true; readonly value: DataBatchValue }
  | { readonly ok: false; readonly error: { readonly code: DataErrorCode } };
export interface DataGuestSdk {
  readonly oda: { execute(request: DataBatch): DataResult };
}
/** Self-contained so the exact trusted ODA factory can be instantiated inside QuickJS. */
export function createOda<T>(transport: (request: DataBatch) => T): {
  readonly execute: (request: DataBatch) => T;
} {
  return Object.freeze({ execute: (request: DataBatch) => transport(request) });
}
export type CompatibilityState = 'Native' | 'Translated' | 'Emulated' | 'Unsupported' | 'Unknown';
export interface CompatibilityCell {
  readonly capability: string;
  readonly state: CompatibilityState;
  readonly evidence: string;
  readonly limitations: readonly string[];
}
export function compatibilityMatrix(
  engine: string,
  version: number,
  configuration?: { readonly encoding: string; readonly readOnly: boolean },
): readonly CompatibilityCell[] {
  const qualified =
    engine === 'postgresql' &&
    version >= 180000 &&
    version < 190000 &&
    configuration?.encoding === 'UTF8' &&
    configuration.readOnly === false;
  return [
    'crud.read',
    'crud.insert',
    'crud.update',
    'crud.delete',
    'transaction.atomic',
    'type.string',
    'type.boolean',
    'type.int32',
  ].map((capability) => ({
    capability,
    state: qualified ? 'Translated' : 'Unknown',
    evidence: qualified ? 'postgres-jsonb-odp1:tests/data.integration.mjs' : '',
    limitations: ['ODP/1 bounded relational pilot; no joins, cross-connection batch or emulation.'],
  }));
}
export function capabilityAccepted(
  cells: readonly CompatibilityCell[],
  capability: string,
  accepted: readonly CompatibilityState[],
): boolean {
  const cell = cells.find((c) => c.capability === capability);
  return (
    !!cell &&
    cell.state !== 'Unknown' &&
    cell.state !== 'Unsupported' &&
    cell.state !== 'Emulated' &&
    accepted.includes(cell.state) &&
    !!cell.evidence
  );
}
export const isUuid = (v: unknown): v is string =>
  typeof v === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/iu.test(v);
const fieldName = /^[a-z][a-zA-Z0-9_]{0,39}$/u;
const moduleName = /^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)+$/u;
const verbs: readonly DataVerb[] = ['read', 'insert', 'update', 'delete'];
function fail(): never {
  throw new DataFault('invalid_request');
}
export function closedObject(
  value: unknown,
  keys: readonly string[],
  required: readonly string[] = keys,
): Record<string, unknown> {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
    fail();
  const v = value as Record<string, unknown>;
  if (
    Object.keys(v).some(
      (k) => !keys.includes(k) || ['__proto__', 'constructor', 'prototype'].includes(k),
    ) ||
    required.some((k) => !Object.hasOwn(v, k))
  )
    fail();
  return v;
}
export function utf8Length(value: string): number {
  let length = 0;
  for (const c of value) {
    const cp = c.codePointAt(0)!;
    if (cp === 0) fail();
    if (cp >= 0xd800 && cp <= 0xdfff) fail();
    length += cp < 128 ? 1 : cp < 2048 ? 2 : cp < 65536 ? 3 : 4;
  }
  return length;
}
function name(value: unknown): asserts value is string {
  if (
    typeof value !== 'string' ||
    !fieldName.test(value) ||
    ['id', 'revision', 'constructor', 'prototype'].includes(value)
  )
    fail();
}
function list(value: unknown, max: number): asserts value is unknown[] {
  if (!Array.isArray(value) || value.length > max) fail();
}
function integer(value: unknown, max = 2147483647): asserts value is number {
  if (!Number.isInteger(value) || Number(value) < 1 || Number(value) > max) fail();
}
export function validateValue(field: DataField, value: unknown): asserts value is Scalar {
  if (value === null) {
    if (!field.nullable) fail();
    return;
  }
  if (field.type === 'boolean') {
    if (typeof value !== 'boolean') fail();
  } else if (field.type === 'int32') {
    if (!Number.isInteger(value) || Number(value) < -2147483648 || Number(value) > 2147483647)
      fail();
  } else if (
    typeof value !== 'string' ||
    [...value].length > field.maxLength! ||
    utf8Length(value) > field.maxBytes!
  )
    fail();
}
export function parseArtifact(input: unknown): DataArtifact {
  const a = closedObject(input, ['manifest', 'code']);
  if (typeof a.code !== 'string' || utf8Length(a.code) > 32768 || !a.code.trim()) fail();
  const m = closedObject(a.manifest, [
    'formatVersion',
    'protocol',
    'moduleId',
    'version',
    'name',
    'resources',
    'migrations',
    'actions',
  ]);
  if (
    m.formatVersion !== 1 ||
    m.protocol !== ODP_VERSION ||
    typeof m.moduleId !== 'string' ||
    !moduleName.test(m.moduleId) ||
    m.moduleId.length > 80 ||
    typeof m.version !== 'string' ||
    !/^\d+\.\d+\.\d+$/u.test(m.version) ||
    typeof m.name !== 'string' ||
    !m.name.trim() ||
    m.name.length > 120
  )
    fail();
  list(m.resources, 8);
  if (!m.resources.length) fail();
  const resourceIds = new Set<string>();
  for (const raw of m.resources) {
    const resource = closedObject(raw, [
      'id',
      'scope',
      'profile',
      'fields',
      'permissions',
      'requirements',
    ]);
    name(resource.id);
    if (
      resourceIds.has(resource.id) ||
      resource.scope !== 'organization' ||
      resource.profile !== 'relational'
    )
      fail();
    resourceIds.add(resource.id);
    const fields = closedObject(resource.fields, Object.keys((resource.fields ?? {}) as object));
    if (!Object.keys(fields).length || Object.keys(fields).length > 16) fail();
    for (const [k, v] of Object.entries(fields)) {
      name(k);
      const f = closedObject(
        v,
        ['type', 'nullable', 'maxLength', 'maxBytes'],
        ['type', 'nullable'],
      );
      if (
        !['string', 'boolean', 'int32'].includes(String(f.type)) ||
        typeof f.nullable !== 'boolean'
      )
        fail();
      if (f.type === 'string') {
        integer(f.maxLength, 4096);
        integer(f.maxBytes, 16384);
      } else if (f.maxLength !== undefined || f.maxBytes !== undefined) fail();
    }
    const permissions = closedObject(resource.permissions, verbs);
    for (const verb of verbs) if (permissions[verb] !== `${m.moduleId}:${verb}`) fail();
    list(resource.requirements, 16);
    for (const rawRequirement of resource.requirements) {
      const q = closedObject(rawRequirement, ['capability', 'acceptedStates']);
      if (typeof q.capability !== 'string' || q.capability.length > 80) fail();
      list(q.acceptedStates, 3);
      if (
        !q.acceptedStates.length ||
        q.acceptedStates.some((s) => s !== 'Native' && s !== 'Translated')
      )
        fail();
    }
  }
  list(m.migrations, 8);
  if (m.migrations.length !== resourceIds.size) fail();
  const migrated = new Set<string>();
  for (const raw of m.migrations) {
    const migration = closedObject(raw, ['version', 'resource', 'operation']);
    if (
      migration.version !== 1 ||
      migration.operation !== 'createResource' ||
      typeof migration.resource !== 'string' ||
      !resourceIds.has(migration.resource) ||
      migrated.has(migration.resource)
    )
      fail();
    migrated.add(migration.resource);
  }
  list(m.actions, 16);
  if (!m.actions.length) fail();
  const handlers = new Set<string>();
  for (const raw of m.actions) {
    const action = closedObject(raw, ['key', 'timeoutMs']);
    name(action.key);
    integer(action.timeoutMs, 5000);
    if (action.timeoutMs < 100 || handlers.has(action.key)) fail();
    handlers.add(action.key);
  }
  return JSON.parse(JSON.stringify(input)) as DataArtifact;
}
export function parseBatch(input: unknown, manifest: DataManifest): DataBatch {
  if (utf8Length(JSON.stringify(input) ?? '') > 16384) fail();
  const b = closedObject(
    input,
    ['protocol', 'operations', 'idempotencyKey'],
    ['protocol', 'operations'],
  );
  if (b.protocol !== ODP_VERSION) throw new DataFault('unsupported_protocol');
  list(b.operations, 16);
  if (!b.operations.length) fail();
  let mutation = false;
  for (const raw of b.operations) {
    const o = closedObject(
      raw,
      [
        'operation',
        'resource',
        'id',
        'values',
        'expectedRevision',
        'select',
        'filters',
        'after',
        'limit',
      ],
      ['operation', 'resource'],
    );
    const resource = manifest.resources.find((r) => r.id === o.resource);
    if (!resource || !verbs.includes(o.operation as DataVerb)) fail();
    const verb = o.operation as DataVerb;
    const permitted =
      verb === 'read'
        ? ['operation', 'resource', 'select', 'filters', 'id', 'after', 'limit']
        : verb === 'insert'
          ? ['operation', 'resource', 'id', 'values']
          : verb === 'update'
            ? ['operation', 'resource', 'id', 'values', 'expectedRevision']
            : ['operation', 'resource', 'id', 'expectedRevision'];
    if (Object.keys(o).some((k) => !permitted.includes(k))) fail();
    if (verb === 'read') {
      list(o.select, 18);
      if (
        !o.select.length ||
        new Set(o.select).size !== o.select.length ||
        o.select.some(
          (f) =>
            typeof f !== 'string' ||
            (!['id', 'revision'].includes(f) && !Object.hasOwn(resource.fields, f)),
        )
      )
        fail();
      integer(o.limit, 50);
      if (o.after !== undefined && !isUuid(o.after)) fail();
      if (o.id !== undefined && !isUuid(o.id)) fail();
      if (o.filters !== undefined) {
        list(o.filters, 8);
        for (const rawFilter of o.filters) {
          const f = closedObject(rawFilter, ['field', 'eq', 'isNull'], ['field']);
          if (typeof f.field !== 'string' || !Object.hasOwn(resource.fields, f.field)) fail();
          const field = resource.fields[String(f.field)];
          if (!field || Object.hasOwn(f, 'eq') === Object.hasOwn(f, 'isNull')) fail();
          if (Object.hasOwn(f, 'eq')) {
            if (f.eq === null) fail();
            validateValue(field, f.eq);
          } else if (f.isNull !== true || !field.nullable) fail();
        }
      }
    } else {
      mutation = true;
      if (!isUuid(o.id)) fail();
      if (verb !== 'insert') integer(o.expectedRevision);
      if (verb !== 'delete') {
        const values = closedObject(o.values, Object.keys(resource.fields), []);
        if (!Object.keys(values).length) fail();
        for (const [k, v] of Object.entries(values)) validateValue(resource.fields[k]!, v);
        if (verb === 'insert')
          for (const [k, f] of Object.entries(resource.fields))
            if (!Object.hasOwn(values, k) && !f.nullable) fail();
      }
    }
  }
  if (!mutation && b.idempotencyKey !== undefined) fail();
  if (mutation && !isUuid(b.idempotencyKey)) fail();
  const batch = JSON.parse(JSON.stringify(input)) as DataBatch;
  return {
    ...batch,
    operations: batch.operations.map((operation) => {
      if (operation.operation !== 'insert') return operation;
      const resource = manifest.resources.find((r) => r.id === operation.resource)!;
      // Defaults are real write effects: normalize them before ODS, not in the adapter.
      return {
        ...operation,
        values: Object.fromEntries(
          Object.keys(resource.fields).map((field) => [
            field,
            Object.hasOwn(operation.values, field) ? operation.values[field]! : null,
          ]),
        ),
      };
    }),
  };
}
