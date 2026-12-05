import type { Metadata } from 'next';
import { Inter, Noto_Sans_Bengali, Noto_Naskh_Arabic } from 'next/font/google';
import { SiteDataProvider } from '@/lib/cms-store';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-bengali',
  display: 'swap',
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoSansBengali.variable} ${notoNaskhArabic.variable}`}
    >
      <body suppressHydrationWarning className="bg-[#F8FAF8] text-[#1F2937] antialiased">
        <SiteDataProvider>{children}</SiteDataProvider>
      </body>
    </html>
  );
}
