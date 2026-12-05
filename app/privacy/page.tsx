import React from 'react';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <PageHeader
          title="Privacy Policy"
          subtitle="How Mahadush Shaikh Idris Al-Islami safeguards student, guardian, and applicant information."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]}
        />
        <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-[14.5px] text-[#374151] leading-[1.75]">
          <div className="bg-white border border-[#E5E7EB] rounded-md p-6 sm:p-8 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#1F2937]">
              1. Information Collection &amp; Purpose
            </h2>
            <p>
              Mahadush Shaikh Idris Al-Islami collects applicant, student, and guardian information solely for
              academic admission assessment, student enrollment, guardian communication, and
              institutional administration.
            </p>
            <h2 className="text-[18px] font-semibold text-[#1F2937] pt-2">
              2. Public Data Separation
            </h2>
            <p>
              Private financial records, personal guardian contact details, and internal academic
              logs are restricted to authorized personnel within the Madrasa Management System and
              are never exposed on public web pages.
            </p>
            <h2 className="text-[18px] font-semibold text-[#1F2937] pt-2">
              3. Published Academic Results
            </h2>
            <p>
              Public result searches return only approved examination summaries matched to
              authorized Student IDs without displaying private residential or financial data.
            </p>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
