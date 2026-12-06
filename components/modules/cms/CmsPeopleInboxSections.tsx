'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, ChevronUp, Download, FileText, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  CmsLeader,
  CmsResidentialConfig,
  CmsSiteData,
  CmsTeacherProfile,
  ContentStatus,
  PublicAdmissionSubmission,
  PublicContactInquiry,
  PublicExamResult,
} from '@/lib/cms-types';
import { MediaKey, PUBLIC_MEDIA } from '@/lib/public-media';
import { downloadAdmissionFormPdf } from '@/lib/pdf-utils';
import {
  FormField,
  PrimaryButton,
  SecondaryButton,
  StatusLabel,
  inputClassName,
} from '@/components/ui/Primitives';
import { ActionMenu, ConfirmDialogState, FeedbackState, FilterToolbar } from './cms-ui';
import { CampusItemKind, EditingCampusItem } from './CmsModals';

/* --------------------------------------------------------------------------
   5. Admission Circular Controls Section
   -------------------------------------------------------------------------- */
export function AdmissionsCircularSection({
  config,
  onUpdateConfig,
  onNotify,
}: {
  config: CmsSiteData['admissionConfig'];
  onUpdateConfig: (patch: Partial<CmsSiteData['admissionConfig']>) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [newRequirement, setNewRequirement] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [customUrl, setCustomUrl] = useState('');

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a valid PDF document (.pdf).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      alert('File size exceeds 8MB. Please select a smaller PDF file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        const kbSize = Math.round(file.size / 1024);
        onUpdateConfig({
          printableFormPdfUrl: event.target.result,
          printableFormFileName: file.name,
          printableFormFileSize: `${kbSize > 1024 ? (kbSize / 1024).toFixed(1) + ' MB' : kbSize + ' KB'} (PDF)`,
          printableFormUpdatedAt: new Date().toISOString().slice(0, 10),
        });
        onNotify({
          type: 'success',
          message: `Attached "${file.name}" to the public admission form download.`,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Public Admission Circular</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Controls online intake availability, headlines, and required document checklists on /admission.
          </p>
        </div>
        <StatusLabel
          status={config.isOpen ? 'Published' : 'Closed'}
          label={config.isOpen ? 'Intake Open' : 'Intake Closed'}
        />
      </div>

      <div className="border border-[#E2E8F0] rounded-md p-5 space-y-5">
        <label className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] cursor-pointer">
          <div>
            <div className="text-[13.5px] font-medium text-[#0F172A]">
              Accept Online Admission Submissions
            </div>
            <div className="text-[12px] text-[#64748B]">
              Enable or pause guardian applications from the public website.
            </div>
          </div>
          <input
            type="checkbox"
            checked={config.isOpen}
            onChange={(e) => {
              onUpdateConfig({ isOpen: e.target.checked });
              onNotify({
                type: 'success',
                message: e.target.checked
                  ? 'Public online admissions opened.'
                  : 'Public online admissions paused.',
              });
            }}
            className="h-4 w-4 rounded border-[#CBD5E1] text-[#14532D] focus:ring-[#14532D]"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Academic Session Label">
            <input
              type="text"
              value={config.sessionLabel}
              onChange={(e) => onUpdateConfig({ sessionLabel: e.target.value })}
              className={inputClassName}
            />
          </FormField>
          <FormField label="Application Deadline">
            <input
              type="text"
              value={config.deadline}
              onChange={(e) => onUpdateConfig({ deadline: e.target.value })}
              className={inputClassName}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Circular Headline (English)">
            <input
              type="text"
              value={config.circularTitle}
              onChange={(e) => onUpdateConfig({ circularTitle: e.target.value })}
              className={inputClassName}
            />
          </FormField>
          <FormField label="Circular Headline (Bengali)">
            <input
              type="text"
              value={config.circularTitleBengali}
              onChange={(e) => onUpdateConfig({ circularTitleBengali: e.target.value })}
              className={`${inputClassName} font-bengali`}
            />
          </FormField>
        </div>

        <FormField label="Eligibility Summary Note">
          <textarea
            rows={2}
            value={config.eligibilityNote}
            onChange={(e) => onUpdateConfig({ eligibilityNote: e.target.value })}
            className={inputClassName}
          />
        </FormField>
      </div>

      <div className="border border-[#E2E8F0] rounded-md p-5 space-y-4">
        <div className="text-[13.5px] font-semibold text-[#0F172A]">
          Required Admission Documents ({config.requirements.length})
        </div>
        <ul className="divide-y divide-[#E2E8F0] text-[13px]">
          {config.requirements.map((req, idx) => (
            <li key={idx} className="py-2.5 flex items-center justify-between gap-3">
              <span className="text-[#334155]">
                <span className="tabular-nums text-[#64748B] mr-2">{idx + 1}.</span>
                {req}
              </span>
              <button
                type="button"
                onClick={() => {
                  onUpdateConfig({
                    requirements: config.requirements.filter((_, i) => i !== idx),
                  });
                  onNotify({ type: 'success', message: 'Document requirement removed.' });
                }}
                className="text-[12px] text-[#991B1B] hover:underline cursor-pointer shrink-0"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 pt-2">
          <input
            type="text"
            value={newRequirement}
            onChange={(e) => setNewRequirement(e.target.value)}
            placeholder="Add required document..."
            className={inputClassName}
          />
          <SecondaryButton
            onClick={() => {
              if (!newRequirement.trim()) return;
              onUpdateConfig({
                requirements: [...config.requirements, newRequirement.trim()],
              });
              setNewRequirement('');
              onNotify({ type: 'success', message: 'Document requirement added.' });
            }}
          >
            Add
          </SecondaryButton>
        </div>
      </div>

      {/* Printable Admission Form PDF Attachment Section */}
      <div className="border border-[#E2E8F0] rounded-md p-5 space-y-4 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#E2E8F0]">
          <div>
            <h4 className="text-[14px] font-semibold text-[#0F172A] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#14532D]" />
              Printable Admission Form PDF (ভর্তি ফরমের পিডিএফ ফাইল)
            </h4>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Attach an official PDF document here. Guardians and applicants clicking &quot;Download Printable Form&quot; on /admission will download this PDF.
            </p>
          </div>
          <span className="text-[11.5px] font-medium text-[#14532D] bg-[#F0FDF4] px-2.5 py-1 rounded border border-[#BBF7D0]">
            {config.printableFormPdfUrl ? 'Custom PDF Attached' : 'Institutional PDF Active'}
          </span>
        </div>

        {/* Current status display */}
        <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#14532D] shrink-0 font-bold text-[11px]">
              PDF
            </div>
            <div>
              <div className="font-semibold text-[13.5px] text-[#0F172A]">
                {config.printableFormFileName || 'Mahadush_Shaikh_Idris_Admission_Form_2026.pdf'}
              </div>
              <div className="text-[12px] text-[#64748B]">
                {config.printableFormFileSize || 'Standard Institutional PDF'} · Updated{' '}
                {config.printableFormUpdatedAt || 'Active Session'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadAdmissionFormPdf(config)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#14532D] border border-[#14532D] hover:bg-[#F0FDF4] rounded-md transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download / Preview PDF
            </button>
            {config.printableFormPdfUrl && (
              <button
                type="button"
                onClick={() => {
                  onUpdateConfig({
                    printableFormPdfUrl: undefined,
                    printableFormFileName: 'Mahadush_Shaikh_Idris_Admission_Form_2026.pdf',
                    printableFormFileSize: '420 KB (Official PDF)',
                    printableFormUpdatedAt: new Date().toISOString().slice(0, 10),
                  });
                  onNotify({
                    type: 'success',
                    message: 'Attached PDF reset to default institutional PDF.',
                  });
                }}
                className="px-2.5 py-1.5 text-[12px] text-[#991B1B] hover:underline cursor-pointer"
              >
                Reset to Default
              </button>
            )}
          </div>
        </div>

        {/* Upload controls */}
        <div className="space-y-3 pt-1">
          <input
            type="file"
            ref={fileInputRef}
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={handlePdfUpload}
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-md transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload PDF File (ডিভাইস থেকে পিডিএফ আপলোড)
            </button>
            <span className="text-[12px] text-[#64748B]">Supports any official PDF format up to 8MB</span>
          </div>

          <div className="pt-2">
            <div className="text-[12px] font-medium text-[#475569] mb-1">
              Or Attach External PDF Web URL (অথবা সরাসরি পিডিএফ ওয়েব লিঙ্ক দিন)
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="https://example.com/admission-form.pdf"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                className={inputClassName}
              />
              <SecondaryButton
                onClick={() => {
                  if (!customUrl.trim()) return;
                  const url = customUrl.trim();
                  const filename = url.split('/').pop()?.split('?')[0] || 'Admission_Form.pdf';
                  onUpdateConfig({
                    printableFormPdfUrl: url,
                    printableFormFileName: filename.endsWith('.pdf') ? filename : `${filename}.pdf`,
                    printableFormFileSize: 'External PDF Document',
                    printableFormUpdatedAt: new Date().toISOString().slice(0, 10),
                  });
                  setCustomUrl('');
                  onNotify({
                    type: 'success',
                    message: 'Attached PDF web URL updated successfully.',
                  });
                }}
              >
                Link URL
              </SecondaryButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   6. Exam Results Publisher Section
   -------------------------------------------------------------------------- */
export function ResultsSection({
  results,
  onOpenResultModal,
  onTogglePublish,
  onDeleteResult,
  onRequestConfirm,
  onNotify,
}: {
  results: PublicExamResult[];
  onOpenResultModal: () => void;
  onTogglePublish: (studentId: string, examSession: string) => void;
  onDeleteResult: (studentId: string, examSession: string) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [search, setSearch] = useState('');
  const [visibility, setVisibility] = useState<'All' | 'Published' | 'Draft'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return results.filter((r) => {
      if (visibility === 'Published' && !r.published) return false;
      if (visibility === 'Draft' && r.published) return false;
      if (
        q &&
        !r.studentId.toLowerCase().includes(q) &&
        !r.examSession.toLowerCase().includes(q) &&
        !r.classLevel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [results, visibility, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Public Examination Results</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Approved results searchable by guardians on /academics/results.
          </p>
        </div>
        <PrimaryButton onClick={onOpenResultModal} className="inline-flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Publish Result</span>
        </PrimaryButton>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md">
          {(['All', 'Published', 'Draft'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setVisibility(tab)}
              className={`px-2.5 py-1 text-[12px] font-medium rounded transition-colors cursor-pointer ${
                visibility === tab
                  ? 'bg-white text-[#0F172A]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {tab === 'Draft' ? 'Unpublished' : tab}
            </button>
          ))}
        </div>
        <FilterToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search Student ID or session..."
        />
      </div>

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Student ID</th>
              <th className="py-2.5 px-4 font-medium">Session &amp; Class</th>
              <th className="py-2.5 px-4 font-medium text-right">Score</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#64748B]">
                  No examination results match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((res) => (
                <tr
                  key={`${res.studentId}-${res.examSession}`}
                  className="hover:bg-[#F8FAFC] transition-colors"
                >
                  <td className="py-3 px-4 tabular-nums font-semibold text-[#14532D]">
                    {res.studentId}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#0F172A]">{res.examSession}</div>
                    <div className="text-[11.5px] text-[#64748B]">
                      {res.program} · {res.classLevel}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    <span className="font-medium text-[#0F172A]">
                      {res.totalMarks}/{res.maxMarks}
                    </span>{' '}
                    <span className="text-[#64748B]">({res.grade})</span>
                  </td>
                  <td className="py-3 px-4">
                    <StatusLabel status={res.published ? 'Published' : 'Unpublished'} />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onTogglePublish(res.studentId, res.examSession);
                          onNotify({
                            type: 'success',
                            message: res.published
                              ? `Result for ${res.studentId} unpublished.`
                              : `Result for ${res.studentId} published.`,
                          });
                        }}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        {res.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <ActionMenu
                        label={`Actions for ${res.studentId}`}
                        items={[
                          {
                            label: 'Delete',
                            tone: 'danger',
                            onClick: () =>
                              onRequestConfirm({
                                title: 'Remove Exam Result',
                                description: `Remove public result for ${res.studentId} (${res.examSession})?`,
                                confirmLabel: 'Remove Result',
                                onConfirm: () => {
                                  onDeleteResult(res.studentId, res.examSession);
                                  onNotify({
                                    type: 'success',
                                    message: `Removed result for ${res.studentId}.`,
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
   7. Faculty & Leadership Section
   -------------------------------------------------------------------------- */
const LEADER_MEDIA_OPTIONS: { key: MediaKey; label: string }[] = [
  { key: 'principal', label: 'Principal / Mudir Portrait' },
  { key: 'teacher-abdur-rahman', label: 'Senior Kitab Scholar Portrait' },
  { key: 'teacher-nurul-islam', label: 'Mufti & Jurisprudence Portrait' },
  { key: 'classroom', label: 'Classroom Dars Scene' },
];

function getTeacherInitials(name: string): string {
  return name
    .replace(/^(Maulana|Mufti|Qari|Prof\.|Ustadh|Ustadha)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function compressLeaderPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const img = new window.Image();
      img.onload = () => {
        const maxSide = 480;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function FacultySection({
  leadership,
  teachers,
  onUpdateLeader,
  onOpenTeacherModal,
  onDeleteTeacher,
  onRequestConfirm,
  onNotify,
}: {
  leadership: CmsSiteData['leadership'];
  teachers: CmsSiteData['teachers'];
  onUpdateLeader: (id: string, patch: Partial<CmsLeader>) => void;
  onOpenTeacherModal: (teacher: CmsTeacherProfile | null) => void;
  onDeleteTeacher: (id: string) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const leader = leadership[0];
  const [leadName, setLeadName] = useState(leader?.name ?? '');
  const [leadNameBn, setLeadNameBn] = useState(leader?.nameBengali ?? '');
  const [leadDesignation, setLeadDesignation] = useState(leader?.designation ?? '');
  const [leadQual, setLeadQual] = useState(leader?.qualifications ?? '');
  const [leadMedia, setLeadMedia] = useState<MediaKey>(leader?.mediaKey ?? 'principal');
  const [leadPhotoUrl, setLeadPhotoUrl] = useState<string>(leader?.photoUrl ?? '');
  const [leadUploadError, setLeadUploadError] = useState<string | null>(null);
  const [leadShort, setLeadShort] = useState(leader?.shortMessage ?? '');
  const [leadFull, setLeadFull] = useState(leader?.fullMessage ?? '');
  const [showLeaderFull, setShowLeaderFull] = useState(false);
  const leaderFileRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState('');

  const filteredTeachers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teachers;
    return teachers.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.designation.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q) ||
        (t.specialization ?? '').toLowerCase().includes(q) ||
        (t.subjects ?? []).join(' ').toLowerCase().includes(q)
    );
  }, [teachers, search]);

  const leaderPreview = PUBLIC_MEDIA[leadMedia] ?? PUBLIC_MEDIA.principal;
  const leaderThumbSrc = leadPhotoUrl || leaderPreview.src;

  const handleLeaderPhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLeadUploadError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setLeadUploadError('Image file must be under 8 MB.');
      return;
    }
    try {
      setLeadUploadError(null);
      const compressed = await compressLeaderPhoto(file);
      setLeadPhotoUrl(compressed);
    } catch {
      setLeadUploadError('Could not load the selected image. Please try another file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {leader && (
        <div className="border border-[#E2E8F0] rounded-md p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => leaderFileRef.current?.click()}
                title="Upload leadership photo from gallery"
                className="relative w-12 h-12 rounded-md overflow-hidden border border-[#CBD5E1] hover:border-[#14532D] bg-[#F8FAFC] shrink-0 cursor-pointer transition-colors"
              >
                <Image
                  src={leaderThumbSrc}
                  alt={leadName || leaderPreview.alt}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover object-top"
                  sizes="48px"
                />
              </button>
              <div>
                <h3 className="text-[14.5px] font-semibold text-[#0F172A]">
                  Institutional Leadership &amp; Principal&apos;s Message
                </h3>
                <p className="text-[12px] text-[#64748B]">
                  {leadName} · {leadDesignation}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={leaderFileRef}
                type="file"
                accept="image/*"
                aria-label="Upload principal portrait from gallery"
                onChange={handleLeaderPhotoSelect}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => leaderFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] hover:bg-[#DCFCE7] rounded-md transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{leadPhotoUrl ? 'Change Photo' : 'Upload Photo'}</span>
              </button>
              {leadPhotoUrl && (
                <button
                  type="button"
                  onClick={() => setLeadPhotoUrl('')}
                  className="inline-flex items-center gap-1 px-2 py-1.5 text-[12px] font-medium text-[#991B1B] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-md transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Photo</span>
                </button>
              )}
              <SecondaryButton
                onClick={() => setShowLeaderFull((prev) => !prev)}
                className="inline-flex items-center gap-1 py-1.5 px-2.5 text-[12px]"
              >
                <span>{showLeaderFull ? 'Hide Full Profile' : 'Edit Full Profile'}</span>
                {showLeaderFull ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </SecondaryButton>
              <PrimaryButton
                onClick={() => {
                  onUpdateLeader(leader.id, {
                    name: leadName.trim() || leader.name,
                    nameBengali: leadNameBn.trim() || leader.nameBengali,
                    designation: leadDesignation.trim() || leader.designation,
                    qualifications: leadQual.trim() || leader.qualifications,
                    mediaKey: leadMedia,
                    photoUrl: leadPhotoUrl || undefined,
                    shortMessage: leadShort.trim(),
                    fullMessage: leadFull.trim(),
                  });
                  onNotify({
                    type: 'success',
                    message: 'Leadership profile & message updated.',
                  });
                }}
              >
                Save Leadership
              </PrimaryButton>
            </div>
          </div>

          {leadUploadError && (
            <p className="text-[12px] text-[#991B1B]">{leadUploadError}</p>
          )}

          <FormField label="Homepage Principal Quote">
            <textarea
              rows={2}
              aria-label="Principal homepage quote"
              value={leadShort}
              onChange={(e) => setLeadShort(e.target.value)}
              className={inputClassName}
            />
          </FormField>

          {showLeaderFull && (
            <div className="pt-4 border-t border-[#E2E8F0] space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <FormField label="Leader Name (English)">
                  <input
                    type="text"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Leader Name (Bengali)">
                  <input
                    type="text"
                    value={leadNameBn}
                    onChange={(e) => setLeadNameBn(e.target.value)}
                    className={`${inputClassName} font-bengali`}
                  />
                </FormField>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <FormField label="Designation">
                  <input
                    type="text"
                    value={leadDesignation}
                    onChange={(e) => setLeadDesignation(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Qualifications">
                  <input
                    type="text"
                    value={leadQual}
                    onChange={(e) => setLeadQual(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Preset Portrait">
                  <select
                    value={leadMedia}
                    onChange={(e) => {
                      setLeadPhotoUrl('');
                      setLeadMedia(e.target.value as MediaKey);
                    }}
                    className={inputClassName}
                  >
                    {LEADER_MEDIA_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
              <FormField label="Full Leadership Message (shown on /about/leadership)">
                <textarea
                  rows={4}
                  value={leadFull}
                  onChange={(e) => setLeadFull(e.target.value)}
                  className={inputClassName}
                />
              </FormField>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              Faculty Directory ({teachers.length})
            </h3>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Portraits, academic credentials, subjects, and consultation hours shown on /about/teachers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <FilterToolbar
              searchValue={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search faculty..."
            />
            <PrimaryButton
              onClick={() => onOpenTeacherModal(null)}
              className="inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Faculty</span>
            </PrimaryButton>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 px-4 font-medium">Faculty Member</th>
                <th className="py-2.5 px-4 font-medium">Designation &amp; Experience</th>
                <th className="py-2.5 px-4 font-medium">Department &amp; Campus</th>
                <th className="py-2.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {filteredTeachers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[#64748B]">
                    No faculty profiles match your search.
                  </td>
                </tr>
              ) : (
                filteredTeachers.map((t) => {
                  const media = t.mediaKey ? PUBLIC_MEDIA[t.mediaKey] : null;
                  const thumbSrc = t.photoUrl || media?.src || null;
                  return (
                    <tr key={t.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-md overflow-hidden border border-[#E2E8F0] bg-[#F1F5F9] shrink-0 flex items-center justify-center">
                            {thumbSrc ? (
                              <Image
                                src={thumbSrc}
                                alt={t.name}
                                fill
                                referrerPolicy="no-referrer"
                                className="object-cover object-top"
                                sizes="40px"
                              />
                            ) : (
                              <span className="text-[11.5px] font-semibold text-[#14532D]">
                                {getTeacherInitials(t.name)}
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-[#0F172A]">{t.name}</div>
                            <div className="text-[11.5px] text-[#64748B]">{t.qualification}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-[#334155] font-medium">{t.designation}</div>
                        <div className="text-[11.5px] text-[#64748B]">
                          {t.experience || 'Experienced Educator'}
                          {t.subjects && t.subjects.length > 0
                            ? ` · ${t.subjects.length} subjects`
                            : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#64748B]">
                        <div>{t.department}</div>
                        <div className="text-[11.5px]">{t.campus}</div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <SecondaryButton
                            onClick={() => onOpenTeacherModal(t)}
                            className="inline-flex items-center gap-1 py-1 px-2.5 text-[12px]"
                          >
                            <Pencil className="w-3 h-3" aria-hidden="true" />
                            <span>Edit</span>
                          </SecondaryButton>
                          <SecondaryButton
                            onClick={() =>
                              onRequestConfirm({
                                title: 'Remove Faculty Profile',
                                description: `Remove ${t.name} from the public faculty directory?`,
                                confirmLabel: 'Remove',
                                onConfirm: () => {
                                  onDeleteTeacher(t.id);
                                  onNotify({ type: 'success', message: `${t.name} removed.` });
                                },
                              })
                            }
                            className="py-1 px-2.5 text-[12px] text-[#991B1B]"
                          >
                            Remove
                          </SecondaryButton>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   8. Campus Life, Residential Routine & FAQ Section
   -------------------------------------------------------------------------- */
type CampusSubTab = CampusItemKind | 'residential';

export function CampusLifeSection({
  data,
  onOpenAddModal,
  onOpenEditModal,
  onUpdateFacilityStatus,
  onDeleteFacility,
  onUpdateEventStatus,
  onDeleteEvent,
  onUpdateGalleryStatus,
  onDeleteGalleryItem,
  onDeleteFaq,
  onUpdateResidentialLife,
  onRequestConfirm,
  onNotify,
}: {
  data: CmsSiteData;
  onOpenAddModal: (kind: CampusItemKind) => void;
  onOpenEditModal: (editingItem: EditingCampusItem) => void;
  onUpdateFacilityStatus: (id: string, status: ContentStatus) => void;
  onDeleteFacility: (id: string) => void;
  onUpdateEventStatus: (id: string, status: ContentStatus) => void;
  onDeleteEvent: (id: string) => void;
  onUpdateGalleryStatus: (id: string, status: ContentStatus) => void;
  onDeleteGalleryItem: (id: string) => void;
  onDeleteFaq: (id: string) => void;
  onUpdateResidentialLife: (patch: Partial<CmsResidentialConfig>) => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [subKind, setSubKind] = useState<CampusSubTab>('facility');
  const [routine, setRoutine] = useState(data.residentialLife.routine);
  const [sup1, setSup1] = useState(data.residentialLife.supervisionParagraph1);
  const [sup2, setSup2] = useState(data.residentialLife.supervisionParagraph2);
  const [newTime, setNewTime] = useState('');
  const [newActivity, setNewActivity] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Campus content type"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-md"
        >
          {(
            [
              { id: 'facility', label: `Facilities (${data.facilities.length})` },
              { id: 'event', label: `Events (${data.events.length})` },
              { id: 'gallery', label: `Gallery (${data.gallery.length})` },
              { id: 'faq', label: `FAQs (${data.faqs.length})` },
              { id: 'residential', label: 'Residential Life' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubKind(item.id)}
              className={`px-3 py-1.5 text-[12.5px] font-medium rounded transition-colors cursor-pointer ${
                subKind === item.id
                  ? 'bg-white text-[#0F172A]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {subKind !== 'residential' ? (
          <PrimaryButton
            onClick={() => onOpenAddModal(subKind)}
            className="inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Add{' '}
              {subKind === 'facility'
                ? 'Facility'
                : subKind === 'event'
                  ? 'Event'
                  : subKind === 'gallery'
                    ? 'Media'
                    : 'FAQ'}
            </span>
          </PrimaryButton>
        ) : (
          <PrimaryButton
            onClick={() => {
              onUpdateResidentialLife({
                routine: routine.filter((r) => r.time.trim() && r.activity.trim()),
                supervisionParagraph1: sup1.trim(),
                supervisionParagraph2: sup2.trim(),
              });
              onNotify({
                type: 'success',
                message: 'Residential Life schedule and welfare standards updated.',
              });
            }}
          >
            Save Residential Page
          </PrimaryButton>
        )}
      </div>

      {subKind === 'residential' ? (
        <div className="space-y-5">
          <div className="border border-[#E2E8F0] rounded-md p-5 space-y-3">
            <div>
              <h4 className="text-[13.5px] font-semibold text-[#0F172A]">
                Daily Darul Iqamah Boarding Schedule
              </h4>
              <p className="text-[12px] text-[#64748B]">
                Published on /campus-life/residential.
              </p>
            </div>
            <div className="space-y-2.5">
              {routine.map((slot, idx) => (
                <div
                  key={slot.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <input
                    type="text"
                    aria-label="Schedule time range"
                    value={slot.time}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRoutine((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, time: val } : item))
                      );
                    }}
                    className={`${inputClassName} sm:col-span-4 tabular-nums`}
                  />
                  <input
                    type="text"
                    aria-label="Schedule activity"
                    value={slot.activity}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRoutine((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, activity: val } : item))
                      );
                    }}
                    className={`${inputClassName} sm:col-span-7`}
                  />
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      aria-label="Remove routine slot"
                      onClick={() =>
                        setRoutine((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-2 text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="e.g., 09:30 PM – 10:00 PM"
                className={`${inputClassName} sm:col-span-4`}
              />
              <input
                type="text"
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
                placeholder="Add new schedule activity..."
                className={`${inputClassName} sm:col-span-6`}
              />
              <div className="sm:col-span-2 flex justify-end">
                <SecondaryButton
                  onClick={() => {
                    if (!newTime.trim() || !newActivity.trim()) return;
                    setRoutine((prev) => [
                      ...prev,
                      {
                        id: `res-${Date.now()}`,
                        time: newTime.trim(),
                        activity: newActivity.trim(),
                      },
                    ]);
                    setNewTime('');
                    setNewActivity('');
                  }}
                  className="w-full"
                >
                  Add Slot
                </SecondaryButton>
              </div>
            </div>
          </div>

          <div className="border border-[#E2E8F0] rounded-md p-5 space-y-3">
            <h4 className="text-[13.5px] font-semibold text-[#0F172A]">
              Supervision &amp; Welfare Standards
            </h4>
            <FormField label="Warden & Supervision Note">
              <textarea
                rows={2}
                value={sup1}
                onChange={(e) => setSup1(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Meals & Guardian Visiting Policy">
              <textarea
                rows={2}
                value={sup2}
                onChange={(e) => setSup2(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 px-4 font-medium">
                  {subKind === 'faq' ? 'Question & Answer' : 'Title'}
                </th>
                <th className="py-2.5 px-4 font-medium">
                  {subKind === 'faq' ? 'Category' : 'Details'}
                </th>
                {subKind !== 'faq' && <th className="py-2.5 px-4 font-medium">Status</th>}
                <th className="py-2.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {subKind === 'facility' &&
                data.facilities.map((fac) => (
                  <tr key={fac.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{fac.title}</td>
                    <td className="py-3 px-4 text-[#64748B]">
                      {fac.category} · {fac.capacityNote}
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={fac.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenEditModal({ kind: 'facility', item: fac })}
                          className="text-[12.5px] font-medium text-[#334155] hover:text-[#14532D] hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = fac.status === 'Published' ? 'Draft' : 'Published';
                            onUpdateFacilityStatus(fac.id, next);
                            onNotify({
                              type: 'success',
                              message: `${fac.title} updated to ${next}.`,
                            });
                          }}
                          className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                        >
                          {fac.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <ActionMenu
                          label={`Actions for ${fac.title}`}
                          items={[
                            {
                              label: 'Archive',
                              disabled: fac.status === 'Archived',
                              onClick: () => {
                                onUpdateFacilityStatus(fac.id, 'Archived');
                                onNotify({ type: 'success', message: 'Facility archived.' });
                              },
                            },
                            {
                              label: 'Delete',
                              tone: 'danger',
                              onClick: () =>
                                onRequestConfirm({
                                  title: 'Delete Facility',
                                  description: `Remove "${fac.title}" from Campus Facilities?`,
                                  confirmLabel: 'Delete',
                                  onConfirm: () => {
                                    onDeleteFacility(fac.id);
                                    onNotify({ type: 'success', message: 'Facility deleted.' });
                                  },
                                }),
                            },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                ))}

              {subKind === 'event' &&
                data.events.map((evt) => (
                  <tr key={evt.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{evt.title}</td>
                    <td className="py-3 px-4 text-[#64748B]">
                      <span className="tabular-nums">{evt.date}</span> · {evt.venue}
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={evt.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenEditModal({ kind: 'event', item: evt })}
                          className="text-[12.5px] font-medium text-[#334155] hover:text-[#14532D] hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = evt.status === 'Published' ? 'Draft' : 'Published';
                            onUpdateEventStatus(evt.id, next);
                            onNotify({
                              type: 'success',
                              message: `Event updated to ${next}.`,
                            });
                          }}
                          className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                        >
                          {evt.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <ActionMenu
                          label={`Actions for ${evt.title}`}
                          items={[
                            {
                              label: 'Archive',
                              disabled: evt.status === 'Archived',
                              onClick: () => {
                                onUpdateEventStatus(evt.id, 'Archived');
                                onNotify({ type: 'success', message: 'Event archived.' });
                              },
                            },
                            {
                              label: 'Delete',
                              tone: 'danger',
                              onClick: () =>
                                onRequestConfirm({
                                  title: 'Delete Event',
                                  description: `Remove "${evt.title}" from Campus Events?`,
                                  confirmLabel: 'Delete',
                                  onConfirm: () => {
                                    onDeleteEvent(evt.id);
                                    onNotify({ type: 'success', message: 'Event deleted.' });
                                  },
                                }),
                            },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                ))}

              {subKind === 'gallery' &&
                data.gallery.map((gal) => (
                  <tr key={gal.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{gal.title}</td>
                    <td className="py-3 px-4 text-[#64748B]">
                      {gal.category} · <span className="tabular-nums">{gal.date}</span>
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={gal.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenEditModal({ kind: 'gallery', item: gal })}
                          className="text-[12.5px] font-medium text-[#334155] hover:text-[#14532D] hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = gal.status === 'Published' ? 'Draft' : 'Published';
                            onUpdateGalleryStatus(gal.id, next);
                            onNotify({
                              type: 'success',
                              message: `Media updated to ${next}.`,
                            });
                          }}
                          className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                        >
                          {gal.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <ActionMenu
                          label={`Actions for ${gal.title}`}
                          items={[
                            {
                              label: 'Archive',
                              disabled: gal.status === 'Archived',
                              onClick: () => {
                                onUpdateGalleryStatus(gal.id, 'Archived');
                                onNotify({ type: 'success', message: 'Media archived.' });
                              },
                            },
                            {
                              label: 'Delete',
                              tone: 'danger',
                              onClick: () =>
                                onRequestConfirm({
                                  title: 'Delete Media Item',
                                  description: `Remove "${gal.title}" from the Gallery?`,
                                  confirmLabel: 'Delete',
                                  onConfirm: () => {
                                    onDeleteGalleryItem(gal.id);
                                    onNotify({ type: 'success', message: 'Gallery item deleted.' });
                                  },
                                }),
                            },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                ))}

              {subKind === 'faq' &&
                data.faqs.map((faq) => (
                  <tr key={faq.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 max-w-md">
                      <div className="font-medium text-[#0F172A]">{faq.question}</div>
                      <div className="text-[12px] text-[#64748B] line-clamp-2 mt-0.5">
                        {faq.answer}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#475569]">{faq.category}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <SecondaryButton
                          onClick={() => onOpenEditModal({ kind: 'faq', item: faq })}
                          className="inline-flex items-center gap-1 py-1 px-2.5 text-[12px]"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          <span>Edit</span>
                        </SecondaryButton>
                        <SecondaryButton
                          onClick={() =>
                            onRequestConfirm({
                              title: 'Remove FAQ',
                              description: `Remove FAQ "${faq.question}"?`,
                              confirmLabel: 'Remove',
                              onConfirm: () => {
                                onDeleteFaq(faq.id);
                                onNotify({ type: 'success', message: 'FAQ removed.' });
                              },
                            })
                          }
                          className="py-1 px-2.5 text-[12px] text-[#991B1B]"
                        >
                          Remove
                        </SecondaryButton>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
   9. Web Inbox Section (Online Applications & Contact Inquiries)
   -------------------------------------------------------------------------- */
export function WebInboxSection({
  applications,
  inquiries,
  onUpdateApplicationStatus,
  onEnrollOnlineApplicant,
  onOpenInquiry,
  onNotify,
  initialSubTab = 'applications',
}: {
  applications: PublicAdmissionSubmission[];
  inquiries: PublicContactInquiry[];
  onUpdateApplicationStatus: (
    refNo: string,
    status: PublicAdmissionSubmission['status'],
    enrolledId?: string
  ) => void;
  onEnrollOnlineApplicant?: (app: PublicAdmissionSubmission) => string;
  onOpenInquiry: (inq: PublicContactInquiry) => void;
  onNotify: (fb: FeedbackState) => void;
  initialSubTab?: 'applications' | 'inquiries';
}) {
  const [subTab, setSubTab] = useState<'applications' | 'inquiries'>(initialSubTab);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Web inbox queue"
          className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md"
        >
          <button
            type="button"
            onClick={() => setSubTab('applications')}
            className={`px-3 py-1.5 text-[12.5px] font-medium rounded transition-colors cursor-pointer ${
              subTab === 'applications'
                ? 'bg-white text-[#0F172A]'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Online Applications ({applications.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('inquiries')}
            className={`px-3 py-1.5 text-[12.5px] font-medium rounded transition-colors cursor-pointer ${
              subTab === 'inquiries'
                ? 'bg-white text-[#0F172A]'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Contact Inquiries ({inquiries.length})
          </button>
        </div>
      </div>

      {subTab === 'applications' ? (
        applications.length === 0 ? (
          <div className="py-10 px-6 text-center border border-[#E2E8F0] rounded-md bg-[#F8FAFC] text-[13px] text-[#64748B]">
            No online admission applications submitted from /admission yet. Submissions appear here and sync directly into ERP Admissions.
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2.5 px-4 font-medium">Reference</th>
                  <th className="py-2.5 px-4 font-medium">Applicant</th>
                  <th className="py-2.5 px-4 font-medium">Program &amp; Campus</th>
                  <th className="py-2.5 px-4 font-medium">Guardian</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {applications.map((app) => (
                  <tr key={app.referenceNo} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 tabular-nums font-medium text-[#0F172A]">
                      {app.referenceNo}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{app.studentName}</td>
                    <td className="py-3 px-4 text-[#475569]">
                      {app.program} · {app.campus} ({app.residentialType})
                    </td>
                    <td className="py-3 px-4 text-[#475569]">
                      {app.guardianName} ·{' '}
                      <span className="tabular-nums">{app.guardianPhone}</span>
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={app.status} />
                      {app.enrolledStudentId && (
                        <div className="text-[11px] text-[#14532D] tabular-nums mt-1">
                          Enrolled: {app.enrolledStudentId}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {onEnrollOnlineApplicant && !app.enrolledStudentId && (
                          <PrimaryButton
                            onClick={() => {
                              const newStudentId = onEnrollOnlineApplicant(app);
                              onUpdateApplicationStatus(
                                app.referenceNo,
                                'Approved',
                                newStudentId
                              );
                              onNotify({
                                type: 'success',
                                message: `Applicant ${app.studentName} enrolled (${newStudentId}).`,
                              });
                            }}
                            className="py-1 px-2.5 text-[12px]"
                          >
                            Enroll
                          </PrimaryButton>
                        )}
                        <ActionMenu
                          label={`Actions for ${app.referenceNo}`}
                          items={[
                            {
                              label: 'Approve Application',
                              disabled: app.status === 'Approved',
                              onClick: () => {
                                onUpdateApplicationStatus(app.referenceNo, 'Approved');
                                onNotify({
                                  type: 'success',
                                  message: `Application ${app.referenceNo} approved.`,
                                });
                              },
                            },
                            {
                              label: 'Move to Waitlist',
                              disabled: app.status === 'Waitlisted' || Boolean(app.enrolledStudentId),
                              onClick: () => {
                                onUpdateApplicationStatus(app.referenceNo, 'Waitlisted');
                                onNotify({
                                  type: 'success',
                                  message: `Application ${app.referenceNo} waitlisted.`,
                                });
                              },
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
        )
      ) : (
        <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 px-4 font-medium">ID &amp; Date</th>
                <th className="py-2.5 px-4 font-medium">Sender</th>
                <th className="py-2.5 px-4 font-medium">Subject &amp; Message</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#64748B]">
                    No public contact inquiries received yet.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="tabular-nums font-medium text-[#0F172A]">{inq.id}</div>
                      <div className="text-[11.5px] text-[#64748B] tabular-nums">
                        {inq.submittedAt}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#0F172A]">{inq.name}</div>
                      <div className="text-[11.5px] text-[#64748B] tabular-nums">
                        {inq.phone} · {inq.email}
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="font-medium text-[#14532D]">{inq.subject}</div>
                      <div className="text-[12.5px] text-[#475569] line-clamp-2">{inq.message}</div>
                      {inq.adminNote && (
                        <div className="text-[11.5px] text-[#64748B] mt-1">
                          Note: {inq.adminNote}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={inq.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenInquiry(inq)}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Review
                      </button>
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
