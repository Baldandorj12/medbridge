import type { Metadata } from 'next';
import './globals.css';
import { Disclaimer } from '../components/Disclaimer';

export const metadata: Metadata = {
  title: 'Шанхайн эмнэлгийн туслах',
  description: 'Зовиур цуглуулах, эмнэлгийн чиглүүлэг өгөх MVP',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn">
      <body>
        <main className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-white shadow-sm">
          <div className="flex-1">{children}</div>
          <Disclaimer />
        </main>
      </body>
    </html>
  );
}
