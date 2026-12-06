import { hashPassword } from '../apps/core/dist/platform/password.js';
import assert from 'node:assert/strict';
import { URL } from 'node:url';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import process from 'node:process';
import { test } from 'node:test';
import { createDatabase, loadDatabaseConfig } from '../lib/database/dist/index.js';
import { applyMigrations } from '../lib/database/dist/migrations.js';
import { applyMySqlMigrations } from '../lib/database/dist/mysql-migrations.js';
const require = createRequire(new URL('../lib/database/package.json', import.meta.url));
assert.match(process.env.DB_NAME ?? '', /^orkobi_verify_[a-z0-9]+$/u);
test('Transition Core : ancien historique vérifié, applications neutralisées, données conservées et accès runtime révoqué', async (t) => {
  const config = loadDatabaseConfig(process.env, true),
    native = config.engine && config.engine !== 'postgresql';
  const archive = JSON.parse(
    await readFile(`DOCS/ARCHIVE/SQL/${native ? 'mysql' : 'postgresql'}-legacy.json`, 'utf8'),
  );
  const connectionConfig = { ...config };
  delete connectionConfig.engine;
  const raw = native
    ? await require('mysql2/promise').createConnection(connectionConfig)
    : await new (require('pg').Client)(connectionConfig);
  if (!native) await raw.connect();
  t.after(() => raw.end());
  const runtime = createDatabase(loadDatabaseConfig({ ...process.env, DB_ENABLED: 'true' }));
  t.after(() => runtime.close());
  const prefix = native ? 'orkobi_core__' : 'orkobi_core.',
    business = native ? 'orkobi_business__' : 'orkobi_business.',
    demo = native ? 'orkobi_demo__' : 'orkobi_demo.';
  const q = async (text, params = []) => {
    const r = await raw.query(native ? text.replace(/\$\d+/gu, '?') : text, params);
    return native ? r[0] : r.rows;
  };
  // Build a legacy-shaped fixture only in this isolated test DB, after the fresh-Core checks.
  await q(`ALTER TABLE ${prefix}modules DROP COLUMN retired`);
  if (!native) await q('ALTER TABLE orkobi_data.modules DROP COLUMN retired');
  const ledger = native
    ? 'orkobi_infrastructure__schema_migrations'
    : 'orkobi_infrastructure.schema_migrations';
  await q(`DELETE FROM ${ledger} WHERE id='0014_core_only'`);
  if (!native)
    await q(
      `UPDATE ${prefix}roles SET permissions=ARRAY['organization:read','modules:read']::text[]`,
    );
  for (const migration of archive.filter((m) =>
    ['0004_module_demo', '0011_business'].includes(m.id),
  )) {
    for (const sql of native ? migration.statements : [migration.sql]) await q(sql);
    await q(
      `INSERT INTO ${ledger}(id,checksum${native ? ',state' : ''}) VALUES($1,$2${native ? ",'applied'" : ''})`,
      [migration.id, migration.checksum],
    );
  }
  const owner = (await q(`SELECT id FROM ${prefix}users ORDER BY id LIMIT 1`))[0].id;
  const org = (await q(`SELECT id FROM ${prefix}organizations ORDER BY id LIMIT 1`))[0].id;
  await q(
    `INSERT INTO ${prefix}modules(id,version,name,manifest,enabled) VALUES($1,$2,$3,$4,true)`,
    ['orkobi.crm', '0.1.0', 'Retired fixture', JSON.stringify({ legacy: true })],
  );
  const rowId = randomUUID();
  await q(
    `INSERT INTO ${business}records(id,organization_id,module_id,entity,data,state,created_by) VALUES($1,$2,$3,$4,$5,$6,$7)`,
    [
      rowId,
      org,
      'orkobi.crm',
      'contacts',
      JSON.stringify({ name: 'Legacy preserved sentinel' }),
      'active',
      owner,
    ],
  );
  await q(`INSERT INTO ${demo}notes(id,organization_id,title,created_by) VALUES($1,$2,$3,$4)`, [
    randomUUID(),
    org,
    'Legacy preserved note',
    owner,
  ]);
  if (native)
    for (const table of [`${business}records`, `${demo}notes`])
      await q(`GRANT SELECT ON \`${connectionConfig.database}\`.\`${table}\` TO 'orkobi_app'@'%'`);
  assert.deepEqual(
    native ? await applyMySqlMigrations(raw, config.engine) : await applyMigrations(raw),
    ['0014_core_only'],
  );
  assert.equal(await runtime.isReady(), true);
  await runtime.platform.transaction(async (repo) => {
    assert.deepEqual(await repo.modules(), []);
    assert.deepEqual(await repo.plugins(), []);
    if (!native) assert.deepEqual(await repo.data().modules(), []);
  });
  assert.equal((await q(`SELECT id FROM ${business}records WHERE id=$1`, [rowId])).length, 1);
  assert.ok((await q(`SELECT retired FROM ${prefix}modules WHERE id='orkobi.crm'`))[0].retired);
  assert.equal((await q(`SELECT id FROM ${prefix}modules WHERE enabled=true`)).length, 0);
  const liveConfig = loadDatabaseConfig({ ...process.env, DB_ENABLED: 'true' }),
    live = native
      ? await require('mysql2/promise').createConnection({ ...liveConfig, engine: undefined })
      : new (require('pg').Client)(liveConfig);
  if (!native) await live.connect();
  t.after(() => live.end());
  await assert.rejects(live.query(`SELECT * FROM ${business}records`));
  for (const m of archive.filter((m) => ['0004_module_demo', '0011_business'].includes(m.id)))
    assert.equal(
      (await q(`SELECT checksum FROM ${ledger} WHERE id=$1`, [m.id]))[0].checksum,
      m.checksum,
    );
  await q(
    `INSERT INTO ${prefix}users(id,email,name,password_hash,platform_admin) VALUES($1,$2,$3,$4,true)`,
    [
      randomUUID(),
      'foundation.browser@example.org',
      'Browser fixture',
      await hashPassword('Core browser passphrase 2026!'),
    ],
  );
  const old = archive.find((m) => m.id === '0011_business');
  await q(`UPDATE ${ledger} SET checksum='damaged' WHERE id='0011_business'`);
  assert.equal(await runtime.isReady(), false);
  await q(`UPDATE ${ledger} SET checksum=$1 WHERE id='0011_business'`, [old.checksum]);
  assert.equal(await runtime.isReady(), true);
});
