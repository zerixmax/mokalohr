#!/usr/bin/env node
/**
 * Sinkronizira README badge s jedinim izvorom verzije — package.json.
 * Pokreće se automatski nakon `npm version` (postversion) ili ručno: npm run sync:version
 */

import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const legacyVersionFile = path.join(root, 'src', 'data', 'versions.json');

if (existsSync(legacyVersionFile)) {
  throw new Error(`Više izvora verzije: ${legacyVersionFile} mora biti uklonjen (jedini JSON je package.json).`);
}

const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const version = pkg.version;
const readmePath = path.join(root, 'README.md');
const readme = await readFile(readmePath, 'utf8');
const updated = readme.replace(/Version-\d+\.\d+\.\d+-/g, `Version-${version}-`);

if (updated !== readme) {
  await writeFile(readmePath, updated);
  console.log(`README badge → v${version}`);
} else {
  console.log(`README badge već v${version}`);
}
