import React from 'react';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PaceX Admin Console',
  description: 'Enterprise moderation, analytics, community & subscription dashboard for PaceX.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#090A0D] text-[#F5F7FA] antialiased">{children}</body>
    </html>
  );
}
