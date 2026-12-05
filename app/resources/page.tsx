'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useCmsData } from '@/lib/cms-store';
import { CmsNotice } from '@/lib/cms-types';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import {
  NoticeDetailModal,
  PageHeader,
  downloadTextSummary,
} from '@/components/public/PublicShared';
import { SecondaryButton, inputClassName } from '@/components/ui/Primitives';

export default function ResourcesNoticeBoardPage() {
  const { data } = useCmsData();
  const [noticeSearch, setNoticeSearch] = useState('');
  const [noticeCategory, setNoticeCategory] = useState('All');
  const [noticePage, setNoticePage] = useState(1);
  const [selectedNotice, setSelectedNotice] = useState<CmsNotice | null>(null);

  const pageSize = 5;
  const publishedNotices = useMemo(() => {
    const q = noticeSearch.trim().toLowerCase();
    return data.notices.filter((n) => {
      if (n.status !== 'Published') return false;
      if (noticeCategory !== 'All' && n.category !== noticeCategory) return false;
      if (
        q &&
        !n.title.includes(noticeSearch.trim()) &&
        !n.titleEnglish.toLowerCase().includes(q) &&
        !n.description.includes(noticeSearch.trim())
      ) {
        return false;
      }
      return true;
    });
  }, [data.notices, noticeSearch, noticeCategory]);

  const totalNoticePages = Math.max(1, Math.ceil(publishedNotices.length / pageSize));
  const currentNoticePage = Math.min(noticePage, totalNoticePages);
  const pagedNotices = publishedNotices.slice(
    (currentNoticePage - 1) * pageSize,
    currentNoticePage * pageSize
  );

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Notice Board"
          subtitle="Official Bengali and English institutional circulars approved for public release."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Resources', href: '/resources' },
            { label: 'Notice Board' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px] max-w-sm">
              <Search
                aria-hidden="true"
                className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={noticeSearch}
                onChange={(e) => {
                  setNoticeSearch(e.target.value);
                  setNoticePage(1);
                }}
                placeholder="Search notices..."
                className={`${inputClassName} pl-8`}
              />
            </div>

            <select
              aria-label="Filter notices by category"
              value={noticeCategory}
              onChange={(e) => {
                setNoticeCategory(e.target.value);
                setNoticePage(1);
              }}
              className={`${inputClassName} max-w-[180px]`}
            >
              <option value="All">All Categories</option>
              <option value="Important">Important</option>
              <option value="Academic">Academic</option>
              <option value="Admission">Admission</option>
              <option value="General">General</option>
            </select>
          </div>

          <div className="mt-6 bg-white border border-[#E5E7EB] rounded-md divide-y divide-[#E5E7EB]">
            {pagedNotices.length === 0 ? (
              <div className="p-8 text-center text-[13.5px] text-[#6B7280]">
                No published notices match your filter.
              </div>
            ) : (
              pagedNotices.map((notice) => (
                <article
                  key={notice.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6B7280]">
                      <span className="font-medium text-[#14532D]">{notice.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{notice.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{notice.audience}</span>
                    </div>
                    <h2 className="mt-1.5 text-[16.5px] font-semibold text-[#1F2937] font-bengali">
                      {notice.title}
                    </h2>
                    <div className="text-[12.5px] text-[#6B7280] mt-0.5">
                      {notice.titleEnglish}
                    </div>
                    <p className="mt-2 text-[13.5px] text-[#4B5563] font-bengali leading-relaxed">
                      {notice.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {notice.pdfAttachment && (
                      <SecondaryButton
                        onClick={() =>
                          downloadTextSummary(
                            notice.pdfAttachment!.replace('.pdf', '.txt'),
                            notice.titleEnglish,
                            `${notice.title}\nDate: ${notice.date}\n\n${notice.description}`
                          )
                        }
                        className="py-1.5 px-3 text-[12px]"
                      >
                        Download PDF
                      </SecondaryButton>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedNotice(notice)}
                      className="text-[13px] font-medium text-[#14532D] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      View Details
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>

          <div className="mt-4 flex items-center justify-between text-[12.5px] text-[#6B7280]">
            <span className="tabular-nums">
              Showing {pagedNotices.length} of {publishedNotices.length} notices
            </span>
            <div className="flex items-center gap-2">
              <SecondaryButton
                disabled={currentNoticePage <= 1}
                onClick={() => setNoticePage((p) => Math.max(1, p - 1))}
                className="py-1 px-3 text-[12px]"
              >
                Previous
              </SecondaryButton>
              <span className="tabular-nums text-[#1F2937] font-medium px-2">
                Page {currentNoticePage} of {totalNoticePages}
              </span>
              <SecondaryButton
                disabled={currentNoticePage >= totalNoticePages}
                onClick={() => setNoticePage((p) => Math.min(totalNoticePages, p + 1))}
                className="py-1 px-3 text-[12px]"
              >
                Next
              </SecondaryButton>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />

      <NoticeDetailModal
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
      />
    </div>
  );
}
