import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import process from 'node:process';
import { parseArtifact } from '../sdk/data/dist/index.js';
if (!process.argv[2] || !process.argv[3])
  throw new Error('Usage: data:build <compiled-module-directory> <output-file>');
const directory = resolve(process.argv[2]),
  output = resolve(process.argv[3]);
const artifact = parseArtifact({
  manifest: JSON.parse(await readFile(resolve(directory, 'manifest.json'), 'utf8')),
  code: await readFile(resolve(directory, 'dist/plugin.js'), 'utf8'),
});
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(artifact, null, 2) + '\n');
process.stdout.write(`Data module built: ${output}\n`);
