import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { id } from '@/lib/flipbooks/contract';
import { readPage } from '@/lib/flipbooks/store.server';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const paramsSchema = z.object({ token: id, revision: id, page: z.string().regex(/^[1-9]\d{0,2}$/) });

export async function GET(request: NextRequest, context: {
  params: Promise<{ token: string; revision: string; page: string }>;
}) {
  const parsed = paramsSchema.safeParse(await context.params);
  if (parsed.success) {
    const { token, revision, page } = parsed.data;
    const result = await readPage(token, revision, Number(page), request.nextUrl.searchParams.get('thumb') === '1');
    if (result) return NextResponse.json(result, { headers });
  }
  return new Response(null, { status: 404, headers });
}
