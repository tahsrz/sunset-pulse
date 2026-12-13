import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Commercial Pulse',
  description: 'Isolated commercial service for Sunset Pulse.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
