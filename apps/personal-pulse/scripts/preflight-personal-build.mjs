import { readFile, readdir, access, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Static-only source gate for the personal Hobby build.
//
// Every first-party file in this package (excluding build tooling under scripts/) is
// scanned, and the import graph from app/ is resolved so that code pulled in from
// lib/, components/ or anywhere else is held to the same rules as app/ itself.
// Imports may only resolve to first-party files inside this package, to CSS, or to an
// explicitly permitted framework/runtime package.

const appRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const repositoryRoot = path.resolve(appRoot, '..', '..');
const allowlistPath = path.join(repositoryRoot, 'docs', 'personal-deployment-allowlist-2026-12-10.json');
const errors = [];

const ignoredDirectories = new Set(['node_modules', '.next', 'out', '.git']);
const toolingDirectories = new Set(['scripts']);
const codeExtensions = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'];
const resolvableExtensions = [...codeExtensions, '.css'];

// Bare specifiers first-party code may import. Anything else (including tsconfig
// path aliases such as "@/lib/...") is rejected.
const allowedPackageImports = new Set([
  'next', 'next/link', 'next/navigation', 'next/dynamic', 'next/font/local', 'next/image',
  'react', 'react/jsx-runtime', 'react-dom', 'react-dom/client',
  'chess.js',
]);
const allowedRuntimeDependencies = ['chess.js', 'next', 'react', 'react-dom'];

const forbiddenSourcePatterns = [
  [/\b(?:SUPABASE|NEXT_PUBLIC_SUPABASE|MONGODB_URI|DATABASE_URL|OPENRESYNC|POWERSYNC|MLS|IDX|ATTOM)_?[A-Z0-9_]*/i, 'database, MLS, or commercial provider configuration'],
  [/\b(?:supabase|mongoose|prisma|stripe|resend|telnyx|verifone|mapbox-gl|@mapbox)\b/i, 'commercial provider/package reference'],
  [/\bprocess\.env\b|\bimport\.meta\.env\b/, 'environment-variable access'],
  [/\bfetch\b|\baxios\b|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bsendBeacon\b|\bRTCPeerConnection\b/, 'network request'],
  [/^\s*['"]use server['"]/m, 'server action'],
];
const forbiddenCssPatterns = [
  [/@import\s+(?:url\(\s*)?['"]?(?:https?:)?\/\//i, 'remote CSS import'],
  [/url\(\s*['"]?(?:https?:)?\/\//i, 'remote CSS resource'],
];
// File names Next treats as route handlers, middleware or generated metadata routes.
const handlerFilePattern = /^(?:route|middleware|instrumentation|sitemap|robots|manifest|icon|apple-icon|opengraph-image|twitter-image)\d*\.(?:js|jsx|ts|tsx|mjs|cjs)$/;

const relative = (file) => path.relative(appRoot, file).split(path.sep).join('/');
const isInside = (parent, child) => {
  const rel = path.relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
};

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (ignoredDirectories.has(entry.name)) continue;
    const file = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) errors.push(`Symbolic links are not allowed in the personal package: ${relative(file)}`);
    else if (entry.isDirectory()) files.push(...await walk(file));
    else if (entry.isFile()) files.push(file);
  }
  return files;
}

function routePath(file) {
  const segments = path.relative(path.join(appRoot, 'app'), path.dirname(file)).split(path.sep)
    .filter((segment) => segment && !segment.startsWith('@') && !(segment.startsWith('(') && segment.endsWith(')')));
  return segments.length ? `/${segments.join('/')}` : '/';
}

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
}

function importSpecifiers(source) {
  const code = stripComments(source);
  const specifiers = [];
  const literal = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*|\bexport\s*\*\s*from\s*)(['"])([^'"\n]+)\1/g;
  for (const match of code.matchAll(literal)) specifiers.push(match[2]);
  const dynamic = /\b(?:import|require)\s*\(\s*(?!['"])[^)\s]/.test(code);
  return { specifiers, dynamic };
}

async function exists(file) {
  try { return (await lstat(file)).isFile(); } catch { return false; }
}

async function resolveRelative(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);
  const candidates = [base, ...resolvableExtensions.map((ext) => base + ext), ...resolvableExtensions.map((ext) => path.join(base, `index${ext}`))];
  for (const candidate of candidates) if (await exists(candidate)) return candidate;
  return null;
}

function packageName(specifier) {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

// ---------------------------------------------------------------------------
// Allowlist policy

let allowlist;
try {
  allowlist = JSON.parse(await readFile(allowlistPath, 'utf8'));
} catch (error) {
  errors.push(`Cannot read personal deployment allowlist: ${error instanceof Error ? error.message : String(error)}`);
}
if (allowlist) {
  if (allowlist.policy?.mode !== 'deny-by-default') errors.push('Personal deployment policy must remain deny-by-default.');
  if (allowlist.policy?.noApiRoutes !== true || allowlist.policy?.noAuthRoutes !== true || allowlist.policy?.noCronJobs !== true) {
    errors.push('Personal deployment must prohibit API, auth, and cron routes.');
  }
  if (allowlist.policy?.noMlsAccess !== true || allowlist.policy?.noPrivateBusinessData !== true) {
    errors.push('Personal deployment must explicitly prohibit MLS access and private business data.');
  }
}

// ---------------------------------------------------------------------------
// Package layout

const packageFiles = await walk(appRoot);
const firstPartyFiles = packageFiles.filter((file) => !toolingDirectories.has(relative(file).split('/')[0]));
const appDirectory = path.join(appRoot, 'app');

for (const directory of ['pages', 'src']) {
  if (await access(path.join(appRoot, directory)).then(() => true, () => false)) {
    errors.push(`A ${directory}/ directory is not allowed; this static package uses app/ only.`);
  }
}

const handlerFiles = firstPartyFiles.filter((file) => handlerFilePattern.test(path.basename(file))
  && (isInside(appDirectory, file) || path.dirname(file) === appRoot));
if (handlerFiles.length) {
  errors.push(`Route handlers, middleware, and generated metadata routes are prohibited in this static-only package: ${handlerFiles.map(relative).join(', ')}`);
}

const pageFiles = firstPartyFiles.filter((file) => isInside(appDirectory, file) && /^page\.(?:js|jsx|ts|tsx)$/.test(path.basename(file)));
const actualRoutes = new Set(pageFiles.map(routePath));
const implementedRoutes = new Set((allowlist?.implementedRoutes ?? []).map((route) => route.path));
const approvedRoutes = new Set(allowlist?.policy?.approvedDeploymentRoutes ?? []);
for (const route of actualRoutes) {
  if (!implementedRoutes.has(route) && !approvedRoutes.has(route)) errors.push(`Unreviewed app route found: ${route}`);
}
for (const route of implementedRoutes) {
  if (!actualRoutes.has(route)) errors.push(`Allowlist references a route not implemented in this app: ${route}`);
}
if (process.env.VERCEL === '1') {
  for (const route of actualRoutes) {
    if (!approvedRoutes.has(route)) errors.push(`Vercel deployment blocked until browser acceptance approves route: ${route}`);
  }
}

// ---------------------------------------------------------------------------
// Import graph from app/ (and next.config): every reachable file must stay in the
// package and pass the source scan.

const configFile = path.join(appRoot, 'next.config.ts');
const queue = firstPartyFiles.filter((file) => isInside(appDirectory, file) && codeExtensions.includes(path.extname(file)));
if (await exists(configFile)) queue.push(configFile);
const reachable = new Set();
while (queue.length) {
  const file = queue.shift();
  if (reachable.has(file)) continue;
  reachable.add(file);
  if (!codeExtensions.includes(path.extname(file))) continue;
  const { specifiers, dynamic } = importSpecifiers(await readFile(file, 'utf8'));
  if (dynamic) errors.push(`Non-literal dynamic import/require is not allowed: ${relative(file)}`);
  for (const specifier of specifiers) {
    if (specifier.startsWith('.') || specifier.startsWith('/') || path.isAbsolute(specifier)) {
      const resolved = specifier.startsWith('.') ? await resolveRelative(file, specifier) : null;
      if (!resolved) {
        errors.push(`Unresolvable or absolute import '${specifier}' in ${relative(file)}.`);
      } else if (!isInside(appRoot, resolved)) {
        errors.push(`Import '${specifier}' in ${relative(file)} resolves outside the personal package (${path.relative(repositoryRoot, resolved).split(path.sep).join('/')}).`);
      } else if (toolingDirectories.has(relative(resolved).split('/')[0]) || ignoredDirectories.has(relative(resolved).split('/')[0])) {
        errors.push(`Import '${specifier}' in ${relative(file)} reaches non-application code (${relative(resolved)}).`);
      } else if (!resolvableExtensions.includes(path.extname(resolved))) {
        errors.push(`Import '${specifier}' in ${relative(file)} bundles an unreviewed non-code file (${relative(resolved)}).`);
      } else {
        queue.push(resolved);
      }
    } else if (!allowedPackageImports.has(specifier)) {
      const name = packageName(specifier);
      errors.push(allowedRuntimeDependencies.includes(name)
        ? `Import of '${specifier}' in ${relative(file)} is not an approved entry point of ${name}.`
        : `Import of unapproved package or alias '${specifier}' in ${relative(file)}.`);
    }
  }
}

// ---------------------------------------------------------------------------
// Source scan: all first-party code and CSS, reachable or not.

const scannedFiles = new Set([
  ...firstPartyFiles.filter((file) => resolvableExtensions.includes(path.extname(file))),
  ...reachable,
]);
for (const file of scannedFiles) {
  const source = await readFile(file, 'utf8');
  const name = relative(file);
  if (source.includes('apps/pulse/') || source.includes('apps/commercial-pulse/')) errors.push(`Personal code references the mixed or commercial app: ${name}`);
  if (path.extname(file) === '.css') {
    for (const [pattern, label] of forbiddenCssPatterns) if (pattern.test(source)) errors.push(`${label} found in ${name}.`);
    continue;
  }
  // next.config.ts is build configuration: allowed to import 'next' types, nothing more.
  for (const [pattern, label] of forbiddenSourcePatterns) {
    if (pattern.test(name.endsWith('.d.ts') ? source : stripComments(source))) errors.push(`${label} found in ${name}.`);
  }
}

// ---------------------------------------------------------------------------
// Build configuration and package metadata

const config = await readFile(configFile, 'utf8').catch(() => '');
if (!config.includes("output: 'export'") && !config.includes('output: "export"')) errors.push('Personal app must remain a static export.');
if (/\b(?:webpack|turbopack|rewrites|redirects|headers|assetPrefix|basePath)\b/.test(stripComments(config))) {
  errors.push('next.config.ts must not define webpack/turbopack aliases, rewrites, redirects, headers, assetPrefix, or basePath.');
}
const tsconfig = await readFile(path.join(appRoot, 'tsconfig.json'), 'utf8').catch(() => '');
if (/"(?:paths|baseUrl)"\s*:/.test(tsconfig)) errors.push('tsconfig.json must not define path aliases or baseUrl.');
if (await access(path.join(appRoot, 'vercel.json')).then(() => true, () => false)) {
  const vercelConfig = JSON.parse(await readFile(path.join(appRoot, 'vercel.json'), 'utf8'));
  if (vercelConfig.crons?.length || vercelConfig.rewrites?.length || vercelConfig.functions) errors.push('Personal Vercel config cannot define cron jobs, rewrites, or functions.');
}
for (const file of packageFiles) {
  if (/^\.env(?:\.|$)/.test(path.basename(file))) errors.push(`Environment file must not be included: ${relative(file)}`);
}

const packageJson = JSON.parse(await readFile(path.join(appRoot, 'package.json'), 'utf8'));
if (JSON.stringify(Object.keys(packageJson.dependencies ?? {}).sort()) !== JSON.stringify(allowedRuntimeDependencies)) {
  errors.push(`Runtime dependencies must remain limited to: ${allowedRuntimeDependencies.join(', ')}.`);
}

if (errors.length) {
  console.error('Personal Pulse preflight failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Personal Pulse preflight passed: ${actualRoutes.size} route(s), ${reachable.size} reachable first-party file(s), ${scannedFiles.size} scanned; no route handlers, out-of-package imports, network/provider calls, environment files, or cron jobs.`);
}
