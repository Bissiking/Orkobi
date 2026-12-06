import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { test } from 'node:test';
import { migrations, checksum } from '../lib/database/dist/migrations.js';
import { mysqlMigrations, mysqlChecksum } from '../lib/database/dist/mysql-migrations.js';
import {
  validateMigrationHistory,
  retiredMigrationChecksums,
} from '../lib/database/dist/migration-history.js';
import { officialModules } from '../apps/core/dist/modules/manager.js';
test('Core : aucun workspace applicatif, registre intégré vide et migrations techniques seules', async () => {
  assert.deepEqual(officialModules, []);
  for (const path of [
    'modules/business',
    'modules/demo',
    'examples/contacts',
    'examples/plugin-demo',
    'apps/store',
  ])
    await assert.rejects(access(path));
  for (const path of [
    'apps/core/package.json',
    'apps/web/package.json',
    'sdk/core/package.json',
    'sdk/types/package.json',
  ]) {
    const p = JSON.parse(await readFile(path, 'utf8'));
    assert.ok(!Object.keys(p.dependencies ?? {}).some((key) => key.startsWith('@orkobi/module-')));
  }
  for (const catalog of [migrations, mysqlMigrations])
    assert.ok(catalog.every((m) => !['0004_module_demo', '0011_business'].includes(m.id)));
  assert.ok(
    !migrations.some((m) =>
      /CREATE (SCHEMA orkobi_(demo|business)|TABLE orkobi_(demo|business)\.)/u.test(m.sql),
    ),
  );
});
test('Historique : anciens checksums reconnus sans réexécuter le SQL métier ; altération et trou refusés', async () => {
  for (const [engine, catalog, digest] of [
    ['postgresql', migrations, checksum],
    ['mysql', mysqlMigrations, mysqlChecksum],
  ]) {
    const archive = JSON.parse(
      await readFile(
        `DOCS/ARCHIVE/SQL/${engine === 'mysql' ? 'mysql' : 'postgresql'}-legacy.json`,
        'utf8',
      ),
    );
    const expected = catalog.map((m) => ({ id: m.id, checksum: digest(m) }));
    assert.equal(
      validateMigrationHistory(archive, expected, retiredMigrationChecksums[engine]),
      expected.length - 1,
    );
    const damaged = archive.map((m) => (m.id === '0011_business' ? { ...m, checksum: 'bad' } : m));
    assert.throws(() =>
      validateMigrationHistory(damaged, expected, retiredMigrationChecksums[engine]),
    );
    assert.throws(() =>
      validateMigrationHistory(
        archive.filter((m) => m.id !== '0002_platform'),
        expected,
        retiredMigrationChecksums[engine],
      ),
    );
    for (const original of archive) {
      const retained = catalog.find((m) => m.id === original.id);
      if (retained) assert.equal(digest(retained), original.checksum);
    }
  }
});
