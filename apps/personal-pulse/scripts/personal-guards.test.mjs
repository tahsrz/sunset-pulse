// Regression tests for the personal static-build guards. All fixtures are fictional
// and created in a temporary copy of this package; the real package is never modified.
//
// Run: node --test scripts/personal-guards.test.mjs
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const repositoryRoot = path.resolve(appRoot, '..', '..');
const allowlistName = 'personal-deployment-allowlist-2026-12-10.json';
const skipped = new Set(['node_modules', '.next', 'out']);
let scratch;

before(async () => { scratch = await mkdtemp(path.join(os.tmpdir(), 'personal-guards-')); });
after(async () => { await rm(scratch, { recursive: true, force: true }); });

let fixtureCount = 0;
async function fixture() {
  const root = path.join(scratch, `case-${fixtureCount += 1}`);
  const pkg = path.join(root, 'apps', 'personal-pulse');
  await cp(appRoot, pkg, { recursive: true, filter: (source) => !skipped.has(path.basename(source)) && !source.endsWith('.tsbuildinfo') });
  await mkdir(path.join(root, 'docs'), { recursive: true });
  await cp(path.join(repositoryRoot, 'docs', allowlistName), path.join(root, 'docs', allowlistName));
  const write = async (relative, content) => {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  };
  const editAllowlist = async (change) => {
    const file = path.join(root, 'docs', allowlistName);
    const data = JSON.parse(await readFile(file, 'utf8'));
    change(data);
    await writeFile(file, JSON.stringify(data, null, 2));
  };
  return { root, pkg, write, editAllowlist };
}

function run(pkg, script, args = []) {
  const result = spawnSync(process.execPath, [path.join(pkg, 'scripts', script), ...args], { cwd: pkg, encoding: 'utf8', env: { ...process.env, VERCEL: '' } });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}
const preflight = (pkg) => run(pkg, 'preflight-personal-build.mjs');

const homeImport = (specifier) => async (f) => {
  const page = path.join(f.pkg, 'app', 'page.tsx');
  await writeFile(page, `import { probe } from '${specifier}';\nvoid probe;\n${await readFile(page, 'utf8')}`);
};

describe('personal source preflight', () => {
  it('passes the unmodified package', async () => {
    const f = await fixture();
    const result = preflight(f.pkg);
    assert.equal(result.status, 0, result.output);
  });

  const rejected = [
    ['a network helper in lib/ imported from the homepage', /network request found in lib\/auditProbe\.ts/, async (f) => {
      await f.write('apps/personal-pulse/lib/auditProbe.ts', "export async function probe() { return fetch('https://example.invalid/fixture'); }\n");
      await homeImport('../lib/auditProbe')(f);
    }],
    ['a nested component helper that reads environment variables', /environment-variable access found in components\/deep\/flag\.ts/, async (f) => {
      await f.write('apps/personal-pulse/components/deep/flag.ts', 'export const probe = process.env.FIXTURE_FLAG;\n');
      await f.write('apps/personal-pulse/components/Widget.tsx', "export { probe } from './deep/flag';\n");
      await homeImport('../components/Widget')(f);
    }],
    ['an unimported first-party helper with a provider call', /network request found in lib\/unused\.ts/, async (f) => {
      await f.write('apps/personal-pulse/lib/unused.ts', 'export const probe = () => new WebSocket("wss://example.invalid");\n');
    }],
    ['a relative import that leaves the personal package', /resolves outside the personal package \(apps\/pulse\/lib\/fixtureHelper\.ts\)/, async (f) => {
      await f.write('apps/pulse/lib/fixtureHelper.ts', 'export const probe = 1;\n');
      await homeImport('../../pulse/lib/fixtureHelper')(f);
    }],
    ['a tsconfig-style alias into the mixed app', /unapproved package or alias '@\/lib\/supabase'/, homeImport('@/lib/supabase')],
    ['an unapproved npm package', /unapproved package or alias 'left-pad'/, homeImport('left-pad')],
    ['a server-only Next entry point', /not an approved entry point of next/, homeImport('next/headers')],
    ['a JSON data import', /bundles an unreviewed non-code file \(lib\/records\.json\)/, async (f) => {
      await f.write('apps/personal-pulse/lib/records.json', '{"fixture": true}\n');
      await homeImport('../lib/records.json')(f);
    }],
    ['an import into build tooling', /reaches non-application code \(scripts\/preflight-personal-build\.mjs\)/, homeImport('../scripts/preflight-personal-build.mjs')],
    ['a non-literal dynamic import', /Non-literal dynamic import/, async (f) => {
      await f.write('apps/personal-pulse/app/play/chess/loader.ts', 'const target = "./PersonalChess";\nexport const load = () => import(target);\n');
    }],
    ['a server action', /server action found in app\/actions\.ts/, async (f) => {
      await f.write('apps/personal-pulse/app/actions.ts', "'use server';\nexport async function save() { return 1; }\n");
    }],
    ['a non-API route handler', /Route handlers.*app\/status\/route\.ts/, async (f) => {
      await f.write('apps/personal-pulse/app/status/route.ts', "export const dynamic = 'force-static';\nexport function GET() { return Response.json({ ok: true }); }\n");
    }],
    ['an API route handler', /Route handlers.*app\/api\/ping\/route\.ts/, async (f) => {
      await f.write('apps/personal-pulse/app/api/ping/route.ts', 'export function GET() { return new Response("ok"); }\n');
    }],
    ['a generated metadata route', /Route handlers.*app\/sitemap\.ts/, async (f) => {
      await f.write('apps/personal-pulse/app/sitemap.ts', 'export default function sitemap() { return []; }\n');
    }],
    ['middleware', /Route handlers.*middleware\.ts/, async (f) => {
      await f.write('apps/personal-pulse/middleware.ts', 'export function middleware() {}\n');
    }],
    ['a pages/ directory', /A pages\/ directory is not allowed/, async (f) => {
      await f.write('apps/personal-pulse/pages/api/hello.ts', 'export default function handler() {}\n');
    }],
    ['a remote stylesheet import', /remote CSS import found in app\/globals\.css/, async (f) => {
      const css = path.join(f.pkg, 'app', 'globals.css');
      await writeFile(css, `@import url('https://example.invalid/fixture.css');\n${await readFile(css, 'utf8')}`);
    }],
    ['an unreviewed page route', /Unreviewed app route found: \/fixture/, async (f) => {
      await f.write('apps/personal-pulse/app/fixture/page.tsx', 'export default function Fixture() { return null; }\n');
    }],
    ['a webpack alias in next.config', /must not define webpack/, async (f) => {
      const config = path.join(f.pkg, 'next.config.ts');
      await writeFile(config, (await readFile(config, 'utf8')).replace('poweredByHeader: false,', 'poweredByHeader: false,\n  webpack: (c) => c,'));
    }],
  ];
  for (const [name, expected, mutate] of rejected) {
    it(`rejects ${name}`, async () => {
      const f = await fixture();
      await mutate(f);
      const result = preflight(f.pkg);
      assert.equal(result.status, 1, result.output);
      assert.match(result.output, expected);
    });
  }
});

describe('personal static export verification', () => {
  // A fictional inventory shaped like the real Next 15 static export.
  async function exportFixture(f) {
    const out = path.join(f.root, 'export');
    const files = {
      'index.html': '<html><a href="/play/chess">Chess</a></html>',
      'index.txt': '1:["fixture payload"]',
      'play/chess.html': '<html>chess</html>',
      'play/chess.txt': '1:["fixture payload"]',
      '404.html': '<html>not found</html>',
      '_next/static/FixtureBuild01/_buildManifest.js': 'self.__BUILD_MANIFEST={};',
      '_next/static/FixtureBuild01/_ssgManifest.js': 'self.__SSG_MANIFEST=new Set;',
      '_next/static/chunks/main-0123abcd.js': '/* fixture */',
      '_next/static/chunks/app/play/chess/page-0123abcd.js': '/* fixture */',
      '_next/static/chunks/app/_not-found/page-0123abcd.js': '/* fixture */',
      '_next/static/css/0123abcd.css': 'body{}',
    };
    for (const [relative, content] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(out, relative)), { recursive: true });
      await writeFile(path.join(out, relative), content);
    }
    const add = async (relative, content) => {
      await mkdir(path.dirname(path.join(out, relative)), { recursive: true });
      await writeFile(path.join(out, relative), content);
    };
    return { out, add };
  }
  const verify = (f, out) => run(f.pkg, 'verify-personal-export.mjs', [out]);

  it('passes an export containing only approved and Next-generated files', async () => {
    const f = await fixture();
    const { out } = await exportFixture(f);
    const result = verify(f, out);
    assert.equal(result.status, 0, result.output);
  });

  const rejected = [
    ['an unapproved JSON artifact', 'fixture-customer-records.json', '{"name":"Fictional Person"}'],
    ['a stray script at the root', 'tracker.js', 'console.log(1)'],
    ['a PDF', 'docs/fixture-form.pdf', '%PDF-1.4 fictional'],
    ['a JSON file inside _next/static', '_next/static/FixtureBuild01/data.json', '{}'],
    ['a source map', '_next/static/chunks/main-0123abcd.js.map', '{}'],
    ['an RSC payload for an unapproved route', 'fixture.txt', 'payload'],
    ['an unapproved HTML route', 'seller-plan.html', '<html></html>'],
    ['an image outside reviewed assets', 'fixture.png', 'not really a png'],
    ['an API-shaped output', 'api/status', '{}'],
  ];
  for (const [name, relative, content] of rejected) {
    it(`rejects ${name}`, async () => {
      const f = await fixture();
      const { out, add } = await exportFixture(f);
      await add(relative, content);
      const result = verify(f, out);
      assert.equal(result.status, 1, result.output);
      assert.match(result.output, new RegExp(relative.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    });
  }

  it('rejects legacy-domain and commercial links in exported pages', async () => {
    const f = await fixture();
    const { out, add } = await exportFixture(f);
    await add('index.html', '<html><a href="https://tenant.sunsetpulse.app/">x</a><a href="/seller-plan">y</a></html>');
    const result = verify(f, out);
    assert.equal(result.status, 1, result.output);
    assert.match(result.output, /legacy sunsetpulse\.app destination found in index\.html/);
    assert.match(result.output, /commercial or API route destination found in index\.html/);
  });

  it('rejects an export missing an approved route or the not-found page', async () => {
    const f = await fixture();
    const { out } = await exportFixture(f);
    await rm(path.join(out, 'play', 'chess.html'));
    await rm(path.join(out, '404.html'));
    const result = verify(f, out);
    assert.equal(result.status, 1, result.output);
    assert.match(result.output, /Approved route missing from static export: \/play\/chess/);
    assert.match(result.output, /must include the generated not-found page/);
  });

  it('accepts a reviewed static asset only while its SHA-256 matches', async () => {
    const f = await fixture();
    const { out, add } = await exportFixture(f);
    const content = 'fictional reviewed icon bytes';
    await add('favicon.ico', content);
    await f.editAllowlist((data) => {
      data.approvedStaticAssets = [{ path: 'favicon.ico', sha256: createHash('sha256').update(content).digest('hex'), reviewNotes: 'fixture' }];
    });
    assert.equal(verify(f, out).status, 0);
    await add('favicon.ico', 'altered bytes');
    const changed = verify(f, out);
    assert.equal(changed.status, 1, changed.output);
    assert.match(changed.output, /Reviewed static asset changed since approval: favicon\.ico/);
  });
});
