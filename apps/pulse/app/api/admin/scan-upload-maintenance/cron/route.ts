import { NextRequest, NextResponse } from 'next/server';
import { reconcileScanUploadReservations } from '@/lib/scans/scanUpload.server';
import { supabaseAdmin } from '@/lib/supabase';
import { inspectProjectStorage } from '@/lib/storage/projectStorageMaintenance.mjs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return NextResponse.json({ ok: false, error: 'Scan maintenance worker is not configured.' }, { status: 503 });
  if (request.headers.get('authorization') !== `Bearer ${cronSecret}`) return NextResponse.json({ ok: false, error: 'Unauthorized.' }, { status: 401 });

  try {
    const storageMaintenance = await inspectProjectStorage(supabaseAdmin);
    if (storageMaintenance.status !== 'healthy') console.warn('[STORAGE_MAINTENANCE]', {
      status: storageMaintenance.status,
      reasons: storageMaintenance.reasons,
      chargedBytes: storageMaintenance.metrics?.chargedBytes,
      databaseBytes: storageMaintenance.metrics?.databaseBytes,
    });
    const uploadCleanup = await reconcileScanUploadReservations(50);
    return NextResponse.json({ ok: true, storageMaintenance, uploadCleanup });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Unable to reconcile scan uploads.' }, { status: 500 });
  }
}
