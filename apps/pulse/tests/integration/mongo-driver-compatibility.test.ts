import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { MongoClient, ObjectId } from 'mongodb';
import mongoose from 'mongoose';
import Lead from '@/models/Lead';
import { StripeWebhookEvent } from '@/models/StripeWebhookEvent';

// The existing runner provisions and removes this loopback-only tmpfs database.
// Never fall back to MONGODB_URI or a provider connection for acceptance tests.
let client: MongoClient | undefined;
beforeAll(async () => {
  const uri = process.env.PULSE_TEST_MONGO_URI || '';
  if (!/^mongodb:\/\/127\.0\.0\.1:\d+\/pulse_scan_acceptance$/.test(uri)) {
    throw new Error('Run npm run test:db:mongo for an isolated database');
  }
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([Lead.init(), StripeWebhookEvent.init()]);
});
afterAll(async () => {
  await Promise.all([client?.close(), mongoose.disconnect()]);
});

describe('MongoDB driver and application model compatibility', () => {
  it('preserves native ObjectId filters, projections and acknowledged mutations', async () => {
    const collection = client!.db().collection(`driver_fixture_${randomUUID().replaceAll('-', '')}`);
    const id = new ObjectId();
    await collection.insertOne({ _id: id, label: 'fixture', revision: 1, privateNote: 'not projected' });
    expect(await collection.findOne({ _id: new ObjectId(id.toHexString()) }, { projection: { label: 1 } }))
      .toEqual({ _id: id, label: 'fixture' });
    const updated = await collection.updateOne({ _id: id, revision: 1 }, { $inc: { revision: 1 } });
    expect(updated.modifiedCount).toBe(1);
    expect((await collection.updateOne({ _id: id, revision: 1 }, { $inc: { revision: 1 } })).modifiedCount).toBe(0);
    expect((await collection.deleteOne({ _id: id, revision: 2 })).deletedCount).toBe(1);
  });

  it('keeps lead consent defaults and BSON identifiers consistent across both clients', async () => {
    const property = new mongoose.Types.ObjectId();
    const lead = await Lead.create({
      name: 'Database acceptance fixture', email: `fixture-${randomUUID()}@example.test`, property,
    });
    const raw = await client!.db().collection(Lead.collection.name).findOne({ _id: new ObjectId(String(lead._id)) });
    expect(raw).toMatchObject({ marketingConsent: false, crossPlatformConsent: false, status: 'new' });
    expect(String(raw!.property)).toBe(String(property));
    const updated = await Lead.findOneAndUpdate(
      { _id: lead._id, status: 'new' }, { $set: { status: 'contacted' } }, { returnDocument: 'after' },
    ).lean();
    expect(updated?.status).toBe('contacted');
  });

  it('still rejects incomplete leads before persistence', async () => {
    await expect(Lead.create({ name: 'Invalid fixture' })).rejects.toMatchObject({ name: 'ValidationError' });
  });

  it('retains the webhook event uniqueness guard under concurrent duplicate delivery', async () => {
    const eventId = `evt_fixture_${randomUUID()}`;
    const input = { eventId, eventType: 'fixture.payment', livemode: false };
    const results = await Promise.allSettled([StripeWebhookEvent.create(input), StripeWebhookEvent.create(input)]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected') as PromiseRejectedResult;
    expect(rejected.reason).toMatchObject({ code: 11000 });
    expect(await StripeWebhookEvent.countDocuments({ eventId })).toBe(1);
  });
});
