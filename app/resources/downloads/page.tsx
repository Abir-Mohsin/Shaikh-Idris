'use client';

import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { useCmsData } from '@/lib/cms-store';
import { CmsDownloadItem } from '@/lib/cms-types';
import { triggerPdfDownload } from '@/lib/pdf-utils';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader, PdfPreviewModal } from '@/components/public/PublicShared';
import { SecondaryButton, inputClassName } from '@/components/ui/Primitives';

const DOWNLOAD_CATEGORIES = [
  'All',
  'Prospectus',
  'Admission Forms',
  'Academic Calendar',
  'Public Notices',
  'Syllabus',
] as const;

export default function DownloadsPage() {
  const { data } = useCmsData();
  const [downloadCategory, setDownloadCategory] = useState<string>('All');
  const [selectedProgramSlug, setSelectedProgramSlug] = useState<string>('All');
  const [previewItem, setPreviewItem] = useState<CmsDownloadItem | null>(null);

  const publishedPrograms = useMemo(
    () => data.programs.filter((p) => p.status === 'Published'),
    [data.programs]
  );

  const publishedDownloads = useMemo(() => {
    return data.downloads.filter((d) => {
      if (d.status !== 'Published') return false;
      if (downloadCategory !== 'All' && d.category !== downloadCategory) return false;
      if (
        downloadCategory === 'Syllabus' &&
        selectedProgramSlug !== 'All' &&
        d.programSlug !== selectedProgramSlug
      ) {
        return false;
      }
      return true;
    });
  }, [data.downloads, downloadCategory, selectedProgramSlug]);

  const previewProgram = previewItem?.programSlug
    ? data.programs.find((p) => p.slug === previewItem.programSlug)
    : undefined;

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Downloads"
          subtitle="Institutional prospectus, printable admission forms, academic calendar, program syllabi, and public documents."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Resources', href: '/resources' },
            { label: 'Downloads' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5E7EB] rounded-[5px] w-fit">
              {DOWNLOAD_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setDownloadCategory(cat);
                    if (cat !== 'Syllabus') {
                      setSelectedProgramSlug('All');
                    }
                  }}
                  className={`px-3 py-1.5 text-[12px] rounded-[4px] cursor-pointer whitespace-nowrap ${
                    downloadCategory === cat
                      ? 'bg-[#14532D] text-white font-medium'
                      : 'text-[#4B5563] hover:text-[#1F2937]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {downloadCategory === 'Syllabus' && (
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="syllabus-program-filter"
                  className="text-[12.5px] font-medium text-[#374151] whitespace-nowrap"
                >
                  Select Program:
                </label>
                <select
                  id="syllabus-program-filter"
                  aria-label="Filter syllabus PDF by program"
                  value={selectedProgramSlug}
                  onChange={(e) => setSelectedProgramSlug(e.target.value)}
                  className={`${inputClassName} min-w-[220px] max-w-[260px]`}
                >
                  <option value="All">All Programs ({publishedPrograms.length})</option>
                  {publishedPrograms.map((prg) => (
                    <option key={prg.id} value={prg.slug}>
                      {prg.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="mt-6 bg-white border border-[#E5E7EB] rounded-md divide-y divide-[#E5E7EB]">
            {publishedDownloads.length === 0 ? (
              <div className="p-8 text-center text-[13.5px] text-[#6B7280]">
                No documents are published for this selection yet.
              </div>
            ) : (
              publishedDownloads.map((item) => {
                const matchedProgram = item.programSlug
                  ? data.programs.find((p) => p.slug === item.programSlug)
                  : undefined;

                return (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-[#14532D]">
                        <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{item.category}</span>
                        {matchedProgram && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{matchedProgram.name}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="text-[#6B7280] font-normal">
                          Updated {item.updatedAt} · {item.fileSize}
                        </span>
                      </div>
                      <h2 className="mt-1 text-[15px] font-semibold text-[#1F2937]">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-[13px] text-[#4B5563]">{item.summary}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <SecondaryButton
                        onClick={() => setPreviewItem(item)}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View PDF</span>
                      </SecondaryButton>
                      <button
                        type="button"
                        onClick={() => triggerPdfDownload(item, matchedProgram)}
                        className="px-4 py-2 text-[13px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>

      <PublicFooter />

      <PdfPreviewModal
        item={previewItem}
        program={previewProgram}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}
