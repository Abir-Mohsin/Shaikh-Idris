'use client';

import React from 'react';
import Image from 'next/image';
import { useCmsData } from '@/lib/cms-store';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function AboutOverviewPage() {
  const { data } = useCmsData();

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title={`About ${data.contactInfo.institutionName}`}
          subtitle="Institutional overview, educational philosophy, and historical foundation."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'About', href: '/about' },
            { label: 'Overview' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-[24px] font-semibold text-[#1F2937]">
                Institutional Overview &amp; History
              </h2>
              <p className="text-[14.5px] text-[#374151] leading-[1.7]">
                {data.about.overview}
              </p>
              <p className="text-[14.5px] text-[#374151] leading-[1.7]">
                {data.about.philosophy}
              </p>
              <div className="pt-4 border-t border-[#E5E7EB]">
                <h3 className="text-[16px] font-semibold text-[#1F2937]">Institutional History</h3>
                <p className="mt-2 text-[14px] text-[#4B5563] leading-[1.7]">
                  {data.about.history}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] border border-[#E5E7EB] rounded-md overflow-hidden bg-white">
                <Image
                  src={PUBLIC_MEDIA.library.src}
                  alt={PUBLIC_MEDIA.library.alt}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>
              <p className="mt-2 text-[12px] text-[#6B7280]">{PUBLIC_MEDIA.library.caption}</p>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
