import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({ inspect: vi.fn(), cleanup: vi.fn(), jobs: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase', () => ({ supabaseAdmin: {} }));
vi.mock('@/lib/storage/projectStorageMaintenance.mjs', () => ({ inspectProjectStorage: mocks.inspect }));
vi.mock('@/lib/scans/scanUpload.server', () => ({ reconcileScanUploadReservations: mocks.cleanup }));
vi.mock('@/lib/autonomous-workflows/durableScheduler.server', () => ({ processQueuedWorkflowJobs: mocks.jobs }));
import { GET } from '@/app/api/admin/automations/hotlist-email/worker/route';

describe('hotlist-email workflow job worker', () => {
  beforeEach(() => {
    vi.clearAllMocks(); vi.stubEnv('CRON_SECRET', 'fixture-secret');
    mocks.jobs.mockResolvedValue({ processed: 1, results: [{ status: 'sent' }] });
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });
  const request = (secret?: string) => new NextRequest('http://localhost/api/admin/automations/hotlist-email/worker', secret === undefined ? {} : { headers: { authorization: `Bearer ${secret}` } });

  it('returns 503 without processing jobs when CRON_SECRET is not configured', async () => {
    vi.stubEnv('CRON_SECRET', '');
    expect((await GET(request('fixture-secret'))).status).toBe(503);
    expect(mocks.jobs).not.toHaveBeenCalled();
  });
  it.each([['absent', undefined], ['incorrect', 'wrong-secret']] as const)('rejects an %s bearer credential before processing jobs', async (_kind, secret) => {
    expect((await GET(request(secret))).status).toBe(401);
    expect(mocks.jobs).not.toHaveBeenCalled();
  });
  it('processes queued workflow jobs and no longer performs scan/storage maintenance', async () => {
    const response = await GET(request('fixture-secret'));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ ok: true, processed: 1, results: [{ status: 'sent' }] });
    expect(body).not.toHaveProperty('storageMaintenance');
    expect(body).not.toHaveProperty('uploadCleanup');
    expect(mocks.jobs).toHaveBeenCalledOnce();
    expect(mocks.inspect).not.toHaveBeenCalled(); expect(mocks.cleanup).not.toHaveBeenCalled();
  });
  it('returns 500 when the job scheduler fails', async () => {
    mocks.jobs.mockRejectedValue(new Error('scheduler database unavailable'));
    const response = await GET(request('fixture-secret'));
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ ok: false, error: 'scheduler database unavailable' });
  });
});
