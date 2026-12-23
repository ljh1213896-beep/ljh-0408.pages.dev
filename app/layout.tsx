import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LJH — Spatial & Environmental Designer',
  description: 'LJH 环境、室内、空间与景观设计作品集。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head><link rel="icon" type="image/png" href="/brands/ljh-mark.png" /></head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
