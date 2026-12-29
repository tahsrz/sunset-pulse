import { sellerConsultationHttp } from '@/lib/scheduling/sellerConsultationHttp.server';
import { isPublicSellerIntakeEnabled } from '@/lib/marketing/publicSellerIntake.server';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const POST = (request: Request) => isPublicSellerIntakeEnabled()
  ? sellerConsultationHttp(request,'availability')
  : Response.json({ error: 'Seller booking is temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
