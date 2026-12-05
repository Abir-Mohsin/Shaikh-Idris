'use client';

import React from 'react';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function ResidentialLifePage() {
  const { data } = useCmsData();
  const { routine, supervisionParagraph1, supervisionParagraph2 } = data.residentialLife;

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Residential Life"
          subtitle="Supervised Darul Iqamah boarding routine cultivating punctuality, brotherhood, and focused study."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Campus Life', href: '/campus-life' },
            { label: 'Residential Life' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-md divide-y divide-[#E5E7EB]">
              {routine.map((slot) => (
                <div
                  key={slot.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13.5px]"
                >
                  <span className="font-semibold text-[#14532D] tabular-nums whitespace-nowrap">
                    {slot.time}
                  </span>
                  <span className="text-[#1F2937]">{slot.activity}</span>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-md p-6 space-y-3">
              <h2 className="text-[16px] font-semibold text-[#1F2937]">
                Supervision &amp; Welfare Standards
              </h2>
              <p className="text-[13.5px] text-[#4B5563] leading-relaxed">
                {supervisionParagraph1}
              </p>
              <p className="text-[13.5px] text-[#4B5563] leading-relaxed">
                {supervisionParagraph2}
              </p>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
