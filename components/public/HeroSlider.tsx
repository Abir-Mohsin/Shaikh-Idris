'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { CmsHeroSlide, CmsNotice } from '@/lib/cms-types';
import { PUBLIC_MEDIA } from '@/lib/public-media';

const SHORT_MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

function parseNoticeDateParts(dateStr: string): {
  day: string;
  month: string;
  year: string;
} {
  const trimmed = dateStr.trim();
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(trimmed);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = isoMatch[3].padStart(2, '0');
    const month = SHORT_MONTHS[monthIndex] ?? 'NTC';
    return { day, month, year };
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return {
      day: String(parsed.getDate()).padStart(2, '0'),
      month: SHORT_MONTHS[parsed.getMonth()] ?? 'NTC',
      year: String(parsed.getFullYear()),
    };
  }

  return { day: '--', month: 'NTC', year: trimmed };
}

function HeroNoticeRow({
  notice,
  onSelect,
  duplicate = false,
}: {
  notice: CmsNotice;
  onSelect: (notice: CmsNotice) => void;
  duplicate?: boolean;
}) {
  const { day, month, year } = parseNoticeDateParts(notice.date);
  const isImportant = notice.category === 'Important';

  return (
    <button
      type="button"
      tabIndex={duplicate ? -1 : 0}
      aria-hidden={duplicate ? true : undefined}
      onClick={() => onSelect(notice)}
      className="group w-full text-left px-3.5 py-3 border-b border-[#EDF2EE] hover:bg-[#F4F9F5] focus-visible:bg-[#F4F9F5] focus-visible:outline-none transition-colors flex items-center gap-3 cursor-pointer"
    >
      {/* Editorial Calendar Date Stub */}
      <div
        aria-hidden="true"
        className="w-11 shrink-0 rounded-md bg-[#F2F7F4] border border-[#D8E6DD] group-hover:bg-[#14532D] group-hover:border-[#14532D] transition-colors py-1.5 text-center"
      >
        <div className="text-[14.5px] font-bold leading-none text-[#14532D] group-hover:text-white tabular-nums transition-colors">
          {day}
        </div>
        <div className="mt-1 text-[9.5px] font-semibold tracking-[0.06em] leading-none text-[#4B5563] group-hover:text-[#E2C98A] transition-colors">
          {month}
        </div>
      </div>

      {/* Notice Metadata & Headline */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[11px] tabular-nums">
          <span
            className={`font-semibold ${
              isImportant ? 'text-[#9A6B16]' : 'text-[#14532D]'
            }`}
          >
            {notice.category}
          </span>
          <span aria-hidden="true" className="text-[#9CA3AF]">
            ·
          </span>
          <span className="text-[#6B7280]">{year}</span>
        </div>
        <div className="mt-0.5 text-[13px] font-medium text-[#1F2937] font-bengali leading-[1.45] line-clamp-2 group-hover:text-[#14532D] transition-colors">
          {notice.title}
        </div>
      </div>

      <ChevronRight
        aria-hidden="true"
        className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#14532D] group-hover:translate-x-0.5 transition-all shrink-0"
      />
    </button>
  );
}

export function HeroNoticeBoard({
  notices,
  modalOpen,
  onSelectNotice,
  variant = 'hero',
}: {
  notices: CmsNotice[];
  modalOpen: boolean;
  onSelectNotice: (notice: CmsNotice) => void;
  variant?: 'hero' | 'section';
}) {
  const [filterTab, setFilterTab] = useState<'all' | 'important'>('all');
  const [autoScrolling, setAutoScrolling] = useState(true);

  const publishedNotices = useMemo(
    () => notices.filter((n) => n.status === 'Published'),
    [notices]
  );

  const importantCount = useMemo(
    () => publishedNotices.filter((n) => n.category === 'Important').length,
    [publishedNotices]
  );

  const filteredNotices = useMemo(
    () =>
      filterTab === 'important'
        ? publishedNotices.filter((n) => n.category === 'Important')
        : publishedNotices,
    [publishedNotices, filterTab]
  );

  const shouldMarquee = autoScrolling && !modalOpen && filteredNotices.length > 1;
  const durationSeconds = Math.max(15, filteredNotices.length * 4.5);

  return (
    <motion.aside
      aria-label="Institutional Notice Board"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full bg-white rounded-lg overflow-hidden border ${
        variant === 'hero'
          ? 'border-[#D7E2DA] shadow-[0_22px_48px_-14px_rgba(15,23,42,0.52)]'
          : 'border-[#D7E2DA] shadow-[0_8px_24px_-10px_rgba(15,23,42,0.12)]'
      }`}
    >
      {/* Institutional Forest Header with Warm Gold Trim */}
      <div className="bg-[#14532D] px-4 pt-3.5 pb-3 border-b-2 border-[#B89B5E]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-md bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Bell className="w-3.5 h-3.5 text-[#E2C98A]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[14px] font-semibold text-white tracking-[-0.01em] leading-tight whitespace-nowrap">
                Notice Board
              </h2>
              <p className="text-[11px] text-white/80 font-bengali leading-tight whitespace-nowrap">
                নোটিশ বোর্ড
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAutoScrolling((prev) => !prev)}
            aria-label={autoScrolling ? 'Pause notice auto-scroll' : 'Resume notice auto-scroll'}
            title={autoScrolling ? 'Pause auto-scroll' : 'Resume auto-scroll'}
            className="p-1.5 text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-md transition-colors cursor-pointer shrink-0"
          >
            {autoScrolling ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="mt-3 grid grid-cols-2 gap-1 p-0.5 bg-black/20 rounded-md">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-2.5 py-1 text-[11.5px] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              filterTab === 'all'
                ? 'bg-white text-[#14532D] font-semibold shadow-xs'
                : 'text-white/85 hover:text-white'
            }`}
          >
            Latest ({publishedNotices.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('important')}
            className={`px-2.5 py-1 text-[11.5px] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              filterTab === 'important'
                ? 'bg-white text-[#14532D] font-semibold shadow-xs'
                : 'text-white/85 hover:text-white'
            }`}
          >
            Important ({importantCount})
          </button>
        </div>
      </div>

      {/* Auto-Scrolling Headline Viewport */}
      <div
        className={`hero-notice-viewport relative h-[264px] bg-white ${
          shouldMarquee ? 'overflow-hidden' : 'overflow-y-auto'
        }`}
      >
        {filteredNotices.length === 0 ? (
          <div className="h-full flex items-center justify-center px-4 text-center text-[12.5px] text-[#6B7280]">
            No published notices available in this category.
          </div>
        ) : shouldMarquee ? (
          <>
            <div
              className="hero-notice-marquee"
              data-paused={modalOpen ? 'true' : 'false'}
              style={
                {
                  '--notice-scroll-duration': `${durationSeconds}s`,
                } as React.CSSProperties
              }
            >
              <div>
                {filteredNotices.map((notice) => (
                  <HeroNoticeRow
                    key={`a-${notice.id}`}
                    notice={notice}
                    onSelect={onSelectNotice}
                  />
                ))}
              </div>
              <div aria-hidden="true">
                {filteredNotices.map((notice) => (
                  <HeroNoticeRow
                    key={`b-${notice.id}`}
                    notice={notice}
                    onSelect={onSelectNotice}
                    duplicate
                  />
                ))}
              </div>
            </div>
            {/* Soft top & bottom fade masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-3.5 bg-gradient-to-b from-white to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-white to-transparent"
            />
          </>
        ) : (
          <div>
            {filteredNotices.map((notice) => (
              <HeroNoticeRow
                key={notice.id}
                notice={notice}
                onSelect={onSelectNotice}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer Strip */}
      <div className="px-4 py-2.5 bg-[#F4F8F5] border-t border-[#E2EAE4] flex items-center justify-between gap-2 text-[11.5px]">
        <span className="text-[#526056] font-bengali truncate">
          {autoScrolling ? 'বিস্তারিত পড়তে নোটিশে ক্লিক করুন' : 'স্ক্রল বিরতি · পড়তে ক্লিক করুন'}
        </span>
        <Link
          href="/resources"
          className="inline-flex items-center gap-1 font-semibold text-[#14532D] hover:text-[#0F3F22] whitespace-nowrap shrink-0 transition-colors"
        >
          <span>All Notices</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </motion.aside>
  );
}

export function HeroSlider({
  slides,
  notices = [],
  modalOpen = false,
  onSelectNotice,
}: {
  slides: CmsHeroSlide[];
  notices?: CmsNotice[];
  modalOpen?: boolean;
  onSelectNotice?: (notice: CmsNotice) => void;
}) {
  const publishedSlides = slides.filter((s) => s.status === 'Published');
  const activeSlides = publishedSlides.length > 0 ? publishedSlides : slides.slice(0, 1);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const safeIndex = index % activeSlides.length;
  const activeSlide = activeSlides[safeIndex];

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, activeSlides.length]);

  const goNext = () => setIndex((prev) => (prev + 1) % activeSlides.length);
  const goPrev = () =>
    setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) goNext();
      else goPrev();
    }
    setTouchStartX(null);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Mahadush Shaikh Idris Al-Islami highlights"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-[470px] sm:min-h-[520px] lg:h-[calc(100vh-64px)] lg:min-h-[580px] lg:max-h-[800px] overflow-hidden bg-[#1F2937] focus:outline-none"
    >
      {/* Background Photo Slides */}
      {activeSlides.map((slide, i) => {
        const media = PUBLIC_MEDIA[slide.mediaKey] ?? PUBLIC_MEDIA.campus;
        const isCurrent = i === safeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-700 ${
              isCurrent ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <Image
              src={media.src}
              alt={media.alt}
              fill
              priority={i === 0}
              referrerPolicy="no-referrer"
              className="object-cover"
              sizes="100vw"
            />
            {/* Measured contrast scrim for WCAG AA legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/45" />
          </div>
        );
      })}

      {/* Foreground Content + Desktop Right-Anchored Compact Notice Board */}
      <div className="relative z-10 min-h-[470px] sm:min-h-[520px] lg:min-h-0 lg:h-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:py-12 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-8 max-w-2xl">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-[12.5px] font-medium text-[#E5E7EB] tracking-[0.02em]">
                {activeSlide.theme}
              </p>
              <h1 className="mt-3 text-[34px] sm:text-[46px] lg:text-[52px] font-semibold text-white tracking-[-0.025em] leading-[1.1] [text-wrap:balance]">
                {activeSlide.headline}
              </h1>
              <p className="mt-4 text-[15.5px] sm:text-[17px] text-[#F3F4F6] leading-[1.6] max-w-xl">
                {activeSlide.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={activeSlide.primaryCtaHref}
                  className="px-5 py-2.5 text-[13.5px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px] transition-colors whitespace-nowrap shrink-0"
                >
                  {activeSlide.primaryCtaLabel}
                </Link>
                <Link
                  href={activeSlide.secondaryCtaHref}
                  className="px-5 py-2.5 text-[13.5px] font-medium text-white bg-black/35 border border-white/40 hover:bg-black/50 rounded-[5px] transition-colors whitespace-nowrap shrink-0"
                >
                  {activeSlide.secondaryCtaLabel}
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Right Overlaid Interactive Notice Board (Desktop Only; Mobile renders below hero) */}
          {notices.length > 0 && onSelectNotice && (
            <div className="hidden lg:flex lg:col-span-4 justify-end">
              <div className="w-full max-w-[345px]">
                <HeroNoticeBoard
                  notices={notices}
                  modalOpen={modalOpen}
                  onSelectNotice={onSelectNotice}
                  variant="hero"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Slider Controls: Indicators, Prev/Next, Pause/Play */}
      <div className="absolute inset-x-0 bottom-0 z-20 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
          {activeSlides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === safeIndex}
              aria-label={`Slide ${i + 1}: ${s.headline}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-[2px] transition-all cursor-pointer ${
                i === safeIndex ? 'w-8 bg-[#B89B5E]' : 'w-4 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="p-2 text-white bg-black/40 border border-white/25 hover:bg-black/60 rounded-[4px] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            className="px-3 py-2 text-[12px] font-medium text-white bg-black/40 border border-white/25 hover:bg-black/60 rounded-[4px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{paused ? 'Play' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="p-2 text-white bg-black/40 border border-white/25 hover:bg-black/60 rounded-[4px] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
