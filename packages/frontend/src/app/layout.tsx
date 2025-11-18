import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Generic Scheduling Optimizer Kit',
  description: 'A flexible scheduling optimizer with resources, time slots, and constraints',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen flex flex-col">
          <header className="bg-primary-600 text-white shadow-lg">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <Link href="/" className="text-2xl font-bold">
                  GSOK
                </Link>
                <nav className="flex gap-6">
                  <Link href="/" className="hover:text-primary-200 transition-colors">
                    Home
                  </Link>
                  <Link href="/scenarios" className="hover:text-primary-200 transition-colors">
                    Scenarios
                  </Link>
                  <Link href="/resources" className="hover:text-primary-200 transition-colors">
                    Resources
                  </Link>
                </nav>
              </div>
            </div>
          </header>

          <main className="flex-1 container mx-auto px-4 py-8">
            {children}
          </main>

          <footer className="bg-gray-800 text-gray-300 py-6">
            <div className="container mx-auto px-4 text-center">
              <p>Generic Scheduling Optimizer Kit - Built with Next.js, Fastify & TypeScript</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
