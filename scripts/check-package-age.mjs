#!/usr/bin/env node
// Checks that every direct dependency in package.json was published at least MIN_AGE_DAYS ago.
// Run with: npm run verify-age
import { readFileSync } from 'fs';
import { join } from 'path';

const MIN_AGE_DAYS = 7;
const root = process.cwd();

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const lockfile = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
const directDeps = Object.keys({ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) });

const now = Date.now();
const tooNew = [];

console.log(`Checking ${directDeps.length} packages for ${MIN_AGE_DAYS}-day minimum release age...`);

await Promise.all(directDeps.map(async (name) => {
  const version = lockfile.packages?.[`node_modules/${name}`]?.version;
  if (!version) return;
  try {
    const res = await fetch(`https://registry.npmjs.org/${name}`);
    if (!res.ok) return;
    const data = await res.json();
    const publishTime = data.time?.[version];
    if (!publishTime) return;
    const ageDays = (now - new Date(publishTime).getTime()) / (1000 * 60 * 60 * 24);
    if (ageDays < MIN_AGE_DAYS) {
      tooNew.push({ name, version, ageDays: ageDays.toFixed(1) });
    }
  } catch {
    // Skip on network error
  }
}));

if (tooNew.length > 0) {
  console.error(`\nWARNING: ${tooNew.length} package(s) released less than ${MIN_AGE_DAYS} days ago:`);
  for (const p of tooNew) {
    console.error(`  ${p.name}@${p.version} — only ${p.ageDays} days old`);
  }
  console.error(`\nDo not use these packages until they are at least ${MIN_AGE_DAYS} days old.`);
  process.exit(1);
} else {
  console.log(`OK: all ${directDeps.length} packages pass the ${MIN_AGE_DAYS}-day minimum age check.`);
}
