'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, ChevronUp, Eye, EyeOff, Upload, X } from 'lucide-react';
import {
  CmsCalendarItem,
  CmsDownloadItem,
  CmsEvent,
  CmsFacility,
  CmsFaqItem,
  CmsGalleryItem,
  CmsHeroSlide,
  CmsNotice,
  CmsProgram,
  CmsTeacherProfile,
  ContentStatus,
  PublicContactInquiry,
  PublicExamResult,
} from '@/lib/cms-types';
import { EDUCATION_STREAMS } from '@/lib/data';
import { MediaKey, PUBLIC_MEDIA } from '@/lib/public-media';
import { EducationStream } from '@/lib/types';
import {
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  StatusLabel,
  inputClassName,
} from '@/components/ui/Primitives';

const STATUS_OPTIONS: ContentStatus[] = ['Published', 'Draft', 'Scheduled', 'Archived'];
const MEDIA_KEYS: MediaKey[] = [
  'campus',
  'hifz',
  'classroom',
  'seminar',
  'library',
  'lab',
  'principal',
];

/* --------------------------------------------------------------------------
   1. Hero Slide Modal (Create / Edit + Save Draft, Preview, Publish)
   -------------------------------------------------------------------------- */
export function SlideModal({
  open,
  slide,
  onClose,
  onSave,
}: {
  open: boolean;
  slide: CmsHeroSlide | null;
  onClose: () => void;
  onSave: (payload: Omit<CmsHeroSlide, 'id' | 'updatedAt'>, existingId?: string) => void;
}) {
  return (
    <Modal
      open={open}
      title={slide ? 'Edit Hero Slide' : 'New Hero Slide'}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      {open && (
        <SlideFormBody
          key={slide?.id ?? 'new-slide'}
          slide={slide}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function SlideFormBody({
  slide,
  onClose,
  onSave,
}: {
  slide: CmsHeroSlide | null;
  onClose: () => void;
  onSave: (payload: Omit<CmsHeroSlide, 'id' | 'updatedAt'>, existingId?: string) => void;
}) {
  const [theme, setTheme] = useState(slide?.theme ?? 'Institutional Highlight');
  const [headline, setHeadline] = useState(slide?.headline ?? '');
  const [description, setDescription] = useState(slide?.description ?? '');
  const [mediaKey, setMediaKey] = useState<MediaKey>(slide?.mediaKey ?? 'campus');
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState(
    slide?.primaryCtaLabel ?? 'Explore Our Programs'
  );
  const [primaryCtaHref, setPrimaryCtaHref] = useState(slide?.primaryCtaHref ?? '/academics');
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState(
    slide?.secondaryCtaLabel ?? 'Contact Office'
  );
  const [secondaryCtaHref, setSecondaryCtaHref] = useState(
    slide?.secondaryCtaHref ?? '/contact'
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const submitWithStatus = (targetStatus: ContentStatus) => {
    if (!headline.trim()) return;
    onSave(
      {
        theme: theme.trim() || 'Institutional Highlight',
        headline: headline.trim(),
        description: description.trim(),
        primaryCtaLabel: primaryCtaLabel.trim() || 'Learn More',
        primaryCtaHref: primaryCtaHref.trim() || '/academics',
        secondaryCtaLabel: secondaryCtaLabel.trim() || 'Contact Office',
        secondaryCtaHref: secondaryCtaHref.trim() || '/contact',
        mediaKey,
        status: targetStatus,
      },
      slide?.id
    );
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitWithStatus('Published');
      }}
      className="space-y-4"
    >
      {showPreview && (
        <div className="p-4 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
          <div className="text-[11px] font-medium text-[#64748B]">
            Public Hero Preview · {PUBLIC_MEDIA[mediaKey].alt}
          </div>
          <div className="text-[11.5px] font-medium text-[#14532D]">{theme || 'Theme'}</div>
          <div className="text-[17px] font-semibold text-[#0F172A] leading-snug">
            {headline || 'Slide Headline'}
          </div>
          <p className="text-[12.5px] text-[#475569] leading-relaxed">
            {description || 'Short slide summary will appear here.'}
          </p>
          <div className="pt-1 flex items-center gap-2 text-[12px]">
            <span className="px-3 py-1 bg-[#14532D] text-white rounded font-medium">
              {primaryCtaLabel || 'Explore Our Programs'}
            </span>
            <span className="px-3 py-1 bg-white border border-[#E2E8F0] text-[#0F172A] rounded">
              {secondaryCtaLabel || 'Contact Office'}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Slide Theme" required>
          <input
            type="text"
            required
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="e.g., Academic Excellence"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Visual Asset">
          <select
            value={mediaKey}
            onChange={(e) => setMediaKey(e.target.value as MediaKey)}
            className={inputClassName}
          >
            {MEDIA_KEYS.map((mk) => (
              <option key={mk} value={mk}>
                {PUBLIC_MEDIA[mk].alt}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField label="Headline" required>
        <input
          type="text"
          required
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="e.g., Knowledge, Character & Excellence"
          className={inputClassName}
        />
      </FormField>

      <FormField label="Description" required>
        <textarea
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Concise message shown over the homepage hero banner..."
          className={inputClassName}
        />
      </FormField>

      <div className="border-t border-[#E2E8F0] pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>Button &amp; Link Settings</span>
        </button>

        {showAdvanced && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Primary Button Label">
              <input
                type="text"
                value={primaryCtaLabel}
                onChange={(e) => setPrimaryCtaLabel(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Primary Button Path">
              <input
                type="text"
                value={primaryCtaHref}
                onChange={(e) => setPrimaryCtaHref(e.target.value)}
                placeholder="/academics"
                className={inputClassName}
              />
            </FormField>
            <FormField label="Secondary Button Label">
              <input
                type="text"
                value={secondaryCtaLabel}
                onChange={(e) => setSecondaryCtaLabel(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Secondary Button Path">
              <input
                type="text"
                value={secondaryCtaHref}
                onChange={(e) => setSecondaryCtaHref(e.target.value)}
                placeholder="/contact"
                className={inputClassName}
              />
            </FormField>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
        <SecondaryButton
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-1.5"
        >
          {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showPreview ? 'Hide Preview' : 'Preview'}</span>
        </SecondaryButton>
        <div className="flex items-center gap-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <SecondaryButton onClick={() => submitWithStatus('Draft')}>Save Draft</SecondaryButton>
          <PrimaryButton type="submit">Publish</PrimaryButton>
        </div>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   2. Notice Modal (Create / Edit + Save Draft, Preview, Publish)
   -------------------------------------------------------------------------- */
export function NoticeModal({
  open,
  notice,
  onClose,
  onSave,
}: {
  open: boolean;
  notice: CmsNotice | null;
  onClose: () => void;
  onSave: (
    payload: Omit<CmsNotice, 'id' | 'date' | 'updatedAt'>,
    existingId?: string
  ) => void;
}) {
  return (
    <Modal
      open={open}
      title={notice ? `Edit Notice (${notice.id})` : 'New Public Notice'}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      {open && (
        <NoticeFormBody
          key={notice?.id ?? 'new-notice'}
          notice={notice}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function NoticeFormBody({
  notice,
  onClose,
  onSave,
}: {
  notice: CmsNotice | null;
  onClose: () => void;
  onSave: (
    payload: Omit<CmsNotice, 'id' | 'date' | 'updatedAt'>,
    existingId?: string
  ) => void;
}) {
  const [title, setTitle] = useState(notice?.title ?? '');
  const [titleEnglish, setTitleEnglish] = useState(notice?.titleEnglish ?? '');
  const [category, setCategory] = useState<CmsNotice['category']>(notice?.category ?? 'Academic');
  const [audience, setAudience] = useState(notice?.audience ?? 'All Students & Guardians');
  const [pdfAttachment, setPdfAttachment] = useState(notice?.pdfAttachment ?? '');
  const [description, setDescription] = useState(notice?.description ?? '');
  const [showAdvanced, setShowAdvanced] = useState(Boolean(notice?.pdfAttachment));
  const [showPreview, setShowPreview] = useState(false);

  const submitWithStatus = (targetStatus: ContentStatus) => {
    if (!title.trim() || !description.trim()) return;
    onSave(
      {
        title: title.trim(),
        titleEnglish: titleEnglish.trim() || 'Institutional Notice',
        category,
        audience: audience.trim() || 'All Students & Guardians',
        description: description.trim(),
        pdfAttachment: pdfAttachment.trim() || undefined,
        status: targetStatus,
      },
      notice?.id
    );
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitWithStatus('Published');
      }}
      className="space-y-4"
    >
      {showPreview && (
        <div className="p-4 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-[#64748B]">
            <span>
              {category} · {audience}
            </span>
            <span className="tabular-nums">{notice?.date ?? new Date().toISOString().slice(0, 10)}</span>
          </div>
          <div className="text-[15px] font-semibold text-[#0F172A] font-bengali">
            {title || 'নোটিশের শিরোনাম'}
          </div>
          {titleEnglish && <div className="text-[12px] text-[#64748B]">{titleEnglish}</div>}
          <p className="text-[13px] text-[#334155] font-bengali leading-relaxed pt-1">
            {description || 'নোটিশের বিস্তারিত বিবরণ এখানে প্রদর্শিত হবে।'}
          </p>
        </div>
      )}

      <FormField label="Notice Headline (Bengali / Primary)" required>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="আগামী ১৫ ডিসেম্বর থেকে বার্ষিক পরীক্ষা শুরু হবে।"
          className={`${inputClassName} font-bengali`}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="English Reference Title">
          <input
            type="text"
            value={titleEnglish}
            onChange={(e) => setTitleEnglish(e.target.value)}
            placeholder="e.g., Annual Examination Schedule"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Category">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CmsNotice['category'])}
            className={inputClassName}
          >
            <option value="Important">Important</option>
            <option value="Academic">Academic</option>
            <option value="Admission">Admission</option>
            <option value="General">General</option>
          </select>
        </FormField>
      </div>

      <FormField label="Notice Body" required>
        <textarea
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write the complete notice text for students and guardians..."
          className={`${inputClassName} font-bengali`}
        />
      </FormField>

      <div className="border-t border-[#E2E8F0] pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>Audience &amp; Attachment Options</span>
        </button>

        {showAdvanced && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Target Audience">
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="PDF Attachment Filename">
              <input
                type="text"
                value={pdfAttachment}
                onChange={(e) => setPdfAttachment(e.target.value)}
                placeholder="e.g., Exam_Routine_2026.pdf"
                className={inputClassName}
              />
            </FormField>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
        <SecondaryButton
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-1.5"
        >
          {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showPreview ? 'Hide Preview' : 'Preview'}</span>
        </SecondaryButton>
        <div className="flex items-center gap-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <SecondaryButton onClick={() => submitWithStatus('Draft')}>Save Draft</SecondaryButton>
          <PrimaryButton type="submit">Publish</PrimaryButton>
        </div>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   3. Download Document Modal (Create / Edit + Save Draft / Publish)
   -------------------------------------------------------------------------- */
export function DownloadModal({
  open,
  item,
  programs,
  onClose,
  onSave,
}: {
  open: boolean;
  item: CmsDownloadItem | null;
  programs: CmsProgram[];
  onClose: () => void;
  onSave: (
    payload: Omit<CmsDownloadItem, 'id' | 'updatedAt'>,
    existingId?: string
  ) => void;
}) {
  return (
    <Modal
      open={open}
      title={item ? 'Edit Document' : 'Add Downloadable Document'}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      {open && (
        <DownloadFormBody
          key={item?.id ?? 'new-download'}
          item={item}
          programs={programs}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function DownloadFormBody({
  item,
  programs,
  onClose,
  onSave,
}: {
  item: CmsDownloadItem | null;
  programs: CmsProgram[];
  onClose: () => void;
  onSave: (
    payload: Omit<CmsDownloadItem, 'id' | 'updatedAt'>,
    existingId?: string
  ) => void;
}) {
  const [title, setTitle] = useState(item?.title ?? '');
  const [category, setCategory] = useState<CmsDownloadItem['category']>(item?.category ?? 'Syllabus');
  const [programSlug, setProgramSlug] = useState(item?.programSlug ?? 'general-education');
  const [fileName, setFileName] = useState(item?.fileName ?? '');
  const [fileSize, setFileSize] = useState(item?.fileSize ?? '');
  const [pdfDataUrl, setPdfDataUrl] = useState<string | undefined>(item?.pdfDataUrl);
  const [summary, setSummary] = useState(item?.summary ?? '');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileSize(kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB (PDF)` : `${kb} KB (PDF)`);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPdfDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitWithStatus = (targetStatus: ContentStatus) => {
    if (!title.trim()) return;
    onSave(
      {
        title: title.trim(),
        category,
        programSlug: category === 'Syllabus' ? programSlug : undefined,
        fileName: fileName.trim() || `${title.trim().replace(/\s+/g, '_')}.pdf`,
        fileSize: fileSize || '350 KB (PDF)',
        summary: summary.trim() || 'Approved public institutional document.',
        pdfDataUrl,
        syllabusTopics: item?.syllabusTopics,
        status: targetStatus,
      },
      item?.id
    );
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitWithStatus('Published');
      }}
      className="space-y-4"
    >
      <FormField label="Document Title" required>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Institutional Prospectus 2026–2027"
          className={inputClassName}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Category">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CmsDownloadItem['category'])}
            className={inputClassName}
          >
            <option value="Syllabus">Syllabus</option>
            <option value="Prospectus">Prospectus</option>
            <option value="Admission Forms">Admission Forms</option>
            <option value="Academic Calendar">Academic Calendar</option>
            <option value="Public Notices">Public Notices</option>
            <option value="Approved Documents">Approved Documents</option>
          </select>
        </FormField>
        {category === 'Syllabus' && (
          <FormField label="Academic Program">
            <select
              value={programSlug}
              onChange={(e) => setProgramSlug(e.target.value)}
              className={inputClassName}
            >
              {programs.map((prg) => (
                <option key={prg.id} value={prg.slug}>
                  {prg.name}
                </option>
              ))}
            </select>
          </FormField>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Upload PDF File (Optional)">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className={`${inputClassName} file:mr-3 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-[12px] file:font-medium file:bg-[#F0FDF4] file:text-[#14532D] cursor-pointer`}
          />
        </FormField>
        <FormField label="PDF Filename">
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="e.g., Syllabus_2026.pdf"
            className={inputClassName}
          />
        </FormField>
      </div>

      <FormField label="Document Summary">
        <textarea
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Brief description shown in the Download Center..."
          className={inputClassName}
        />
      </FormField>

      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <SecondaryButton onClick={() => submitWithStatus('Draft')}>Save Draft</SecondaryButton>
        <PrimaryButton type="submit">Publish</PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   4. Edit Academic Program Modal
   -------------------------------------------------------------------------- */
function toProgramSlug(rawName: string): string {
  return rawName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `program-${Date.now()}`;
}

export function ProgramModal({
  open,
  program,
  onClose,
  onSave,
}: {
  open: boolean;
  program: CmsProgram | null;
  onClose: () => void;
  onSave: (payload: Omit<CmsProgram, 'id' | 'updatedAt'>, existingId?: string) => void;
}) {
  return (
    <Modal
      open={open}
      title={program ? `Edit Program: ${program.name}` : 'Add Academic Program / Division'}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      {open && (
        <ProgramFormBody
          key={program?.id ?? 'new-program'}
          program={program}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function ProgramFormBody({
  program,
  onClose,
  onSave,
}: {
  program: CmsProgram | null;
  onClose: () => void;
  onSave: (payload: Omit<CmsProgram, 'id' | 'updatedAt'>, existingId?: string) => void;
}) {
  const [name, setName] = useState(program?.name ?? '');
  const [arabicTitle, setArabicTitle] = useState(program?.arabicTitle ?? '');
  const [slug, setSlug] = useState(program?.slug ?? '');
  const [shortDescription, setShortDescription] = useState(program?.shortDescription ?? '');
  const [fullDescription, setFullDescription] = useState(program?.fullDescription ?? '');
  const [duration, setDuration] = useState(program?.duration ?? '1 Academic Year');
  const [schedule, setSchedule] = useState(
    program?.schedule ?? 'Saturday – Thursday · 08:00 AM – 02:00 PM'
  );
  const [medium, setMedium] = useState(program?.medium ?? 'Arabic & Bengali');
  const [eligibility, setEligibility] = useState(
    program?.eligibility ?? 'Age & prior learning assessment'
  );
  const [mediaKey, setMediaKey] = useState<MediaKey>(program?.mediaKey ?? 'classroom');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const submitWithStatus = (targetStatus: ContentStatus) => {
    if (!name.trim() || !shortDescription.trim()) return;
    const resolvedSlug = slug.trim() ? toProgramSlug(slug) : toProgramSlug(name);
    onSave(
      {
        name: name.trim(),
        arabicTitle: arabicTitle.trim() || name.trim(),
        slug: resolvedSlug,
        shortDescription: shortDescription.trim(),
        fullDescription: fullDescription.trim() || shortDescription.trim(),
        duration: duration.trim() || '1 Academic Year',
        schedule: schedule.trim() || 'Saturday – Thursday',
        medium: medium.trim() || 'Arabic & Bengali',
        eligibility: eligibility.trim() || 'Open assessment',
        mediaKey,
        status: targetStatus,
      },
      program?.id
    );
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitWithStatus('Published');
      }}
      className="space-y-4"
    >
      {showPreview && (
        <div className="p-4 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-semibold text-[#0F172A]">
              {name || 'Program Title'}
            </span>
            <StatusLabel status={program?.status ?? 'Published'} />
          </div>
          {arabicTitle && (
            <div dir="rtl" className="font-arabic text-[13px] text-[#475569] text-right">
              {arabicTitle}
            </div>
          )}
          <p className="text-[12.5px] text-[#475569]">{shortDescription}</p>
          <div className="text-[11.5px] text-[#64748B]">
            {duration} · {medium}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Program / Division Name" required>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              const nextName = e.target.value;
              setName(nextName);
              if (!program) {
                setSlug(toProgramSlug(nextName));
              }
            }}
            placeholder="e.g., Nurani, Hifz-08para, Madani Nesab 1st"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Arabic Title">
          <input
            type="text"
            dir="rtl"
            value={arabicTitle}
            onChange={(e) => setArabicTitle(e.target.value)}
            placeholder="مثال: القسم النوراني"
            className={`${inputClassName} font-arabic`}
          />
        </FormField>
      </div>

      <FormField label="Short Public Description" required>
        <textarea
          required
          rows={2}
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Concise summary displayed on the public Academics cards..."
          className={inputClassName}
        />
      </FormField>

      <FormField label="Full Curriculum Description">
        <textarea
          rows={3}
          value={fullDescription}
          onChange={(e) => setFullDescription(e.target.value)}
          placeholder="Detailed overview shown on the dedicated program details page..."
          className={inputClassName}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Duration">
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Instruction Medium">
          <input
            type="text"
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
            className={inputClassName}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Class Schedule">
          <input
            type="text"
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Cover Visual">
          <select
            value={mediaKey}
            onChange={(e) => setMediaKey(e.target.value as MediaKey)}
            className={inputClassName}
          >
            {MEDIA_KEYS.map((mk) => (
              <option key={mk} value={mk}>
                {PUBLIC_MEDIA[mk].caption}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="border-t border-[#E2E8F0] pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced((p) => !p)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>Eligibility &amp; URL Slug</span>
        </button>
        {showAdvanced && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Entry Eligibility">
              <input
                type="text"
                value={eligibility}
                onChange={(e) => setEligibility(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="URL Slug">
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g., madani-nesab-1st"
                className={inputClassName}
              />
            </FormField>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
        <SecondaryButton
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-1.5"
        >
          {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showPreview ? 'Hide Preview' : 'Preview'}</span>
        </SecondaryButton>
        <div className="flex items-center gap-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <SecondaryButton onClick={() => submitWithStatus('Draft')}>Save Draft</SecondaryButton>
          <PrimaryButton type="submit">{program ? 'Save & Publish' : 'Add & Publish'}</PrimaryButton>
        </div>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   5. Calendar Milestone Modal
   -------------------------------------------------------------------------- */
export function CalendarMilestoneModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (item: CmsCalendarItem) => void;
}) {
  return (
    <Modal open={open} title="Add Calendar Milestone" onClose={onClose} maxWidth="max-w-lg">
      {open && <CalendarMilestoneForm onClose={onClose} onAdd={onAdd} />}
    </Modal>
  );
}

function CalendarMilestoneForm({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (item: CmsCalendarItem) => void;
}) {
  const [dateRange, setDateRange] = useState('');
  const [hijriReference, setHijriReference] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventTitleBengali, setEventTitleBengali] = useState('');
  const [category, setCategory] = useState<CmsCalendarItem['category']>('Term');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateRange.trim() || !eventTitle.trim()) return;
    onAdd({
      id: `cal-${Date.now()}`,
      dateRange: dateRange.trim(),
      hijriReference: hijriReference.trim() || '1448 AH',
      eventTitle: eventTitle.trim(),
      eventTitleBengali: eventTitleBengali.trim() || eventTitle.trim(),
      category,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Gregorian Date Range" required>
          <input
            type="text"
            required
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            placeholder="e.g., 10 Feb – 14 Feb 2027"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Hijri Reference">
          <input
            type="text"
            value={hijriReference}
            onChange={(e) => setHijriReference(e.target.value)}
            placeholder="e.g., Shaban 1448 AH"
            className={inputClassName}
          />
        </FormField>
      </div>
      <FormField label="Milestone Title (English)" required>
        <input
          type="text"
          required
          value={eventTitle}
          onChange={(e) => setEventTitle(e.target.value)}
          placeholder="e.g., Annual Examination Week"
          className={inputClassName}
        />
      </FormField>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Milestone Title (Bengali)">
          <input
            type="text"
            value={eventTitleBengali}
            onChange={(e) => setEventTitleBengali(e.target.value)}
            placeholder="ঐচ্ছিক বাংলা শিরোনাম"
            className={`${inputClassName} font-bengali`}
          />
        </FormField>
        <FormField label="Category">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CmsCalendarItem['category'])}
            className={inputClassName}
          >
            <option value="Term">Term</option>
            <option value="Examination">Examination</option>
            <option value="Admission">Admission</option>
            <option value="Holiday">Holiday</option>
          </select>
        </FormField>
      </div>
      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <PrimaryButton type="submit">Add Milestone</PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   6. Exam Result Modal
   -------------------------------------------------------------------------- */
export function ResultModal({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (result: PublicExamResult) => void;
}) {
  return (
    <Modal open={open} title="Add Public Examination Result" onClose={onClose} maxWidth="max-w-lg">
      {open && <ResultFormBody onClose={onClose} onSave={onSave} />}
    </Modal>
  );
}

function ResultFormBody({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (result: PublicExamResult) => void;
}) {
  const [studentId, setStudentId] = useState('');
  const [examSession, setExamSession] = useState('Annual Exam 2026');
  const [program, setProgram] = useState<EducationStream>('Kitab / Qawmi');
  const [classLevel, setClassLevel] = useState('');
  const [marks, setMarks] = useState('255');
  const [maxMarks, setMaxMarks] = useState('300');
  const [grade, setGrade] = useState('A+');
  const [taqdir, setTaqdir] = useState('Mumtaz');

  const submitResult = (published: boolean) => {
    if (!studentId.trim() || !classLevel.trim()) return;
    const totalNum = Number(marks) || 0;
    const maxNum = Math.max(1, Number(maxMarks) || 100);
    onSave({
      studentId: studentId.trim().toUpperCase(),
      examSession: examSession.trim(),
      program,
      classLevel: classLevel.trim(),
      totalMarks: totalNum,
      maxMarks: maxNum,
      grade: grade.trim() || 'A',
      taqdir: taqdir.trim() || 'Mumtaz',
      resultStatus: totalNum / maxNum >= 0.8 ? 'Distinction' : 'Passed',
      published,
    });
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitResult(true);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Student ID" required>
          <input
            type="text"
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="e.g., MS-2026-0105"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Exam Session" required>
          <input
            type="text"
            required
            value={examSession}
            onChange={(e) => setExamSession(e.target.value)}
            className={inputClassName}
          />
        </FormField>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Program">
          <select
            value={program}
            onChange={(e) => setProgram(e.target.value as EducationStream)}
            className={inputClassName}
          >
            {EDUCATION_STREAMS.map((st) => (
              <option key={st.name} value={st.name}>
                {st.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Class / Level" required>
          <input
            type="text"
            required
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value)}
            placeholder="e.g., Hifz Para 18"
            className={inputClassName}
          />
        </FormField>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <FormField label="Marks">
          <input
            type="number"
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Out Of">
          <input
            type="number"
            value={maxMarks}
            onChange={(e) => setMaxMarks(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Grade">
          <input
            type="text"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Taqdir">
          <input
            type="text"
            value={taqdir}
            onChange={(e) => setTaqdir(e.target.value)}
            className={inputClassName}
          />
        </FormField>
      </div>
      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <SecondaryButton onClick={() => submitResult(false)}>Save Draft</SecondaryButton>
        <PrimaryButton type="submit">Publish Result</PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   7. Teacher / Faculty Modal (Create & Edit)
   -------------------------------------------------------------------------- */
export function TeacherModal({
  open,
  teacher,
  campuses,
  onClose,
  onSave,
}: {
  open: boolean;
  teacher: CmsTeacherProfile | null;
  campuses: string[];
  onClose: () => void;
  onSave: (
    payload: Omit<CmsTeacherProfile, 'id'>,
    existingId?: string
  ) => void;
}) {
  return (
    <Modal
      open={open}
      title={teacher ? `Edit Faculty Profile` : 'Add Faculty Profile'}
      subtitle={teacher ? teacher.name : undefined}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      {open && (
        <TeacherFormBody
          key={teacher?.id ?? 'new-teacher'}
          teacher={teacher}
          campuses={campuses}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

const TEACHER_MEDIA_OPTIONS: { key: MediaKey | ''; label: string }[] = [
  { key: '', label: 'No Portrait (Show Initials Monogram)' },
  { key: 'teacher-abdur-rahman', label: 'Senior Kitab Scholar Portrait' },
  { key: 'teacher-nurul-islam', label: 'Mufti & Jurisprudence Portrait' },
  { key: 'teacher-hafiz-zakaria', label: 'Qari & Hifz Instructor Portrait' },
  { key: 'teacher-mahmudul-hasan', label: 'General Studies Professor Portrait' },
  { key: 'teacher-fatema-zahra', label: 'Girls Wing Ustadha Portrait' },
  { key: 'teacher-ahmad-azhari', label: 'Arabic Scholar Portrait' },
  { key: 'principal', label: 'Principal / Mudir Portrait' },
  { key: 'classroom', label: 'Classroom Dars Scene' },
];

function compressPortraitFile(file: File): Promise<string> {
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

function TeacherFormBody({
  teacher,
  campuses,
  onClose,
  onSave,
}: {
  teacher: CmsTeacherProfile | null;
  campuses: string[];
  onClose: () => void;
  onSave: (payload: Omit<CmsTeacherProfile, 'id'>, existingId?: string) => void;
}) {
  const [name, setName] = useState(teacher?.name ?? '');
  const [nameBengali, setNameBengali] = useState(teacher?.nameBengali ?? '');
  const [designation, setDesignation] = useState(teacher?.designation ?? '');
  const [department, setDepartment] = useState<EducationStream | 'Administration'>(
    teacher?.department ?? 'Kitab / Qawmi'
  );
  const [campus, setCampus] = useState(
    teacher?.campus ?? campuses[0] ?? 'Main Campus — Uttara'
  );
  const [qualification, setQualification] = useState(teacher?.qualification ?? '');
  const [mediaKey, setMediaKey] = useState<MediaKey | ''>(teacher?.mediaKey ?? '');
  const [photoUrl, setPhotoUrl] = useState<string>(teacher?.photoUrl ?? '');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [experience, setExperience] = useState(teacher?.experience ?? '');
  const [specialization, setSpecialization] = useState(teacher?.specialization ?? '');
  const [subjectsText, setSubjectsText] = useState((teacher?.subjects ?? []).join(', '));
  const [officeHours, setOfficeHours] = useState(teacher?.officeHours ?? '');
  const [email, setEmail] = useState(teacher?.email ?? '');
  const [bio, setBio] = useState(teacher?.bio ?? '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewMedia = !photoUrl && mediaKey ? PUBLIC_MEDIA[mediaKey] : null;
  const previewSrc = photoUrl || previewMedia?.src || null;

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadError('Image file must be under 8 MB.');
      return;
    }
    try {
      setUploadError(null);
      const compressed = await compressPortraitFile(file);
      setPhotoUrl(compressed);
    } catch {
      setUploadError('Could not load the selected image. Please try another file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !designation.trim()) return;
    const subjects = subjectsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave(
      {
        name: name.trim(),
        nameBengali: nameBengali.trim() || name.trim(),
        designation: designation.trim(),
        department,
        campus,
        qualification: qualification.trim() || 'Dawra-e-Hadith / M.A.',
        mediaKey: photoUrl ? undefined : mediaKey || undefined,
        photoUrl: photoUrl || undefined,
        experience: experience.trim() || undefined,
        specialization: specialization.trim() || undefined,
        subjects: subjects.length > 0 ? subjects : undefined,
        officeHours: officeHours.trim() || undefined,
        email: email.trim() || undefined,
        bio: bio.trim() || undefined,
      },
      teacher?.id
    );
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Upload photo from device gallery"
          className="relative w-16 h-16 rounded-md overflow-hidden border border-[#CBD5E1] bg-white shrink-0 flex items-center justify-center group cursor-pointer hover:border-[#14532D] transition-colors"
        >
          {previewSrc ? (
            <Image
              src={previewSrc}
              alt={name || 'Faculty portrait preview'}
              fill
              referrerPolicy="no-referrer"
              className="object-cover object-top"
              sizes="64px"
            />
          ) : (
            <span className="text-[14px] font-semibold text-[#14532D]">
              {(name || 'MS')
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() ?? '')
                .join('')}
            </span>
          )}
        </button>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[#0F172A]">
              Profile Portrait
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                aria-label="Upload faculty photo from gallery"
                onChange={handlePhotoSelect}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] hover:bg-[#DCFCE7] rounded transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{photoUrl ? 'Change Photo' : 'Upload from Gallery'}</span>
              </button>
              {photoUrl && (
                <button
                  type="button"
                  onClick={() => setPhotoUrl('')}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[12px] font-medium text-[#991B1B] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>

          <select
            aria-label="Select preset portrait or monogram"
            value={photoUrl ? '' : mediaKey}
            onChange={(e) => {
              setPhotoUrl('');
              setMediaKey(e.target.value as MediaKey | '');
            }}
            className={inputClassName}
          >
            {photoUrl && (
              <option value="">Custom Photo Uploaded (from Gallery)</option>
            )}
            {TEACHER_MEDIA_OPTIONS.map((opt) => (
              <option key={opt.key || 'none'} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>

          {uploadError ? (
            <p className="text-[11.5px] text-[#991B1B]">{uploadError}</p>
          ) : (
            <p className="text-[11.5px] text-[#64748B]">
              {photoUrl
                ? 'Custom photo ready. Click Save to apply to the public Teachers page.'
                : 'Upload any JPG, PNG, or WEBP photo from your device gallery, or choose a preset.'}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Full Name (English)" required>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Maulana Yusuf Ali"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Full Name (Bengali)">
          <input
            type="text"
            value={nameBengali}
            onChange={(e) => setNameBengali(e.target.value)}
            placeholder="ঐচ্ছিক বাংলা নাম"
            className={`${inputClassName} font-bengali`}
          />
        </FormField>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Designation" required>
          <input
            type="text"
            required
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="e.g., Senior Muhaddith"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Department">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value as EducationStream | 'Administration')}
            className={inputClassName}
          >
            {EDUCATION_STREAMS.map((st) => (
              <option key={st.name} value={st.name}>
                {st.name}
              </option>
            ))}
            <option value="Administration">Administration</option>
          </select>
        </FormField>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Campus">
          <select
            value={campus}
            onChange={(e) => setCampus(e.target.value)}
            className={inputClassName}
          >
            {campuses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            {teacher?.campus && !campuses.includes(teacher.campus) && (
              <option value={teacher.campus}>{teacher.campus}</option>
            )}
          </select>
        </FormField>
        <FormField label="Qualifications">
          <input
            type="text"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            placeholder="Dawra-e-Hadith / M.A."
            className={inputClassName}
          />
        </FormField>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Teaching Experience">
          <input
            type="text"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="e.g., 10 Years Teaching"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Specialization">
          <input
            type="text"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            placeholder="e.g., Hadith Commentary & Usool al-Fiqh"
            className={inputClassName}
          />
        </FormField>
      </div>
      <FormField label="Subjects Taught (comma-separated)">
        <input
          type="text"
          value={subjectsText}
          onChange={(e) => setSubjectsText(e.target.value)}
          placeholder="e.g., Sahih al-Bukhari, Mishkat al-Masabih, Usool al-Hadith"
          className={inputClassName}
        />
      </FormField>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Guardian Consultation / Office Hours">
          <input
            type="text"
            value={officeHours}
            onChange={(e) => setOfficeHours(e.target.value)}
            placeholder="e.g., Sat – Thu · 11:00 AM – 12:30 PM"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Official Email">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@mahadushshaikhidris.edu.bd"
            className={inputClassName}
          />
        </FormField>
      </div>
      <FormField label="Short Faculty Bio">
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Concise academic background and teaching focus..."
          className={inputClassName}
        />
      </FormField>
      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <PrimaryButton type="submit">{teacher ? 'Save Changes' : 'Add Faculty'}</PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   8. Campus Life Item Modal (Create & Edit)
   -------------------------------------------------------------------------- */
export type CampusItemKind = 'facility' | 'event' | 'gallery' | 'faq';

export type EditingCampusItem =
  | { kind: 'facility'; item: CmsFacility }
  | { kind: 'event'; item: CmsEvent }
  | { kind: 'gallery'; item: CmsGalleryItem }
  | { kind: 'faq'; item: CmsFaqItem };

const FACILITY_CATEGORIES: CmsFacility['category'][] = [
  'Classrooms',
  'Library',
  'Computer Lab',
  'Student Accommodation',
  'Dining Facilities',
  'Prayer Facilities',
];

const EVENT_CATEGORIES: CmsEvent['category'][] = [
  'Seminars',
  'Workshops',
  'Teacher Training',
  'Student Activities',
  'Academic Competitions',
  'Institutional Events',
];

const GALLERY_CATEGORIES: CmsGalleryItem['category'][] = [
  'Campus',
  'Academic Activities',
  'Events',
  'Students',
  'Training & Workshops',
];

export function CampusItemModal({
  kind,
  editingItem,
  onClose,
  onSave,
}: {
  kind: CampusItemKind | null;
  editingItem: EditingCampusItem | null;
  onClose: () => void;
  onSave: (payload: {
    kind: CampusItemKind;
    existingId?: string;
    title: string;
    subtitle: string;
    category: string;
    date: string;
    description: string;
    mediaKey: MediaKey;
    status: ContentStatus;
  }) => void;
}) {
  const activeKind = editingItem?.kind ?? kind;
  const isEditing = Boolean(editingItem);

  const titleMap: Record<CampusItemKind, string> = {
    facility: isEditing ? 'Edit Campus Facility' : 'Add Campus Facility',
    event: isEditing ? 'Edit Academic Event' : 'Add Academic Event',
    gallery: isEditing ? 'Edit Gallery Media' : 'Add Gallery Media',
    faq: isEditing ? 'Edit FAQ Item' : 'Add FAQ Item',
  };

  return (
    <Modal open={Boolean(activeKind)} title={activeKind ? titleMap[activeKind] : ''} onClose={onClose}>
      {activeKind && (
        <CampusItemFormBody
          key={`${activeKind}-${editingItem?.item.id ?? 'new'}`}
          kind={activeKind}
          editingItem={editingItem}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function CampusItemFormBody({
  kind,
  editingItem,
  onClose,
  onSave,
}: {
  kind: CampusItemKind;
  editingItem: EditingCampusItem | null;
  onClose: () => void;
  onSave: (payload: {
    kind: CampusItemKind;
    existingId?: string;
    title: string;
    subtitle: string;
    category: string;
    date: string;
    description: string;
    mediaKey: MediaKey;
    status: ContentStatus;
  }) => void;
}) {
  const initialTitle =
    editingItem?.kind === 'faq'
      ? editingItem.item.question
      : editingItem
        ? editingItem.item.title
        : '';
  const initialSubtitle =
    editingItem?.kind === 'facility'
      ? editingItem.item.capacityNote
      : editingItem?.kind === 'event'
        ? editingItem.item.venue
        : editingItem?.kind === 'faq'
          ? editingItem.item.category
          : '';
  const initialCategory =
    editingItem?.kind === 'facility'
      ? editingItem.item.category
      : editingItem?.kind === 'event'
        ? editingItem.item.category
        : editingItem?.kind === 'gallery'
          ? editingItem.item.category
          : editingItem?.kind === 'faq'
            ? editingItem.item.category
            : kind === 'facility'
              ? 'Classrooms'
              : kind === 'event'
                ? 'Institutional Events'
                : kind === 'gallery'
                  ? 'Campus'
                  : 'General';
  const initialDate =
    editingItem?.kind === 'event' || editingItem?.kind === 'gallery'
      ? editingItem.item.date
      : new Date().toISOString().slice(0, 10);
  const initialDescription =
    editingItem?.kind === 'facility'
      ? editingItem.item.description
      : editingItem?.kind === 'event'
        ? editingItem.item.fullDetails || editingItem.item.shortDescription
        : editingItem?.kind === 'faq'
          ? editingItem.item.answer
          : '';
  const initialMediaKey: MediaKey =
    editingItem && editingItem.kind !== 'faq' ? editingItem.item.mediaKey : 'campus';
  const initialStatus: ContentStatus =
    editingItem && editingItem.kind !== 'faq' ? editingItem.item.status : 'Published';

  const [title, setTitle] = useState(initialTitle);
  const [subtitle, setSubtitle] = useState(initialSubtitle);
  const [category, setCategory] = useState(initialCategory);
  const [date, setDate] = useState(initialDate);
  const [description, setDescription] = useState(initialDescription);
  const [mediaKey, setMediaKey] = useState<MediaKey>(initialMediaKey);
  const [status, setStatus] = useState<ContentStatus>(initialStatus);

  const handleSubmit = (targetStatus: ContentStatus) => {
    if (!title.trim()) return;
    onSave({
      kind,
      existingId: editingItem?.item.id,
      title: title.trim(),
      subtitle: subtitle.trim(),
      category: category.trim(),
      date: date.trim() || new Date().toISOString().slice(0, 10),
      description: description.trim(),
      mediaKey,
      status: targetStatus,
    });
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(kind === 'faq' ? 'Published' : status);
      }}
      className="space-y-4"
    >
      <FormField label={kind === 'faq' ? 'Question' : 'Title'} required>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={kind === 'faq' ? 'e.g., Is hostel boarding available?' : 'Enter title...'}
          className={inputClassName}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {kind === 'facility' && (
          <FormField label="Facility Category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClassName}
            >
              {FACILITY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </FormField>
        )}

        {kind === 'event' && (
          <FormField label="Event Category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClassName}
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </FormField>
        )}

        {kind === 'gallery' && (
          <FormField label="Gallery Category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClassName}
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </FormField>
        )}

        {kind !== 'gallery' && (
          <FormField
            label={
              kind === 'facility'
                ? 'Capacity Note'
                : kind === 'event'
                  ? 'Venue'
                  : 'Category'
            }
          >
            <input
              type="text"
              value={kind === 'faq' ? category : subtitle}
              onChange={(e) =>
                kind === 'faq' ? setCategory(e.target.value) : setSubtitle(e.target.value)
              }
              placeholder={
                kind === 'event'
                  ? 'Main Campus Auditorium'
                  : kind === 'faq'
                    ? 'Admissions'
                    : 'e.g., Seats 120 Students'
              }
              className={inputClassName}
            />
          </FormField>
        )}

        {(kind === 'event' || kind === 'gallery') && (
          <FormField label="Date">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClassName}
            />
          </FormField>
        )}

        {kind !== 'faq' && (
          <FormField label="Visual Asset">
            <select
              value={mediaKey}
              onChange={(e) => setMediaKey(e.target.value as MediaKey)}
              className={inputClassName}
            >
              {MEDIA_KEYS.map((mk) => (
                <option key={mk} value={mk}>
                  {PUBLIC_MEDIA[mk].alt}
                </option>
              ))}
            </select>
          </FormField>
        )}
      </div>

      {kind !== 'gallery' && (
        <FormField label={kind === 'faq' ? 'Answer' : 'Description'}>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClassName}
          />
        </FormField>
      )}

      {kind !== 'faq' && (
        <FormField label="Status">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ContentStatus)}
            className={inputClassName}
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </FormField>
      )}

      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        {kind !== 'faq' && (
          <SecondaryButton onClick={() => handleSubmit('Draft')}>Save Draft</SecondaryButton>
        )}
        <PrimaryButton type="submit">
          {editingItem ? 'Save Changes' : kind === 'faq' ? 'Add FAQ' : 'Publish'}
        </PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   9. Inquiry Review Modal
   -------------------------------------------------------------------------- */
export function InquiryReviewModal({
  inquiry,
  onClose,
  onSave,
}: {
  inquiry: PublicContactInquiry | null;
  onClose: () => void;
  onSave: (id: string, status: PublicContactInquiry['status'], note: string) => void;
}) {
  return (
    <Modal
      open={Boolean(inquiry)}
      title={`Review Inquiry (${inquiry?.id ?? ''})`}
      subtitle={
        inquiry ? `${inquiry.name} · ${inquiry.phone} · ${inquiry.subject}` : undefined
      }
      onClose={onClose}
    >
      {inquiry && <InquiryFormBody key={inquiry.id} inquiry={inquiry} onClose={onClose} onSave={onSave} />}
    </Modal>
  );
}

function InquiryFormBody({
  inquiry,
  onClose,
  onSave,
}: {
  inquiry: PublicContactInquiry;
  onClose: () => void;
  onSave: (id: string, status: PublicContactInquiry['status'], note: string) => void;
}) {
  const [status, setStatus] = useState<PublicContactInquiry['status']>(inquiry.status);
  const [note, setNote] = useState(inquiry.adminNote ?? '');

  return (
    <div className="space-y-4">
      <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[13.5px] text-[#334155] leading-relaxed">
        {inquiry.message}
      </div>
      <FormField label="Resolution Status">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as PublicContactInquiry['status'])}
          className={inputClassName}
        >
          <option value="New">New</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Resolved">Resolved</option>
        </select>
      </FormField>
      <FormField label="Administrative Follow-Up Note">
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Record callback summary or response note..."
          className={inputClassName}
        />
      </FormField>
      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <PrimaryButton
          onClick={() => {
            onSave(inquiry.id, status, note.trim());
            onClose();
          }}
        >
          Save Log
        </PrimaryButton>
      </div>
    </div>
  );
}
