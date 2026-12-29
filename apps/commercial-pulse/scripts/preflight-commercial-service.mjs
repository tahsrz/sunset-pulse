import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const repositoryRoot = path.resolve(appRoot, '..', '..');
const errors = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.next') continue;
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(entryPath));
    else files.push(entryPath);
  }
  return files;
}

function routePathForFile(file) {
  const segments = path.relative(path.join(appRoot, 'app'), path.dirname(file)).split(path.sep)
    .filter((segment) => segment && !segment.startsWith('@') && !(segment.startsWith('(') && segment.endsWith(')')));
  return segments.length ? `/${segments.join('/')}` : '/';
}

const manifestPath = path.join(appRoot, 'service-manifest.json');
let manifest;
try {
  manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
} catch (error) {
  errors.push(`Cannot read service-manifest.json: ${error instanceof Error ? error.message : String(error)}`);
}

if (manifest) {
  if (manifest.schemaVersion !== 1 || manifest.service !== 'commercial-pulse') errors.push('Manifest identity or schema version is not supported.');
  if (manifest.status !== 'migration-shell-closed') errors.push('Service manifest must remain in migration-shell-closed state.');
  if (!Array.isArray(manifest.extractedRoutes) || !Array.isArray(manifest.publiclyEnabledRoutes) || !Array.isArray(manifest.cronSchedules)) {
    errors.push('Manifest must include extractedRoutes, publiclyEnabledRoutes, and cronSchedules arrays.');
  } else {
    if (manifest.publiclyEnabledRoutes.length) errors.push('Public route enablement is blocked until host and cutover approval.');
    if (manifest.cronSchedules.length) errors.push('Commercial cron schedules must not be enabled in this migration shell.');
  }
}

const routeFiles = (await walk(path.join(appRoot, 'app'))).filter((file) => /(?:^|[\\/])(?:page|route)\.(?:js|jsx|ts|tsx)$/.test(file));
const apiFiles = routeFiles.filter((file) => path.relative(path.join(appRoot, 'app'), file).split(path.sep).includes('api'));
if (apiFiles.length) errors.push(`API handlers are not allowed in the current shell: ${apiFiles.map((file) => path.relative(appRoot, file)).join(', ')}`);

const actualRoutes = new Set(routeFiles.filter((file) => /(?:^|[\\/])page\.(?:js|jsx|ts|tsx)$/.test(file)).map(routePathForFile));
const shellRoutes = new Set(['/']);
const declaredRoutes = new Set((manifest?.extractedRoutes ?? []).map((route) => route.path));
for (const route of actualRoutes) {
  if (!shellRoutes.has(route) && !declaredRoutes.has(route)) errors.push(`Unmanifested app route found: ${route}`);
}
for (const route of declaredRoutes) {
  if (!actualRoutes.has(route)) errors.push(`Manifest route has no page implementation: ${route}`);
}

for (const route of manifest?.extractedRoutes ?? []) {
  if (typeof route.path !== 'string' || !route.path.startsWith('/') || route.path.startsWith('//')) errors.push(`Invalid extracted route path: ${String(route.path)}`);
  for (const dependency of route.dependencies ?? []) {
    try {
      await access(path.join(appRoot, dependency));
    } catch {
      errors.push(`Route ${route.path} dependency is missing: ${dependency}`);
    }
  }
  if (typeof route.source !== 'string' || !route.source.startsWith('apps/pulse/app/')) errors.push(`Route ${route.path} must identify its original source file.`);
  else {
    try {
      await access(path.join(repositoryRoot, route.source));
    } catch {
      errors.push(`Original route source is missing: ${route.source}`);
    }
  }
}

const packageJson = JSON.parse(await readFile(path.join(appRoot, 'package.json'), 'utf8'));
const permittedDependencies = ['next', 'react', 'react-dom'];
if (JSON.stringify(Object.keys(packageJson.dependencies ?? {}).sort()) !== JSON.stringify(permittedDependencies)) {
  errors.push(`Runtime dependencies must remain limited to: ${permittedDependencies.join(', ')}.`);
}

const middleware = await readFile(path.join(appRoot, 'middleware.ts'), 'utf8');
for (const requiredGate of ['PULSE_DEPLOYMENT_ROLE', 'commercial-isolated', 'PULSE_COMMERCIAL_ACCESS_MODE', 'PULSE_COMMERCIAL_PRODUCTION_APPROVED', 'maintenance']) {
  if (!middleware.includes(requiredGate)) errors.push(`Closed-by-default middleware is missing gate token: ${requiredGate}.`);
}

try {
  const vercelConfig = JSON.parse(await readFile(path.join(appRoot, 'vercel.json'), 'utf8'));
  if (vercelConfig.crons?.length) errors.push('Cron schedules are prohibited in the isolated shell until explicitly migrated.');
} catch (error) {
  if (error?.code !== 'ENOENT') errors.push(`Invalid app-local vercel.json: ${error instanceof Error ? error.message : String(error)}`);
}

if (errors.length) {
  console.error('Commercial Pulse preflight failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Commercial Pulse preflight passed: ${declaredRoutes.size} extracted route(s), ${apiFiles.length} API handler(s), ${manifest.cronSchedules.length} cron schedule(s), ${manifest.publiclyEnabledRoutes.length} publicly enabled route(s).`);
}
