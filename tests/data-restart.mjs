import { URL } from 'node:url';
import assert from 'node:assert/strict';
import process from 'node:process';
const { fetch } = globalThis,
  base = process.env.DATA_RESTART_URL;
assert.ok(base && new URL(base).hostname === '127.0.0.1');
let cookie = '',
  csrf = '';
async function call(path, body) {
  const r = await fetch(`${base}/api/platform/${path}`, {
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
  assert.equal(r.status, 200, path);
  const data = await r.json();
  if (r.headers.get('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0];
  if (data.csrfToken) csrf = data.csrfToken;
  return data;
}
await call('login', {
  email: 'data.owner@example.org',
  password: 'A long secret passphrase 2026!',
});
const session = await call('session'),
  organization = session.organizations.find((o) => o.name === 'Data A');
assert.ok(organization);
await call(`organizations/${organization.id}/select`, {});
const result = await call('data/test.records/actions/execute', {
  batch: {
    protocol: 'odp/1',
    operations: [
      {
        operation: 'read',
        resource: 'entries',
        select: ['displayName'],
        filters: [{ field: 'displayName', eq: 'Durable record' }],
        limit: 10,
      },
    ],
  },
});
assert.equal(result.ok, true);
assert.ok(result.value.results[0].rows.some((r) => r.values.displayName === 'Durable record'));
process.stdout.write(
  'ODP fixture: module, permissions, binding and rows survived real container recreation.\n',
);
