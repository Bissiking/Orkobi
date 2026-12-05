import { URL } from 'node:url';
import { createRequire } from 'node:module';
import process from 'node:process';
import { loadDatabaseConfig, migrateDataModule } from '../lib/database/dist/index.js';
const require = createRequire(new URL('../lib/database/package.json', import.meta.url));
const pg = require('pg');
const [moduleId, digest] = process.argv.slice(2);
if (
  !/^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)+$/u.test(moduleId ?? '') ||
  !/^[a-f0-9]{64}$/u.test(digest ?? '')
)
  throw new Error('Usage: data:migrate <module-id> <reviewed-digest>');
const config = loadDatabaseConfig(process.env, true);
if (!config || (config.engine && config.engine !== 'postgresql'))
  throw new Error('ODP/1 migrations require PostgreSQL.');
const pool = new pg.Pool({ ...config, max: 1, connectionTimeoutMillis: 2000 });
try {
  const applied = await migrateDataModule(pool, moduleId, digest);
  process.stdout.write(JSON.stringify({ moduleId, applied }) + '\n');
} catch {
  process.stderr.write(
    'Module migration rejected. Check permissions, digest and migration history.\n',
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
