'use client';

import React from 'react';
import Link from 'next/link';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { ContactForm, PageHeader } from '@/components/public/PublicShared';

export default function ContactFormPage() {
  const { data } = useCmsData();

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Contact Form"
          subtitle={`Send an official inquiry directly to the ${data.contactInfo.institutionName} administrative office.`}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Contact', href: '/contact' },
            { label: 'Contact Form' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-md p-6 space-y-4">
              <h2 className="text-[16px] font-semibold text-[#1F2937] pb-3 border-b border-[#E5E7EB]">
                Direct Assistance
              </h2>
              <div>
                <div className="text-[12px] text-[#6B7280]">Telephone</div>
                <div className="mt-1 text-[14px] font-medium text-[#14532D] tabular-nums">
                  {data.contactInfo.phone}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#6B7280]">Official Email</div>
                <div className="mt-1 text-[14px] text-[#1F2937] break-all">
                  {data.contactInfo.email}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#6B7280]">Office Hours</div>
                <div className="mt-1 text-[13.5px] text-[#1F2937] tabular-nums">
                  {data.contactInfo.officeHours}
                </div>
              </div>
              <div className="pt-3 border-t border-[#E5E7EB] flex flex-col gap-2 text-[13px]">
                <Link href="/contact" className="text-[#14532D] font-medium hover:underline">
                  View Campus Directory
                </Link>
                <Link href="/contact/location" className="text-[#14532D] font-medium hover:underline">
                  View Campus Locations &amp; Map
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
