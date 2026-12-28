import 'server-only';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import sharp from 'sharp';
import type { z } from 'zod';
import connectDB from '@/lib/core/database';
import type { BookPage } from '@/lib/flipbook';
import { jpegPrefix, maxExportBytes, type publishSchema, type publicationId, type Publication } from './contract';

type Published = Omit<Publication, 'updated' | 'expires'> & { owner: string; updated: Date; expires: Date | null };
type StoredPage = { owner: string; batch: string; number: number; revision: string | null;
  page: BookPage; thumbnail: string; bytes: number; maxTarget: number; purgeAt: Date | null };
export class PublicationError extends Error {}

async function collections() {
  if (!process.env.MONGODB_URI) throw new Error('Missing publication storage');
  await connectDB();
  const db = mongoose.connection.db!;
  return { books: db.collection<Published>('folio_shares'), pages: db.collection<StoredPage>('folio_pages') };
}

async function createIndexes() {
  const { books, pages } = await collections();
  await Promise.all([
    books.createIndex({ token: 1 }, { unique: true }),
    books.createIndex({ owner: 1, updated: -1 }),
    books.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    pages.createIndex({ owner: 1, batch: 1, number: 1 }, { unique: true }),
    pages.createIndex({ revision: 1, number: 1 }),
    pages.createIndex({ purgeAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
}
let ready: Promise<void> | undefined;
async function initialize() {
  ready ??= createIndexes().catch(error => { ready = undefined; throw error; });
  await ready;
}

const active = () => ({ $or: [{ expires: null }, { expires: { $gt: new Date() } }] });
function summary(book: Published): Publication {
  return { token: book.token, revision: book.revision, title: book.title, count: book.count,
    updated: book.updated.toISOString(), expires: book.expires?.toISOString() ?? null };
}

export async function listShares(owner: string) {
  const { books } = await collections();
  return (await books.find({ owner, ...active() }).sort({ updated: -1 }).toArray()).map(summary);
}

export async function stagePage(owner: string, batch: string, page: BookPage) {
  const bytes = Buffer.from(page.image.slice(jpegPrefix.length), 'base64');
  if (jpegPrefix + bytes.toString('base64') !== page.image) throw new PublicationError('Invalid image encoding.');
  const image = sharp(bytes, { limitInputPixels: 4_100_000 });
  const info = await image.metadata().catch(() => null);
  if (!info || info.format !== 'jpeg' || info.width > 2001 || info.height > 2001 ||
      Math.abs(info.width - info.height * page.ratio) > 1 + page.ratio) {
    throw new PublicationError('The page must contain a Folio JPEG.');
  }
  const thumb = await image.resize({ width: 220, height: 220, fit: 'inside' }).jpeg().toBuffer()
    .catch(() => { throw new PublicationError('Cannot read the page image.'); });
  await initialize();
  const { pages } = await collections();
  await pages.insertOne({
    owner, batch, number: page.number, revision: null, page, thumbnail: jpegPrefix + thumb.toString('base64'),
    bytes: Buffer.byteLength(JSON.stringify(page)),
    maxTarget: Math.max(0, ...page.links.map(link => typeof link.target === 'number' ? link.target : 0)),
    purgeAt: new Date(Date.now() + 3600_000),
  });
}

export async function publish(owner: string, input: z.infer<typeof publishSchema>) {
  await initialize();
  const { books, pages } = await collections();
  const { count, title, replace, days, batch } = input;
  const pending = { owner, batch, revision: null, number: { $lte: count }, purgeAt: { $gt: new Date() } };
  const rows = await pages.find(pending, { projection: { number: 1, bytes: 1, maxTarget: 1 } }).toArray();
  // Unique page numbers from 1..count and a complete batch are required before switching the link.
  if (rows.length !== count || rows.some(p => p.maxTarget > count) ||
      rows.reduce((sum, row) => sum + row.bytes, 0) > maxExportBytes) {
    throw new PublicationError('Incomplete or oversized flipbook. Try importing it again.');
  }
  const revision = randomUUID();
  const expires = days ? new Date(Date.now() + days * 86400_000) : null;
  const book = { token: replace?.token ?? randomUUID(), owner, revision, title, count, updated: new Date(), expires };
  const claim = await pages.updateMany(pending, { $set: { revision, purgeAt: expires } });
  if (claim.modifiedCount !== count) {
    await pages.deleteMany({ owner, revision });
    throw new PublicationError('This upload has expired or was already published.');
  }
  if (replace) {
    const swapped = await books.replaceOne({ owner, ...replace, ...active() }, book);
    if (!swapped.matchedCount) {
      await pages.deleteMany({ owner, revision });
      throw new PublicationError('This link has changed. Refresh and select the latest version.');
    }
    await pages.deleteMany({ owner, revision: replace.revision });
  } else {
    await books.insertOne(book);
  }
  return summary(book);
}

export async function unpublish(owner: string, key: z.infer<typeof publicationId>) {
  const { books, pages } = await collections();
  const result = await books.deleteOne({ owner, ...key });
  if (!result.deletedCount) throw new PublicationError('This link has changed. Refresh and try again.');
  await pages.deleteMany({ owner, revision: key.revision });
}

export async function findShare(token: string) {
  const { books } = await collections();
  const book = await books.findOne({ token, ...active() });
  return book ? summary(book) : null;
}

export async function readPage(token: string, revision: string, number: number, thumbnail: boolean) {
  const book = await findShare(token);
  if (!book || book.revision !== revision || number > book.count) return null;
  const { pages } = await collections();
  const row = await pages.findOne({ revision, number },
    { projection: thumbnail ? { thumbnail: 1, 'page.ratio': 1 } : { page: 1 } });
  if (!row) return null;
  return thumbnail ? { number, ratio: row.page.ratio, image: row.thumbnail, links: [] } : row.page;
}
