'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function FaqPage() {
  const { data } = useCmsData();
  const [openFaqId, setOpenFaqId] = useState<string | null>(data.faqs[0]?.id ?? null);

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Frequently Asked Questions"
          subtitle="Clear answers regarding admissions, curriculum, residential boarding, and guardian policies."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Resources', href: '/resources' },
            { label: 'FAQ' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="bg-white border border-[#E5E7EB] rounded-md divide-y divide-[#E5E7EB]">
            {data.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F8FAF8] cursor-pointer"
                  >
                    <div>
                      <span className="text-[11px] font-medium text-[#14532D] block">
                        {faq.category}
                      </span>
                      <span className="text-[14.5px] font-semibold text-[#1F2937]">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-[13.5px] text-[#4B5563] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
