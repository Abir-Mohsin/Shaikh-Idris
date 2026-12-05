import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Mahadush Shaikh Idris Al-Islami — Institutional ERP & LMS Portal',
  description:
    'Integrated Madrasa ERP, LMS, Double-Entry Accounting, Hifz Management, and Multi-Portal Ecosystem for Mahadush Shaikh Idris Al-Islami.',
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="portal-shell min-h-screen bg-[#F6F8F7] text-[#0F172A]">
      {children}
    </div>
  );
}
