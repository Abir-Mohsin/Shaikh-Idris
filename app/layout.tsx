
import type { Metadata } from 'next';
import { SiteDataProvider } from '@/lib/cms-store';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mahadush Shaikh Idris Al-Islami — Islamic Education & Modern Academic Excellence',
  description:
    'Official institutional website and Madrasa Management System for Mahadush Shaikh Idris Al-Islami, offering Nurani, Nazera, Hifz, and Madani Nesab programs.',
  openGraph: {
    title: 'Mahadush Shaikh Idris Al-Islami — Islamic Education & Modern Academic Excellence',
    description:
      'Official institutional website for Mahadush Shaikh Idris Al-Islami, Dhaka, Bangladesh.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mahadush Shaikh Idris Al-Islami',
    description:
      'Building a generation grounded in Islamic values, knowledge, and responsible leadership.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      style={{
        '--font-inter': 'Arial, Helvetica, sans-serif',
        '--font-bengali': '"Noto Sans Bengali", "Nirmala UI", sans-serif',
        '--font-arabic': '"Noto Naskh Arabic", "Traditional Arabic", serif',
      } as React.CSSProperties}
    >
      <body
        suppressHydrationWarning
        className="bg-[#F8FAF8] text-[#1F2937] antialiased"
      >
        <SiteDataProvider>{children}</SiteDataProvider>
      </body>
    </html>
  );
}
