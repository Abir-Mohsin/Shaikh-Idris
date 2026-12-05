'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCmsData } from '@/lib/cms-store';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';

export default function AcademicsProgramsPage() {
  const { data } = useCmsData();
  const publishedPrograms = data.programs.filter((p) => p.status === 'Published');

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Education Programs"
          subtitle="Structured Islamic and integrated academic tracks from foundational Nazera and Deeniyat to Hifz, Kitab, and Arabic."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Academics', href: '/academics' },
            { label: 'Education Programs' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedPrograms.map((program) => {
              const media = PUBLIC_MEDIA[program.mediaKey] ?? PUBLIC_MEDIA.campus;
              return (
                <article
                  key={program.id}
                  className="bg-white border border-[#E5E7EB] rounded-md overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <Link
                      href={`/academics/programs/${program.slug}`}
                      className="block relative aspect-[16/10] bg-[#F2F7F4] border-b border-[#E5E7EB]"
                    >
                      <Image
                        src={media.src}
                        alt={program.name}
                        fill
                        referrerPolicy="no-referrer"
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </Link>
                    <div className="p-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="text-[16.5px] font-semibold text-[#1F2937]">
                          <Link
                            href={`/academics/programs/${program.slug}`}
                            className="hover:text-[#14532D] transition-colors"
                          >
                            {program.name}
                          </Link>
                        </h2>
                        <span dir="rtl" className="font-arabic text-[13px] text-[#6B7280]">
                          {program.arabicTitle}
                        </span>
                      </div>
                      <p className="mt-2 text-[13.5px] text-[#4B5563] leading-relaxed">
                        {program.shortDescription}
                      </p>
                      <dl className="mt-4 pt-3 border-t border-[#E5E7EB] space-y-1.5 text-[12.5px]">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#6B7280]">Duration</dt>
                          <dd className="text-[#1F2937] font-medium">{program.duration}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#6B7280]">Medium</dt>
                          <dd className="text-[#1F2937]">{program.medium}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 border-t border-[#E5E7EB] flex items-center justify-between">
                    <Link
                      href={`/academics/programs/${program.slug}`}
                      className="text-[13px] font-medium text-[#14532D] hover:underline"
                    >
                      Program Details
                    </Link>
                    <Link
                      href="/admission"
                      className="text-[12.5px] text-[#4B5563] hover:text-[#14532D]"
                    >
                      Apply
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
