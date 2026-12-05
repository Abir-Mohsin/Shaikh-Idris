'use client';

import React from 'react';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function AcademicCalendarPage() {
  const { data } = useCmsData();

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Academic Calendar"
          subtitle="Key institutional academic dates aligned with Hijri and Gregorian terms."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Academics', href: '/academics' },
            { label: 'Academic Calendar' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="overflow-x-auto bg-white border border-[#E5E7EB] rounded-md">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAF8] border-b border-[#E5E7EB] text-[12px] text-[#6B7280]">
                  <th className="py-3 px-4 font-medium">Gregorian Dates</th>
                  <th className="py-3 px-4 font-medium">Hijri Reference</th>
                  <th className="py-3 px-4 font-medium">Academic Milestone</th>
                  <th className="py-3 px-4 font-medium text-right">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] text-[13px]">
                {data.calendar.map((cal) => (
                  <tr key={cal.id} className="hover:bg-[#F8FAF8]">
                    <td className="py-3.5 px-4 tabular-nums font-medium text-[#1F2937] whitespace-nowrap">
                      {cal.dateRange}
                    </td>
                    <td className="py-3.5 px-4 text-[#6B7280] whitespace-nowrap">
                      {cal.hijriReference}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#1F2937]">{cal.eventTitle}</div>
                      <div className="text-[12px] text-[#6B7280] font-bengali">
                        {cal.eventTitleBengali}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-[#14532D] font-medium">
                      {cal.category}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
