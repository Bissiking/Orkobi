import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { randomBytes, randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { performance } from 'node:perf_hooks';
import process from 'node:process';
import { test } from 'node:test';
import { createApplication } from '../apps/core/dist/application.js';
import { loadConfig } from '../apps/core/dist/config.js';
import { JsonLogger } from '../apps/core/dist/logger.js';
import { createBffApplication } from '../apps/bff/dist/application.js';
import { loadBffConfig } from '../apps/bff/dist/config.js';
import { JsonLogger as BffLogger } from '../apps/bff/dist/logger.js';
import { loadDatabaseConfig, migrateDataModule } from '../lib/database/dist/index.js';
import { ODP_VERSION } from '../sdk/data/dist/index.js';
import { hashPassword } from '../apps/core/dist/platform/password.js';
import { Pool as FixturePool } from './helpers/sql-pool.mjs';
const { fetch, structuredClone } = globalThis;
assert.match(process.env.DB_NAME ?? '', /^orkobi_verify_[a-z0-9]+$/u);
const password = 'A long secret passphrase 2026!';
const manifest = JSON.parse(
  await readFile(new URL('./fixtures/data-module/manifest.json', import.meta.url), 'utf8'),
);
const compiler = createRequire(new URL('../package.json', import.meta.url))('typescript');
const artifact = {
  manifest,
  code: compiler.transpileModule(
    await readFile(new URL('./fixtures/data-module/plugin.ts', import.meta.url), 'utf8'),
    {
      compilerOptions: { target: compiler.ScriptTarget.ES2022, module: compiler.ModuleKind.ESNext },
    },
  ).outputText,
};

test(
  'Platform First: independent ODP fixture, HTTP/QuickJS/ODA/ODG/ODS/ODE and SQL persistence',
  { timeout: 120000 },
  async (t) => {
    const logs = [],
      apps = [],
      bffs = [],
      urls = [];
    const internal = randomBytes(32).toString('hex');
    const config = loadConfig({
      ...process.env,
      DB_ENABLED: 'true',
      NODE_ENV: 'test',
      INTERNAL_TOKEN: internal,
      JOBS_ENABLED: 'false',
      SESSION_SECURE: 'false',
    });
    async function start(index) {
      apps[index] = await createApplication(config, new JsonLogger((line) => logs.push(line)));
      await apps[index].listen(0, '127.0.0.1');
      bffs[index] = await createBffApplication(
        {
          ...loadBffConfig({ INTERNAL_TOKEN: internal }),
          coreUrl: await apps[index].getUrl(),
          coreTimeoutMs: 12000,
        },
        new BffLogger((line) => logs.push(line)),
      );
      await bffs[index].listen(0, '127.0.0.1');
      urls[index] = await bffs[index].getUrl();
    }
    await start(0);
    t.after(async () => {
      for (const b of bffs) await b?.close();
      for (const a of apps) await a?.close();
    });
    function client() {
      return {
        cookie: '',
        csrf: '',
        async call(path, body, expected = 200, index = 0) {
          const base = urls[index],
            response = await fetch(`${base}/api/platform/${path}`, {
              method: body === undefined ? 'GET' : 'POST',
              headers: {
                cookie: this.cookie,
                ...(body === undefined
                  ? {}
                  : {
                      origin: base,
                      'content-type': 'application/json',
                      'x-orkobi-request': '1',
                      'x-csrf-token': this.csrf,
                    }),
              },
              ...(body === undefined ? {} : { body: JSON.stringify(body) }),
            });
          const data = await response.json();
          assert.equal(response.status, expected, `${path}: ${JSON.stringify(data)}`);
          const cookie = response.headers.get('set-cookie');
          if (cookie) this.cookie = cookie.split(';')[0];
          if (data.csrfToken) this.csrf = data.csrfToken;
          return data;
        },
      };
    }
    const fixture = new FixturePool(loadDatabaseConfig(process.env, true));
    t.after(() => fixture.end());
    const adminEmail = `data.operator.${randomBytes(4).toString('hex')}@example.org`;
    await fixture.query(
      'INSERT INTO orkobi_core.users(id,email,name,password_hash,platform_admin) VALUES($1,$2,$3,$4,$5)',
      [randomUUID(), adminEmail, 'ODP fixture test operator', await hashPassword(password), true],
    );
    const admin = client(),
      owner = client(),
      other = client();
    await admin.call('login', { email: adminEmail, password });
    if (process.env.DB_ENGINE && process.env.DB_ENGINE !== 'postgresql') {
      await t.test(
        'ODP remains explicitly unavailable; historical SQL services stay operational',
        async () => {
          await admin.call('admin/data', undefined, 503);
          assert.ok((await admin.call('session')).user);
        },
      );
      return;
    }
    await start(1);
    const require = createRequire(new URL('../lib/database/package.json', import.meta.url)),
      pg = require('pg');
    const migrator = new pg.Pool({ ...loadDatabaseConfig(process.env, true), max: 3 }),
      runtime = new pg.Pool({
        ...loadDatabaseConfig({ ...process.env, DB_ENABLED: 'true' }),
        max: 2,
      });
    t.after(async () => {
      await migrator.end();
      await runtime.end();
    });
    const ownerId = (
      await admin.call('admin/users', {
        name: 'ODP fixture owner',
        email: 'data.owner@example.org',
        password,
        platformAdmin: false,
      })
    ).id;
    const otherId = (
      await admin.call('admin/users', {
        name: 'ODP fixture other',
        email: 'data.other@example.org',
        password,
        platformAdmin: false,
      })
    ).id;
    const org = (
      await admin.call('admin/organizations', {
        name: 'Data A',
        ownerId,
        kind: 'business',
        locale: 'fr',
        timezone: 'Europe/Paris',
      })
    ).id;
    const orgB = (
      await admin.call('admin/organizations', {
        name: 'Data B',
        ownerId: otherId,
        kind: 'association',
        locale: 'fr',
        timezone: 'Europe/Paris',
      })
    ).id;
    await owner.call('login', { email: 'data.owner@example.org', password });
    await owner.call(`organizations/${org}/select`, {});
    await other.call('login', { email: 'data.other@example.org', password });
    await other.call(`organizations/${orgB}/select`, {});
    const role = (await admin.call(`admin/organizations/${org}/roles`)).find(
      (r) => r.builtin === 'admin',
    ).id;
    const roleB = (await admin.call(`admin/organizations/${orgB}/roles`)).find(
      (r) => r.builtin === 'admin',
    ).id;
    const fields = Object.keys(manifest.resources[0].fields);
    const grant = (
      organizationId = org,
      roleId = role,
      operations = ['read', 'insert', 'update', 'delete'],
      readFields = fields,
      writeFields = fields,
    ) =>
      admin.call('admin/data/grants', {
        moduleId: manifest.moduleId,
        organizationId,
        roleId,
        resources: [{ resource: 'entries', operations, readFields, writeFields }],
      });
    const invoke = (user, batch, index = 0) =>
      user.call('data/test.records/actions/execute', { batch }, 200, index);
    const read = (select = ['displayName', 'email', 'active', 'priority']) => ({
      protocol: ODP_VERSION,
      operations: [{ operation: 'read', resource: 'entries', select, limit: 50 }],
    });
    const insert = (
      values = {
        displayName: 'Premier record',
        email: 'first@example.org',
        active: true,
        priority: 1,
      },
      id = randomUUID(),
    ) => ({
      protocol: ODP_VERSION,
      idempotencyKey: randomUUID(),
      operations: [{ operation: 'insert', resource: 'entries', id, values }],
    });
    let digest, binding, recordId;
    await t.test(
      'independent package review/install is closed, admin-only, immutable and initially inactive',
      async () => {
        await owner.call('admin/data/validate', { artifact }, 403);
        await admin.call(
          'admin/data/validate',
          { artifact: { ...artifact, extra: 'raw host' } },
          400,
        );
        await admin.call(
          'admin/data/validate',
          {
            artifact: {
              ...artifact,
              code: 'import fs from "node:fs";export const execute=()=>fs;',
            },
          },
          400,
        );
        const review = await admin.call('admin/data/validate', { artifact });
        digest = review.digest;
        assert.ok(review.matrix.every((c) => c.state === 'Translated'));
        await admin.call(
          'admin/data/install',
          {
            artifact,
            digest: 'a'.repeat(64),
            confirmId: manifest.moduleId,
            connectionId: 'primary',
          },
          400,
        );
        await admin.call(
          'admin/data/install',
          { artifact, digest, confirmId: manifest.moduleId, connectionId: 'missing' },
          409,
        );
        await admin.call('admin/data/install', {
          artifact,
          digest,
          confirmId: manifest.moduleId,
          connectionId: 'primary',
        });
        const dir = await admin.call('admin/data');
        assert.equal(dir.modules.find((m) => m.id === manifest.moduleId).enabled, false);
        binding = (
          await migrator.query(
            'SELECT physical_name,connection_id FROM orkobi_data.bindings WHERE module_id=$1',
            [manifest.moduleId],
          )
        ).rows[0];
        assert.equal(binding.connection_id, 'primary');
        assert.equal(
          (
            await migrator.query('SELECT to_regclass($1) AS table_name', [
              `orkobi_resources.${binding.physical_name}`,
            ])
          ).rows[0].table_name,
          null,
        );
        await admin.call(
          'admin/data/state',
          { moduleId: manifest.moduleId, organizationId: org, enabled: true },
          409,
        );
      },
    );
    await t.test(
      'module-owned migration: operator credential only, checksum and lock, replay without DDL',
      async () => {
        await assert.rejects(migrateDataModule(runtime, manifest.moduleId, digest));
        await assert.rejects(migrateDataModule(migrator, manifest.moduleId, 'b'.repeat(64)));
        const results = await Promise.all([
          migrateDataModule(migrator, manifest.moduleId, digest),
          migrateDataModule(migrator, manifest.moduleId, digest),
        ]);
        assert.deepEqual(results.map((r) => r.length).sort(), [0, 1]);
        assert.deepEqual(await migrateDataModule(migrator, manifest.moduleId, digest), []);
        await assert.rejects(runtime.query('CREATE TABLE orkobi_resources.forbidden(id integer)'));
        await assert.rejects(runtime.query('UPDATE orkobi_data.policy_epoch SET revision=0'));
        await assert.rejects(runtime.query('DELETE FROM orkobi_data.audit'));
        await admin.call('admin/data/state', {
          moduleId: manifest.moduleId,
          organizationId: org,
          enabled: true,
        });
        assert.equal((await invoke(owner, read())).error.code, 'permission_denied');
        await grant();
        // The historical administrator flow must still handle roles carrying ODP rights.
        await admin.call(`admin/organizations/${org}/members`, {
          email: 'data.owner@example.org',
          roleId: role,
          active: true,
        });
      },
    );
    await t.test(
      'CRUD via real QuickJS ODA with organization scope and optimistic revisions',
      async () => {
        const batch = insert();
        recordId = batch.operations[0].id;
        const result = await invoke(owner, batch);
        assert.equal(result.ok, true);
        assert.equal(result.value.results[0].revision, 1);
        const rows = (await invoke(owner, read())).value.results[0].rows;
        assert.equal(rows.length, 1);
        assert.equal(rows[0].values.displayName, 'Premier record');
        assert.ok(
          !(
            'email' in (await invoke(owner, read(['displayName']))).value.results[0].rows[0].values
          ),
        );
        const update = {
          protocol: ODP_VERSION,
          idempotencyKey: randomUUID(),
          operations: [
            {
              operation: 'update',
              resource: 'entries',
              id: recordId,
              expectedRevision: 1,
              values: { priority: 2 },
            },
          ],
        };
        assert.equal((await invoke(owner, update)).value.results[0].revision, 2);
        assert.equal(
          (await invoke(owner, { ...update, idempotencyKey: randomUUID() })).error.code,
          'revision_conflict',
        );
        await admin.call('admin/data/state', {
          moduleId: manifest.moduleId,
          organizationId: orgB,
          enabled: true,
        });
        await grant(orgB, roleB);
        assert.deepEqual((await invoke(other, read())).value.results[0].rows, []);
        assert.equal(
          (
            await invoke(other, {
              protocol: ODP_VERSION,
              idempotencyKey: randomUUID(),
              operations: [
                { operation: 'delete', resource: 'entries', id: recordId, expectedRevision: 2 },
              ],
            })
          ).error.code,
          'revision_conflict',
        );
        assert.equal(
          (await invoke(owner, { ...read(), organizationId: orgB })).error.code,
          'invalid_request',
        );
      },
    );
    await t.test(
      'field permissions cover projections, filters and mutations; no auxiliary blanket grants',
      async () => {
        await grant(
          org,
          role,
          ['read', 'insert', 'update', 'delete'],
          ['displayName', 'priority'],
          ['displayName', 'priority'],
        );
        assert.equal((await invoke(owner, read())).error.code, 'permission_denied');
        assert.equal((await invoke(owner, read(['displayName']))).ok, true);
        const q = read(['displayName']);
        q.operations[0].filters = [{ field: 'email', eq: 'first@example.org' }];
        assert.equal((await invoke(owner, q)).error.code, 'permission_denied');
        assert.equal((await invoke(owner, insert())).error.code, 'permission_denied');
        await grant();
      },
    );
    await t.test(
      'one SQL domain: batch rollback includes success audit and idempotence; failure audit survives',
      async () => {
        const failedId = randomUUID(),
          key = randomUUID(),
          batch = insert(undefined, failedId);
        batch.idempotencyKey = key;
        batch.operations.push({
          operation: 'update',
          resource: 'entries',
          id: randomUUID(),
          expectedRevision: 1,
          values: { priority: 9 },
        });
        const before = Number(
          (
            await migrator.query(
              "SELECT count(*) AS n FROM orkobi_data.audit WHERE module_id=$1 AND event='success'",
              [manifest.moduleId],
            )
          ).rows[0].n,
        );
        assert.equal((await invoke(owner, batch)).error.code, 'revision_conflict');
        assert.equal(
          Number(
            (
              await migrator.query(
                `SELECT count(*) AS n FROM orkobi_resources.${binding.physical_name} WHERE organization_id=$1 AND id=$2`,
                [org, failedId],
              )
            ).rows[0].n,
          ),
          0,
        );
        assert.equal(
          Number(
            (
              await migrator.query(
                "SELECT count(*) AS n FROM orkobi_data.audit WHERE module_id=$1 AND event='success'",
                [manifest.moduleId],
              )
            ).rows[0].n,
          ),
          before,
        );
        assert.equal(
          Number(
            (
              await migrator.query(
                'SELECT count(*) AS n FROM orkobi_data.operations WHERE module_id=$1 AND operation_key=$2',
                [manifest.moduleId, key],
              )
            ).rows[0].n,
          ),
          0,
        );
        assert.ok(
          Number(
            (
              await migrator.query(
                "SELECT count(*) AS n FROM orkobi_data.audit WHERE module_id=$1 AND event='failed' AND reason='revision_conflict'",
                [manifest.moduleId],
              )
            ).rows[0].n,
          ) > 0,
        );
      },
    );
    await t.test(
      'failure to append success audit rolls back data and idempotence; failure audit survives',
      async () => {
        await migrator.query(
          "CREATE FUNCTION orkobi_data.reject_success_fixture() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.event='success' THEN RAISE EXCEPTION 'fixture audit rejection'; END IF; RETURN NEW; END $$",
        );
        await migrator.query(
          'CREATE TRIGGER reject_success_fixture BEFORE INSERT ON orkobi_data.audit FOR EACH ROW EXECUTE FUNCTION orkobi_data.reject_success_fixture()',
        );
        const batch = insert();
        try {
          assert.equal((await invoke(owner, batch)).error.code, 'internal_error');
          assert.equal(
            (
              await migrator.query(
                `SELECT count(*)::int AS n FROM orkobi_resources.${binding.physical_name} WHERE organization_id=$1 AND id=$2`,
                [org, batch.operations[0].id],
              )
            ).rows[0].n,
            0,
          );
          assert.equal(
            (
              await migrator.query(
                'SELECT count(*)::int AS n FROM orkobi_data.operations WHERE module_id=$1 AND operation_key=$2',
                [manifest.moduleId, batch.idempotencyKey],
              )
            ).rows[0].n,
            0,
          );
          assert.ok(
            (
              await migrator.query(
                "SELECT count(*)::int AS n FROM orkobi_data.audit WHERE module_id=$1 AND event='failed' AND reason='internal_error'",
                [manifest.moduleId],
              )
            ).rows[0].n > 0,
          );
        } finally {
          await migrator.query('DROP TRIGGER reject_success_fixture ON orkobi_data.audit');
          await migrator.query('DROP FUNCTION orkobi_data.reject_success_fixture()');
        }
      },
    );
    await t.test(
      'idempotence serializes concurrent requests and rejects key/content mismatch',
      async () => {
        const batch = insert({
          displayName: 'Idempotent record',
          email: null,
          active: true,
          priority: 0,
        });
        const before = Number(
          (
            await migrator.query(
              "SELECT count(*) AS n FROM orkobi_data.audit WHERE module_id=$1 AND event='success'",
              [manifest.moduleId],
            )
          ).rows[0].n,
        );
        const results = await Promise.all([invoke(owner, batch), invoke(owner, batch, 1)]);
        assert.deepEqual(results[0], results[1]);
        assert.equal(results[0].ok, true);
        assert.equal(
          Number(
            (
              await migrator.query(
                "SELECT count(*) AS n FROM orkobi_data.audit WHERE module_id=$1 AND event='success'",
                [manifest.moduleId],
              )
            ).rows[0].n,
          ),
          before + 1,
        );
        const changed = structuredClone(batch);
        changed.operations[0].values.displayName = 'Other content';
        assert.equal((await invoke(owner, changed)).error.code, 'idempotency_conflict');
        await grant(org, role, []);
        assert.equal((await invoke(owner, batch)).error.code, 'permission_denied');
        await grant();
      },
    );
    await t.test(
      'cross-instance revocation at admission: old admitted operation may finish; every new one is denied',
      async () => {
        await invoke(owner, read(), 1);
        await invoke(owner, read(), 0);
        const lock = await migrator.connect();
        let pending;
        try {
          await lock.query('BEGIN');
          await lock.query(
            `SELECT id FROM orkobi_resources.${binding.physical_name} WHERE organization_id=$1 AND id=$2 FOR UPDATE`,
            [org, recordId],
          );
          pending = invoke(owner, {
            protocol: ODP_VERSION,
            idempotencyKey: randomUUID(),
            operations: [
              {
                operation: 'update',
                resource: 'entries',
                id: recordId,
                expectedRevision: 2,
                values: { priority: 3 },
              },
            ],
          });
          let admitted = false;
          for (let i = 0; i < 60; i++) {
            const result = await runtime.query(
              "SELECT count(*) AS n FROM pg_stat_activity WHERE usename=current_user AND query LIKE $1 AND wait_event_type='Lock'",
              [`UPDATE orkobi_resources.${binding.physical_name}%`],
            );
            if (Number(result.rows[0].n) > 0) {
              admitted = true;
              break;
            }
            await delay(10);
          }
          assert.equal(admitted, true, 'operation reached its SQL transaction after admission');
          await grant(org, role, []);
          assert.equal((await invoke(owner, read(), 1)).error.code, 'permission_denied');
          assert.equal((await invoke(owner, read(), 0)).error.code, 'permission_denied');
          await lock.query('COMMIT');
          assert.equal((await pending).ok, true);
        } finally {
          await lock.query('ROLLBACK').catch(() => {});
          lock.release();
          if (pending) await pending;
          await grant();
        }
        const counters = (await admin.call('admin/data')).cache;
        assert.ok(counters.invalidations > 0);
        assert.ok(counters.hits > 0);
      },
    );
    await t.test('an admitted write cannot hold a SQL lock indefinitely', async () => {
      const lock = await migrator.connect();
      try {
        await lock.query('BEGIN');
        await lock.query(
          `SELECT id FROM orkobi_resources.${binding.physical_name} WHERE organization_id=$1 AND id=$2 FOR UPDATE`,
          [org, recordId],
        );
        const start = performance.now(),
          result = await invoke(owner, {
            protocol: ODP_VERSION,
            idempotencyKey: randomUUID(),
            operations: [
              {
                operation: 'update',
                resource: 'entries',
                id: recordId,
                expectedRevision: 3,
                values: { priority: 9 },
              },
            ],
          });
        assert.equal(result.error.code, 'deadline_exceeded');
        assert.ok(performance.now() - start < 6500, 'SQL and guest operation remain bounded');
      } finally {
        await lock.query('ROLLBACK');
        lock.release();
      }
    });
    await t.test(
      'failed connection retains the binding and never falls back to another destination',
      async () => {
        await migrator.query("UPDATE orkobi_data.connections SET enabled=false WHERE id='primary'");
        try {
          assert.equal((await invoke(owner, read())).error.code, 'unavailable');
        } finally {
          await migrator.query(
            "UPDATE orkobi_data.connections SET enabled=true WHERE id='primary'",
          );
        }
        const after = (
          await migrator.query(
            'SELECT physical_name,connection_id FROM orkobi_data.bindings WHERE module_id=$1',
            [manifest.moduleId],
          )
        ).rows[0];
        assert.deepEqual(after, binding);
      },
    );
    await t.test(
      'disable/reactivate retains rows, declarations and migration history',
      async () => {
        const before = (await invoke(owner, read())).value.results[0].rows.length;
        await admin.call('admin/data/state', {
          moduleId: manifest.moduleId,
          organizationId: org,
          enabled: false,
        });
        assert.equal((await invoke(owner, read())).error.code, 'permission_denied');
        await admin.call('admin/data/state', {
          moduleId: manifest.moduleId,
          organizationId: org,
          enabled: true,
        });
        assert.equal((await invoke(owner, read())).value.results[0].rows.length, before);
      },
    );
    await t.test(
      'recreated Core/BFF instances reload modules, bindings and data from SQL',
      async () => {
        const marker = insert({
          displayName: 'Durable record',
          email: 'persistent@example.org',
          active: true,
          priority: 1,
        });
        assert.equal((await invoke(owner, marker)).ok, true);
        for (let i = 0; i < 2; i++) {
          await bffs[i].close();
          await apps[i].close();
          await start(i);
        }
        for (const index of [0, 1]) {
          const rows = (await invoke(owner, read(), index)).value.results[0].rows;
          assert.ok(rows.some((r) => r.id === marker.operations[0].id));
        }
      },
    );
    await t.test(
      'guest failure after commit reports an unknown outcome without undoing SQL',
      async () => {
        const isolated = structuredClone(artifact);
        isolated.manifest.moduleId = 'test.outcome';
        isolated.manifest.name = 'Outcome fixture';
        for (const operation of ['read', 'insert', 'update', 'delete'])
          isolated.manifest.resources[0].permissions[operation] = `test.outcome:${operation}`;
        isolated.code =
          'export function execute(sdk,input){const result=sdk.oda.execute(input.batch);if(result.ok)throw new Error("lost guest response");return result;}';
        const review = await admin.call('admin/data/validate', { artifact: isolated });
        await admin.call('admin/data/install', {
          artifact: isolated,
          digest: review.digest,
          confirmId: 'test.outcome',
          connectionId: 'primary',
        });
        await migrateDataModule(migrator, 'test.outcome', review.digest);
        await admin.call('admin/data/state', {
          moduleId: 'test.outcome',
          organizationId: org,
          enabled: true,
        });
        await admin.call('admin/data/grants', {
          moduleId: 'test.outcome',
          organizationId: org,
          roleId: role,
          resources: [
            { resource: 'entries', operations: ['insert'], readFields: [], writeFields: fields },
          ],
        });
        const batch = insert();
        const result = await owner.call('data/test.outcome/actions/execute', { batch });
        assert.equal(result.error.code, 'outcome_unknown');
        const persisted = await migrator.query(
          'SELECT result FROM orkobi_data.operations WHERE module_id=$1 AND operation_key=$2',
          ['test.outcome', batch.idempotencyKey],
        );
        assert.equal(persisted.rowCount, 1);
        assert.equal(persisted.rows[0].result.results[0].id, batch.operations[0].id);
        assert.equal(
          (
            await migrator.query(
              "SELECT count(*)::int AS n FROM orkobi_data.audit WHERE module_id='test.outcome' AND event='success'",
            )
          ).rows[0].n,
          1,
        );
      },
    );
    await t.test('legacy packaging cannot reuse an installed ODP module identity', async () => {
      const legacy = {
        manifest: JSON.parse(
          (await readFile(new URL('./fixtures/plugin/manifest.json', import.meta.url), 'utf8'))
            .replaceAll('community.cards', 'test.outcome')
            .replaceAll('community_cards', 'test_outcome'),
        ),
        code: 'export const add_card=()=>({});export const count_cards=()=>({});export const verify_cards=()=>({});',
      };
      const review = await admin.call('admin/plugins/validate', { artifact: legacy });
      await admin.call(
        'admin/plugins/install',
        {
          artifact: legacy,
          digest: review.digest,
          confirmId: 'test.outcome',
          expectedPreviousDigest: null,
        },
        409,
      );
    });
    await t.test('bounded local performance sample, cache use and redacted logs', async () => {
      const durations = [];
      for (let i = 0; i < 20; i++) {
        const start = performance.now();
        assert.equal((await invoke(owner, read(['displayName']))).ok, true);
        durations.push(performance.now() - start);
      }
      durations.sort((a, b) => a - b);
      t.diagnostic(
        JSON.stringify({
          profile: 'isolated-local-HTTP-QuickJS-PostgreSQL',
          iterations: 20,
          p50Ms: durations[10],
          p95Ms: durations[19],
          cache: (await admin.call('admin/data')).cache,
        }),
      );
      const text = logs.join('\n');
      for (const secret of [password, 'first@example.org', 'persistent@example.org', artifact.code])
        assert.ok(!text.includes(secret));
    });
  },
);
