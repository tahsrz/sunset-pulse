// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { updateSession } from '@/utils/supabase/middleware';
import { pageAtStop, pageFromHash, spread } from '@/lib/flipbook';
import { parseExport, uploadSchema } from '@/lib/flipbooks/contract';
import { GET, PUT, POST, DELETE } from '@/app/api/admin/flipbooks/route';

const { currentUser, storage } = vi.hoisted(() => ({ currentUser: vi.fn(), storage: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/core/getSessionUser', () => ({ getSessionUser: currentUser }));
vi.mock('@/lib/flipbooks/store.server', () => ({
  PublicationError: class extends Error {}, listShares: storage, publish: storage, stagePage: storage, unpublish: storage,
}));

const link = { left: .1, top: .2, width: .5, height: .3, target: 'https://example.org/' };
const page = { number: 1, image: 'data:image/jpeg;base64,/9j/AA==', ratio: .8, links: [link] };
const html = (value: unknown) => '<script type="application/json" id="book">' +
  JSON.stringify({ name: 'Sample.pdf', pages: [value] }) + '</script><script>throw new Error()</script>';

describe('client page links', () => {
  it('keeps the requested page on a phone and opens its spread on desktop', () => {
    const page = pageFromHash('#page/13', 16);
    expect(spread(page, 16, false)).toEqual({ first: 12, last: 13 });
    expect(spread(page, 16, true)).toEqual({ first: 13, last: 13 });
  });
  it('opens the cover for a missing, malformed or superseded page', () => {
    for (const hash of ['', '#page/0', '#page/3abc', '#page/3.5', '#page/-4', '#page/12']) {
      expect(pageFromHash(hash, 8)).toBe(1);
    }
  });
  it('visits each sheet once, including both kinds of last spread', () => {
    for (const count of [1, 2, 15, 16]) {
      for (const single of [true, false]) {
        const lastStop = single ? count - 1 : Math.floor(count / 2);
        let next = 1;
        for (let stop = 0; stop <= lastStop; stop++) {
          const range = spread(pageAtStop(stop, single), count, single);
          expect(range.first).toBe(next);
          next = range.last + 1;
        }
        expect(next).toBe(count + 1);
      }
    }
  });
});

describe('Folio sharing format', () => {
  it('reads the embedded data only and keeps link geometry', () => {
    expect(parseExport(html(page)).pages[0]).toEqual(page);
    expect(() => parseExport('<html>not a book</html>')).toThrow();
    expect(() => parseExport(html({ ...page, number: 2 }))).toThrow();
    expect(() => parseExport(html({ ...page, links: [{ ...link, target: 2 }] }))).toThrow();
  });
  it.each(['javascript:alert(1)', 'data:text/html,test', '/local/file', 'file:///x'])('rejects %s', target => {
    const unsafe = { ...page, links: [{ ...link, target }] };
    expect(() => parseExport(html(unsafe))).toThrow();
    expect(uploadSchema.safeParse({ batch: crypto.randomUUID(), page: unsafe }).success).toBe(false);
  });
  it('rejects overlays outside the page and non-JPEG data', () => {
    expect(() => parseExport(html({ ...page, links: [{ ...link, width: .95 }] }))).toThrow();
    expect(() => parseExport(html({ ...page, image: 'https://example.org/p.png' }))).toThrow();
  });
});

describe('publishing authority', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('E2E_OPERATOR_ACCESS', 'true');
    vi.stubEnv('VIBE_CMS_PUBLIC_WRITE_WIP', 'true');
    vi.stubEnv('OPERATOR_EMAIL', 'operator@example.org');
    currentUser.mockReset();
    storage.mockReset().mockResolvedValue([]);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('returns signed-out publishers to the fixed admin path after login', async () => {
    vi.stubEnv('NEXT_PUBLIC_MOCK_MODE', 'false');
    const url = 'https://www.sunsetpulse.app/admin/flipbooks?next=/elsewhere';
    const response = await updateSession(new NextRequest(url), undefined);
    expect(response.status).toBe(307);
    const location = new URL(response.headers.get('location')!);
    expect(location.pathname).toBe('/login');
    expect(location.searchParams.get('next')).toBe('/admin/flipbooks');
  });

  function request(method: string, origin = 'https://localhost') {
    return new NextRequest('https://localhost/api/admin/flipbooks', {
      method,
      headers: { host: 'localhost', origin, 'content-type': 'application/json', 'content-length': '2' },
      body: method === 'GET' ? undefined : '{}',
    });
  }

  it.each(['anonymous', 'consumer', 'realtor'])('denies %s before storage', async role => {
    currentUser.mockResolvedValue(role === 'anonymous' ? null :
      { userId: 'case', user: { role, email: 'visitor@example.org' }, role });
    for (const [method, handler] of Object.entries({ GET, PUT, POST, DELETE })) {
      expect((await handler(request(method))).status).toBe(403);
    }
    expect(storage).not.toHaveBeenCalled();
  });
  it.each(['operator', 'admin'])('scopes reads to %s and validates writes', async role => {
    currentUser.mockResolvedValue({ userId: 'case', user: { role }, role });
    expect((await GET(request('GET'))).status).toBe(200);
    expect(storage).toHaveBeenCalledWith('case');
    expect((await PUT(request('PUT', 'https://example.org'))).status).toBe(403);
    expect((await PUT(request('PUT'))).status).toBe(400);
    expect(storage).toHaveBeenCalledTimes(1);
  });
});
