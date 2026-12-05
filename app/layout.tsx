
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { SiteDataProvider } from '@/lib/cms-store';
import './globals.css';

const inter = localFont({
  src: './fonts/inter-latin.woff2',
  variable: '--font-inter',
  weight: '100 900',
  display: 'swap',
});

const notoSansBengali = localFont({
  src: './fonts/noto-sans-bengali.woff2',
  variable: '--font-bengali',
  weight: '100 900',
  display: 'swap',
});

const notoNaskhArabic = localFont({
  src: './fonts/noto-naskh-arabic.woff2',
  variable: '--font-arabic',
  weight: '400 700',
  display: 'swap',
});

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
      className={`${inter.variable} ${notoSansBengali.variable} ${notoNaskhArabic.variable}`}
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
