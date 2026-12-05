'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import {
  CmsDownloadItem,
  CmsHeroSlide,
  CmsNotice,
  CmsProgram,
  CmsSiteData,
  CmsStatistic,
  ContentStatus,
} from '@/lib/cms-types';
import {
  PrimaryButton,
  SecondaryButton,
  StatusLabel,
  inputClassName,
} from '@/components/ui/Primitives';
import { ActionMenu, ConfirmDialogState, FeedbackState, FilterToolbar } from './cms-ui';

/* --------------------------------------------------------------------------
   1. Hero Slides & Homepage Statistics Section
   -------------------------------------------------------------------------- */
export function HeroSection({
  slides,
  statistics,
  onOpenSlideModal,
  onChangeSlideStatus,
  onDeleteSlide,
  onUpdateStatistic,
  onRequestConfirm,
  onNotify,
}: {
  slides: CmsHeroSlide[];
  statistics: CmsStatistic[];
  onOpenSlideModal: (slide: CmsHeroSlide | null) => void;
  onChangeSlideStatus: (id: string, status: ContentStatus) => void;
  onDeleteSlide: (id: string) => void;
  onUpdateStatistic: (id: string, patch: Partial<CmsStatistic>) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All');
  const [search, setSearch] = useState('');
  const [showStats, setShowStats] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return slides.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (q && !s.headline.toLowerCase().includes(q) && !s.theme.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [slides, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Homepage Hero Slides</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Manage banner slides, headlines, and publishing state for the public home page.
          </p>
        </div>
        <PrimaryButton
          onClick={() => onOpenSlideModal(null)}
          className="inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Slide</span>
        </PrimaryButton>
      </div>

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search slide headline..."
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Headline &amp; Theme</th>
              <th className="py-2.5 px-4 font-medium">Primary Link</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium">Updated</th>
              <th className="py-2.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#64748B]">
                  No hero slides match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((slide) => (
                <tr key={slide.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#0F172A]">{slide.headline}</div>
                    <div className="text-[11.5px] text-[#64748B]">{slide.theme}</div>
                  </td>
                  <td className="py-3 px-4 text-[#475569] text-[12.5px]">
                    {slide.primaryCtaLabel}{' '}
                    <span className="text-[#64748B]">({slide.primaryCtaHref})</span>
                  </td>
                  <td className="py-3 px-4">
                    <StatusLabel status={slide.status} />
                  </td>
                  <td className="py-3 px-4 tabular-nums text-[12px] text-[#64748B] whitespace-nowrap">
                    {slide.updatedAt ?? '2026-11-24'}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenSlideModal(slide)}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <ActionMenu
                        label={`Actions for ${slide.headline}`}
                        items={[
                          {
                            label: slide.status === 'Published' ? 'Unpublish (Draft)' : 'Publish',
                            onClick: () => {
                              const next = slide.status === 'Published' ? 'Draft' : 'Published';
                              onChangeSlideStatus(slide.id, next);
                              onNotify({
                                type: 'success',
                                message: `Slide moved to ${next}.`,
                              });
                            },
                          },
                          {
                            label: 'Archive',
                            disabled: slide.status === 'Archived',
                            onClick: () => {
                              onChangeSlideStatus(slide.id, 'Archived');
                              onNotify({ type: 'success', message: 'Slide archived.' });
                            },
                          },
                          {
                            label: 'Delete',
                            tone: 'danger',
                            disabled: slides.length <= 1,
                            onClick: () =>
                              onRequestConfirm({
                                title: 'Delete Hero Slide',
                                description: `Remove "${slide.headline}" from the homepage slider? This action cannot be undone.`,
                                confirmLabel: 'Delete Slide',
                                onConfirm: () => {
                                  onDeleteSlide(slide.id);
                                  onNotify({ type: 'success', message: 'Hero slide deleted.' });
                                },
                              }),
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Progressive Disclosure: Homepage Statistics */}
      <div className="border-t border-[#E2E8F0] pt-5">
        <button
          type="button"
          onClick={() => setShowStats((prev) => !prev)}
          className="flex items-center justify-between w-full text-left cursor-pointer"
        >
          <div>
            <h4 className="text-[14px] font-semibold text-[#0F172A]">
              Homepage Key Figures ({statistics.length})
            </h4>
            <p className="text-[12px] text-[#64748B]">
              Institutional metrics displayed in the public summary strip.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14532D]">
            {showStats ? (
              <>
                <span>Collapse</span>
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Configure</span>
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </span>
        </button>

        {showStats && (
          <div className="mt-4 overflow-x-auto border border-[#E2E8F0] rounded-md">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2 px-4 font-medium">Label</th>
                  <th className="py-2 px-4 font-medium">Footnote</th>
                  <th className="py-2 px-4 font-medium text-right w-32">Display Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {statistics.map((stat) => (
                  <tr key={stat.id}>
                    <td className="py-2 px-4">
                      <input
                        type="text"
                        aria-label={`Label for ${stat.id}`}
                        value={stat.label}
                        onChange={(e) => onUpdateStatistic(stat.id, { label: e.target.value })}
                        className={`${inputClassName} py-1.5`}
                      />
                    </td>
                    <td className="py-2 px-4">
                      <input
                        type="text"
                        aria-label={`Note for ${stat.id}`}
                        value={stat.note}
                        onChange={(e) => onUpdateStatistic(stat.id, { note: e.target.value })}
                        className={`${inputClassName} py-1.5 text-[#64748B]`}
                      />
                    </td>
                    <td className="py-2 px-4">
                      <input
                        type="text"
                        aria-label={`Value for ${stat.label}`}
                        value={stat.value}
                        onChange={(e) => onUpdateStatistic(stat.id, { value: e.target.value })}
                        className={`${inputClassName} py-1.5 text-right font-semibold tabular-nums`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   2. Notices Section
   -------------------------------------------------------------------------- */
export function NoticesSection({
  notices,
  onOpenNoticeModal,
  onChangeStatus,
  onDeleteNotice,
  onRequestConfirm,
  onNotify,
}: {
  notices: CmsNotice[];
  onOpenNoticeModal: (notice: CmsNotice | null) => void;
  onChangeStatus: (id: string, status: ContentStatus) => void;
  onDeleteNotice: (id: string) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notices.filter((n) => {
      if (statusFilter !== 'All' && n.status !== statusFilter) return false;
      if (
        q &&
        !n.title.toLowerCase().includes(q) &&
        !n.titleEnglish.toLowerCase().includes(q) &&
        !n.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [notices, statusFilter, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Public Notice Board</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Circulars published here appear on the public homepage and notices directory.
          </p>
        </div>
        <PrimaryButton
          onClick={() => onOpenNoticeModal(null)}
          className="inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Notice</span>
        </PrimaryButton>
      </div>

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search notice title or ID..."
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Notice</th>
              <th className="py-2.5 px-4 font-medium">Category</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium">Updated</th>
              <th className="py-2.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#64748B]">
                  No notices match the selected criteria.
                </td>
              </tr>
            ) : (
              filtered.map((n) => (
                <tr key={n.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4 max-w-md">
                    <div className="font-medium text-[#0F172A] font-bengali truncate">{n.title}</div>
                    <div className="text-[11.5px] text-[#64748B] truncate">
                      <span className="tabular-nums">{n.id}</span> · {n.titleEnglish}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#475569]">{n.category}</td>
                  <td className="py-3 px-4">
                    <StatusLabel status={n.status} />
                  </td>
                  <td className="py-3 px-4 tabular-nums text-[12px] text-[#64748B] whitespace-nowrap">
                    {n.updatedAt ?? n.date}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenNoticeModal(n)}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <ActionMenu
                        label={`Actions for ${n.id}`}
                        items={[
                          {
                            label: n.status === 'Published' ? 'Unpublish (Draft)' : 'Publish',
                            onClick: () => {
                              const next = n.status === 'Published' ? 'Draft' : 'Published';
                              onChangeStatus(n.id, next);
                              onNotify({
                                type: 'success',
                                message: `Notice ${n.id} marked as ${next}.`,
                              });
                            },
                          },
                          {
                            label: 'Archive',
                            disabled: n.status === 'Archived',
                            onClick: () => {
                              onChangeStatus(n.id, 'Archived');
                              onNotify({
                                type: 'success',
                                message: `Notice ${n.id} archived.`,
                              });
                            },
                          },
                          {
                            label: 'Delete',
                            tone: 'danger',
                            onClick: () =>
                              onRequestConfirm({
                                title: 'Delete Notice',
                                description: `Permanently delete notice "${n.titleEnglish}" (${n.id})?`,
                                confirmLabel: 'Delete Notice',
                                onConfirm: () => {
                                  onDeleteNotice(n.id);
                                  onNotify({
                                    type: 'success',
                                    message: `Notice ${n.id} deleted.`,
                                  });
                                },
                              }),
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   3. Downloads Section
   -------------------------------------------------------------------------- */
export function DownloadsSection({
  downloads,
  onOpenDownloadModal,
  onChangeStatus,
  onDeleteDownload,
  onRequestConfirm,
  onNotify,
}: {
  downloads: CmsDownloadItem[];
  onOpenDownloadModal: (item: CmsDownloadItem | null) => void;
  onChangeStatus: (id: string, status: ContentStatus) => void;
  onDeleteDownload: (id: string) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return downloads.filter((dl) => {
      if (statusFilter !== 'All' && dl.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && dl.category !== categoryFilter) return false;
      if (
        q &&
        !dl.title.toLowerCase().includes(q) &&
        !dl.fileName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [downloads, statusFilter, categoryFilter, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Download Center</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Manage prospectuses, syllabi, calendars, and printable forms.
          </p>
        </div>
        <PrimaryButton
          onClick={() => onOpenDownloadModal(null)}
          className="inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Document</span>
        </PrimaryButton>
      </div>

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search document or filename..."
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        extraControl={
          <select
            aria-label="Filter by document category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`${inputClassName} w-40 py-1.5 text-[12.5px]`}
          >
            <option value="All">All Categories</option>
            <option value="Syllabus">Syllabus</option>
            <option value="Prospectus">Prospectus</option>
            <option value="Admission Forms">Admission Forms</option>
            <option value="Academic Calendar">Academic Calendar</option>
            <option value="Public Notices">Public Notices</option>
            <option value="Approved Documents">Approved Documents</option>
          </select>
        }
      />

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Document</th>
              <th className="py-2.5 px-4 font-medium">Category</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium">Updated</th>
              <th className="py-2.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#64748B]">
                  No downloadable documents match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((dl) => (
                <tr key={dl.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#0F172A]">{dl.title}</div>
                    <div className="text-[11.5px] text-[#64748B]">
                      {dl.fileName} · {dl.fileSize}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#475569]">{dl.category}</td>
                  <td className="py-3 px-4">
                    <StatusLabel status={dl.status} />
                  </td>
                  <td className="py-3 px-4 tabular-nums text-[12px] text-[#64748B] whitespace-nowrap">
                    {dl.updatedAt}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDownloadModal(dl)}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <ActionMenu
                        label={`Actions for ${dl.title}`}
                        items={[
                          {
                            label: dl.status === 'Published' ? 'Unpublish (Draft)' : 'Publish',
                            onClick: () => {
                              const next = dl.status === 'Published' ? 'Draft' : 'Published';
                              onChangeStatus(dl.id, next);
                              onNotify({
                                type: 'success',
                                message: `Document "${dl.title}" set to ${next}.`,
                              });
                            },
                          },
                          {
                            label: 'Archive',
                            disabled: dl.status === 'Archived',
                            onClick: () => {
                              onChangeStatus(dl.id, 'Archived');
                              onNotify({ type: 'success', message: 'Document archived.' });
                            },
                          },
                          {
                            label: 'Delete',
                            tone: 'danger',
                            onClick: () =>
                              onRequestConfirm({
                                title: 'Delete Document',
                                description: `Remove "${dl.title}" from the public Download Center?`,
                                confirmLabel: 'Delete Document',
                                onConfirm: () => {
                                  onDeleteDownload(dl.id);
                                  onNotify({ type: 'success', message: 'Document deleted.' });
                                },
                              }),
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   4. Academic Programs & Calendar Section
   -------------------------------------------------------------------------- */
export function ProgramsCalendarSection({
  programs,
  calendar,
  onOpenProgramModal,
  onChangeProgramStatus,
  onDeleteProgram,
  onOpenCalendarModal,
  onDeleteCalendarItem,
  onRequestConfirm,
  onNotify,
}: {
  programs: CmsProgram[];
  calendar: CmsSiteData['calendar'];
  onOpenProgramModal: (prg: CmsProgram | null) => void;
  onChangeProgramStatus: (id: string, status: ContentStatus) => void;
  onDeleteProgram: (id: string) => void;
  onOpenCalendarModal: () => void;
  onDeleteCalendarItem: (id: string) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [view, setView] = useState<'programs' | 'calendar'>('programs');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Programs and calendar switcher"
          className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md"
        >
          <button
            type="button"
            onClick={() => setView('programs')}
            className={`px-3 py-1.5 text-[12.5px] font-medium rounded transition-colors cursor-pointer ${
              view === 'programs'
                ? 'bg-white text-[#0F172A]'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Academic Programs ({programs.length})
          </button>
          <button
            type="button"
            onClick={() => setView('calendar')}
            className={`px-3 py-1.5 text-[12.5px] font-medium rounded transition-colors cursor-pointer ${
              view === 'calendar'
                ? 'bg-white text-[#0F172A]'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Academic Calendar ({calendar.length})
          </button>
        </div>

        {view === 'programs' ? (
          <PrimaryButton
            onClick={() => onOpenProgramModal(null)}
            className="inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Program</span>
          </PrimaryButton>
        ) : (
          <PrimaryButton
            onClick={onOpenCalendarModal}
            className="inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Milestone</span>
          </PrimaryButton>
        )}
      </div>

      {view === 'programs' ? (
        <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 px-4 font-medium">Program</th>
                <th className="py-2.5 px-4 font-medium">Duration &amp; Medium</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-4 font-medium">Updated</th>
                <th className="py-2.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {programs.map((prg) => (
                <tr key={prg.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#0F172A]">{prg.name}</div>
                    <div dir="rtl" className="font-arabic text-[12px] text-[#64748B] text-left">
                      {prg.arabicTitle}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#475569]">
                    <div>{prg.duration}</div>
                    <div className="text-[11.5px] text-[#64748B]">{prg.medium}</div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusLabel status={prg.status} />
                  </td>
                  <td className="py-3 px-4 tabular-nums text-[12px] text-[#64748B] whitespace-nowrap">
                    {prg.updatedAt ?? '2026-11-22'}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProgramModal(prg)}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <ActionMenu
                        label={`Actions for ${prg.name}`}
                        items={[
                          {
                            label: prg.status === 'Published' ? 'Unpublish (Draft)' : 'Publish',
                            onClick: () => {
                              const next = prg.status === 'Published' ? 'Draft' : 'Published';
                              onChangeProgramStatus(prg.id, next);
                              onNotify({
                                type: 'success',
                                message: `${prg.name} updated to ${next}.`,
                              });
                            },
                          },
                          {
                            label: 'Archive',
                            disabled: prg.status === 'Archived',
                            onClick: () => {
                              onChangeProgramStatus(prg.id, 'Archived');
                              onNotify({ type: 'success', message: `${prg.name} archived.` });
                            },
                          },
                          {
                            label: 'Delete',
                            tone: 'danger',
                            onClick: () =>
                              onRequestConfirm({
                                title: 'Delete Academic Program',
                                description: `Delete "${prg.name}" from the public Academics catalog?`,
                                confirmLabel: 'Delete',
                                onConfirm: () => {
                                  onDeleteProgram(prg.id);
                                  onNotify({ type: 'success', message: `Program "${prg.name}" deleted.` });
                                },
                              }),
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 px-4 font-medium">Date Range</th>
                <th className="py-2.5 px-4 font-medium">Milestone</th>
                <th className="py-2.5 px-4 font-medium">Category</th>
                <th className="py-2.5 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {calendar.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[#64748B]">
                    No academic calendar milestones scheduled.
                  </td>
                </tr>
              ) : (
                calendar.map((cal) => (
                  <tr key={cal.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-[#0F172A] tabular-nums">{cal.dateRange}</div>
                      <div className="text-[11.5px] text-[#64748B]">{cal.hijriReference}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#0F172A]">{cal.eventTitle}</div>
                      <div className="text-[11.5px] text-[#64748B] font-bengali">
                        {cal.eventTitleBengali}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={cal.category} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <SecondaryButton
                        onClick={() =>
                          onRequestConfirm({
                            title: 'Remove Milestone',
                            description: `Remove "${cal.eventTitle}" from the public Academic Calendar?`,
                            confirmLabel: 'Remove',
                            onConfirm: () => {
                              onDeleteCalendarItem(cal.id);
                              onNotify({ type: 'success', message: 'Calendar milestone removed.' });
                            },
                          })
                        }
                        className="py-1 px-2.5 text-[12px] text-[#991B1B]"
                      >
                        Remove
                      </SecondaryButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
