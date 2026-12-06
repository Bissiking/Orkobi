import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generateKeyPairSync } from 'node:crypto';
import { storeFixture } from './helpers/store-fixture.mjs';
import {
  verifyCatalog,
  validateCatalog,
  verifyArtifact,
  loadRepositories,
  StoreTrustError,
} from '../lib/packages/dist/index.js';
const { structuredClone } = globalThis;
test('Store : signature, identité du dépôt, empreinte et compatibilité du manifeste', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'orkobi-store-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const fixture = await storeFixture(directory),
    signed = JSON.parse(await readFile(`${directory}/catalog.json`, 'utf8'));
  assert.equal(verifyCatalog(signed, 'demo', [fixture.keys.publicKey]).catalog.sequence, 1);
  const altered = structuredClone(signed);
  altered.catalog.releases[0].sqlEngines = ['mysql'];
  assert.throws(() => verifyCatalog(altered, 'demo', [fixture.keys.publicKey]), StoreTrustError);
  assert.throws(() => verifyCatalog(signed, 'other', [fixture.keys.publicKey]), StoreTrustError);
  const foreign = generateKeyPairSync('ed25519', {
    publicKeyEncoding: { format: 'pem', type: 'spki' },
    privateKeyEncoding: { format: 'pem', type: 'pkcs8' },
  });
  assert.throws(() => verifyCatalog(signed, 'demo', [foreign.publicKey]), StoreTrustError);
  assert.throws(
    () => verifyCatalog(signed, 'demo', [fixture.keys.publicKey], Date.now() + 8 * 86400000),
    StoreTrustError,
  );
  const malformed = structuredClone(signed.catalog);
  malformed.releases[0].sqlEngines = [['postgresql']];
  assert.throws(() => validateCatalog(malformed, 'demo'), StoreTrustError);
  assert.equal(
    verifyArtifact(fixture.artifact, signed.catalog.releases[0]).manifest.module.id,
    'community.storecards',
  );
  assert.throws(
    () =>
      verifyArtifact(
        { ...fixture.artifact, code: fixture.artifact.code + '\n' },
        signed.catalog.releases[0],
      ),
    StoreTrustError,
  );
});
test('configuration des dépôts : opt-in HTTP, secrets et clés fermés, erreurs expurgées', async () => {
  const keys = generateKeyPairSync('ed25519', {
    publicKeyEncoding: { format: 'pem', type: 'spki' },
    privateKeyEncoding: { format: 'pem', type: 'pkcs8' },
  });
  const repo = {
    id: 'official',
    name: 'Official',
    channel: 'official',
    url: 'https://store.example.org/',
    publicKeys: [keys.publicKey],
  };
  assert.equal(loadRepositories(JSON.stringify([repo])).length, 1);
  assert.deepEqual(loadRepositories(undefined), []);
  for (const invalid of [
    { ...repo, url: 'http://store.example.org/' },
    { ...repo, url: 'https://secret:sentinel@store.example.org/' },
    { ...repo, url: 'https://store.example.org/?sentinel' },
    { ...repo, channel: 'private' },
    { ...repo, channel: ['private'] },
    { ...repo, publicKeys: [keys.privateKey] },
    { ...repo, token: 'sentinel\r\nheader' },
    [repo, repo],
  ]) {
    const value = Array.isArray(invalid) ? invalid : [invalid];
    assert.throws(
      () => loadRepositories(JSON.stringify(value)),
      (error) => !error.message.includes('sentinel'),
    );
  }
});
