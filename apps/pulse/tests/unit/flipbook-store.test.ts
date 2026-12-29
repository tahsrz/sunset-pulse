// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { findShare, listShares, publish, readPage, stagePage, unpublish } from '@/lib/flipbooks/store.server';
import { jpegPrefix } from '@/lib/flipbooks/contract';

vi.mock('server-only', () => ({}));

// Explicit opt-in, loopback only, with a unique disposable database.
const port = process.env.FOLIO_TEST_MONGO_PORT;
describe.skipIf(!port)('flipbook publication lifecycle with local MongoDB', () => {
  const database = 'folio_test_' + crypto.randomUUID().replaceAll('-', '');
  const owner = 'owner';
  let image: string;
  const batch = crypto.randomUUID();
  const first = { title: 'Sample', batch, days: 7 as const, count: 2 };

  beforeAll(async () => {
    if (!port || !/^\d{2,5}$/.test(port)) throw new Error('Invalid local test port');
    vi.stubEnv('MONGODB_URI', `mongodb://127.0.0.1:${port}/${database}`);
    const jpeg = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#fe9033' } }).jpeg().toBuffer();
    image = jpegPrefix + jpeg.toString('base64');
  });
  afterAll(async () => {
    if (mongoose.connection.db?.databaseName === database) await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
    vi.unstubAllEnvs();
  });

  it('commits whole revisions only and rejects cross-owner and stale mutations', async () => {
    const page = { number: 1, image, ratio: 1, links: [] };
    await stagePage(owner, batch, page);
    await expect(publish(owner, first)).rejects.toThrow('Incomplete');
    expect(await listShares(owner)).toEqual([]);
    await stagePage(owner, batch, { ...page, number: 2 });
    const old = await publish(owner, first);
    expect((await readPage(old.token, old.revision, 1, false))?.image).toBe(image);
    expect(await listShares('other')).toEqual([]);
    const key = { token: old.token, revision: old.revision };
    await expect(unpublish('other', key)).rejects.toThrow('changed');
    const replacement = crypto.randomUUID();
    await stagePage(owner, replacement, page);
    const current = await publish(owner, { ...first, count: 1, batch: replacement, replace: key });
    expect(current.token).toBe(old.token);
    expect(await readPage(old.token, old.revision, 1, true)).toBeNull();
    await expect(unpublish(owner, key)).rejects.toThrow('changed');
    await unpublish(owner, { token: current.token, revision: current.revision });
    expect(await findShare(old.token)).toBeNull();
    expect(await readPage(current.token, current.revision, 1, false)).toBeNull();
  });

  it('rejects expired links before the database TTL monitor runs', async () => {
    const id = crypto.randomUUID();
    await stagePage(owner, id, { number: 1, image, ratio: 1, links: [] });
    const share = await publish(owner, { ...first, batch: id, count: 1 });
    await mongoose.connection.db!.collection('folio_shares').updateOne({ token: share.token }, { $set: { expires: new Date(0) } });
    expect(await findShare(share.token)).toBeNull();
    expect(await readPage(share.token, share.revision, 1, false)).toBeNull();
    expect(await listShares(owner)).toEqual([]);
  });
});
