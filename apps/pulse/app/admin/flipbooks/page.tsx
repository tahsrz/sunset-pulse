import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getRequestHostFromHeaders } from '@/lib/core/routeAuth';
import { getVibeCmsAccess } from '@/lib/core/operator_access';
import Publisher from '@/components/flipbook/Publisher';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Share flipbooks | Sunset Pulse', robots: { index: false, follow: false } };

export default async function Flipbooks() {
  const access = await getVibeCmsAccess(getRequestHostFromHeaders(await headers()));
  if (!access.allowed) notFound();
  return <Publisher />;
}
