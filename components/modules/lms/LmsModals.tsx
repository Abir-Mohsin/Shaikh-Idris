'use client';

import React, { useState } from 'react';
import { Download, FileText, History } from 'lucide-react';
import { ACADEMIC_YEARS, EDUCATION_STREAMS } from '@/lib/data';
import {
  EducationStream,
  LmsAssignment,
  LmsLesson,
  LmsMaterial,
  LmsResourceFormat,
  LmsSubmission,
} from '@/lib/types';
import {
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  StatusLabel,
  inputClassName,
} from '@/components/ui/Primitives';
import { LMS_FORMAT_OPTIONS, displayLmsFormat, triggerFileDownload } from './lms-utils';

/* --------------------------------------------------------------------------
   1. Course Material Modal (Create / Edit)
   -------------------------------------------------------------------------- */
export function MaterialModal({
  open,
  material,
  defaultInstructor,
  instructors,
  classSuggestions,
  subjectSuggestions,
  onClose,
  onSave,
}: {
  open: boolean;
  material: LmsMaterial | null;
  defaultInstructor: string;
  instructors: string[];
  classSuggestions: string[];
  subjectSuggestions: string[];
  onClose: () => void;
  onSave: (payload: Omit<LmsMaterial, 'id'>, existingId?: string) => void;
}) {
  return (
    <Modal
      open={open}
      title={material ? `Edit Course Material (${material.id})` : 'Upload Course Material'}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      {open && (
        <MaterialFormBody
          key={material?.id ?? 'new-material'}
          material={material}
          defaultInstructor={defaultInstructor}
          instructors={instructors}
          classSuggestions={classSuggestions}
          subjectSuggestions={subjectSuggestions}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function MaterialFormBody({
  material,
  defaultInstructor,
  instructors,
  classSuggestions,
  subjectSuggestions,
  onClose,
  onSave,
}: {
  material: LmsMaterial | null;
  defaultInstructor: string;
  instructors: string[];
  classSuggestions: string[];
  subjectSuggestions: string[];
  onClose: () => void;
  onSave: (payload: Omit<LmsMaterial, 'id'>, existingId?: string) => void;
}) {
  const [title, setTitle] = useState(material?.title ?? '');
  const [titleBengali, setTitleBengali] = useState(material?.titleBengali ?? '');
  const [titleArabic, setTitleArabic] = useState(material?.titleArabic ?? '');
  const [academicYear, setAcademicYear] = useState(
    material?.academicYear ?? ACADEMIC_YEARS[0]
  );
  const [stream, setStream] = useState<EducationStream>(material?.stream ?? 'Kitab / Qawmi');
  const [classLevel, setClassLevel] = useState(material?.classLevel ?? 'Mishkat');
  const [subject, setSubject] = useState(material?.subject ?? 'Mishkat al-Masabih');
  const [chapter, setChapter] = useState(material?.chapter ?? '');
  const [format, setFormat] = useState<LmsResourceFormat>(
    material ? (displayLmsFormat(material.format) as LmsResourceFormat) : 'PDF'
  );
  const [uploadedBy, setUploadedBy] = useState(material?.uploadedBy ?? defaultInstructor);
  const [fileName, setFileName] = useState(material?.fileName ?? '');
  const [fileSize, setFileSize] = useState(material?.fileSize ?? '');
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>(material?.fileDataUrl);
  const [externalUrl, setExternalUrl] = useState(material?.externalUrl ?? '');
  const [description, setDescription] = useState(material?.description ?? '');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileSize(kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setFileDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitWithStatus = (status: 'Published' | 'Draft') => {
    if (!title.trim() || !subject.trim() || !classLevel.trim()) return;
    const localParts = [titleArabic.trim(), titleBengali.trim()].filter(Boolean);
    onSave(
      {
        title: title.trim(),
        titleBengali: titleBengali.trim() || undefined,
        titleArabic: titleArabic.trim() || undefined,
        titleLocal: localParts.length > 0 ? localParts.join(' · ') : material?.titleLocal,
        academicYear,
        stream,
        classLevel: classLevel.trim(),
        subject: subject.trim(),
        chapter: chapter.trim() || undefined,
        format,
        uploadedBy: uploadedBy.trim() || defaultInstructor,
        updatedAt: new Date().toISOString().slice(0, 10),
        status,
        fileName: fileName.trim() || `${title.trim().replace(/\s+/g, '_')}.pdf`,
        fileSize: fileSize || '1.0 MB',
        fileDataUrl,
        externalUrl: externalUrl.trim() || undefined,
        description: description.trim() || undefined,
      },
      material?.id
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
      <FormField label="Resource Title (English)" required>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Usul al-Hadith — Kitab al-Iman Study Notes"
          className={inputClassName}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Resource Title (Bengali)">
          <input
            type="text"
            value={titleBengali}
            onChange={(e) => setTitleBengali(e.target.value)}
            placeholder="বাংলা শিরোনাম (ঐচ্ছিক)"
            className={`${inputClassName} font-bengali`}
          />
        </FormField>
        <FormField label="Resource Title (Arabic)">
          <input
            type="text"
            dir="rtl"
            value={titleArabic}
            onChange={(e) => setTitleArabic(e.target.value)}
            placeholder="العنوان بالعربية"
            className={`${inputClassName} font-arabic text-right`}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField label="Academic Year" required>
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className={inputClassName}
          >
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Education Stream" required>
          <select
            value={stream}
            onChange={(e) => setStream(e.target.value as EducationStream)}
            className={inputClassName}
          >
            {EDUCATION_STREAMS.map((st) => (
              <option key={st.name} value={st.name}>
                {st.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Class / Marhala" required>
          <input
            type="text"
            required
            list="lms-class-list"
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value)}
            placeholder="e.g., Mishkat"
            className={inputClassName}
          />
          <datalist id="lms-class-list">
            {classSuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField label="Subject / Kitab" required>
          <input
            type="text"
            required
            list="lms-subject-list"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g., Mishkat al-Masabih"
            className={inputClassName}
          />
          <datalist id="lms-subject-list">
            {subjectSuggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </FormField>
        <FormField label="Chapter / Lesson">
          <input
            type="text"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="e.g., Chapter 1: Kitab al-Iman"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Resource Format" required>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as LmsResourceFormat)}
            className={inputClassName}
          >
            {LMS_FORMAT_OPTIONS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Instructor" required>
          <input
            type="text"
            required
            list="lms-instructor-list"
            value={uploadedBy}
            onChange={(e) => setUploadedBy(e.target.value)}
            className={inputClassName}
          />
          <datalist id="lms-instructor-list">
            {instructors.map((ins) => (
              <option key={ins} value={ins} />
            ))}
          </datalist>
        </FormField>
        <FormField label="Upload Resource File">
          <input
            type="file"
            onChange={handleFileChange}
            className={`${inputClassName} file:mr-3 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-[12px] file:font-medium file:bg-[#F0FDF4] file:text-[#14532D] cursor-pointer`}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Filename">
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="e.g., Kitab_al_Iman_Notes.pdf"
            className={inputClassName}
          />
        </FormField>
        <FormField label="External Stream / Media Link (Optional)">
          <input
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="https://..."
            className={inputClassName}
          />
        </FormField>
      </div>

      <FormField label="Summary & Learning Notes">
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Concise description of topics covered in this resource..."
          className={inputClassName}
        />
      </FormField>

      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <SecondaryButton onClick={() => submitWithStatus('Draft')}>Save Draft</SecondaryButton>
        <PrimaryButton type="submit">Publish Material</PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   2. Course Material Secure Preview & Download Modal
   -------------------------------------------------------------------------- */
export function MaterialPreviewModal({
  material,
  onClose,
}: {
  material: LmsMaterial | null;
  onClose: () => void;
}) {
  const handleDownload = () => {
    if (!material) return;
    triggerFileDownload({
      fileName: material.fileName || `${material.id}.pdf`,
      dataUrl: material.fileDataUrl,
      fallbackText: [
        `MAHADUSH SHAIKH IDRIS AL-ISLAMI — LEARNING RESOURCE`,
        `ID: ${material.id}`,
        `Title: ${material.title}`,
        material.titleBengali ? `Bengali: ${material.titleBengali}` : '',
        material.titleArabic ? `Arabic: ${material.titleArabic}` : '',
        `Academic Year: ${material.academicYear ?? '2025–2026 (1446–1447 AH)'}`,
        `Hierarchy: ${material.stream} > ${material.classLevel} > ${material.subject}${material.chapter ? ` > ${material.chapter}` : ''}`,
        `Format: ${displayLmsFormat(material.format)}`,
        `Instructor: ${material.uploadedBy}`,
        `Updated: ${material.updatedAt}`,
        '',
        material.description || 'Institutional study resource.',
      ]
        .filter(Boolean)
        .join('\n'),
    });
  };

  return (
    <Modal
      open={Boolean(material)}
      title={material?.title ?? ''}
      subtitle={
        material
          ? `${material.stream} · ${material.classLevel} · ${material.subject}`
          : undefined
      }
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      {material && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div className="text-[12.5px] text-[#64748B]">
              <span>{material.academicYear ?? '2025–2026 (1446–1447 AH)'}</span>
              {material.chapter && <span> · {material.chapter}</span>}
            </div>
            <StatusLabel status={material.status ?? 'Published'} />
          </div>

          {(material.titleBengali || material.titleArabic) && (
            <div className="p-3.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
              {material.titleBengali && (
                <div className="text-[13.5px] font-medium text-[#0F172A] font-bengali">
                  {material.titleBengali}
                </div>
              )}
              {material.titleArabic && (
                <div dir="rtl" className="text-[14px] text-[#14532D] font-arabic text-right">
                  {material.titleArabic}
                </div>
              )}
            </div>
          )}

          {material.fileDataUrl && material.fileDataUrl.startsWith('data:image/') && (
            <div className="border border-[#E2E8F0] rounded-md overflow-hidden bg-[#F8FAFC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={material.fileDataUrl} alt={material.title} className="w-full max-h-80 object-contain" />
            </div>
          )}

          {material.fileDataUrl && material.fileDataUrl.startsWith('data:application/pdf') && (
            <iframe
              src={material.fileDataUrl}
              title={material.title}
              className="w-full h-80 border border-[#E2E8F0] rounded-md"
            />
          )}

          {material.fileDataUrl && material.fileDataUrl.startsWith('data:audio/') && (
            <audio controls src={material.fileDataUrl} className="w-full" />
          )}

          {material.fileDataUrl && material.fileDataUrl.startsWith('data:video/') && (
            <video controls src={material.fileDataUrl} className="w-full max-h-72 rounded-md bg-black" />
          )}

          <div className="border border-[#E2E8F0] rounded-md p-4 space-y-2 text-[13px]">
            <div className="flex items-center gap-2 font-medium text-[#0F172A]">
              <FileText className="w-4 h-4 text-[#14532D]" />
              <span>{material.fileName || `${material.id} (${displayLmsFormat(material.format)})`}</span>
              {material.fileSize && (
                <span className="text-[12px] text-[#64748B] tabular-nums">· {material.fileSize}</span>
              )}
            </div>
            <p className="text-[#475569] leading-relaxed">
              {material.description || 'Approved instructional material linked to this course unit.'}
            </p>
            <div className="pt-2 text-[12px] text-[#64748B] flex flex-wrap gap-x-4 gap-y-1">
              <span>Instructor: {material.uploadedBy}</span>
              <span>Format: {displayLmsFormat(material.format)}</span>
              <span className="tabular-nums">Updated: {material.updatedAt}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
            <SecondaryButton onClick={onClose}>Close</SecondaryButton>
            <PrimaryButton onClick={handleDownload} className="inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Resource</span>
            </PrimaryButton>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* --------------------------------------------------------------------------
   3. Lesson Modal (Create / Edit)
   -------------------------------------------------------------------------- */
export function LessonModal({
  open,
  lesson,
  defaultInstructor,
  instructors,
  classSuggestions,
  subjectSuggestions,
  nextUnitNumber,
  onClose,
  onSave,
}: {
  open: boolean;
  lesson: LmsLesson | null;
  defaultInstructor: string;
  instructors: string[];
  classSuggestions: string[];
  subjectSuggestions: string[];
  nextUnitNumber: number;
  onClose: () => void;
  onSave: (payload: Omit<LmsLesson, 'id'>, existingId?: string) => void;
}) {
  return (
    <Modal
      open={open}
      title={lesson ? `Edit Lesson (Unit ${lesson.unitNumber})` : 'Create Structured Lesson'}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      {open && (
        <LessonFormBody
          key={lesson?.id ?? 'new-lesson'}
          lesson={lesson}
          defaultInstructor={defaultInstructor}
          instructors={instructors}
          classSuggestions={classSuggestions}
          subjectSuggestions={subjectSuggestions}
          nextUnitNumber={nextUnitNumber}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function LessonFormBody({
  lesson,
  defaultInstructor,
  instructors,
  classSuggestions,
  subjectSuggestions,
  nextUnitNumber,
  onClose,
  onSave,
}: {
  lesson: LmsLesson | null;
  defaultInstructor: string;
  instructors: string[];
  classSuggestions: string[];
  subjectSuggestions: string[];
  nextUnitNumber: number;
  onClose: () => void;
  onSave: (payload: Omit<LmsLesson, 'id'>, existingId?: string) => void;
}) {
  const [unitNumber, setUnitNumber] = useState(String(lesson?.unitNumber ?? nextUnitNumber));
  const [title, setTitle] = useState(lesson?.title ?? '');
  const [titleBengali, setTitleBengali] = useState(lesson?.titleBengali ?? '');
  const [titleArabic, setTitleArabic] = useState(lesson?.titleArabic ?? '');
  const [academicYear, setAcademicYear] = useState(lesson?.academicYear ?? ACADEMIC_YEARS[0]);
  const [stream, setStream] = useState<EducationStream>(lesson?.stream ?? 'Kitab / Qawmi');
  const [classLevel, setClassLevel] = useState(lesson?.classLevel ?? 'Mishkat');
  const [subject, setSubject] = useState(lesson?.subject ?? 'Mishkat al-Masabih');
  const [chapter, setChapter] = useState(lesson?.chapter ?? '');
  const [instructor, setInstructor] = useState(lesson?.instructor ?? defaultInstructor);
  const [duration, setDuration] = useState(lesson?.duration ?? '45 min');
  const [completionRate, setCompletionRate] = useState(String(lesson?.completionRate ?? 0));
  const [description, setDescription] = useState(lesson?.description ?? '');
  const [objectivesText, setObjectivesText] = useState((lesson?.objectives ?? []).join('\n'));
  const [attachmentName, setAttachmentName] = useState(lesson?.attachmentName ?? '');
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>(
    lesson?.attachmentDataUrl
  );

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAttachmentDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitLesson = (status: 'Published' | 'Draft') => {
    if (!title.trim() || !subject.trim()) return;
    const objectives = objectivesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    onSave(
      {
        unitNumber: Math.max(1, Number(unitNumber) || 1),
        title: title.trim(),
        titleBengali: titleBengali.trim() || undefined,
        titleArabic: titleArabic.trim() || undefined,
        academicYear,
        stream,
        classLevel: classLevel.trim(),
        subject: subject.trim(),
        chapter: chapter.trim() || undefined,
        instructor: instructor.trim() || defaultInstructor,
        duration: duration.trim() || '45 min',
        completionRate: Math.min(100, Math.max(0, Number(completionRate) || 0)),
        description: description.trim() || undefined,
        objectives: objectives.length > 0 ? objectives : undefined,
        attachmentName: attachmentName.trim() || undefined,
        attachmentDataUrl,
        updatedAt: new Date().toISOString().slice(0, 10),
        status,
      },
      lesson?.id
    );
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitLesson('Published');
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
        <FormField label="Unit #" required>
          <input
            type="number"
            min={1}
            required
            value={unitNumber}
            onChange={(e) => setUnitNumber(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <div className="sm:col-span-3">
          <FormField label="Lesson Title (English)" required>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Kitab al-Iman: Foundations of Sahih Narration"
              className={inputClassName}
            />
          </FormField>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Lesson Title (Bengali)">
          <input
            type="text"
            value={titleBengali}
            onChange={(e) => setTitleBengali(e.target.value)}
            className={`${inputClassName} font-bengali`}
          />
        </FormField>
        <FormField label="Lesson Title (Arabic)">
          <input
            type="text"
            dir="rtl"
            value={titleArabic}
            onChange={(e) => setTitleArabic(e.target.value)}
            className={`${inputClassName} font-arabic text-right`}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField label="Academic Year">
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className={inputClassName}
          >
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Education Stream">
          <select
            value={stream}
            onChange={(e) => setStream(e.target.value as EducationStream)}
            className={inputClassName}
          >
            {EDUCATION_STREAMS.map((st) => (
              <option key={st.name} value={st.name}>
                {st.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Class / Marhala" required>
          <input
            type="text"
            required
            list="lesson-class-list"
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value)}
            className={inputClassName}
          />
          <datalist id="lesson-class-list">
            {classSuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField label="Subject / Kitab" required>
          <input
            type="text"
            required
            list="lesson-subject-list"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={inputClassName}
          />
          <datalist id="lesson-subject-list">
            {subjectSuggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </FormField>
        <FormField label="Chapter">
          <input
            type="text"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="e.g., Chapter 1: Kitab al-Iman"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Instructor">
          <input
            type="text"
            list="lesson-instructor-list"
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            className={inputClassName}
          />
          <datalist id="lesson-instructor-list">
            {instructors.map((ins) => (
              <option key={ins} value={ins} />
            ))}
          </datalist>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField label="Duration">
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="45 min"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Class Completion (%)">
          <input
            type="number"
            min={0}
            max={100}
            value={completionRate}
            onChange={(e) => setCompletionRate(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Lesson Attachment">
          <input
            type="file"
            onChange={handleFile}
            className={`${inputClassName} file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11.5px] file:bg-[#F0FDF4] file:text-[#14532D] cursor-pointer`}
          />
        </FormField>
      </div>

      <FormField label="Lesson Description">
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Overview of concepts, kitab pages, or recitation targets..."
          className={inputClassName}
        />
      </FormField>

      <FormField label="Learning Objectives (One per line)">
        <textarea
          rows={3}
          value={objectivesText}
          onChange={(e) => setObjectivesText(e.target.value)}
          placeholder="Students will be able to..."
          className={inputClassName}
        />
      </FormField>

      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <SecondaryButton onClick={() => submitLesson('Draft')}>Save Draft</SecondaryButton>
        <PrimaryButton type="submit">Publish Lesson</PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   4. Lesson Detail Modal
   -------------------------------------------------------------------------- */
export function LessonDetailModal({
  lesson,
  onClose,
}: {
  lesson: LmsLesson | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={Boolean(lesson)}
      title={lesson ? `Unit ${String(lesson.unitNumber).padStart(2, '0')} · ${lesson.title}` : ''}
      subtitle={lesson ? `${lesson.stream} · ${lesson.classLevel} · ${lesson.subject}` : undefined}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      {lesson && (
        <div className="space-y-4 text-[13px]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div className="text-[12px] text-[#64748B]">
              {lesson.chapter ?? 'Core Syllabus Unit'} · {lesson.duration} · Instructor:{' '}
              {lesson.instructor ?? 'Assigned Faculty'}
            </div>
            <StatusLabel status={lesson.status} />
          </div>

          {lesson.description && <p className="text-[#334155] leading-relaxed">{lesson.description}</p>}

          {lesson.objectives && lesson.objectives.length > 0 && (
            <div className="border border-[#E2E8F0] rounded-md p-4 bg-[#F8FAFC] space-y-2">
              <div className="text-[12.5px] font-semibold text-[#0F172A]">Learning Objectives</div>
              <ul className="list-disc pl-4 space-y-1 text-[#475569]">
                {lesson.objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>
          )}

          {lesson.attachmentName && (
            <div className="flex items-center justify-between gap-3 border border-[#E2E8F0] rounded-md p-3">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[#14532D] shrink-0" />
                <span className="truncate font-medium text-[#0F172A]">{lesson.attachmentName}</span>
              </div>
              <SecondaryButton
                onClick={() =>
                  triggerFileDownload({
                    fileName: lesson.attachmentName || `${lesson.id}.txt`,
                    dataUrl: lesson.attachmentDataUrl,
                    fallbackText: `${lesson.title}\n\n${lesson.description ?? ''}\n\nObjectives:\n${(lesson.objectives ?? []).join('\n')}`,
                  })
                }
                className="py-1 px-2.5 text-[12px] inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </SecondaryButton>
            </div>
          )}

          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end">
            <SecondaryButton onClick={onClose}>Close</SecondaryButton>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* --------------------------------------------------------------------------
   5. Assignment Modal (Create / Edit)
   -------------------------------------------------------------------------- */
export function AssignmentModal({
  open,
  assignment,
  defaultInstructor,
  instructors,
  classSuggestions,
  subjectSuggestions,
  onClose,
  onSave,
}: {
  open: boolean;
  assignment: LmsAssignment | null;
  defaultInstructor: string;
  instructors: string[];
  classSuggestions: string[];
  subjectSuggestions: string[];
  onClose: () => void;
  onSave: (payload: Omit<LmsAssignment, 'id'>, existingId?: string) => void;
}) {
  return (
    <Modal
      open={open}
      title={assignment ? `Edit Assignment (${assignment.id})` : 'Create Student Assignment'}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      {open && (
        <AssignmentFormBody
          key={assignment?.id ?? 'new-assignment'}
          assignment={assignment}
          defaultInstructor={defaultInstructor}
          instructors={instructors}
          classSuggestions={classSuggestions}
          subjectSuggestions={subjectSuggestions}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function AssignmentFormBody({
  assignment,
  defaultInstructor,
  instructors,
  classSuggestions,
  subjectSuggestions,
  onClose,
  onSave,
}: {
  assignment: LmsAssignment | null;
  defaultInstructor: string;
  instructors: string[];
  classSuggestions: string[];
  subjectSuggestions: string[];
  onClose: () => void;
  onSave: (payload: Omit<LmsAssignment, 'id'>, existingId?: string) => void;
}) {
  const [title, setTitle] = useState(assignment?.title ?? '');
  const [academicYear, setAcademicYear] = useState(
    assignment?.academicYear ?? ACADEMIC_YEARS[0]
  );
  const [stream, setStream] = useState<EducationStream>(assignment?.stream ?? 'Kitab / Qawmi');
  const [classLevel, setClassLevel] = useState(assignment?.classLevel ?? 'Mishkat');
  const [subject, setSubject] = useState(assignment?.subject ?? 'Mishkat al-Masabih');
  const [chapter, setChapter] = useState(assignment?.chapter ?? '');
  const [instructor, setInstructor] = useState(assignment?.instructor ?? defaultInstructor);
  const [dueDate, setDueDate] = useState(assignment?.dueDate ?? '2026-12-10');
  const [maxMarks, setMaxMarks] = useState(String(assignment?.maxMarks ?? 100));
  const [totalStudents, setTotalStudents] = useState(String(assignment?.totalStudents ?? 35));
  const [instructions, setInstructions] = useState(assignment?.instructions ?? '');
  const [submissionRequirements, setSubmissionRequirements] = useState(
    assignment?.submissionRequirements ?? 'PDF upload or written response note'
  );
  const [attachmentName, setAttachmentName] = useState(assignment?.attachmentName ?? '');
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>(
    assignment?.attachmentDataUrl
  );

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAttachmentDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitAsg = (status: 'Active' | 'Draft') => {
    if (!title.trim() || !subject.trim() || !classLevel.trim()) return;
    onSave(
      {
        title: title.trim(),
        academicYear,
        stream,
        classLevel: classLevel.trim(),
        subject: subject.trim(),
        chapter: chapter.trim() || undefined,
        instructor: instructor.trim() || defaultInstructor,
        dueDate,
        maxMarks: Math.max(1, Number(maxMarks) || 100),
        instructions: instructions.trim() || undefined,
        submissionRequirements: submissionRequirements.trim() || undefined,
        attachmentName: attachmentName.trim() || undefined,
        attachmentDataUrl,
        submittedCount: assignment?.submittedCount ?? 0,
        totalStudents: Math.max(1, Number(totalStudents) || 35),
        status,
      },
      assignment?.id
    );
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitAsg('Active');
      }}
      className="space-y-4"
    >
      <FormField label="Assignment Title" required>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Takhrij of 15 Hadiths from Bab al-Ilm"
          className={inputClassName}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField label="Academic Year">
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className={inputClassName}
          >
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Education Stream">
          <select
            value={stream}
            onChange={(e) => setStream(e.target.value as EducationStream)}
            className={inputClassName}
          >
            {EDUCATION_STREAMS.map((st) => (
              <option key={st.name} value={st.name}>
                {st.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Target Class / Marhala" required>
          <input
            type="text"
            required
            list="asg-class-list"
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value)}
            className={inputClassName}
          />
          <datalist id="asg-class-list">
            {classSuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField label="Subject / Kitab" required>
          <input
            type="text"
            required
            list="asg-subject-list"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={inputClassName}
          />
          <datalist id="asg-subject-list">
            {subjectSuggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </FormField>
        <FormField label="Chapter / Lesson">
          <input
            type="text"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Instructor">
          <input
            type="text"
            list="asg-instructor-list"
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            className={inputClassName}
          />
          <datalist id="asg-instructor-list">
            {instructors.map((ins) => (
              <option key={ins} value={ins} />
            ))}
          </datalist>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField label="Deadline" required>
          <input
            type="date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Max Marks">
          <input
            type="number"
            min={1}
            value={maxMarks}
            onChange={(e) => setMaxMarks(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Target Cohort Size">
          <input
            type="number"
            min={1}
            value={totalStudents}
            onChange={(e) => setTotalStudents(e.target.value)}
            className={inputClassName}
          />
        </FormField>
      </div>

      <FormField label="Assignment Instructions">
        <textarea
          rows={3}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="Detailed guidelines, chapters, or citation expectations..."
          className={inputClassName}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Submission Requirements">
          <input
            type="text"
            value={submissionRequirements}
            onChange={(e) => setSubmissionRequirements(e.target.value)}
            placeholder="e.g., PDF scan with Sanad diagram"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Reference Attachment">
          <input
            type="file"
            onChange={handleFile}
            className={`${inputClassName} file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11.5px] file:bg-[#F0FDF4] file:text-[#14532D] cursor-pointer`}
          />
        </FormField>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <SecondaryButton onClick={() => submitAsg('Draft')}>Save Draft</SecondaryButton>
        <PrimaryButton type="submit">Publish Assignment</PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   6. Student Submission Modal
   -------------------------------------------------------------------------- */
export function SubmissionModal({
  assignment,
  onClose,
  onSubmit,
}: {
  assignment: LmsAssignment | null;
  onClose: () => void;
  onSubmit: (payload: {
    assignmentId: string;
    note: string;
    attachmentName?: string;
    attachmentDataUrl?: string;
  }) => void;
}) {
  return (
    <Modal
      open={Boolean(assignment)}
      title={assignment ? `Submit Work: ${assignment.title}` : ''}
      subtitle={
        assignment
          ? `${assignment.subject} · Due ${assignment.dueDate}${assignment.submissionRequirements ? ` · ${assignment.submissionRequirements}` : ''}`
          : undefined
      }
      onClose={onClose}
    >
      {assignment && (
        <SubmissionFormBody
          key={assignment.id}
          assignment={assignment}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Modal>
  );
}

function SubmissionFormBody({
  assignment,
  onClose,
  onSubmit,
}: {
  assignment: LmsAssignment;
  onClose: () => void;
  onSubmit: (payload: {
    assignmentId: string;
    note: string;
    attachmentName?: string;
    attachmentDataUrl?: string;
  }) => void;
}) {
  const [note, setNote] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAttachmentDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!note.trim()) return;
        onSubmit({
          assignmentId: assignment.id,
          note: note.trim(),
          attachmentName: attachmentName || undefined,
          attachmentDataUrl,
        });
        onClose();
      }}
      className="space-y-4"
    >
      {assignment.instructions && (
        <div className="p-3.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[12.5px] text-[#475569]">
          <span className="font-medium text-[#0F172A]">Instructions: </span>
          {assignment.instructions}
        </div>
      )}

      <FormField label="Submission Notes / Summary" required>
        <textarea
          required
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Write your response, Hadith Takhrij notes, or revision log..."
          className={inputClassName}
        />
      </FormField>

      <FormField label="Attach File (Optional)">
        <input
          type="file"
          onChange={handleFile}
          className={`${inputClassName} file:mr-3 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-[12px] file:font-medium file:bg-[#F0FDF4] file:text-[#14532D] cursor-pointer`}
        />
      </FormField>

      <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        <PrimaryButton type="submit">Submit Work</PrimaryButton>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   7. Submission Grading & History Modal
   -------------------------------------------------------------------------- */
export function GradingModal({
  submission,
  assignment,
  canGrade,
  onClose,
  onEvaluate,
}: {
  submission: LmsSubmission | null;
  assignment: LmsAssignment | undefined;
  canGrade: boolean;
  onClose: () => void;
  onEvaluate: (subId: string, marks: number, feedback: string) => void;
}) {
  return (
    <Modal
      open={Boolean(submission)}
      title={
        submission
          ? `${canGrade ? 'Evaluate Submission' : 'Submission Details'} (${submission.id})`
          : ''
      }
      subtitle={
        submission
          ? `${submission.studentName} (${submission.studentId}) · ${assignment?.title ?? submission.assignmentId}`
          : undefined
      }
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      {submission && (
        <GradingFormBody
          key={submission.id}
          submission={submission}
          maxMarks={assignment?.maxMarks ?? 100}
          canGrade={canGrade}
          onClose={onClose}
          onEvaluate={onEvaluate}
        />
      )}
    </Modal>
  );
}

function GradingFormBody({
  submission,
  maxMarks,
  canGrade,
  onClose,
  onEvaluate,
}: {
  submission: LmsSubmission;
  maxMarks: number;
  canGrade: boolean;
  onClose: () => void;
  onEvaluate: (subId: string, marks: number, feedback: string) => void;
}) {
  const [marks, setMarks] = useState(String(submission.marks ?? Math.round(maxMarks * 0.85)));
  const [feedback, setFeedback] = useState(submission.feedback ?? '');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!canGrade) return;
        onEvaluate(
          submission.id,
          Math.min(maxMarks, Math.max(0, Number(marks) || 0)),
          feedback.trim() || 'Well done.'
        );
        onClose();
      }}
      className="space-y-4"
    >
      <div className="p-3.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-2 text-[13px]">
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#64748B]">
          <span>Submitted: {submission.submittedAt}</span>
          <StatusLabel status={submission.status} />
        </div>
        <p className="text-[#0F172A] leading-relaxed">{submission.note}</p>
        {submission.attachmentName && (
          <button
            type="button"
            onClick={() =>
              triggerFileDownload({
                fileName: submission.attachmentName || `${submission.id}.txt`,
                dataUrl: submission.attachmentDataUrl,
                fallbackText: `Student: ${submission.studentName} (${submission.studentId})\nSubmitted: ${submission.submittedAt}\n\n${submission.note}`,
              })
            }
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download {submission.attachmentName}</span>
          </button>
        )}
      </div>

      {canGrade ? (
        <>
          <FormField label={`Marks (out of ${maxMarks})`} required>
            <input
              type="number"
              min={0}
              max={maxMarks}
              required
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <FormField label="Instructor Feedback">
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Constructive remarks on accuracy, citations, and presentation..."
              className={inputClassName}
            />
          </FormField>
        </>
      ) : (
        submission.feedback && (
          <div className="p-3.5 rounded-md border border-[#E2E8F0] text-[13px]">
            <div className="text-[12px] font-medium text-[#64748B]">Instructor Feedback</div>
            <p className="text-[#0F172A] mt-1">{submission.feedback}</p>
          </div>
        )
      )}

      {submission.history && submission.history.length > 0 && (
        <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#0F172A]">
            <History className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Submission &amp; Grading History</span>
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {submission.history.map((h, i) => (
              <div
                key={i}
                className="flex items-start justify-between gap-3 text-[12px] py-1.5 border-b border-[#F1F5F9] last:border-b-0"
              >
                <div>
                  <div className="font-medium text-[#0F172A]">{h.action}</div>
                  {h.note && <div className="text-[#64748B]">{h.note}</div>}
                </div>
                <div className="text-right text-[#64748B] tabular-nums shrink-0">
                  <div>{h.actor}</div>
                  <div className="text-[11px]">{h.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
        {canGrade && <PrimaryButton type="submit">Save Grade</PrimaryButton>}
      </div>
    </form>
  );
}
