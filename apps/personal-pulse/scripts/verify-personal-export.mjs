import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Complete-inventory check of the static export. Every deployable file must be one of:
//   - an HTML page for an approved route, or the generated 404 page;
//   - the RSC payload (.txt) of an approved route;
//   - a Next-generated asset under _next/static/ with an expected type;
//   - a reviewed static asset listed in the allowlist's approvedStaticAssets with a
//     matching SHA-256.
// Anything else (JSON, PDFs, scripts, source maps, unexpected text files, ...) fails.
//
// Usage: node scripts/verify-personal-export.mjs [exportDirectory]

const appRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const repositoryRoot = path.resolve(appRoot, '..', '..');
const outputRoot = path.resolve(process.argv[2] ?? path.join(appRoot, 'out'));
const allowlistPath = path.join(repositoryRoot, 'docs', 'personal-deployment-allowlist-2026-12-10.json');
const errors = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(file));
    else if (entry.isFile()) files.push(file);
    else errors.push(`Non-regular file in static export: ${path.relative(outputRoot, file)}`);
  }
  return files;
}

let allowlist;
try {
  allowlist = JSON.parse(await readFile(allowlistPath, 'utf8'));
} catch (error) {
  errors.push(`Cannot read personal deployment allowlist: ${error instanceof Error ? error.message : String(error)}`);
}

let files = [];
try {
  await stat(outputRoot);
  files = await walk(outputRoot);
} catch (error) {
  errors.push(`Static export output is missing: ${error instanceof Error ? error.message : String(error)}`);
}

const approvedRoutes = new Set(allowlist?.policy?.approvedDeploymentRoutes ?? []);
const approvedAssets = new Map((allowlist?.approvedStaticAssets ?? []).map((asset) => [asset.path, asset]));
const routeStem = (route) => (route === '/' ? 'index' : route.replace(/^\//, ''));
const approvedHtml = new Map([...approvedRoutes].map((route) => [`${routeStem(route)}.html`, route]));
approvedHtml.set('404.html', '/_not-found');
const approvedPayloads = new Set([...approvedRoutes].map((route) => `${routeStem(route)}.txt`));

const nextGenerated = [
  /^_next\/static\/[A-Za-z0-9_-]+\/_(?:buildManifest|ssgManifest)\.js$/,
  /^_next\/static\/chunks\/(?:[A-Za-z0-9_()[\].@-]+\/)*[A-Za-z0-9_.()[\]@-]+\.js$/,
  /^_next\/static\/css\/[A-Za-z0-9_.-]+\.css$/,
  /^_next\/static\/media\/[A-Za-z0-9_.-]+\.(?:woff2?)$/,
];

const exportedRoutes = new Set();
const textOutputs = [];
const inventory = { html: 0, payload: 0, nextAsset: 0, reviewedAsset: 0 };
for (const file of files) {
  const relative = path.relative(outputRoot, file).split(path.sep).join('/');
  if (approvedHtml.has(relative)) {
    exportedRoutes.add(approvedHtml.get(relative)); textOutputs.push(file); inventory.html += 1;
  } else if (approvedPayloads.has(relative)) {
    textOutputs.push(file); inventory.payload += 1;
  } else if (nextGenerated.some((pattern) => pattern.test(relative)) && !relative.endsWith('.map')) {
    inventory.nextAsset += 1;
  } else if (approvedAssets.has(relative)) {
    const expected = String(approvedAssets.get(relative).sha256 ?? '').toLowerCase();
    const actual = createHash('sha256').update(await readFile(file)).digest('hex');
    if (!expected || expected !== actual) errors.push(`Reviewed static asset changed since approval: ${relative}`);
    else inventory.reviewedAsset += 1;
  } else if (relative.endsWith('.html')) {
    errors.push(`Unapproved HTML route in static export: ${relative}`);
  } else {
    errors.push(`Unapproved file in static export: ${relative}`);
  }
}

for (const route of approvedRoutes) {
  if (!exportedRoutes.has(route)) errors.push(`Approved route missing from static export: ${route}`);
}
if (files.length && !exportedRoutes.has('/_not-found')) errors.push('Static export must include the generated not-found page.');

const forbiddenPersonalText = [
  [/https?:\/\/(?:[a-z0-9-]+\.)*sunsetpulse\.app\b/i, 'legacy sunsetpulse.app destination'],
  [/\/(?:iabs|compliance|seller-plan|buyer-[a-z0-9-]+|sites|sign|idx|api)\b/i, 'commercial or API route destination'],
];
for (const file of textOutputs) {
  const content = await readFile(file, 'utf8');
  for (const [pattern, label] of forbiddenPersonalText) {
    if (pattern.test(content)) errors.push(`${label} found in ${path.relative(outputRoot, file)}.`);
  }
}

if (errors.length) {
  console.error('Personal Pulse export verification failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Personal Pulse export verified (${files.length} files): ${[...approvedRoutes].join(', ')} plus /_not-found; ${inventory.html} HTML, ${inventory.payload} RSC payloads, ${inventory.nextAsset} Next assets, ${inventory.reviewedAsset} reviewed assets; no unapproved files.`);
}
