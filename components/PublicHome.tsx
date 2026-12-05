'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCmsData } from '@/lib/cms-store';
import { CmsNotice } from '@/lib/cms-types';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { HeroNoticeBoard, HeroSlider } from '@/components/public/HeroSlider';
import {
  ContactForm,
  NoticeDetailModal,
  SectionHeading,
} from '@/components/public/PublicShared';

export function PublicHome() {
  const { data } = useCmsData();
  const [selectedNotice, setSelectedNotice] = useState<CmsNotice | null>(null);

  const leader = data.leadership[0];

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        {/* Section 01 — Full-Screen Hero Slider with Desktop Right-Anchored Notice Board */}
        <HeroSlider
          slides={data.heroSlides}
          notices={data.notices}
          modalOpen={Boolean(selectedNotice)}
          onSelectNotice={setSelectedNotice}
        />

        {/* Mobile & Tablet Notice Board — Positioned directly below Hero */}
        {data.notices.length > 0 && (
          <section
            aria-label="Notice Board"
            className="lg:hidden bg-[#F2F7F4] border-b border-[#E5E7EB] px-4 sm:px-6 py-7"
          >
            <div className="max-w-xl mx-auto">
              <HeroNoticeBoard
                notices={data.notices}
                modalOpen={Boolean(selectedNotice)}
                onSelectNotice={setSelectedNotice}
                variant="section"
              />
            </div>
          </section>
        )}

        {/* Section 02 — About the Institution */}
        <section className="bg-white border-b border-[#E5E7EB]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <p className="text-[12px] font-medium text-[#14532D]">About the Institution</p>
                  <h2 className="mt-1 text-[26px] sm:text-[30px] font-semibold text-[#1F2937] tracking-[-0.015em]">
                    About {data.contactInfo.institutionName}
                  </h2>
                  <p className="mt-4 text-[14.5px] text-[#374151] leading-[1.7] text-justify">
                    {data.about.overview}
                  </p>
                  <p className="mt-3 text-[14px] text-[#4B5563] leading-[1.7] text-justify">
                    {data.about.philosophy}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#E5E7EB]">
                    <div>
                      <h3 className="text-[13px] font-semibold text-[#14532D]">Mission</h3>
                      <p className="mt-1 text-[13px] text-[#4B5563] leading-relaxed text-justify">
                        {data.about.mission}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-[13px] font-semibold text-[#14532D]">Vision</h3>
                      <p className="mt-1 text-[13px] text-[#4B5563] leading-relaxed text-justify">
                        {data.about.vision}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7">
                  <Link
                    href="/about"
                    className="inline-block px-4 py-2 text-[13px] font-medium text-[#14532D] bg-white border border-[#E5E7EB] hover:border-[#14532D] rounded-[5px] transition-colors"
                  >
                    Learn More
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <div className="relative flex-1 min-h-[300px] border border-[#E5E7EB] rounded-md overflow-hidden bg-white">
                  <Image
                    src={PUBLIC_MEDIA.campus.src}
                    alt={PUBLIC_MEDIA.campus.alt}
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                <p className="mt-2 text-[12px] text-[#6B7280]">
                  {PUBLIC_MEDIA.campus.caption}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 03 — Why Choose Institution */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <SectionHeading title={`Why Choose ${data.contactInfo.institutionName}`} />

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {data.about.whyChoose.map((item, idx) => (
              <div
                key={item.id}
                className="group relative bg-white border border-[#E5E7EB] hover:border-[#14532D]/50 rounded-md pt-10 pb-6 px-6 text-center transition-colors"
              >
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-white border border-[#E5E7EB] ring-4 ring-[#F8FAF8] shadow-xs flex items-center justify-center text-[19px] font-semibold text-[#14532D] tabular-nums leading-none group-hover:bg-[#14532D] group-hover:text-white group-hover:border-[#14532D] transition-colors">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <h3 className="text-[15.5px] font-semibold text-[#1F2937]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13.5px] text-[#4B5563] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 04 — Message from Leadership */}
        {leader && (
          <section className="bg-white border-y border-[#E5E7EB]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
              <div className="bg-[#F8FAF8] border border-[#E5E7EB] rounded-md p-6 sm:p-10">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-4 lg:col-span-3">
                    <div className="relative aspect-[3/4] max-w-[260px] mx-auto md:mx-0 border border-[#E5E7EB] rounded-[4px] overflow-hidden bg-[#F2F7F4]">
                      <Image
                        src={leader.photoUrl || PUBLIC_MEDIA[leader.mediaKey].src}
                        alt={leader.name}
                        fill
                        referrerPolicy="no-referrer"
                        className="object-cover object-top"
                        sizes="260px"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-8 lg:col-span-9 space-y-4">
                    <p className="text-[12px] font-medium text-[#14532D]">
                      Message from Leadership
                    </p>
                    <blockquote className="text-[17px] sm:text-[19px] text-[#1F2937] leading-[1.65] font-normal text-justify">
                      &ldquo;{leader.shortMessage}&rdquo;
                    </blockquote>
                    <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-[15px] font-semibold text-[#1F2937]">
                          {leader.name}
                        </div>
                        <div className="text-[12.5px] text-[#6B7280]">
                          {leader.designation} · {leader.qualifications}
                        </div>
                      </div>
                      <Link
                        href="/about/leadership"
                        className="text-[13px] font-medium text-[#14532D] hover:underline"
                      >
                        Read Full Message
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Section 08 — Contact Information */}
        <section className="bg-white border-t border-[#E5E7EB]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <SectionHeading title="Contact Information" />

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-[#F8FAF8] border border-[#E5E7EB] rounded-md p-6 space-y-4">
                  <div>
                    <div className="text-[12px] text-[#6B7280]">Institutional Address</div>
                    <div className="mt-1 text-[14px] font-medium text-[#1F2937]">
                      {data.contactInfo.mainAddress}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E5E7EB]">
                    <div>
                      <div className="text-[12px] text-[#6B7280]">Telephone</div>
                      <div className="mt-1 text-[14px] font-medium text-[#14532D] tabular-nums">
                        {data.contactInfo.phone}
                      </div>
                    </div>
                    <div>
                      <div className="text-[12px] text-[#6B7280]">Official Email</div>
                      <div className="mt-1 text-[13.5px] font-medium text-[#1F2937] break-all">
                        {data.contactInfo.email}
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#E5E7EB]">
                    <div className="text-[12px] text-[#6B7280]">Office Hours</div>
                    <div className="mt-1 text-[13.5px] text-[#1F2937] tabular-nums">
                      {data.contactInfo.officeHours}
                    </div>
                  </div>
                </div>

                {/* Campus Map Location Card */}
                <div className="bg-[#F8FAF8] border border-[#E5E7EB] rounded-md p-5">
                  <div className="text-[13px] font-semibold text-[#1F2937]">
                    Campus Locations (Dhaka)
                  </div>
                  <div className="mt-3 divide-y divide-[#E5E7EB] text-[12.5px]">
                    {data.contactInfo.campuses.map((c) => (
                      <div key={c.name} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="font-medium text-[#1F2937]">{c.name}</div>
                        <div className="text-[#6B7280] mt-0.5">{c.address}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#E5E7EB]">
                    <Link
                      href="/contact/location"
                      className="text-[12.5px] font-medium text-[#14532D] hover:underline"
                    >
                      View Campus Map &amp; Directions
                    </Link>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />

      {/* Notice Details Modal */}
      <NoticeDetailModal
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
      />
    </div>
  );
}
