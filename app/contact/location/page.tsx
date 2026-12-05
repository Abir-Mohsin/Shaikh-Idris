'use client';

import React, { useState } from 'react';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function ContactLocationPage() {
  const { data } = useCmsData();
  const [selectedCampusIdx, setSelectedCampusIdx] = useState(0);
  const activeCampus = data.contactInfo.campuses[selectedCampusIdx] ?? data.contactInfo.campuses[0];

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Campus Locations"
          subtitle={`Select a ${data.contactInfo.institutionName} campus in Dhaka to view directions and map coordinates.`}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Contact', href: '/contact' },
            { label: 'Location' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.contactInfo.campuses.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedCampusIdx(idx)}
                className={`text-left p-5 bg-white border rounded-md transition-colors cursor-pointer ${
                  idx === selectedCampusIdx
                    ? 'border-[#14532D] ring-1 ring-[#14532D]'
                    : 'border-[#E5E7EB] hover:border-[#14532D]/60'
                }`}
              >
                <div className="text-[14.5px] font-semibold text-[#14532D]">{c.name}</div>
                <div className="text-[12.5px] text-[#4B5563] mt-1">{c.address}</div>
                <div className="text-[12px] text-[#6B7280] mt-2 tabular-nums">
                  {c.phone} · {c.hours}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 border border-[#E5E7EB] rounded-md overflow-hidden bg-white">
            <iframe
              title={`Map of ${activeCampus?.name}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                activeCampus?.mapQuery ?? 'Sector 11, Uttara, Dhaka'
              )}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-[420px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
