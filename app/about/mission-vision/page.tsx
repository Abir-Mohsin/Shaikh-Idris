'use client';

import React from 'react';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function MissionVisionPage() {
  const { data } = useCmsData();

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Mission & Vision"
          subtitle="Our guiding educational purpose, values, and long-term scholarly commitment."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'About', href: '/about' },
            { label: 'Mission & Vision' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 sm:p-8 border border-[#E5E7EB] rounded-md bg-white">
              <h2 className="text-[18px] font-semibold text-[#14532D]">Our Mission</h2>
              <p className="mt-3 text-[14.5px] text-[#374151] leading-[1.7]">
                {data.about.mission}
              </p>
            </div>
            <div className="p-6 sm:p-8 border border-[#E5E7EB] rounded-md bg-white">
              <h2 className="text-[18px] font-semibold text-[#14532D]">Our Vision</h2>
              <p className="mt-3 text-[14.5px] text-[#374151] leading-[1.7]">
                {data.about.vision}
              </p>
            </div>
          </div>

          <div className="mt-8 bg-white border border-[#E5E7EB] rounded-md p-6 sm:p-8">
            <h2 className="text-[17px] font-semibold text-[#1F2937]">Educational Philosophy</h2>
            <p className="mt-3 text-[14.5px] text-[#4B5563] leading-[1.7]">
              {data.about.philosophy}
            </p>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
