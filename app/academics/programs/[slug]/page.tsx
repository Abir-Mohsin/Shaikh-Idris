'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Download, Eye, FileText } from 'lucide-react';
import { useCmsData } from '@/lib/cms-store';
import { CmsDownloadItem } from '@/lib/cms-types';
import { triggerPdfDownload } from '@/lib/pdf-utils';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import {
  PageHeader,
  PdfPreviewModal,
  SectionHeading,
} from '@/components/public/PublicShared';

export default function ProgramDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const { data } = useCmsData();
  const [previewSyllabus, setPreviewSyllabus] = useState<CmsDownloadItem | null>(null);

  const publishedPrograms = data.programs.filter((p) => p.status === 'Published');
  const program =
    publishedPrograms.find((p) => p.slug === slug) ??
    data.programs.find((p) => p.slug === slug);

  const matchingSyllabi = program
    ? data.downloads.filter(
        (d) =>
          d.status === 'Published' &&
          d.category === 'Syllabus' &&
          d.programSlug === program.slug
      )
    : [];

  const programSyllabi: CmsDownloadItem[] =
    matchingSyllabi.length > 0
      ? matchingSyllabi
      : program
        ? [
            {
              id: `dl-auto-${program.slug}`,
              title: `${program.name} Official Curriculum & Syllabus`,
              category: 'Syllabus',
              programSlug: program.slug,
              fileName: `${program.slug}_syllabus.pdf`,
              fileSize: '420 KB (PDF)',
              updatedAt: '2026-11-22',
              summary: program.shortDescription,
              status: 'Published',
            },
          ]
        : [];

  if (!program) {
    return (
      <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
        <PublicHeader />
        <main className="flex-1">
          <PageHeader
            title="Program Not Found"
            subtitle="The requested academic program could not be located."
            breadcrumbs={[
              { label: 'Home', href: '/' },
              { label: 'Academics', href: '/academics' },
              { label: 'Program Details' },
            ]}
          />
          <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="bg-white border border-[#E5E7EB] rounded-md p-8 max-w-xl">
              <p className="text-[14px] text-[#4B5563]">
                Please return to the Education Programs directory to view all currently offered courses.
              </p>
              <Link
                href="/academics"
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px]"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Education Programs
              </Link>
            </div>
          </section>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const media = PUBLIC_MEDIA[program.mediaKey] ?? PUBLIC_MEDIA.campus;
  const otherPrograms = publishedPrograms.filter((p) => p.slug !== program.slug);

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title={program.name}
          subtitle={program.shortDescription}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Academics', href: '/academics' },
            { label: 'Education Programs', href: '/academics' },
            { label: program.name },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Program Overview & Academic Details */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white border border-[#E5E7EB] rounded-md p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                  <div>
                    <p className="text-[12px] font-medium text-[#14532D]">Program Overview</p>
                    <h2 className="mt-1 text-[22px] font-semibold text-[#1F2937]">
                      {program.name}
                    </h2>
                  </div>
                  <span dir="rtl" className="font-arabic text-[20px] text-[#14532D]">
                    {program.arabicTitle}
                  </span>
                </div>

                <p className="text-[15px] text-[#374151] leading-[1.75]">
                  {program.fullDescription}
                </p>

                <dl className="pt-4 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
                  <div className="p-4 bg-[#F8FAF8] border border-[#E5E7EB] rounded-[5px]">
                    <dt className="text-[12px] text-[#6B7280]">Program Duration</dt>
                    <dd className="mt-1 font-semibold text-[#1F2937]">{program.duration}</dd>
                  </div>
                  <div className="p-4 bg-[#F8FAF8] border border-[#E5E7EB] rounded-[5px]">
                    <dt className="text-[12px] text-[#6B7280]">Medium of Instruction</dt>
                    <dd className="mt-1 font-semibold text-[#1F2937]">{program.medium}</dd>
                  </div>
                  <div className="p-4 bg-[#F8FAF8] border border-[#E5E7EB] rounded-[5px] sm:col-span-2">
                    <dt className="text-[12px] text-[#6B7280]">Eligibility &amp; Entry Criteria</dt>
                    <dd className="mt-1 text-[#1F2937] leading-relaxed">{program.eligibility}</dd>
                  </div>
                  <div className="p-4 bg-[#F8FAF8] border border-[#E5E7EB] rounded-[5px] sm:col-span-2">
                    <dt className="text-[12px] text-[#6B7280]">Class Schedule &amp; Timings</dt>
                    <dd className="mt-1 text-[#1F2937] leading-relaxed">{program.schedule}</dd>
                  </div>
                </dl>

                <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href="/academics"
                    className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-[#1F2937] bg-white border border-[#E5E7EB] hover:border-[#14532D] rounded-[5px] transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    All Education Programs
                  </Link>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/contact/form"
                      className="px-4 py-2 text-[13px] font-medium text-[#14532D] bg-white border border-[#E5E7EB] hover:border-[#14532D] rounded-[5px] transition-colors"
                    >
                      Inquire About Program
                    </Link>
                    <Link
                      href="/admission"
                      className="px-5 py-2 text-[13px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px] transition-colors"
                    >
                      Apply for Admission
                    </Link>
                  </div>
                </div>
              </div>

              {/* Dedicated Program Syllabus Card (PDF View + Download) */}
              <div className="bg-white border border-[#E5E7EB] rounded-md p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5E7EB]">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-[#14532D] shrink-0" aria-hidden="true" />
                    <div>
                      <h3 className="text-[16.5px] font-semibold text-[#1F2937]">
                        Program Syllabus (PDF)
                      </h3>
                      <p className="text-[12.5px] text-[#6B7280]">
                        View the full curriculum outline online or download the official PDF syllabus.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/resources/downloads"
                    className="text-[12.5px] font-medium text-[#14532D] hover:underline whitespace-nowrap"
                  >
                    All Downloads
                  </Link>
                </div>

                <div className="divide-y divide-[#E5E7EB]">
                  {programSyllabi.map((syl) => (
                    <div
                      key={syl.id}
                      className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-[11.5px] text-[#6B7280] tabular-nums">
                          Updated {syl.updatedAt} · {syl.fileSize}
                        </div>
                        <div className="mt-0.5 text-[14.5px] font-semibold text-[#1F2937]">
                          {syl.title}
                        </div>
                        <p className="mt-1 text-[13px] text-[#4B5563] leading-relaxed">
                          {syl.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewSyllabus(syl)}
                          className="px-3.5 py-2 text-[13px] font-medium text-[#14532D] bg-white border border-[#E5E7EB] hover:border-[#14532D] rounded-[5px] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                          <span>View PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerPdfDownload(syl, program)}
                          className="px-4 py-2 text-[13px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Sidebar: Media & Quick Links */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#E5E7EB] rounded-md overflow-hidden">
                <div className="relative aspect-[4/3] bg-[#F2F7F4]">
                  <Image
                    src={media.src}
                    alt={program.name}
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
                <div className="p-4 border-t border-[#E5E7EB] text-[12px] text-[#6B7280]">
                  {media.caption}
                </div>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-md p-6">
                <h3 className="text-[15px] font-semibold text-[#1F2937] pb-3 border-b border-[#E5E7EB]">
                  Explore Other Programs
                </h3>
                <ul className="mt-3 divide-y divide-[#E5E7EB]">
                  {otherPrograms.map((other) => (
                    <li key={other.id}>
                      <Link
                        href={`/academics/programs/${other.slug}`}
                        className="py-3 flex items-center justify-between gap-3 text-[13.5px] text-[#1F2937] hover:text-[#14532D] transition-colors"
                      >
                        <div>
                          <div className="font-medium">{other.name}</div>
                          <div className="text-[12px] text-[#6B7280]">{other.duration}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#6B7280] shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Related Academic Links */}
          <div className="mt-12 pt-8 border-t border-[#E5E7EB]">
            <SectionHeading
              kicker="Academic Resources"
              title="Next Steps for Prospective Students"
            />
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              <Link
                href="/academics/calendar"
                className="bg-white border border-[#E5E7EB] hover:border-[#14532D] rounded-md p-5 transition-colors block"
              >
                <div className="text-[12px] font-medium text-[#14532D]">Session Dates</div>
                <div className="mt-1 text-[15.5px] font-semibold text-[#1F2937]">
                  Academic Calendar
                </div>
                <p className="mt-1.5 text-[13px] text-[#4B5563]">
                  View Hijri and Gregorian term dates, examination windows, and holidays.
                </p>
              </Link>
              <Link
                href="/admission"
                className="bg-white border border-[#E5E7EB] hover:border-[#14532D] rounded-md p-5 transition-colors block"
              >
                <div className="text-[12px] font-medium text-[#14532D]">Enrollment</div>
                <div className="mt-1 text-[15.5px] font-semibold text-[#1F2937]">
                  Admission Portal
                </div>
                <p className="mt-1.5 text-[13px] text-[#4B5563]">
                  Review admission eligibility, required documents, and submit an online application.
                </p>
              </Link>
              <Link
                href="/resources/downloads"
                className="bg-white border border-[#E5E7EB] hover:border-[#14532D] rounded-md p-5 transition-colors block"
              >
                <div className="text-[12px] font-medium text-[#14532D]">Documents</div>
                <div className="mt-1 text-[15.5px] font-semibold text-[#1F2937]">
                  Prospectus, Syllabus &amp; Forms
                </div>
                <p className="mt-1.5 text-[13px] text-[#4B5563]">
                  Download the institutional prospectus, program syllabi, and printable admission guides.
                </p>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />

      <PdfPreviewModal
        item={previewSyllabus}
        program={program}
        onClose={() => setPreviewSyllabus(null)}
      />
    </div>
  );
}
