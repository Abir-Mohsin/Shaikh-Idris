'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Download, FileText } from 'lucide-react';
import { useCmsData } from '@/lib/cms-store';
import { CmsDownloadItem, CmsGalleryItem, CmsNotice, CmsProgram } from '@/lib/cms-types';
import {
  createDownloadPdfObjectUrl,
  getDownloadPdfFilename,
  triggerPdfDownload,
} from '@/lib/pdf-utils';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import {
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  inputClassName,
} from '@/components/ui/Primitives';

export function Breadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-[12.5px] text-[#6B7280] flex items-center gap-2 flex-wrap">
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          {idx > 0 && <span aria-hidden="true">/</span>}
          {item.href ? (
            <Link href={item.href} className="hover:text-[#14532D]">
              {item.label}
            </Link>
          ) : (
            <span className="text-[#1F2937] font-medium">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
}: {
  title: string;
  subtitle: string;
  breadcrumbs: { label: string; href?: string }[];
}) {
  return (
    <section className="bg-white border-b border-[#E5E7EB]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Breadcrumbs items={breadcrumbs} />
        <h1 className="mt-3 text-[30px] sm:text-[36px] font-semibold text-[#1F2937] tracking-[-0.02em]">
          {title}
        </h1>
        <p className="mt-2 text-[15px] text-[#4B5563] max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
}

export function SectionHeading({
  kicker,
  title,
  subtitle,
  action,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
      <div>
        {kicker && <p className="text-[12px] font-medium text-[#14532D]">{kicker}</p>}
        <h2 className="text-[24px] sm:text-[26px] font-semibold text-[#1F2937] tracking-[-0.015em] mt-1">
          {title}
        </h2>
        {subtitle && (
          <p className="text-[14px] text-[#6B7280] mt-1 max-w-2xl">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function downloadTextSummary(filename: string, title: string, body: string) {
  const content = `${title}\nMahadush Shaikh Idris Al-Islami — Dhaka, Bangladesh\n====================================\n\n${body}\n`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function NoticeDetailModal({
  notice,
  onClose,
}: {
  notice: CmsNotice | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={Boolean(notice)}
      title={notice?.titleEnglish ?? 'Notice Details'}
      subtitle={notice ? `${notice.id} · ${notice.category} · ${notice.date}` : undefined}
      onClose={onClose}
    >
      {notice && (
        <div className="space-y-4">
          <h4 className="text-[17px] font-semibold text-[#1F2937] font-bengali leading-snug">
            {notice.title}
          </h4>
          <div className="text-[12.5px] text-[#6B7280]">
            Target Audience: {notice.audience}
          </div>
          <p className="text-[14px] text-[#374151] font-bengali leading-relaxed border-t border-[#E5E7EB] pt-4">
            {notice.description}
          </p>
          <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
            {notice.pdfAttachment ? (
              <SecondaryButton
                onClick={() =>
                  downloadTextSummary(
                    notice.pdfAttachment!.replace('.pdf', '.txt'),
                    notice.titleEnglish,
                    `${notice.title}\nDate: ${notice.date}\n\n${notice.description}`
                  )
                }
              >
                Download Attachment ({notice.pdfAttachment})
              </SecondaryButton>
            ) : (
              <span />
            )}
            <PrimaryButton onClick={onClose}>Close</PrimaryButton>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function PdfPreviewModal({
  item,
  program,
  onClose,
}: {
  item: CmsDownloadItem | null;
  program?: CmsProgram;
  onClose: () => void;
}) {
  const pdfUrl = useMemo(() => {
    if (!item || typeof window === 'undefined') return null;
    return createDownloadPdfObjectUrl(item, program);
  }, [item, program]);

  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  return (
    <Modal
      open={Boolean(item)}
      title={item?.title ?? 'PDF Document Preview'}
      subtitle={
        item
          ? `${item.category}${program ? ` · ${program.name}` : ''} · Updated ${item.updatedAt} · ${getDownloadPdfFilename(item)}`
          : undefined
      }
      onClose={onClose}
      maxWidth="max-w-4xl"
    >
      {item && (
        <div className="space-y-4">
          {pdfUrl ? (
            <div className="border border-[#E5E7EB] rounded-[4px] overflow-hidden bg-[#F8FAF8]">
              <iframe
                src={pdfUrl}
                title={item.title}
                className="w-full h-[64vh] border-0"
              />
            </div>
          ) : (
            <div className="p-8 text-center text-[13.5px] text-[#6B7280] border border-[#E5E7EB] rounded-[4px]">
              Preparing PDF preview...
            </div>
          )}

          {item.syllabusTopics && item.syllabusTopics.length > 0 && (
            <div className="bg-[#F8FAF8] border border-[#E5E7EB] rounded-[4px] p-4">
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#14532D]">
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Syllabus Outline</span>
              </div>
              <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px] text-[#374151]">
                {item.syllabusTopics.map((topic) => (
                  <li key={topic} className="leading-snug">
                    • {topic}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
            <span className="text-[12px] text-[#6B7280]">
              {item.fileSize} · Ready for viewing and offline download
            </span>
            <div className="flex items-center gap-2.5">
              <SecondaryButton onClick={onClose}>Close</SecondaryButton>
              <PrimaryButton
                onClick={() => triggerPdfDownload(item, program)}
                className="inline-flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download PDF</span>
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

const GALLERY_CATEGORIES = [
  'All',
  'Campus',
  'Academic Activities',
  'Events',
  'Students',
  'Training & Workshops',
] as const;

export function GallerySection({
  items,
  limit,
  showViewAll = false,
}: {
  items: CmsGalleryItem[];
  limit?: number;
  showViewAll?: boolean;
}) {
  const [category, setCategory] = useState<string>('All');
  const [selectedItem, setSelectedItem] = useState<CmsGalleryItem | null>(null);

  const published = items.filter((g) => g.status === 'Published');
  const filtered = published.filter(
    (g) => category === 'All' || g.category === category
  );
  const visible = limit ? filtered.slice(0, limit) : filtered;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
        <div>
          <p className="text-[12px] font-medium text-[#14532D]">Media Archive</p>
          <h2 className="text-[24px] sm:text-[26px] font-semibold text-[#1F2937] tracking-[-0.015em] mt-1">
            Photo &amp; Video Gallery
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5E7EB] rounded-[5px]">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-[12px] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#14532D] text-white font-medium'
                  : 'text-[#4B5563] hover:text-[#1F2937]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((item) => {
          const media = PUBLIC_MEDIA[item.mediaKey] ?? PUBLIC_MEDIA.campus;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="group text-left bg-white border border-[#E5E7EB] rounded-md overflow-hidden hover:border-[#14532D] transition-colors cursor-pointer"
            >
              <div className="relative aspect-[4/3] bg-[#F2F7F4] overflow-hidden">
                <Image
                  src={media.src}
                  alt={item.title}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                {item.type === 'video' && (
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 bg-black/75 text-white text-[11px] font-medium rounded-[3px] tabular-nums">
                    Video · {item.duration ?? '03:30'}
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="text-[11.5px] text-[#6B7280] flex items-center justify-between gap-2">
                  <span>{item.category}</span>
                  <span className="tabular-nums">{item.date}</span>
                </div>
                <div className="mt-1 text-[14px] font-medium text-[#1F2937]">
                  {item.title}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {showViewAll && (
        <div className="mt-6 flex justify-end">
          <Link
            href="/campus-life/gallery"
            className="text-[13.5px] font-medium text-[#14532D] hover:underline"
          >
            View All Gallery
          </Link>
        </div>
      )}

      {/* Lightbox / Video Modal */}
      <Modal
        open={Boolean(selectedItem)}
        title={selectedItem?.title ?? 'Media Preview'}
        subtitle={
          selectedItem
            ? `${selectedItem.category} · ${selectedItem.date}`
            : undefined
        }
        onClose={() => setSelectedItem(null)}
        maxWidth="max-w-3xl"
      >
        {selectedItem && (
          <div className="space-y-4">
            <div className="relative aspect-[16/9] bg-[#F2F7F4] border border-[#E5E7EB] rounded-[4px] overflow-hidden">
              <Image
                src={(PUBLIC_MEDIA[selectedItem.mediaKey] ?? PUBLIC_MEDIA.campus).src}
                alt={selectedItem.title}
                fill
                referrerPolicy="no-referrer"
                className="object-cover"
                sizes="90vw"
              />
              {selectedItem.type === 'video' && (
                <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center text-white p-4 text-center">
                  <div className="text-[14px] font-semibold">
                    Recorded Institutional Seminar Highlight
                  </div>
                  <div className="text-[12px] text-[#E5E7EB] mt-1 tabular-nums">
                    Duration: {selectedItem.duration ?? '04:18'} · Audio/Video Stream Ready in Campus Archive
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end">
              <SecondaryButton onClick={() => setSelectedItem(null)}>
                Close Preview
              </SecondaryButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function ContactForm() {
  const { submitContactInquiry } = useCmsData();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // Basic spam protection
    if (!name.trim() || !email.includes('@') || phone.trim().length < 7 || !message.trim()) {
      setError('Please complete all required fields with a valid email and phone number.');
      return;
    }
    const inquiryId = `INQ-WEB-${Math.floor(1000 + Math.random() * 9000)}`;
    submitContactInquiry({
      id: inquiryId,
      submittedAt: new Date().toISOString().slice(0, 10),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
      status: 'New',
    });
    setError('');
    setSubmitted(
      `Thank you, ${name.trim()}. Reference ${inquiryId} regarding "${subject}" has been logged with the Mahadush Shaikh Idris Al-Islami administrative office.`
    );
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E5E7EB] rounded-md p-6 space-y-4"
    >
      <div className="pb-3 border-b border-[#E5E7EB]">
        <h3 className="text-[16px] font-semibold text-[#1F2937]">Send a Message</h3>
        <p className="text-[12.5px] text-[#6B7280] mt-0.5">
          Our administrative desk responds within one working day.
        </p>
      </div>

      {/* Hidden spam-protection honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Full Name" required>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputClassName}
          />
        </FormField>
        <FormField label="Email Address" required>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className={inputClassName}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Phone Number" required>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 17XX-XXXXXX"
            className={`${inputClassName} tabular-nums`}
          />
        </FormField>
        <FormField label="Subject" required>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={inputClassName}
          >
            <option value="General Inquiry">General Inquiry</option>
            <option value="Admissions & Assessment">Admissions &amp; Assessment</option>
            <option value="Academic Programs">Academic Programs</option>
            <option value="Hostel & Residential Care">Hostel &amp; Residential Care</option>
            <option value="Accounts & Fee Clarification">Accounts &amp; Fee Clarification</option>
          </select>
        </FormField>
      </div>

      <FormField label="Message" required>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your inquiry clearly..."
          className={inputClassName}
        />
      </FormField>

      {error && <p className="text-[12.5px] text-[#991B1B]">{error}</p>}
      {submitted && (
        <div className="p-3 bg-[#F2F7F4] border border-[#D1E2D7] rounded-[5px] text-[12.5px] text-[#14532D]">
          {submitted}
        </div>
      )}

      <PrimaryButton type="submit" className="w-full">
        Send Inquiry
      </PrimaryButton>
    </form>
  );
}
