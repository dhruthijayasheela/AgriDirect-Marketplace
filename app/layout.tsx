import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AgriDirect — Farm to buyer, directly',
  description: 'A direct farm marketplace with live bidding and a multilingual farmer assistant.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
