import { z } from 'zod';
import { webLink } from '../flipbook';

export const maxExportBytes = 128_000_000;
export const maxPageBytes = 4_000_000;
export const jpegPrefix = 'data:image/jpeg;base64,';
export const id = z.string().uuid();
const pageNumber = z.number().int().min(1).max(500);
const fraction = z.number().min(0).max(1);
const link = z.object({
  left: fraction, top: fraction, width: fraction.positive(), height: fraction.positive(),
  icon: z.boolean().optional(),
  target: z.union([pageNumber, z.string().min(1).max(4096).refine(value => Boolean(webLink(value)))]),
}).strict().refine(v => v.left + v.width <= 1.000001 && v.top + v.height <= 1.000001);

export const pageSchema = z.object({
  number: pageNumber, ratio: z.number().min(0.02).max(50),
  image: z.string().max(maxPageBytes).startsWith(jpegPrefix + '/9j/'),
  links: z.array(link).max(500),
}).strict();
export const uploadSchema = z.object({ batch: id, page: pageSchema }).strict();
export const publicationId = z.object({ token: id, revision: id }).strict();
export const publishSchema = z.object({
  batch: id, count: pageNumber, title: z.string().trim().min(1).max(120),
  days: z.union([z.literal(7), z.literal(30), z.literal(90), z.literal(365), z.literal(0)]),
  replace: publicationId.optional(),
}).strict();

export type Publication = z.infer<typeof publicationId> & {
  title: string; count: number; updated: string; expires: string | null;
};
export type FolioExport = { name: string; pages: z.infer<typeof pageSchema>[] };

// Read the existing offline Folio format as text. Never insert its markup into the DOM.
export function parseExport(text: string): FolioExport {
  const marker = '<script type="application/json" id="book">';
  const start = text.indexOf(marker);
  const end = text.indexOf('</script>', start + marker.length);
  if (start < 0 || end < 0 || text.length > maxExportBytes) throw new Error('Choose an HTML file exported by Folio.');
  const result = z.object({
    name: z.string().max(512), pages: z.array(pageSchema).min(1).max(500),
  }).strict().safeParse(JSON.parse(text.slice(start + marker.length, end)));
  if (!result.success) throw new Error('Unsupported Folio file. Check the page sizes and links, then export again.');
  const { pages } = result.data;
  pages.forEach((page, i) => {
    if (page.number !== i + 1 || page.links.some(l => typeof l.target === 'number' && l.target > pages.length)) {
      throw new Error('The page order or a page link is invalid.');
    }
    if (new Blob([JSON.stringify(page)]).size > maxPageBytes - 128) {
      throw new Error(`Page ${page.number} is too large. Reduce image detail and export again.`);
    }
  });
  return result.data;
}
