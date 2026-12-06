'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileUp,
  RotateCcw,
  Search,
} from 'lucide-react';
import { ACADEMIC_YEARS, EDUCATION_STREAMS } from '@/lib/data';
import { LmsAssignment, LmsLesson, LmsMaterial, LmsSubmission } from '@/lib/types';
import { StatusLabel, inputClassName } from '@/components/ui/Primitives';
import { ActionMenu, ConfirmDialogState, FeedbackState } from '@/components/modules/cms/cms-ui';
import {
  LMS_FORMAT_OPTIONS,
  displayLmsFormat,
  paginateList,
  triggerFileDownload,
} from './lms-utils';

export interface LmsHierarchyFilter {
  academicYear: string;
  stream: string;
  classLevel: string;
  subject: string;
  chapter: string;
}

/* --------------------------------------------------------------------------
   Shared Hierarchy Navigator Bar
   -------------------------------------------------------------------------- */
export function LmsHierarchyBar({
  hierarchy,
  onChange,
  classes,
  subjects,
  chapters,
  lockedStream,
}: {
  hierarchy: LmsHierarchyFilter;
  onChange: (next: LmsHierarchyFilter) => void;
  classes: string[];
  subjects: string[];
  chapters: string[];
  lockedStream?: string;
}) {
  const effectiveStream = lockedStream || hierarchy.stream;
  const hasFilter =
    hierarchy.academicYear !== 'All' ||
    (!lockedStream && hierarchy.stream !== 'All') ||
    hierarchy.classLevel !== 'All' ||
    hierarchy.subject !== 'All' ||
    hierarchy.chapter !== 'All';

  const crumbs = [
    {
      label: hierarchy.academicYear === 'All' ? 'All Academic Years' : hierarchy.academicYear,
      active: hierarchy.academicYear !== 'All',
      onClick: () =>
        onChange({
          ...hierarchy,
          stream: lockedStream || 'All',
          classLevel: 'All',
          subject: 'All',
          chapter: 'All',
        }),
    },
    ...(effectiveStream !== 'All'
      ? [
          {
            label: effectiveStream,
            active: true,
            onClick: () =>
              onChange({ ...hierarchy, classLevel: 'All', subject: 'All', chapter: 'All' }),
          },
        ]
      : []),
    ...(hierarchy.classLevel !== 'All'
      ? [
          {
            label: hierarchy.classLevel,
            active: true,
            onClick: () => onChange({ ...hierarchy, subject: 'All', chapter: 'All' }),
          },
        ]
      : []),
    ...(hierarchy.subject !== 'All'
      ? [
          {
            label: hierarchy.subject,
            active: true,
            onClick: () => onChange({ ...hierarchy, chapter: 'All' }),
          },
        ]
      : []),
    ...(hierarchy.chapter !== 'All'
      ? [
          {
            label: hierarchy.chapter,
            active: true,
            onClick: () => {},
          },
        ]
      : []),
  ];

  return (
    <div className="border border-[#E2E8F0] rounded-lg bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#64748B]">
          <span className="font-medium text-[#0F172A]">Curriculum Path:</span>
          {crumbs.map((c, idx) => (
            <React.Fragment key={`${c.label}-${idx}`}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />}
              <button
                type="button"
                onClick={c.onClick}
                className={`hover:text-[#14532D] transition-colors cursor-pointer ${
                  c.active ? 'font-medium text-[#14532D]' : 'text-[#475569]'
                }`}
              >
                {c.label}
              </button>
            </React.Fragment>
          ))}
        </div>

        {hasFilter && (
          <button
            type="button"
            onClick={() =>
              onChange({
                academicYear: 'All',
                stream: 'All',
                classLevel: 'All',
                subject: 'All',
                chapter: 'All',
              })
            }
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset Path</span>
          </button>
        )}
      </div>

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          lockedStream ? 'lg:grid-cols-4' : 'lg:grid-cols-5'
        } gap-2.5`}
      >
        <select
          aria-label="Filter by Academic Year"
          value={hierarchy.academicYear}
          onChange={(e) =>
            onChange({
              ...hierarchy,
              academicYear: e.target.value,
            })
          }
          className={`${inputClassName} py-1.5 text-[12.5px]`}
        >
          <option value="All">All Academic Years</option>
          {ACADEMIC_YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        {!lockedStream && (
          <select
            aria-label="Filter by Education Stream"
            value={hierarchy.stream}
            onChange={(e) =>
              onChange({
                ...hierarchy,
                stream: e.target.value,
                classLevel: 'All',
                subject: 'All',
                chapter: 'All',
              })
            }
            className={`${inputClassName} py-1.5 text-[12.5px]`}
          >
            <option value="All">All Streams</option>
            {EDUCATION_STREAMS.map((st) => (
              <option key={st.name} value={st.name}>
                {st.name}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filter by Class or Marhala"
          value={hierarchy.classLevel}
          onChange={(e) =>
            onChange({
              ...hierarchy,
              classLevel: e.target.value,
              subject: 'All',
              chapter: 'All',
            })
          }
          className={`${inputClassName} py-1.5 text-[12.5px]`}
        >
          <option value="All">All Classes / Marhala</option>
          {classes.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Subject or Kitab"
          value={hierarchy.subject}
          onChange={(e) =>
            onChange({
              ...hierarchy,
              subject: e.target.value,
              chapter: 'All',
            })
          }
          className={`${inputClassName} py-1.5 text-[12.5px]`}
        >
          <option value="All">All Subjects / Kitab</option>
          {subjects.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Chapter"
          value={hierarchy.chapter}
          onChange={(e) =>
            onChange({
              ...hierarchy,
              chapter: e.target.value,
            })
          }
          className={`${inputClassName} py-1.5 text-[12.5px]`}
        >
          <option value="All">All Chapters</option>
          {chapters.map((ch) => (
            <option key={ch} value={ch}>
              {ch}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Shared Pagination Footer
   -------------------------------------------------------------------------- */
function PaginationBar({
  page,
  totalPages,
  startItem,
  endItem,
  totalItems,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  startItem: number;
  endItem: number;
  totalItems: number;
  onPageChange: (p: number) => void;
}) {
  if (totalItems === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-[12px] text-[#64748B]">
      <span className="tabular-nums">
        Showing {startItem}–{endItem} of {totalItems}
      </span>
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E2E8F0] rounded text-[#0F172A] bg-white hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Prev</span>
        </button>
        <span className="px-2 tabular-nums">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E2E8F0] rounded text-[#0F172A] bg-white hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   1. Course Materials Section
   -------------------------------------------------------------------------- */
export function MaterialsSection({
  materials,
  hierarchy,
  canEdit,
  canDelete,
  isStudentView = false,
  onPreview,
  onEdit,
  onChangeStatus,
  onDelete,
  onRequestConfirm,
  onNotify,
}: {
  materials: LmsMaterial[];
  hierarchy: LmsHierarchyFilter;
  canEdit: boolean;
  canDelete: boolean;
  isStudentView?: boolean;
  onPreview: (mat: LmsMaterial) => void;
  onEdit: (mat: LmsMaterial) => void;
  onChangeStatus: (id: string, status: 'Published' | 'Draft' | 'Archived') => void;
  onDelete: (id: string) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('All');
  const [instructorFilter, setInstructorFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Published' | 'Draft' | 'Archived'>('All');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'title-asc' | 'format-asc'>(
    'date-desc'
  );
  const [page, setPage] = useState(1);

  const instructors = useMemo(
    () => Array.from(new Set(materials.map((m) => m.uploadedBy))).sort(),
    [materials]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = materials.filter((m) => {
      if (hierarchy.academicYear !== 'All' && (m.academicYear ?? '') !== hierarchy.academicYear) {
        return false;
      }
      if (hierarchy.stream !== 'All' && m.stream !== hierarchy.stream) return false;
      if (hierarchy.classLevel !== 'All' && m.classLevel !== hierarchy.classLevel) return false;
      if (hierarchy.subject !== 'All' && m.subject !== hierarchy.subject) return false;
      if (hierarchy.chapter !== 'All' && (m.chapter ?? '') !== hierarchy.chapter) return false;
      if (formatFilter !== 'All' && displayLmsFormat(m.format) !== formatFilter) return false;
      if (instructorFilter !== 'All' && m.uploadedBy !== instructorFilter) return false;
      if (statusFilter !== 'All' && (m.status ?? 'Published') !== statusFilter) return false;
      if (q) {
        const hay = [
          m.title,
          m.titleBengali,
          m.titleArabic,
          m.titleLocal,
          m.subject,
          m.uploadedBy,
          m.chapter,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      if (sortBy === 'format-asc') {
        return displayLmsFormat(a.format).localeCompare(displayLmsFormat(b.format));
      }
      if (sortBy === 'date-asc') return a.updatedAt.localeCompare(b.updatedAt);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [materials, hierarchy, formatFilter, instructorFilter, statusFilter, search, sortBy]);

  const paged = paginateList(filtered, page, 8);

  const handleDownload = (mat: LmsMaterial) => {
    triggerFileDownload({
      fileName: mat.fileName || `${mat.id}.pdf`,
      dataUrl: mat.fileDataUrl,
      fallbackText: [
        `MAHADUSH SHAIKH IDRIS AL-ISLAMI — LEARNING RESOURCE`,
        `Title: ${mat.title}`,
        `Stream: ${mat.stream} | Class: ${mat.classLevel} | Subject: ${mat.subject}`,
        mat.chapter ? `Chapter: ${mat.chapter}` : '',
        `Instructor: ${mat.uploadedBy}`,
        `Updated: ${mat.updatedAt}`,
        '',
        mat.description || '',
      ]
        .filter(Boolean)
        .join('\n'),
    });
    onNotify({ type: 'success', message: `Downloading ${mat.fileName || mat.title}.` });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar: Search + Format/Instructor/Status/Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!isStudentView ? (
          <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md">
            {(['All', 'Published', 'Draft', 'Archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 text-[12px] font-medium rounded transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#0F172A]'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-[12.5px] text-[#64748B] font-medium">
            Showing published study resources ({filtered.length})
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, subject, instructor..."
              className={`${inputClassName} pl-8 py-1.5 text-[12.5px]`}
            />
          </div>

          <select
            aria-label="Filter by format"
            value={formatFilter}
            onChange={(e) => {
              setFormatFilter(e.target.value);
              setPage(1);
            }}
            className={`${inputClassName} w-full sm:w-32 py-1.5 text-[12.5px]`}
          >
            <option value="All">All Formats</option>
            {LMS_FORMAT_OPTIONS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by instructor"
            value={instructorFilter}
            onChange={(e) => {
              setInstructorFilter(e.target.value);
              setPage(1);
            }}
            className={`${inputClassName} w-full sm:w-44 py-1.5 text-[12.5px]`}
          >
            <option value="All">All Instructors</option>
            {instructors.map((ins) => (
              <option key={ins} value={ins}>
                {ins}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-1.5 w-full sm:w-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" aria-hidden="true" />
            <select
              aria-label="Sort resources"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'date-desc' | 'date-asc' | 'title-asc' | 'format-asc'
                )
              }
              className={`${inputClassName} w-full sm:w-36 py-1.5 text-[12.5px]`}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="title-asc">Title (A–Z)</option>
              <option value="format-asc">Format (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Resource Title</th>
              <th className="py-2.5 px-4 font-medium">Hierarchy &amp; Subject</th>
              <th className="py-2.5 px-4 font-medium">Format</th>
              <th className="py-2.5 px-4 font-medium">Instructor</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium">Updated</th>
              <th className="py-2.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {paged.items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#64748B]">
                  No course materials match your search or hierarchy filter.
                </td>
              </tr>
            ) : (
              paged.items.map((mat) => {
                const status = mat.status ?? 'Published';
                return (
                  <tr key={mat.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-medium text-[#0F172A] truncate">{mat.title}</div>
                      {(mat.titleBengali || mat.titleArabic || mat.titleLocal) && (
                        <div className="text-[11.5px] text-[#64748B] truncate font-bengali">
                          {mat.titleBengali || mat.titleArabic || mat.titleLocal}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[#0F172A]">
                        {mat.subject} · <span className="text-[#475569]">{mat.classLevel}</span>
                      </div>
                      <div className="text-[11.5px] text-[#64748B]">
                        {mat.stream}
                        {mat.chapter ? ` · ${mat.chapter}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#14532D] whitespace-nowrap">
                      {displayLmsFormat(mat.format)}
                    </td>
                    <td className="py-3 px-4 text-[#475569] whitespace-nowrap">{mat.uploadedBy}</td>
                    <td className="py-3 px-4">
                      <StatusLabel status={status} />
                    </td>
                    <td className="py-3 px-4 tabular-nums text-[12px] text-[#64748B] whitespace-nowrap">
                      {mat.updatedAt}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onPreview(mat)}
                          aria-label={`Preview ${mat.title}`}
                          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload(mat)}
                          aria-label={`Download ${mat.title}`}
                          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        {canEdit && (
                          <ActionMenu
                            label={`Manage ${mat.title}`}
                            items={[
                              { label: 'Edit', onClick: () => onEdit(mat) },
                              {
                                label: status === 'Published' ? 'Move to Draft' : 'Publish',
                                onClick: () => {
                                  const next = status === 'Published' ? 'Draft' : 'Published';
                                  onChangeStatus(mat.id, next);
                                  onNotify({
                                    type: 'success',
                                    message: `Material "${mat.title}" updated to ${next}.`,
                                  });
                                },
                              },
                              {
                                label: 'Archive',
                                disabled: status === 'Archived',
                                onClick: () => {
                                  onChangeStatus(mat.id, 'Archived');
                                  onNotify({ type: 'success', message: 'Material archived.' });
                                },
                              },
                              ...(canDelete
                                ? [
                                    {
                                      label: 'Delete',
                                      tone: 'danger' as const,
                                      onClick: () =>
                                        onRequestConfirm({
                                          title: 'Delete Course Material',
                                          description: `Remove "${mat.title}" from the LMS resource library?`,
                                          confirmLabel: 'Delete Material',
                                          onConfirm: () => {
                                            onDelete(mat.id);
                                            onNotify({
                                              type: 'success',
                                              message: 'Course material removed.',
                                            });
                                          },
                                        }),
                                    },
                                  ]
                                : []),
                            ]}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        page={paged.page}
        totalPages={paged.totalPages}
        startItem={paged.startItem}
        endItem={paged.endItem}
        totalItems={paged.totalItems}
        onPageChange={setPage}
      />
    </div>
  );
}

/* --------------------------------------------------------------------------
   2. Lessons Section
   -------------------------------------------------------------------------- */
export function LessonsSection({
  lessons,
  hierarchy,
  canEdit,
  canDelete,
  isStudentView = false,
  onViewLesson,
  onEditLesson,
  onChangeStatus,
  onDeleteLesson,
  onRequestConfirm,
  onNotify,
}: {
  lessons: LmsLesson[];
  hierarchy: LmsHierarchyFilter;
  canEdit: boolean;
  canDelete: boolean;
  isStudentView?: boolean;
  onViewLesson: (les: LmsLesson) => void;
  onEditLesson: (les: LmsLesson) => void;
  onChangeStatus: (id: string, status: 'Published' | 'Draft' | 'Archived') => void;
  onDeleteLesson: (id: string) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Published' | 'Draft' | 'Archived'>('All');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lessons
      .filter((l) => {
        if (hierarchy.academicYear !== 'All' && (l.academicYear ?? '') !== hierarchy.academicYear) {
          return false;
        }
        if (hierarchy.stream !== 'All' && l.stream !== hierarchy.stream) return false;
        if (hierarchy.classLevel !== 'All' && l.classLevel !== hierarchy.classLevel) return false;
        if (hierarchy.subject !== 'All' && l.subject !== hierarchy.subject) return false;
        if (hierarchy.chapter !== 'All' && (l.chapter ?? '') !== hierarchy.chapter) return false;
        if (statusFilter !== 'All' && l.status !== statusFilter) return false;
        if (q) {
          const hay = [l.title, l.titleArabic, l.titleBengali, l.subject, l.chapter, l.instructor]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.unitNumber - b.unitNumber);
  }, [lessons, hierarchy, statusFilter, search]);

  const paged = paginateList(filtered, page, 8);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!isStudentView ? (
          <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md">
            {(['All', 'Published', 'Draft', 'Archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 text-[12px] font-medium rounded transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#0F172A]'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-[12.5px] text-[#64748B] font-medium">
            Published lesson units ({filtered.length})
          </div>
        )}

        <div className="relative w-full sm:w-64">
          <Search
            className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search lesson, chapter, instructor..."
            className={`${inputClassName} pl-8 py-1.5 text-[12.5px]`}
          />
        </div>
      </div>

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Unit</th>
              <th className="py-2.5 px-4 font-medium">Lesson &amp; Chapter</th>
              <th className="py-2.5 px-4 font-medium">Subject &amp; Class</th>
              <th className="py-2.5 px-4 font-medium">Instructor</th>
              <th className="py-2.5 px-4 font-medium text-right">Completion</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {paged.items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#64748B]">
                  No lessons match the selected criteria.
                </td>
              </tr>
            ) : (
              paged.items.map((les) => (
                <tr key={les.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4 tabular-nums font-medium text-[#64748B] whitespace-nowrap">
                    Unit {String(les.unitNumber).padStart(2, '0')}
                    <div className="text-[11px] font-normal">{les.duration}</div>
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-medium text-[#0F172A] truncate">{les.title}</div>
                    <div className="text-[11.5px] text-[#64748B] truncate">
                      {les.chapter ?? les.titleArabic ?? 'Core Syllabus Unit'}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-[#0F172A]">
                      {les.subject} · {les.classLevel}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">{les.stream}</div>
                  </td>
                  <td className="py-3 px-4 text-[#475569] whitespace-nowrap">
                    {les.instructor ?? 'Assigned Faculty'}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums font-semibold text-[#14532D]">
                    {les.completionRate}%
                  </td>
                  <td className="py-3 px-4">
                    <StatusLabel status={les.status} />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewLesson(les)}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        View
                      </button>
                      {canEdit && (
                        <ActionMenu
                          label={`Actions for ${les.title}`}
                          items={[
                            { label: 'Edit Lesson', onClick: () => onEditLesson(les) },
                            {
                              label: les.status === 'Published' ? 'Move to Draft' : 'Publish',
                              onClick: () => {
                                const next = les.status === 'Published' ? 'Draft' : 'Published';
                                onChangeStatus(les.id, next);
                                onNotify({
                                  type: 'success',
                                  message: `Lesson "${les.title}" moved to ${next}.`,
                                });
                              },
                            },
                            {
                              label: 'Archive',
                              disabled: les.status === 'Archived',
                              onClick: () => {
                                onChangeStatus(les.id, 'Archived');
                                onNotify({ type: 'success', message: 'Lesson archived.' });
                              },
                            },
                            ...(canDelete
                              ? [
                                  {
                                    label: 'Delete',
                                    tone: 'danger' as const,
                                    onClick: () =>
                                      onRequestConfirm({
                                        title: 'Delete Lesson',
                                        description: `Delete lesson "${les.title}"?`,
                                        confirmLabel: 'Delete Lesson',
                                        onConfirm: () => {
                                          onDeleteLesson(les.id);
                                          onNotify({ type: 'success', message: 'Lesson deleted.' });
                                        },
                                      }),
                                  },
                                ]
                              : []),
                          ]}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        page={paged.page}
        totalPages={paged.totalPages}
        startItem={paged.startItem}
        endItem={paged.endItem}
        totalItems={paged.totalItems}
        onPageChange={setPage}
      />
    </div>
  );
}

/* --------------------------------------------------------------------------
   3. Assignments Section
   -------------------------------------------------------------------------- */
export function AssignmentsSection({
  assignments,
  hierarchy,
  canEdit,
  canDelete,
  canSubmit,
  isStudentView = false,
  studentSubmissionsMap,
  onSubmitWork,
  onViewSubmissions,
  onEditAssignment,
  onChangeStatus,
  onDeleteAssignment,
  onRequestConfirm,
  onNotify,
}: {
  assignments: LmsAssignment[];
  hierarchy: LmsHierarchyFilter;
  canEdit: boolean;
  canDelete: boolean;
  canSubmit: boolean;
  isStudentView?: boolean;
  studentSubmissionsMap?: Map<string, LmsSubmission>;
  onSubmitWork: (asg: LmsAssignment) => void;
  onViewSubmissions: (assignmentId: string) => void;
  onEditAssignment: (asg: LmsAssignment) => void;
  onChangeStatus: (id: string, status: 'Active' | 'Closed' | 'Draft') => void;
  onDeleteAssignment: (id: string) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Draft' | 'Closed'>('All');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((a) => {
      if (hierarchy.academicYear !== 'All' && (a.academicYear ?? '') !== hierarchy.academicYear) {
        return false;
      }
      if (hierarchy.stream !== 'All' && a.stream !== hierarchy.stream) return false;
      if (hierarchy.classLevel !== 'All' && a.classLevel !== hierarchy.classLevel) return false;
      if (hierarchy.subject !== 'All' && a.subject !== hierarchy.subject) return false;
      if (hierarchy.chapter !== 'All' && (a.chapter ?? '') !== hierarchy.chapter) return false;
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (q) {
        const hay = [a.title, a.subject, a.classLevel, a.chapter, a.instructor]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assignments, hierarchy, statusFilter, search]);

  const paged = paginateList(filtered, page, 8);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md">
          {(isStudentView
            ? (['All', 'Active', 'Closed'] as const)
            : (['All', 'Active', 'Draft', 'Closed'] as const)
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-2.5 py-1 text-[12px] font-medium rounded transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-[#0F172A]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search assignment or subject..."
            className={`${inputClassName} pl-8 py-1.5 text-[12.5px]`}
          />
        </div>
      </div>

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Assignment &amp; Chapter</th>
              <th className="py-2.5 px-4 font-medium">Subject &amp; Class</th>
              <th className="py-2.5 px-4 font-medium">Deadline</th>
              <th className="py-2.5 px-4 font-medium text-right">
                {isStudentView ? 'My Submission' : 'Submissions'}
              </th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {paged.items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#64748B]">
                  No assignments match your filter criteria.
                </td>
              </tr>
            ) : (
              paged.items.map((asg) => {
                const mySub = isStudentView ? studentSubmissionsMap?.get(asg.id) : undefined;
                return (
                <tr key={asg.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-medium text-[#0F172A] truncate">{asg.title}</div>
                    <div className="text-[11.5px] text-[#64748B] truncate">
                      {asg.chapter ?? asg.submissionRequirements ?? 'Standard submission'}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-[#0F172A]">
                      {asg.subject} · {asg.classLevel}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">{asg.stream}</div>
                  </td>
                  <td className="py-3 px-4 tabular-nums text-[#475569] whitespace-nowrap">
                    {asg.dueDate}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    {isStudentView ? (
                      mySub ? (
                        <button
                          type="button"
                          onClick={() => onViewSubmissions(asg.id)}
                          className="font-medium text-[#14532D] hover:underline cursor-pointer"
                        >
                          {mySub.status === 'Evaluated'
                            ? `Evaluated (${mySub.marks ?? 0}/${asg.maxMarks ?? 100})`
                            : 'Submitted'}
                        </button>
                      ) : (
                        <span className="text-[12.5px] text-[#64748B]">Not Submitted</span>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => onViewSubmissions(asg.id)}
                        className="font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        {asg.submittedCount} / {asg.totalStudents}
                      </button>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <StatusLabel status={asg.status} />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      {asg.status === 'Active' && canSubmit && (
                        isStudentView && mySub ? (
                          <button
                            type="button"
                            onClick={() => onViewSubmissions(asg.id)}
                            className="text-[12.5px] font-medium text-[#475569] hover:text-[#14532D] hover:underline cursor-pointer"
                          >
                            View Entry
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSubmitWork(asg)}
                            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Submit</span>
                          </button>
                        )
                      )}
                      {canEdit && (
                        <ActionMenu
                          label={`Actions for ${asg.title}`}
                          items={[
                            {
                              label: 'View Submissions',
                              onClick: () => onViewSubmissions(asg.id),
                            },
                            { label: 'Edit Assignment', onClick: () => onEditAssignment(asg) },
                            {
                              label: asg.status === 'Active' ? 'Close Submissions' : 'Activate',
                              onClick: () => {
                                const next = asg.status === 'Active' ? 'Closed' : 'Active';
                                onChangeStatus(asg.id, next);
                                onNotify({
                                  type: 'success',
                                  message: `Assignment "${asg.title}" set to ${next}.`,
                                });
                              },
                            },
                            ...(canDelete
                              ? [
                                  {
                                    label: 'Delete',
                                    tone: 'danger' as const,
                                    onClick: () =>
                                      onRequestConfirm({
                                        title: 'Delete Assignment',
                                        description: `Remove assignment "${asg.title}"?`,
                                        confirmLabel: 'Delete Assignment',
                                        onConfirm: () => {
                                          onDeleteAssignment(asg.id);
                                          onNotify({
                                            type: 'success',
                                            message: 'Assignment removed.',
                                          });
                                        },
                                      }),
                                  },
                                ]
                              : []),
                          ]}
                        />
                      )}
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        page={paged.page}
        totalPages={paged.totalPages}
        startItem={paged.startItem}
        endItem={paged.endItem}
        totalItems={paged.totalItems}
        onPageChange={setPage}
      />
    </div>
  );
}

/* --------------------------------------------------------------------------
   4. Submissions & Grading Section
   -------------------------------------------------------------------------- */
export function SubmissionsSection({
  submissions,
  assignments,
  hierarchy,
  canGrade,
  selectedAssignmentId,
  onAssignmentFilterChange,
  onOpenGrade,
}: {
  submissions: LmsSubmission[];
  assignments: LmsAssignment[];
  hierarchy: LmsHierarchyFilter;
  canGrade: boolean;
  selectedAssignmentId: string;
  onAssignmentFilterChange: (asgId: string) => void;
  onOpenGrade: (sub: LmsSubmission) => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Submitted' | 'Evaluated'>('All');
  const [page, setPage] = useState(1);

  const assignmentMap = useMemo(() => {
    const map = new Map<string, LmsAssignment>();
    assignments.forEach((a) => map.set(a.id, a));
    return map;
  }, [assignments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((sub) => {
      const asg = assignmentMap.get(sub.assignmentId);
      if (selectedAssignmentId !== 'All' && sub.assignmentId !== selectedAssignmentId) {
        return false;
      }
      if (asg) {
        if (
          hierarchy.academicYear !== 'All' &&
          (asg.academicYear ?? '') !== hierarchy.academicYear
        ) {
          return false;
        }
        if (hierarchy.stream !== 'All' && asg.stream !== hierarchy.stream) return false;
        if (hierarchy.classLevel !== 'All' && asg.classLevel !== hierarchy.classLevel) {
          return false;
        }
        if (hierarchy.subject !== 'All' && asg.subject !== hierarchy.subject) return false;
      }
      if (statusFilter !== 'All' && sub.status !== statusFilter) return false;
      if (q) {
        const hay = [sub.id, sub.studentName, sub.studentId, sub.note, asg?.title]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [submissions, assignmentMap, selectedAssignmentId, hierarchy, statusFilter, search]);

  const paged = paginateList(filtered, page, 8);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md">
          {(['All', 'Submitted', 'Evaluated'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-2.5 py-1 text-[12px] font-medium rounded transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-[#0F172A]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {st === 'Submitted'
                ? canGrade
                  ? 'Pending Grading'
                  : 'Pending Review'
                : st === 'Evaluated'
                ? canGrade
                  ? 'Graded'
                  : 'Evaluated'
                : 'All'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            aria-label="Filter submissions by assignment"
            value={selectedAssignmentId}
            onChange={(e) => {
              onAssignmentFilterChange(e.target.value);
              setPage(1);
            }}
            className={`${inputClassName} w-full sm:w-56 py-1.5 text-[12.5px]`}
          >
            <option value="All">All Assignments</option>
            {assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>

          {canGrade && (
            <div className="relative w-full sm:w-60">
              <Search
                className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search student or ID..."
                className={`${inputClassName} pl-8 py-1.5 text-[12.5px]`}
              />
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Student</th>
              <th className="py-2.5 px-4 font-medium">Assignment</th>
              <th className="py-2.5 px-4 font-medium">Submission Note</th>
              <th className="py-2.5 px-4 font-medium">Submitted</th>
              <th className="py-2.5 px-4 font-medium text-right">Marks</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {paged.items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#64748B]">
                  No student submissions match your filter.
                </td>
              </tr>
            ) : (
              paged.items.map((sub) => {
                const asg = assignmentMap.get(sub.assignmentId);
                const maxMarks = asg?.maxMarks ?? 100;
                return (
                  <tr key={sub.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#0F172A]">{sub.studentName}</div>
                      <div className="text-[11.5px] text-[#64748B] tabular-nums">
                        {sub.studentId} · {sub.id}
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-[220px]">
                      <div className="text-[#0F172A] truncate">{asg?.title ?? sub.assignmentId}</div>
                      {asg && (
                        <div className="text-[11.5px] text-[#64748B] truncate">
                          {asg.subject} · {asg.classLevel}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="text-[#475569] line-clamp-2">{sub.note}</div>
                      {sub.feedback && (
                        <div className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                          Feedback: {sub.feedback}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 tabular-nums text-[12px] text-[#64748B] whitespace-nowrap">
                      {sub.submittedAt}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums font-semibold text-[#14532D] whitespace-nowrap">
                      {sub.marks !== undefined ? `${sub.marks}/${maxMarks}` : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={sub.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenGrade(sub)}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        {canGrade
                          ? sub.status === 'Evaluated'
                            ? 'Update Grade'
                            : 'Evaluate'
                          : 'View & History'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        page={paged.page}
        totalPages={paged.totalPages}
        startItem={paged.startItem}
        endItem={paged.endItem}
        totalItems={paged.totalItems}
        onPageChange={setPage}
      />
    </div>
  );
}

/* --------------------------------------------------------------------------
   5. Stream-wise & Class-wise Resource Statistics Drawer/Panel
   -------------------------------------------------------------------------- */
export function LmsAnalyticsPanel({
  materials,
  lessons,
  assignments,
  onSelectStream,
  onSelectClass,
}: {
  materials: LmsMaterial[];
  lessons: LmsLesson[];
  assignments: LmsAssignment[];
  onSelectStream: (stream: string) => void;
  onSelectClass: (stream: string, classLevel: string) => void;
}) {
  const streamStats = useMemo(() => {
    return EDUCATION_STREAMS.map((st) => {
      const matCount = materials.filter((m) => m.stream === st.name).length;
      const lesCount = lessons.filter((l) => l.stream === st.name).length;
      const asgCount = assignments.filter((a) => a.stream === st.name).length;
      return {
        stream: st.name,
        materials: matCount,
        lessons: lesCount,
        assignments: asgCount,
        total: matCount + lesCount + asgCount,
      };
    }).filter((row) => row.total > 0);
  }, [materials, lessons, assignments]);

  const classStats = useMemo(() => {
    const map = new Map<
      string,
      { stream: string; classLevel: string; materials: number; lessons: number; assignments: number }
    >();
    const bump = (
      stream: string,
      classLevel: string,
      field: 'materials' | 'lessons' | 'assignments'
    ) => {
      const key = `${stream}::${classLevel}`;
      const existing = map.get(key) ?? {
        stream,
        classLevel,
        materials: 0,
        lessons: 0,
        assignments: 0,
      };
      existing[field] += 1;
      map.set(key, existing);
    };
    materials.forEach((m) => bump(m.stream, m.classLevel, 'materials'));
    lessons.forEach((l) => bump(l.stream, l.classLevel, 'lessons'));
    assignments.forEach((a) => bump(a.stream, a.classLevel, 'assignments'));
    return Array.from(map.values()).sort(
      (a, b) =>
        b.materials + b.lessons + b.assignments - (a.materials + a.lessons + a.assignments)
    );
  }, [materials, lessons, assignments]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="border border-[#E2E8F0] rounded-lg bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <h3 className="text-[13.5px] font-semibold text-[#0F172A]">
            Stream-Wise Resource Distribution
          </h3>
        </div>
        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[#64748B]">
              <th className="py-2 px-4 font-medium">Education Stream</th>
              <th className="py-2 px-3 font-medium text-right">Materials</th>
              <th className="py-2 px-3 font-medium text-right">Lessons</th>
              <th className="py-2 px-4 font-medium text-right">Assignments</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {streamStats.map((row) => (
              <tr
                key={row.stream}
                onClick={() => onSelectStream(row.stream)}
                className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
              >
                <td className="py-2.5 px-4 font-medium text-[#14532D]">{row.stream}</td>
                <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                  {row.materials}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                  {row.lessons}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[#0F172A]">
                  {row.assignments}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border border-[#E2E8F0] rounded-lg bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <h3 className="text-[13.5px] font-semibold text-[#0F172A]">
            Class / Marhala Coverage
          </h3>
        </div>
        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[#64748B]">
              <th className="py-2 px-4 font-medium">Class / Marhala</th>
              <th className="py-2 px-3 font-medium text-right">Materials</th>
              <th className="py-2 px-3 font-medium text-right">Lessons</th>
              <th className="py-2 px-4 font-medium text-right">Assignments</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {classStats.map((row) => (
              <tr
                key={`${row.stream}-${row.classLevel}`}
                onClick={() => onSelectClass(row.stream, row.classLevel)}
                className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
              >
                <td className="py-2.5 px-4">
                  <div className="font-medium text-[#0F172A]">{row.classLevel}</div>
                  <div className="text-[11px] text-[#64748B]">{row.stream}</div>
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                  {row.materials}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                  {row.lessons}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[#0F172A]">
                  {row.assignments}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
