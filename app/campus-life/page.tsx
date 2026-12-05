'use client';

import React from 'react';
import Image from 'next/image';
import { useCmsData } from '@/lib/cms-store';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function CampusLifeFacilitiesPage() {
  const { data } = useCmsData();
  const publishedFacilities = data.facilities.filter((f) => f.status === 'Published');

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Campus Facilities"
          subtitle="Verified academic, residential, library, and prayer facilities maintained across our campuses."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Campus Life', href: '/campus-life' },
            { label: 'Facilities' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedFacilities.map((facility) => {
              const media = PUBLIC_MEDIA[facility.mediaKey] ?? PUBLIC_MEDIA.campus;
              return (
                <div
                  key={facility.id}
                  className="bg-white border border-[#E5E7EB] rounded-md overflow-hidden"
                >
                  <div className="relative aspect-[4/3] bg-[#F2F7F4] border-b border-[#E5E7EB]">
                    <Image
                      src={media.src}
                      alt={facility.title}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="p-5">
                    <div className="text-[11.5px] font-medium text-[#14532D]">
                      {facility.category}
                    </div>
                    <h2 className="mt-1 text-[16px] font-semibold text-[#1F2937]">
                      {facility.title}
                    </h2>
                    <p className="mt-1.5 text-[13px] text-[#4B5563] leading-relaxed">
                      {facility.description}
                    </p>
                    <div className="mt-3 text-[12px] text-[#6B7280] tabular-nums">
                      {facility.capacityNote}
                    </div>
                  </div>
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
