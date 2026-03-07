import type { Metadata } from 'next';
import { Source_Serif_4, Noto_Serif_Thai } from 'next/font/google';
import './globals.css';

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-source-serif',
  display: 'swap',
});

const notoSerifThai = Noto_Serif_Thai({
  subsets: ['thai'],
  variable: '--font-noto-serif-thai',
  display: 'swap',
});

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const defaultOgImage = `${baseUrl}/api/og?title=The+Blogger&excerpt=Personal+blog+with+Next.js`;

export const metadata: Metadata = {
  title: 'The Blogger',
  description: 'Personal blog with Next.js',
  keywords: ['blog', 'nextjs', 'react'],
  authors: [{ name: 'P\' Jane' }],
  metadataBase: new URL(baseUrl),
  openGraph: {
    title: 'The Blogger',
    description: 'Personal blog with Next.js',
    type: 'website',
    images: [defaultOgImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Blogger',
    description: 'Personal blog with Next.js',
    images: [defaultOgImage],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={`${sourceSerif.variable} ${notoSerifThai.variable}`}>
      <body className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur border-b border-border">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
            <a href="/" className="text-2xl font-bold text-text-heading">
              The Blogger
            </a>
            <nav className="flex gap-6">
              <a href="/" className="text-text-muted hover:text-text">Home</a>
              <a href="/search" className="text-text-muted hover:text-text">Search</a>
            </nav>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
          {children}
        </main>

        <footer className="border-t border-border mt-16 py-8">
          <div className="max-w-4xl mx-auto px-4 text-center text-text-muted">
            <p>© {new Date().getFullYear()} The Blogger. Built with ❤️</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
