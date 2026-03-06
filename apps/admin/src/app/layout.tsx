import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Admin - The Blogger',
  description: 'Blog Admin Panel',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body className="min-h-screen bg-bg">{children}</body>
    </html>
  );
}
