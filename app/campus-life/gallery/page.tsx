'use client';

import React from 'react';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { GallerySection, PageHeader } from '@/components/public/PublicShared';

export default function PhotoGalleryPage() {
  const { data } = useCmsData();

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Photo Gallery"
          subtitle="Institutional photographs and seminar video highlights across our campuses."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Campus Life', href: '/campus-life' },
            { label: 'Photo Gallery' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <GallerySection items={data.gallery} />
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
