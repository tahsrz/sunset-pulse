import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

const mocks = vi.hoisted(() => ({ connect: vi.fn(), create: vi.fn(), authorize: vi.fn() }));
vi.mock('@/lib/core/database', () => ({ default: mocks.connect }));
vi.mock('@/models/ViralAsset', () => ({ default: { create: mocks.create } }));
vi.mock('@/lib/core/routeAuth', () => ({
  requireOperatorRouteAccess: mocks.authorize,
  isAuthResponse: (value: unknown) => value instanceof Response,
}));
import { POST } from '@/app/api/admin/library/route';

const request = (body: Record<string, unknown>) => new NextRequest('http://localhost/api/admin/library', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
});
const input = { name: 'Fixture asset', path: '/videos/fixture.mp4' };

describe('library asset creation schema compatibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.authorize.mockResolvedValue({ userId: 'fixture-operator' });
    mocks.connect.mockResolvedValue(undefined);
    mocks.create.mockResolvedValue({ _id: 'fixture-asset', ...input });
  });

  it.each(['STICKER', 'BACKGROUND', 'VIDEO'])('accepts the persisted %s type and preserves trimming', async (type) => {
    const response = await POST(request({ ...input, type: ` ${type} ` }));
    expect(response.status).toBe(201);
    expect(mocks.create).toHaveBeenCalledWith({ ...input, type });
  });

  it('retains the model default when the optional type is omitted', async () => {
    expect((await POST(request(input))).status).toBe(201);
    expect(mocks.create).toHaveBeenCalledWith(input);
  });

  it.each(['IMAGE', '', 'video', 7])('rejects unsupported type %s before attempting persistence', async (type) => {
    expect((await POST(request({ ...input, type }))).status).toBe(400);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('retains the operator access check before database work', async () => {
    mocks.authorize.mockResolvedValue(NextResponse.json({ error: 'Forbidden' }, { status: 403 }));
    expect((await POST(request({ ...input, type: 'VIDEO' }))).status).toBe(403);
    expect(mocks.connect).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
  });
});
