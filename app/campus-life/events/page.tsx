'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useCmsData } from '@/lib/cms-store';
import { CmsEvent } from '@/lib/cms-types';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';
import { Modal, SecondaryButton } from '@/components/ui/Primitives';

export default function ActivitiesEventsPage() {
  const { data } = useCmsData();
  const [selectedEvent, setSelectedEvent] = useState<CmsEvent | null>(null);
  const publishedEvents = data.events.filter((e) => e.status === 'Published');

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Activities & Events"
          subtitle="Academic seminars, Seerah symposiums, teacher workshops, and institutional student competitions."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Campus Life', href: '/campus-life' },
            { label: 'Activities & Events' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {publishedEvents.map((event) => {
              const media = PUBLIC_MEDIA[event.mediaKey] ?? PUBLIC_MEDIA.seminar;
              return (
                <article
                  key={event.id}
                  className="bg-white border border-[#E5E7EB] rounded-md overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#F2F7F4] border-b border-[#E5E7EB]">
                      <Image
                        src={media.src}
                        alt={event.title}
                        fill
                        referrerPolicy="no-referrer"
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-[12px] text-[#6B7280]">
                        <span className="font-medium text-[#14532D]">{event.category}</span>
                        <span className="tabular-nums">{event.date}</span>
                      </div>
                      <h2 className="mt-2 text-[15.5px] font-semibold text-[#1F2937]">
                        {event.title}
                      </h2>
                      <p className="mt-1.5 text-[13px] text-[#4B5563] leading-relaxed">
                        {event.shortDescription}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t border-[#E5E7EB] flex items-center justify-between text-[12.5px]">
                    <span className="text-[#6B7280] truncate">{event.venue}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(event)}
                      className="font-medium text-[#14532D] hover:underline shrink-0 cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />

      <Modal
        open={Boolean(selectedEvent)}
        title={selectedEvent?.title ?? 'Event Details'}
        subtitle={
          selectedEvent
            ? `${selectedEvent.category} · ${selectedEvent.date} · ${selectedEvent.venue}`
            : undefined
        }
        onClose={() => setSelectedEvent(null)}
      >
        {selectedEvent && (
          <div className="space-y-4">
            <p className="text-[14px] text-[#374151] leading-relaxed">
              {selectedEvent.fullDetails}
            </p>
            <div className="pt-3 border-t border-[#E5E7EB] flex justify-end">
              <SecondaryButton onClick={() => setSelectedEvent(null)}>Close</SecondaryButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
