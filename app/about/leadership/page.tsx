'use client';

import React from 'react';
import Image from 'next/image';
import { useCmsData } from '@/lib/cms-store';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function LeadershipPage() {
  const { data } = useCmsData();

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Institutional Leadership"
          subtitle="Messages and governance guidance from the Mudir and senior academic leadership."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'About', href: '/about' },
            { label: 'Leadership' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="space-y-6">
            {data.leadership.map((leader) => (
              <div
                key={leader.id}
                className="bg-white border border-[#E5E7EB] rounded-md p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
              >
                <div className="md:col-span-4 lg:col-span-3">
                  <div className="relative aspect-[3/4] max-w-[240px] border border-[#E5E7EB] rounded-[4px] overflow-hidden bg-[#F2F7F4]">
                    <Image
                      src={leader.photoUrl || PUBLIC_MEDIA[leader.mediaKey].src}
                      alt={leader.name}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover object-top"
                      sizes="240px"
                    />
                  </div>
                </div>
                <div className="md:col-span-8 lg:col-span-9 space-y-3">
                  <div>
                    <h2 className="text-[20px] font-semibold text-[#1F2937]">{leader.name}</h2>
                    <div className="text-[13px] text-[#6B7280] font-bengali">
                      {leader.nameBengali}
                    </div>
                    <div className="text-[13.5px] font-medium text-[#14532D] mt-1">
                      {leader.designation} · {leader.qualifications}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#E5E7EB] space-y-3 text-[14.5px] text-[#374151] leading-[1.7] whitespace-pre-line">
                    {leader.fullMessage}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
