'use client';

import React from 'react';
import Link from 'next/link';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function ContactInformationPage() {
  const { data } = useCmsData();

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Contact Information"
          subtitle="Central administration details, telephone lines, office hours, and campus branch directory."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Contact', href: '/contact' },
            { label: 'Contact Information' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="flex flex-wrap items-center justify-end gap-3 mb-6">
            <Link
              href="/contact/location"
              className="px-4 py-2 text-[13px] font-medium text-[#14532D] bg-white border border-[#E5E7EB] hover:border-[#14532D] rounded-[5px] transition-colors"
            >
              View Campus Map
            </Link>
            <Link
              href="/contact/form"
              className="px-4 py-2 text-[13px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px] transition-colors"
            >
              Open Contact Form
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-md p-6 space-y-4">
              <h3 className="text-[17px] font-semibold text-[#1F2937] pb-3 border-b border-[#E5E7EB]">
                Central Administration Office
              </h3>
              <div>
                <div className="text-[12px] text-[#6B7280]">Address</div>
                <div className="mt-1 text-[14px] text-[#1F2937]">
                  {data.contactInfo.mainAddress}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#6B7280]">Telephone</div>
                <div className="mt-1 text-[14px] font-medium text-[#14532D] tabular-nums">
                  {data.contactInfo.phone}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#6B7280]">Official Email</div>
                <div className="mt-1 text-[14px] text-[#1F2937]">
                  {data.contactInfo.email}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#6B7280]">Office Hours</div>
                <div className="mt-1 text-[14px] text-[#1F2937] tabular-nums">
                  {data.contactInfo.officeHours}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-md p-6">
              <h3 className="text-[17px] font-semibold text-[#1F2937] pb-3 border-b border-[#E5E7EB]">
                Campus Directory (Dhaka)
              </h3>
              <div className="mt-3 divide-y divide-[#E5E7EB]">
                {data.contactInfo.campuses.map((c) => (
                  <div key={c.name} className="py-4 first:pt-2 last:pb-1">
                    <div className="text-[15px] font-semibold text-[#14532D]">{c.name}</div>
                    <div className="text-[13.5px] text-[#1F2937] mt-1">{c.address}</div>
                    <div className="text-[12.5px] text-[#6B7280] mt-1 tabular-nums">
                      {c.phone} · {c.hours}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
