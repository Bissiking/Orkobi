const { structuredClone } = globalThis;
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import {
  parseArtifact,
  parseBatch,
  DataFault,
  createOda,
  ODP_VERSION,
  compatibilityMatrix,
  capabilityAccepted,
} from '../sdk/data/dist/index.js';
import { dataEffects } from '../lib/database/dist/index.js';
import { authorizeDataEffects } from '../apps/core/dist/data/shield.js';
import { runPlugin } from '../apps/core/dist/plugins/sandbox.js';
const manifest = JSON.parse(
  await readFile(new URL('../examples/contacts/manifest.json', import.meta.url), 'utf8'),
);
const artifact = {
  manifest,
  code: 'export const execute=(sdk,input)=>sdk.oda.execute(input.batch);',
};
const read = () => ({
  protocol: ODP_VERSION,
  operations: [
    { operation: 'read', resource: 'contacts', select: ['id', 'displayName'], limit: 20 },
  ],
});
const insert = () => ({
  protocol: ODP_VERSION,
  idempotencyKey: randomUUID(),
  operations: [
    {
      operation: 'insert',
      resource: 'contacts',
      id: randomUUID(),
      values: { displayName: 'Équipe', active: true, priority: 1 },
    },
  ],
});
const rejected = (op) => assert.throws(op, (e) => e instanceof DataFault);
test('ODP/1: closed, bounded contract and mandatory scalar precision', () => {
  assert.equal(parseArtifact(artifact).manifest.moduleId, 'orkobi.contacts');
  assert.deepEqual(parseBatch(insert(), manifest).protocol, ODP_VERSION);
  for (const field of ['organizationId', 'actorId', 'moduleId', 'connectionId', 'effects', 'sql'])
    rejected(() => parseBatch({ ...read(), [field]: 'injected' }, manifest));
  rejected(() => parseBatch({ ...read(), protocol: 'odp/99' }, manifest));
  rejected(() => parseBatch({ ...read(), operations: [] }, manifest));
  rejected(() =>
    parseBatch({ ...read(), operations: Array(17).fill(read().operations[0]) }, manifest),
  );
  rejected(() =>
    parseBatch({ ...read(), operations: [{ ...read().operations[0], limit: 51 }] }, manifest),
  );
  for (const values of [
    { displayName: 'x', active: 'true', priority: 1 },
    { displayName: 'x', active: true, priority: 2147483648 },
    { displayName: 'x', active: true, priority: NaN },
    { displayName: null, active: true, priority: 1 },
    { displayName: '😀'.repeat(201), active: true, priority: 1 },
  ])
    rejected(() =>
      parseBatch({ ...insert(), operations: [{ ...insert().operations[0], values }] }, manifest),
    );
  rejected(() => parseBatch({ ...insert(), idempotencyKey: undefined }, manifest));
  rejected(() => parseBatch({ ...read(), idempotencyKey: randomUUID() }, manifest));
  rejected(() =>
    parseBatch(
      {
        ...read(),
        operations: [{ ...read().operations[0], filters: [{ field: 'email', eq: null }] }],
      },
      manifest,
    ),
  );
  rejected(() =>
    parseBatch(
      {
        ...read(),
        operations: [{ ...read().operations[0], filters: [{ field: 'password', eq: 'secret' }] }],
      },
      manifest,
    ),
  );
  rejected(() =>
    parseBatch(
      {
        ...insert(),
        operations: [
          { operation: 'update', resource: 'contacts', id: randomUUID(), values: { priority: 1 } },
        ],
      },
      manifest,
    ),
  );
  rejected(() =>
    parseBatch(
      JSON.parse('{"protocol":"odp/1","operations":[],"__proto__":{"admin":true}}'),
      manifest,
    ),
  );
});
test('manifest validation: unknown code hooks, migrations and capabilities are never silently widened', () => {
  for (const mutate of [
    (m) => (m.resources[0].fields.displayName.type = 'decimal'),
    (m) => (m.resources[0].fields.displayName.sql = 'text'),
    (m) => (m.resources[0].permissions.insert = 'members:write'),
    (m) => (m.migrations[0].operation = 'rawSql'),
    (m) => (m.resources[0].requirements[0].acceptedStates = ['Emulated']),
    (m) => (m.resources[0].scope = 'platform'),
  ]) {
    const a = structuredClone(artifact);
    mutate(a.manifest);
    rejected(() => parseArtifact(a));
  }
  assert.equal(
    capabilityAccepted(compatibilityMatrix('mongodb', 80000), 'crud.read', [
      'Native',
      'Translated',
    ]),
    false,
  );
  assert.equal(
    capabilityAccepted(compatibilityMatrix('postgresql', 170000), 'crud.read', [
      'Native',
      'Translated',
    ]),
    false,
  );
  assert.equal(
    capabilityAccepted(
      compatibilityMatrix('postgresql', 180001, { encoding: 'UTF8', readOnly: false }),
      'crud.read',
      ['Native', 'Translated'],
    ),
    true,
  );
  assert.equal(
    capabilityAccepted(
      compatibilityMatrix('postgresql', 180001, { encoding: 'UTF8', readOnly: false }),
      'join.inner',
      ['Native', 'Translated'],
    ),
    false,
  );
});
test('ODS: field rights and exact transformed effects, without generic auxiliary privileges', () => {
  const batch = parseBatch(insert(), manifest),
    effects = dataEffects(batch),
    grant = [
      {
        resource: 'contacts',
        operations: ['insert'],
        readFields: [],
        writeFields: ['displayName', 'email', 'active', 'priority'],
      },
    ],
    permissions = new Set(['orkobi.contacts:insert']);
  authorizeDataEffects(manifest, grant, permissions, batch, effects);
  assert.equal(batch.operations[0].values.email, null);
  rejected(() =>
    authorizeDataEffects(
      manifest,
      [{ ...grant[0], writeFields: ['displayName', 'active', 'priority'] }],
      permissions,
      batch,
      effects,
    ),
  );
  rejected(() => authorizeDataEffects(manifest, grant, new Set(), batch, effects));
  rejected(() =>
    authorizeDataEffects(
      manifest,
      [{ ...grant[0], writeFields: ['displayName'] }],
      permissions,
      batch,
      effects,
    ),
  );
  rejected(() =>
    authorizeDataEffects(manifest, grant, permissions, batch, [
      ...effects,
      { kind: 'resource', resource: 'users', operation: 'read', fields: ['password'] },
    ]),
  );
  rejected(() =>
    authorizeDataEffects(
      manifest,
      grant,
      permissions,
      batch,
      effects.map((e) => ({ ...e, fields: [] })),
    ),
  );
  const query = read();
  query.operations[0].filters = [{ field: 'email', eq: 'private@example.org' }];
  rejected(() =>
    authorizeDataEffects(
      manifest,
      [
        {
          resource: 'contacts',
          operations: ['read'],
          readFields: ['displayName'],
          writeFields: [],
        },
      ],
      new Set(['orkobi.contacts:read']),
      query,
      dataEffects(query),
    ),
  );
});
test('ODA and QuickJS use the same public transport contract; API 1 remains unchanged', async () => {
  const request = read(),
    seen = [];
  assert.deepEqual(createOda((x) => x).execute(request), request);
  const result = await runPlugin(
    {
      code: 'export const execute=(sdk,input)=>{if(sdk.data||sdk.jobs||typeof process!=="undefined"||typeof __rpc!=="undefined")throw Error("host leak");return sdk.oda.execute(input.batch)}',
      handler: 'execute',
      handlers: ['execute'],
      context: {},
      input: { batch: request },
      timeoutMs: 1000,
      dataProtocol: ODP_VERSION,
    },
    async (op, args) => {
      seen.push(op);
      assert.deepEqual(args, request);
      return { ok: true, value: { results: [] } };
    },
  );
  assert.equal(result.ok, true);
  assert.deepEqual(seen, ['odp.execute']);
  const old = await runPlugin(
    {
      code: 'export const old=(sdk)=>({oda:typeof sdk.oda, data:typeof sdk.data.list})',
      handler: 'old',
      handlers: ['old'],
      context: {},
      input: {},
      timeoutMs: 1000,
    },
    async () => ({}),
  );
  assert.deepEqual(old, { oda: 'undefined', data: 'function' });
});
