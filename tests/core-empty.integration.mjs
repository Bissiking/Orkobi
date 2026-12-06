import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import process from 'node:process';
import { test } from 'node:test';
import { createApplication } from '../apps/core/dist/application.js';
import { loadConfig } from '../apps/core/dist/config.js';
import { JsonLogger } from '../apps/core/dist/logger.js';
import { createBffApplication } from '../apps/bff/dist/application.js';
import { loadBffConfig } from '../apps/bff/dist/config.js';
import { JsonLogger as BffLogger } from '../apps/bff/dist/logger.js';
import { hashPassword } from '../apps/core/dist/platform/password.js';
import { loadDatabaseConfig } from '../lib/database/dist/index.js';
import { Pool } from './helpers/sql-pool.mjs';
const { fetch } = globalThis;
assert.match(process.env.DB_NAME ?? '', /^orkobi_verify_[a-z0-9]+$/u);
test('Core vierge : installation SQL sans application, administration, refus des anciennes routes et redémarrage', async (t) => {
  const sql = new Pool(loadDatabaseConfig(process.env, true));
  t.after(() => sql.end());
  const native = process.env.DB_ENGINE && process.env.DB_ENGINE !== 'postgresql';
  const schemas = await sql.query(
    native
      ? "SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND (TABLE_NAME LIKE 'orkobi_business%' OR TABLE_NAME LIKE 'orkobi_demo%')"
      : "SELECT nspname AS name FROM pg_namespace WHERE nspname IN ('orkobi_business','orkobi_demo')",
  );
  assert.deepEqual(schemas.rows, []);
  assert.equal(
    (await sql.query('SELECT count(*)::integer AS n FROM orkobi_core.modules')).rows[0].n,
    0,
  );
  const password = 'Core fixture passphrase 2026!',
    email = `core.${randomBytes(4).toString('hex')}@example.org`;
  const ownerId = randomUUID();
  await sql.query(
    'INSERT INTO orkobi_core.users(id,email,name,password_hash,platform_admin) VALUES($1,$2,$3,$4,$5)',
    [ownerId, email, 'Core fixture', await hashPassword(password), true],
  );
  const internal = randomBytes(32).toString('hex');
  let core, bff, base;
  async function start() {
    core = await createApplication(
      loadConfig({
        ...process.env,
        DB_ENABLED: 'true',
        NODE_ENV: 'test',
        INTERNAL_TOKEN: internal,
        JOBS_ENABLED: 'false',
        SESSION_SECURE: 'false',
      }),
      new JsonLogger(() => {}),
    );
    await core.listen(0, '127.0.0.1');
    bff = await createBffApplication(
      { ...loadBffConfig({ INTERNAL_TOKEN: internal }), coreUrl: await core.getUrl() },
      new BffLogger(() => {}),
    );
    await bff.listen(0, '127.0.0.1');
    base = await bff.getUrl();
  }
  await start();
  t.after(async () => {
    await bff.close();
    await core.close();
  });
  let cookie = '',
    csrf = '';
  async function call(path, body, status = 200) {
    const response = await fetch(`${base}/api/platform/${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        cookie,
        ...(body === undefined
          ? {}
          : {
              origin: base,
              'content-type': 'application/json',
              'x-orkobi-request': '1',
              'x-csrf-token': csrf,
            }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    assert.equal(response.status, status, path);
    const data = await response.json();
    if (response.headers.get('set-cookie'))
      cookie = response.headers.get('set-cookie').split(';')[0];
    if (data.csrfToken) csrf = data.csrfToken;
    return data;
  }
  await call('login', { email, password });
  assert.deepEqual((await call('admin/modules')).modules, []);
  const org = await call('admin/organizations', {
    name: 'Empty Core fixture',
    kind: 'association',
    ownerId,
    locale: 'fr',
    timezone: 'Europe/Paris',
  });
  await call(`organizations/${org.id}/select`, {});
  assert.deepEqual((await call('modules')).modules, []);
  for (const path of ['business', 'business/crm/contacts', 'business/sales/quotes', 'admin/store'])
    await call(path, undefined, 404);
  const roles = await call(`admin/organizations/${org.id}/roles`);
  assert.ok(
    roles.every((role) =>
      role.permissions.every((key) => !key.startsWith('demo:') && !key.startsWith('orkobi.')),
    ),
  );
  if (!native) assert.deepEqual((await call('admin/data')).modules, []);
  await bff.close();
  await core.close();
  await start();
  assert.equal((await call('session')).user.id, ownerId);
  assert.deepEqual((await call('modules')).modules, []);
});
