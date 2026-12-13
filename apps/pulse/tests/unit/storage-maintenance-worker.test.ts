import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({ inspect: vi.fn(), cleanup: vi.fn(), jobs: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase', () => ({ supabaseAdmin: {} }));
vi.mock('@/lib/storage/projectStorageMaintenance.mjs', () => ({ inspectProjectStorage: mocks.inspect }));
vi.mock('@/lib/scans/scanUpload.server', () => ({ reconcileScanUploadReservations: mocks.cleanup }));
vi.mock('@/lib/autonomous-workflows/durableScheduler.server', () => ({ processQueuedWorkflowJobs: mocks.jobs }));
import { GET } from '@/app/api/admin/scan-upload-maintenance/cron/route';

describe('scan-upload maintenance cron', () => {
  beforeEach(() => {
    vi.clearAllMocks(); vi.stubEnv('CRON_SECRET', 'fixture-secret');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    mocks.inspect.mockResolvedValue({ status: 'healthy', backgroundUploadsAllowed: true, reasons: [], metrics: null });
    mocks.cleanup.mockResolvedValue({ inspected: 2, removed: 1, failed: 0 });
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });
  const request = (secret?: string) => new NextRequest('http://localhost/api/admin/scan-upload-maintenance/cron', secret === undefined ? {} : { headers: { authorization: `Bearer ${secret}` } });

  it('returns 503 without touching storage when CRON_SECRET is not configured', async () => {
    vi.stubEnv('CRON_SECRET', '');
    expect((await GET(request('fixture-secret'))).status).toBe(503);
    expect(mocks.inspect).not.toHaveBeenCalled(); expect(mocks.cleanup).not.toHaveBeenCalled();
  });
  it.each([['absent', undefined], ['incorrect', 'wrong-secret']] as const)('rejects an %s bearer credential before inspecting or cleaning', async (_kind, secret) => {
    expect((await GET(request(secret))).status).toBe(401);
    expect(mocks.inspect).not.toHaveBeenCalled(); expect(mocks.cleanup).not.toHaveBeenCalled();
  });
  it('returns storage health and cleanup results without processing workflow jobs', async () => {
    const response = await GET(request('fixture-secret'));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ ok: true, storageMaintenance: { status: 'healthy' }, uploadCleanup: { removed: 1 } });
    expect(body).not.toHaveProperty('processed');
    expect(mocks.cleanup).toHaveBeenCalledWith(50);
    expect(mocks.jobs).not.toHaveBeenCalled();
    expect(console.warn).not.toHaveBeenCalled();
  });
  it.each(['blocked', 'unavailable'])('still reconciles upload reservations and warns when storage is %s', async (status) => {
    mocks.inspect.mockResolvedValue({ status, backgroundUploadsAllowed: false, reasons: ['capacity_unverified'], metrics: null });
    const response = await GET(request('fixture-secret'));
    expect(response.status).toBe(200);
    expect((await response.json()).storageMaintenance.status).toBe(status);
    expect(mocks.cleanup).toHaveBeenCalledOnce();
    expect(console.warn).toHaveBeenCalledWith('[STORAGE_MAINTENANCE]', expect.objectContaining({ status }));
  });
  it('returns 500 and skips cleanup when the storage provider throws', async () => {
    mocks.inspect.mockRejectedValue(new Error('storage provider offline'));
    const response = await GET(request('fixture-secret'));
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ ok: false, error: 'storage provider offline' });
    expect(mocks.cleanup).not.toHaveBeenCalled();
  });
  it('returns 500 when upload reconciliation fails', async () => {
    mocks.cleanup.mockRejectedValue(new Error('reservation reconcile failed'));
    const response = await GET(request('fixture-secret'));
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ ok: false, error: 'reservation reconcile failed' });
  });
});
