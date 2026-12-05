import React from 'react';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <PageHeader
          title="Terms & Conditions"
          subtitle="Institutional guidelines governing public portal usage, admissions, and academic conduct."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Terms & Conditions' }]}
        />
        <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-[14.5px] text-[#374151] leading-[1.75]">
          <div className="bg-white border border-[#E5E7EB] rounded-md p-6 sm:p-8 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#1F2937]">
              1. Admission Submissions
            </h2>
            <p>
              Submission of an online admission form initiates assessment scheduling and does not
              constitute final enrollment until placement evaluation, document verification, and
              fee settlement are completed.
            </p>
            <h2 className="text-[18px] font-semibold text-[#1F2937] pt-2">
              2. Official Institutional Circulars
            </h2>
            <p>
              Academic schedules, examination dates, and fee policies published on the Notice Board
              supersede informal communications. Guardians are encouraged to verify updates on the
              official Resources page.
            </p>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
