import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const appRoot = path.resolve(process.cwd(), 'app');
const defaultOutput = path.resolve(process.cwd(), '../../docs/commercial-service-routes-2026-12-10.json');
const outputPath = path.resolve(process.argv[2] ?? defaultOutput);

const commercialPagePrefixes = [
  '/seller-', '/buyer-', '/properties', '/listings', '/idx', '/valuation', '/value-guess',
  '/property-shortlist', '/property-profile', '/contracts', '/sign', '/seller-portal',
  '/seller-cases', '/seller-inbox', '/seller-business', '/schedule', '/planner', '/today',
  '/sprints', '/goals', '/dashboard', '/workspaces', '/sites', '/vibes', '/grill', '/cart',
  '/consultations', '/contact', '/lead-gen', '/neighborhoods', '/keller-westlake',
  '/business', '/investors', '/messages', '/agent', '/command-center', '/sunset-chat',
  '/how-it-works', '/iabs',
];

const commercialApiPrefixes = [
  '/api/properties', '/api/listings', '/api/idx', '/api/valuation', '/api/bookmarks',
  '/api/tours', '/api/kepler', '/api/location-guess', '/api/realtor', '/api/scheduling',
  '/api/scheduler', '/api/sprints', '/api/bookings', '/api/seller-consultations',
  '/api/buyer-requests', '/api/contracts', '/api/signing', '/api/seller-portal',
  '/api/cms', '/api/vibes', '/api/onboarding', '/api/tenancy', '/api/billing',
  '/api/admin/agent-leads', '/api/admin/leads', '/api/admin/profit', '/api/admin/marketing',
  '/api/admin/harvest', '/api/admin/acquire', '/api/admin/archive', '/api/market-anomaly',
  '/api/search/alerts', '/api/chat', '/api/jamie', '/api/tensorzero', '/api/agents',
  '/api/commands', '/api/communications', '/api/voice', '/api/sms', '/api/menu',
  '/api/admin/automations/hotlist-email/cron',
  '/api/notifications', '/api/leads', '/api/lead-magnets', '/api/webhooks/seller-email',
  '/api/seller-video-briefs', '/api/sites', '/api/intelligence',
  '/api/orders', '/api/checkout', '/api/inventory', '/api/grill', '/api/verifone',
  '/api/property-scans', '/api/admin/property-scans',
];

const sharedOrUnknownPrefixes = [
  '/api/atlas/processes/health', '/api/tah', '/api/texas-history', '/api/wikipedia',
  '/api/admin/scan-upload-maintenance/cron',
  '/atlas', '/explorer', '/tah', '/news/tah', '/worldoftah', '/spatial-lab',
  '/scan-studio', '/api/admin/automations/hotlist-email/worker',
];

const personalCandidatePrefixes = [
  '/play-jamie', '/beach-volleyball', '/retail-clash', '/pulse-quest', '/storytime',
  '/scythe', '/abidan', '/vibe-lab',
];

function startsAtRouteBoundary(route, prefix) {
  return route === prefix || route.startsWith(`${prefix}/`) || prefix.endsWith('-') && route.startsWith(prefix);
}

function classifyRoute(route) {
  if (sharedOrUnknownPrefixes.some((prefix) => startsAtRouteBoundary(route, prefix))) {
    return { owner: 'shared-or-unknown', confidence: 'manual-review', reason: 'Shared, research, or mixed dependency identified in migration review.' };
  }
  if (route.startsWith('/api/')) {
    return commercialApiPrefixes.some((prefix) => startsAtRouteBoundary(route, prefix))
      ? { owner: 'commercial-candidate', confidence: 'route-family', reason: 'Matched commercial API family; verify imports, data stores, callbacks, and consumers.' }
      : { owner: 'shared-or-unknown', confidence: 'manual-review', reason: 'Unmapped API defaults to manual review.' };
  }
  if (commercialPagePrefixes.some((prefix) => startsAtRouteBoundary(route, prefix))) {
    return { owner: 'commercial-candidate', confidence: 'route-family', reason: 'Matched commercial page family; verify shared layouts and data dependencies.' };
  }
  if (personalCandidatePrefixes.some((prefix) => startsAtRouteBoundary(route, prefix))) {
    return { owner: 'personal-candidate', confidence: 'route-family', reason: 'Possible personal experience; review purpose, license, storage, and provider calls.' };
  }
  return { owner: 'shared-or-unknown', confidence: 'manual-review', reason: 'Unmapped route defaults to manual review.' };
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const found = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await walk(absolute));
    else if (/^(page|route)\.(tsx?|jsx?)$/.test(entry.name)) found.push(absolute);
  }
  return found;
}

function routeForFile(file) {
  const relative = path.relative(appRoot, path.dirname(file));
  const segments = relative === '.' ? [] : relative.split(path.sep);
  const publicSegments = segments.filter((segment) => !segment.startsWith('@') && !/^\(.*\)$/.test(segment));
  const pathname = `/${publicSegments.join('/')}`.replace(/\/$/, '') || '/';
  return pathname;
}

const files = (await walk(appRoot)).sort();
const routes = files.map((file) => {
  const kind = path.basename(file).startsWith('route.') ? 'api-or-handler' : 'page';
  const route = routeForFile(file);
  return {
    route,
    kind,
    sourceFile: path.relative(process.cwd(), file).split(path.sep).join('/'),
    ...classifyRoute(route),
  };
});

const summary = routes.reduce((counts, entry) => {
  const key = `${entry.kind}:${entry.owner}`;
  counts[key] = (counts[key] ?? 0) + 1;
  return counts;
}, {});

const manifest = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  sourceRoot: 'apps/pulse/app',
  policy: 'Candidate ownership only. Every shared-or-unknown route requires human review; route prefixes do not prove runtime dependency isolation.',
  summary,
  routes,
};

await writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`Wrote ${routes.length} route entries to ${outputPath}`);
