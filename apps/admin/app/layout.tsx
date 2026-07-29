import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = { title: 'Hospital Admin' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="mn"><body>{children}</body></html>;
}
