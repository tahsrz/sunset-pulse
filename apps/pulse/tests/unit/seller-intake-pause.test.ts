import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextRequest } from 'next/server';

// PULSE_PUBLIC_SELLER_INTAKE_ENABLED is a default-closed commercial pause. Every public
// seller path (page, request, measurement, booking, guided lookup) must, while closed,
// return before any database/provider work, stay non-cacheable, and show no capture or
// booking UI. Only the exact string 'true' opens it.

const leaf = vi.hoisted(() => ({
  from: vi.fn(), rpc: vi.fn(),
  rate: vi.fn(), tenant: vi.fn(), save: vi.fn(), offer: vi.fn(), consultation: vi.fn(),
  savedFacts: vi.fn(), exampleFacts: vi.fn(), example: vi.fn(), introduction: vi.fn(),
  cartridges: vi.fn(), guides: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('NOT_FOUND'); } }));
vi.mock('@/lib/supabase', () => ({ supabaseAdmin: { from: leaf.from, rpc: leaf.rpc } }));
vi.mock('@/lib/core/publicApiRateLimit', () => ({ applyPublicApiRateLimit: leaf.rate }));
vi.mock('@/lib/sites/siteData', () => ({ getTenantSite: leaf.tenant }));
vi.mock('@/lib/marketing/sellerLeadIntake.server', () => ({ saveSellerPlanLead: leaf.save }));
vi.mock('@/lib/scheduling/sellerConsultationAuthority.server', () => ({ createSellerBookingOffer: leaf.offer }));
vi.mock('@/lib/scheduling/sellerConsultationHttp.server', () => ({ sellerConsultationHttp: leaf.consultation }));
vi.mock('@/lib/marketing/homeFactsLookup.server', () => ({ lookupSavedHomeFacts: leaf.savedFacts, lookupExampleHomeFacts: leaf.exampleFacts }));
vi.mock('@/lib/marketing/sellerExamples.server', () => ({ getPublishedSellerExample: leaf.example }));
vi.mock('@/lib/marketing/sellerIntroduction.server', () => ({ getPublishedSellerIntroduction: leaf.introduction }));
vi.mock('@/lib/ai/brain/pulse_query', () => ({ listPulseCartridges: leaf.cartridges }));
vi.mock('@/lib/marketing/neighborhoodGuides.server', () => ({ listPublishedNeighborhoodGuides: leaf.guides }));
// Capture/booking UI is replaced by markers so the test can see whether it is rendered.
vi.mock('@/components/lead-capture/SellerPlanRequestForm', () => ({ default: () => React.createElement('form', { 'data-marker': 'seller-request-form' }) }));
vi.mock('@/components/lead-capture/SellerAddressDraft', () => ({ default: () => React.createElement('div', { 'data-marker': 'seller-address-draft' }) }));
vi.mock('@/components/lead-capture/SellerOfferMeasurement', () => ({ SellerOfferMeasurement: () => React.createElement('div', { 'data-marker': 'seller-measurement' }) }));
vi.mock('@/components/marketing/SellerPlanSample', () => ({
  SellerPlanSample: () => React.createElement('div', { 'data-marker': 'seller-sample' }),
  PricingReviewCard: () => React.createElement('div', { 'data-marker': 'pricing-review-card' }),
}));
vi.mock('@/components/lead-capture/journey/GuidedJourneyPrototype', () => ({ default: () => React.createElement('div', { 'data-marker': 'guided-journey' }) }));
vi.mock('@/components/lead-capture/journey/GuidedSellerRequestForm', () => ({ default: () => React.createElement('form', { 'data-marker': 'guided-request-form' }) }));

import { isPublicSellerIntakeEnabled } from '@/lib/marketing/publicSellerIntake.server';
import * as leadMagnets from '@/app/api/lead-magnets/route';
import * as offerEvents from '@/app/api/seller-offer-events/route';
import * as availability from '@/app/api/seller-consultations/availability/route';
import * as reservations from '@/app/api/seller-consultations/reservations/route';
import * as propertyLookup from '@/app/api/seller-plan/preview/property-lookup/route';
import * as sellerPage from '@/app/seller-plan/page';
import * as previewPage from '@/app/seller-plan/preview/page';
import * as startPage from '@/app/seller-plan/start/page';
import sitemap from '@/app/sitemap';

const FLAG = 'PULSE_PUBLIC_SELLER_INTAKE_ENABLED';
const closedStates = [['absent', undefined], ['false', 'false'], ['uppercase TRUE', 'TRUE'], ['1', '1'], ['yes', 'yes']] as const;
const providerLeaves = [leaf.from, leaf.rpc, leaf.rate, leaf.tenant, leaf.save, leaf.offer, leaf.consultation, leaf.savedFacts, leaf.exampleFacts];

const leadRequest = () => new Request('https://sunsetpulse.app/api/lead-magnets', {
  method: 'POST',
  headers: { host: 'sunsetpulse.app', origin: 'https://sunsetpulse.app', 'content-type': 'application/json' },
  body: JSON.stringify({ name: 'Fictional Seller', email: 'fixture@example.invalid' }),
});
const offerRequest = () => new NextRequest('https://sunsetpulse.app/api/seller-offer-events', {
  method: 'POST',
  headers: { host: 'sunsetpulse.app', origin: 'https://sunsetpulse.app', 'content-type': 'application/json' },
  body: JSON.stringify({ consent: true, visitId: '6f1c2c1e-6d7a-4c39-9f5e-0b0d9a5f2a11', type: 'visit', campaign: null }),
});
const bookingRequest = (kind: string) => new Request(`https://sunsetpulse.app/api/seller-consultations/${kind}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ capability: 'fixture' }),
});
const lookupRequest = () => new Request('http://localhost:3000/api/seller-plan/preview/property-lookup', {
  method: 'POST', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, body: JSON.stringify({ query: '100 Example Lane' }),
});
const renderSellerPage = async () => renderToStaticMarkup(await sellerPage.default({ searchParams: Promise.resolve({}) }));
const routes = [
  ['seller request (lead-magnets)', () => leadMagnets.POST(leadRequest())],
  ['seller measurement (seller-offer-events)', () => offerEvents.POST(offerRequest())],
  ['booking availability', () => availability.POST(bookingRequest('availability'))],
  ['booking reservation', () => reservations.POST(bookingRequest('reservations'))],
  ['guided property lookup', () => propertyLookup.POST(lookupRequest())],
] as const;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('KELLER_WESTLAKE_AGENT_SITE', 'taz');
  vi.stubEnv('SELLER_GUIDED_INTAKE_ENABLED', 'true');
  vi.stubEnv('NODE_ENV', 'development');
  leaf.rate.mockResolvedValue(Response.json({ limited: true }, { status: 429 }));
  leaf.consultation.mockResolvedValue(Response.json({ delegated: true }));
  leaf.savedFacts.mockResolvedValue({ status: 'not_found' });
  leaf.exampleFacts.mockReturnValue({ status: 'not_found' });
  leaf.example.mockReturnValue(null);
  leaf.introduction.mockReturnValue({ phone: '+1 555 0100' });
  leaf.cartridges.mockReturnValue([]);
  leaf.guides.mockReturnValue([]);
});
afterEach(() => vi.unstubAllEnvs());

describe('intake switch', () => {
  it.each(closedStates)('is closed when the flag is %s', (_label, value) => {
    vi.stubEnv(FLAG, value);
    expect(isPublicSellerIntakeEnabled()).toBe(false);
  });
  it('opens only for the exact string "true"', () => {
    vi.stubEnv(FLAG, 'true');
    expect(isPublicSellerIntakeEnabled()).toBe(true);
  });
  it('every gated page and route is rendered per request, never prerendered', () => {
    for (const module of [leadMagnets, offerEvents, availability, reservations, propertyLookup, sellerPage, previewPage, startPage]) {
      expect((module as { dynamic?: string }).dynamic).toBe('force-dynamic');
    }
  });
});

describe.each(closedStates)('closed (flag %s)', (_label, value) => {
  beforeEach(() => vi.stubEnv(FLAG, value));

  it.each(routes)('%s returns a non-cacheable refusal before any DB/provider work', async (_name, call) => {
    const response = await call();
    expect([404, 503]).toContain(response.status);
    expect(response.headers.get('cache-control')).toMatch(/no-store/);
    for (const mock of providerLeaves) expect(mock).not.toHaveBeenCalled();
  });

  it('seller page shows the pause notice with no capture, booking, or measurement UI', async () => {
    const html = await renderSellerPage();
    expect(html).toContain('Seller requests are temporarily paused');
    expect(html).not.toMatch(/<form|data-marker|tel:|seller-plan\/start|Request a Conversation/);
    expect(leaf.example).not.toHaveBeenCalled(); expect(leaf.introduction).not.toHaveBeenCalled();
  });

  it('guided start and preview pages are not found even when their own flags allow them', () => {
    expect(() => previewPage.default()).toThrow('NOT_FOUND');
    return expect(startPage.default({ searchParams: Promise.resolve({}) })).rejects.toThrow('NOT_FOUND');
  });

  it('sitemap omits the seller page', () => {
    expect(sitemap().map((entry) => entry.url)).not.toContain('https://sunsetpulse.app/seller-plan');
  });
});

describe('open (flag "true")', () => {
  beforeEach(() => vi.stubEnv(FLAG, 'true'));

  it('seller request proceeds past the pause to the shared rate limiter', async () => {
    expect((await leadMagnets.POST(leadRequest())).status).toBe(429);
    expect(leaf.rate).toHaveBeenCalledOnce();
  });
  it('seller measurement proceeds past the pause to the shared rate limiter', async () => {
    expect((await offerEvents.POST(offerRequest())).status).toBe(429);
    expect(leaf.rate).toHaveBeenCalledOnce();
  });
  it.each([['availability', availability], ['reservations', reservations]] as const)('booking %s delegates to the consultation handler', async (kind, module) => {
    expect(await (await module.POST(bookingRequest(kind))).json()).toEqual({ delegated: true });
    expect(leaf.consultation).toHaveBeenCalledWith(expect.any(Request), kind === 'availability' ? 'availability' : 'reservation');
  });
  it('guided property lookup reaches the saved-facts reader in development', async () => {
    await propertyLookup.POST(lookupRequest());
    expect(leaf.savedFacts).toHaveBeenCalled();
  });
  it('seller page renders the request form, measurement, and guided entry', async () => {
    const html = await renderSellerPage();
    expect(html).toContain('data-marker="seller-request-form"');
    expect(html).toContain('data-marker="seller-measurement"');
    expect(html).toContain('/seller-plan/start');
    expect(html).not.toContain('temporarily paused');
  });
  it('guided start and preview pages render', async () => {
    expect(renderToStaticMarkup(previewPage.default())).toContain('guided-journey');
    expect(renderToStaticMarkup(await startPage.default({ searchParams: Promise.resolve({}) }))).toContain('guided-request-form');
  });
  it('sitemap lists the seller page', () => {
    expect(sitemap().map((entry) => entry.url)).toContain('https://sunsetpulse.app/seller-plan');
  });
});
