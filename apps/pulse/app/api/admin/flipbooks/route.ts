import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { isAuthResponse } from '@/lib/core/routeAuth';
import { requireMarketingCopyAccess } from '@/lib/marketing/marketingCopyAccess.server';
import { uploadSchema, publishSchema, publicationId, maxPageBytes } from '@/lib/flipbooks/contract';
import { listShares, publish, stagePage, unpublish, PublicationError } from '@/lib/flipbooks/store.server';

export const dynamic = 'force-dynamic';
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });

async function handle(request: NextRequest) {
  const access = await requireMarketingCopyAccess(request);
  if (isAuthResponse(access)) return access;
  const owner = access.mode === 'local' ? 'local-operator' : access.user?.id;
  if (!owner) return json({ message: 'An operator account is required.' }, 403);

  try {
    if (request.method === 'GET') return json(await listShares(owner));
    const origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== request.headers.get('host') ||
        request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
      return json({ message: 'Use the Sunset Pulse publishing screen.' }, 403);
    }
    const limit = request.method === 'PUT' ? maxPageBytes : 4096;
    const length = Number(request.headers.get('content-length'));
    if (!length || length > limit) return json({ message: 'The upload is too large or missing.' }, 413);
    const input = await request.json();
    if (request.method === 'PUT') {
      const { batch, page } = uploadSchema.parse(input);
      await stagePage(owner, batch, page);
      return json({ saved: page.number });
    }
    if (request.method === 'DELETE') {
      await unpublish(owner, publicationId.parse(input));
      return json({ removed: true });
    }
    return json(await publish(owner, publishSchema.parse(input)));
  } catch (error) {
    if (error instanceof PublicationError) return json({ message: error.message }, 409);
    if (error instanceof ZodError || error instanceof SyntaxError) return json({ message: 'Invalid Folio upload.' }, 400);
    return json({ message: 'Sharing storage is unavailable. Refresh before retrying.' }, 503);
  }
}

export { handle as GET, handle as PUT, handle as POST, handle as DELETE };
