import { notFound } from 'next/navigation';
import SharedReader from '@/components/flipbook/SharedReader';
import { id } from '@/lib/flipbooks/contract';
import { findShare } from '@/lib/flipbooks/store.server';
import '@/components/flipbook/reader.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Shared flipbook | Sunset Pulse',
  description: 'Open an interactive publication shared through Sunset Pulse.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
};

export default async function Book({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!id.safeParse(token).success) notFound();
  const share = await findShare(token);
  if (!share) notFound();
  return <SharedReader key={share.revision} share={share} />;
}
