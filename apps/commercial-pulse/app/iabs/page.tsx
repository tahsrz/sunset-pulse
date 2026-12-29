import type { Metadata } from 'next';
import IABSDisclosure from '@/components/IABSDisclosure';

export const metadata: Metadata = {
  title: 'IABS | Information About Brokerage Services',
  description: 'Texas Real Estate Commission mandatory disclosure regarding brokerage services.',
};

export default function IABSPage() {
  return (
    <main className="min-h-screen bg-slate-900 px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <header className="mb-12 text-center text-white">
          <h1 className="mb-4 text-4xl font-black uppercase italic tracking-tighter">Brokerage Disclosure</h1>
          <p className="text-sm text-slate-300">Texas Real Estate Commission · IABS 1-2</p>
        </header>
        <IABSDisclosure />
      </div>
    </main>
  );
}
