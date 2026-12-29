import { NextRequest, NextResponse } from 'next/server';

const maintenanceHtml = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Temporarily unavailable</title></head>
  <body style="margin:0;background:#07121b;color:#eaf2f3;font:16px/1.6 system-ui,sans-serif;display:grid;min-height:100vh;place-items:center">
    <main style="max-width:34rem;padding:2rem;text-align:center">
      <p style="color:#66d1bd;font-size:.8rem;font-weight:700;letter-spacing:.16em">SUNSET PULSE</p>
      <h1>Temporarily unavailable</h1>
      <p>This service is not accepting requests right now. Please check back later.</p>
    </main>
  </body>
</html>`;

function isCommercialServiceEnabled() {
  if (process.env.PULSE_DEPLOYMENT_ROLE !== 'commercial-isolated') return false;
  if (process.env.PULSE_COMMERCIAL_ACCESS_MODE !== 'enabled') return false;
  if (process.env.NODE_ENV === 'production' && process.env.PULSE_COMMERCIAL_PRODUCTION_APPROVED !== 'true') return false;
  return true;
}

export function middleware(request: NextRequest) {
  if (isCommercialServiceEnabled()) return NextResponse.next();

  const headers = new Headers({
    'cache-control': 'no-store, max-age=0',
    'x-robots-tag': 'noindex, nofollow',
  });

  if (request.nextUrl.pathname.startsWith('/api/')) {
    headers.set('content-type', 'application/json; charset=utf-8');
    return new NextResponse(JSON.stringify({ ok: false, error: 'Service is in maintenance mode.' }), {
      status: 503,
      headers,
    });
  }

  headers.set('content-type', 'text/html; charset=utf-8');
  return new NextResponse(maintenanceHtml, { status: 503, headers });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
