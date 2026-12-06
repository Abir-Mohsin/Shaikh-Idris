'use client';

import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  Camera,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  IdCard,
  MapPin,
  Phone,
  Plus,
  Printer,
  Receipt,
  ShieldCheck,
  User,
} from 'lucide-react';
import { formatBDT, INITIAL_PAYMENTS, numberToWordsEn } from '@/lib/data';
import { CalendarMode, formatPortalDate } from '@/lib/calendar-utils';
import { useAccounting } from '@/lib/accounting-store';
import { useErp } from '@/lib/erp-store';
import { PortalUserSession } from '@/lib/rbac';
import { HostelComplaint, ModuleId, Student } from '@/lib/types';
import { StudentAvatarModal } from './StudentAvatarModal';
import {
  EmptyState,
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatCard,
  StatusLabel,
  Surface,
  inputClassName,
} from '@/components/ui/Primitives';

export function resolveActiveStudent(students: Student[], currentUser: PortalUserSession): Student | undefined {
  if (currentUser.linkedStudentId) {
    const byId = students.find((s) => s.id === currentUser.linkedStudentId);
    if (byId) return byId;
  }
  return students[0];
}

/* ============================================================================
   1. STUDENT PROFILE, DIGITAL ID CARD & ADMIT CARD
   ============================================================================ */
export function StudentProfileView({
  currentUser,
  calendarMode,
  onNavigate,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  onNavigate?: (id: ModuleId) => void;
}) {
  const { state: erp, updateStudentAvatar } = useErp();
  const { invoices } = useAccounting();
  const student = resolveActiveStudent(erp.students, currentUser);

  const [idModalOpen, setIdModalOpen] = useState(false);
  const [admitModalOpen, setAdmitModalOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  if (!student) {
    return (
      <EmptyState
        icon={User}
        title="Student record not found"
        description="Your student profile could not be matched in the active registry."
      />
    );
  }

  const myDue = invoices
    .filter((inv) => inv.studentId === student.id)
    .reduce((sum, inv) => sum + Math.max(0, inv.amount - inv.paid), 0);

  const upcomingExam =
    erp.exams.find(
      (e) =>
        e.stream === student.stream &&
        (e.status === 'Scheduled' || e.status === 'Ongoing' || e.workflowState === 'Published')
    ) ?? erp.exams.find((e) => e.stream === student.stream);

  const initials = student.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 relative min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={student.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.id}`}
            alt={student.name}
            onClick={() => setPhotoModalOpen(true)}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-[#14532D] shadow-sm bg-[#F0FDF4] cursor-pointer hover:ring-2 hover:ring-[#14532D] transition-all shrink-0"
            referrerPolicy="no-referrer"
            title="Click to update photo / ছবি আপলোড বা পরিবর্তন করুন"
          />
          <button
            type="button"
            onClick={() => setPhotoModalOpen(true)}
            className="absolute left-9 top-9 sm:left-11 sm:top-10 p-1.5 rounded-full bg-[#14532D] text-white hover:bg-[#114224] shadow-sm border-2 border-white cursor-pointer transition-transform hover:scale-105"
            title="Change photo / ছবি পরিবর্তন করুন"
            aria-label="Change photo"
          >
            <Camera className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[11.5px] sm:text-[12px] font-medium text-[#14532D]">
                Student Dossier · {student.id}
              </span>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(true)}
                className="text-[11px] font-medium text-[#14532D] hover:underline flex items-center gap-1 cursor-pointer bg-[#F0FDF4] px-1.5 py-0.5 rounded border border-[#BBF7D0]"
              >
                <Camera className="w-3 h-3" />
                ছবি পরিবর্তন
              </button>
            </div>
            <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.02em] mt-0.5 truncate">
              {student.name}
            </h1>
            <p className="text-[12px] sm:text-[12.5px] text-[#64748B] mt-0.5">
              <span className="font-bengali">{student.nameBengali}</span> ·{' '}
              <span className="font-arabic">{student.nameArabic}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
          <SecondaryButton onClick={() => setIdModalOpen(true)} className="w-full sm:w-auto">
            <span className="inline-flex items-center justify-center gap-1.5">
              <IdCard className="w-4 h-4 shrink-0" />
              <span>Digital ID</span>
            </span>
          </SecondaryButton>
          <PrimaryButton onClick={() => setAdmitModalOpen(true)} className="w-full sm:w-auto">
            <span className="inline-flex items-center justify-center gap-1.5">
              <FileCheck2 className="w-4 h-4 shrink-0" />
              <span>Admit Card</span>
            </span>
          </PrimaryButton>
        </div>
      </div>

      {/* Top Quick Facts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard title="Student ID & Roll" value={`${student.id}`} trend={`Class Roll: ${student.rollNo}`} />
        <StatCard
          title="Academic Placement"
          value={student.stream}
          trend={`${student.classLevel} · ${student.section}`}
          tone="success"
        />
        <StatCard
          title="Enrollment Status"
          value={student.status}
          trend={`Session: ${student.academicSession || '2025–2026'}`}
          tone="info"
        />
        <StatCard
          title="Boarding & Campus"
          value={student.hostelResident ? 'Resident' : 'Day Scholar'}
          trend={
            student.hostelResident
              ? `${student.hostelRoom || 'Assigned'} · ${student.campus}`
              : student.campus
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Academic & Personal Details */}
        <Surface className="p-4 sm:p-6 lg:col-span-2 space-y-5">
          <SectionHeader
            title="Personal & Academic Profile"
            subtitle="Official verified institutional enrollment record (read-only)"
          />
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-[13px]">
            <div>
              <dt className="text-[11.5px] font-medium text-[#64748B]">Full Name (English)</dt>
              <dd className="mt-0.5 font-medium text-[#0F172A]">{student.name}</dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-medium text-[#64748B]">Full Name (Bengali &amp; Arabic)</dt>
              <dd className="mt-0.5 font-medium text-[#0F172A]">
                <span className="font-bengali">{student.nameBengali}</span> ·{' '}
                <span className="font-arabic">{student.nameArabic}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-medium text-[#64748B]">Stream &amp; Class</dt>
              <dd className="mt-0.5 text-[#0F172A]">
                {student.stream} · {student.classLevel} ({student.section})
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-medium text-[#64748B]">Class Teacher / Ustadh</dt>
              <dd className="mt-0.5 text-[#0F172A]">{student.classTeacher}</dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-medium text-[#64748B]">Date of Birth</dt>
              <dd className="mt-0.5 text-[#0F172A] tabular-nums">
                {formatPortalDate(student.dateOfBirth, calendarMode)}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-medium text-[#64748B]">Admission Date</dt>
              <dd className="mt-0.5 text-[#0F172A] tabular-nums">
                {formatPortalDate(student.admissionDate, calendarMode)}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-medium text-[#64748B]">Blood Group</dt>
              <dd className="mt-0.5 font-semibold text-[#991B1B]">{student.bloodGroup}</dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-medium text-[#64748B]">Campus</dt>
              <dd className="mt-0.5 text-[#0F172A] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                {student.campus}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[11.5px] font-medium text-[#64748B]">Residential Address</dt>
              <dd className="mt-0.5 text-[#0F172A]">{student.address}</dd>
            </div>
            {student.hifzParaProgress && (
              <div className="sm:col-span-2 pt-2 border-t border-[#E2E8F0]">
                <dt className="text-[11.5px] font-medium text-[#14532D]">Quran Memorization Standing</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">{student.hifzParaProgress}</dd>
              </div>
            )}
          </dl>

          {/* Verified Admission Documents */}
          <div className="pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-[14px] font-semibold text-[#0F172A] mb-3">
              Submitted &amp; Verified Documents
            </h3>
            {student.documents.length === 0 ? (
              <p className="text-[13px] text-[#64748B]">No documents on file.</p>
            ) : (
              <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2 pr-4 font-medium">Document</th>
                      <th className="py-2 pr-4 font-medium">Format</th>
                      <th className="py-2 pr-4 font-medium">Uploaded</th>
                      <th className="py-2 font-medium">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {student.documents.map((doc, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 pr-4 font-medium text-[#0F172A]">{doc.title}</td>
                        <td className="py-2.5 pr-4 text-[#64748B]">{doc.type}</td>
                        <td className="py-2.5 pr-4 tabular-nums text-[#475569]">
                          {formatPortalDate(doc.uploadedAt, calendarMode)}
                        </td>
                        <td className="py-2.5">
                          <StatusLabel
                            status={doc.verified ? 'Verified' : 'Pending'}
                            label={doc.verified ? 'Verified' : 'Pending'}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Surface>

        {/* Right Column: Guardian + Digital ID Preview */}
        <div className="space-y-4 sm:space-y-6">
          <Surface className="p-4 sm:p-6 space-y-4">
            <SectionHeader title="Guardian &amp; Emergency" subtitle="Registered primary contact" />
            <div className="space-y-3 text-[13px]">
              <div>
                <div className="text-[11.5px] text-[#64748B]">Guardian Name</div>
                <div className="font-semibold text-[#0F172A] mt-0.5">
                  {student.guardianName} ({student.guardianRelation})
                </div>
              </div>
              <div>
                <div className="text-[11.5px] text-[#64748B]">Contact Number</div>
                <div className="font-medium text-[#14532D] tabular-nums mt-0.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  {student.guardianPhone}
                </div>
              </div>
              {student.emergencyPhone && (
                <div>
                  <div className="text-[11.5px] text-[#64748B]">Emergency Phone</div>
                  <div className="tabular-nums text-[#0F172A] mt-0.5">{student.emergencyPhone}</div>
                </div>
              )}
            </div>
            {onNavigate && (
              <div className="pt-3 border-t border-[#E2E8F0]">
                <SecondaryButton onClick={() => onNavigate('student-fees')} className="w-full justify-center">
                  View Fee Account &amp; Receipts
                </SecondaryButton>
              </div>
            )}
          </Surface>

          {/* Compact Student ID Card Preview */}
          <Surface className="overflow-hidden">
            <div className="bg-[#14532D] text-white px-4 sm:px-5 py-3.5 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold tracking-[-0.01em]">Mahadush Shaikh Idris Al-Islami</div>
                <div className="text-[11px] text-[#DCFCE7]">Official Student Identity Card</div>
              </div>
              <ShieldCheck className="w-4 h-4 text-[#DCFCE7] shrink-0" />
            </div>
            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] overflow-hidden shrink-0 flex items-center justify-center">
                  {student.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={student.avatarUrl} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="text-[#14532D] font-bold text-[15px]">{initials}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#0F172A] truncate">
                    {student.name}
                  </div>
                  <div className="text-[12px] text-[#14532D] font-mono-tabular tabular-nums">
                    {student.id} · Roll {student.rollNo}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-[12px] pt-3 border-t border-[#E2E8F0]">
                <div>
                  <div className="text-[#64748B]">Stream</div>
                  <div className="font-medium text-[#0F172A]">{student.stream}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Blood Group</div>
                  <div className="font-semibold text-[#991B1B]">{student.bloodGroup}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-[#64748B]">Class / Marhala</div>
                  <div className="font-medium text-[#0F172A]">
                    {student.classLevel} ({student.section})
                  </div>
                </div>
              </div>
              <PrimaryButton onClick={() => setIdModalOpen(true)} className="w-full justify-center">
                Open Printable ID Card
              </PrimaryButton>
            </div>
          </Surface>
        </div>
      </div>

      {/* Printable Digital Student ID Card Modal */}
      <Modal
        open={idModalOpen}
        title="Printable Student Identity Card"
        subtitle={`Issued for Academic Session ${student.academicSession || '2025–2026 (1446–1447 AH)'}`}
        onClose={() => setIdModalOpen(false)}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div className="border border-[#E2E8F0] rounded-lg overflow-hidden bg-white">
            <div className="bg-[#14532D] text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[15px] sm:text-[16px] font-bold tracking-[-0.02em]">Mahadush Shaikh Idris Al-Islami</div>
                <div className="text-[11px] sm:text-[11.5px] text-[#DCFCE7]">
                  Main Campus — Sector 11, Uttara, Dhaka · Student ID
                </div>
              </div>
              <div className="text-right text-[11px] text-[#DCFCE7] tabular-nums shrink-0">
                <div>{student.academicSession || '2025–2026'}</div>
                <div className="font-semibold text-white">{student.status}</div>
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] overflow-hidden shrink-0 flex items-center justify-center">
                  {student.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={student.avatarUrl} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="text-[#14532D] font-bold text-[18px]">{initials}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[17px] font-bold text-[#0F172A]">{student.name}</div>
                  <div className="text-[13px] text-[#475569] font-bengali">{student.nameBengali}</div>
                  <div className="text-[13px] font-semibold text-[#14532D] tabular-nums mt-1">
                    ID: {student.id} · Roll No: {student.rollNo}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12.5px] pt-4 border-t border-[#E2E8F0]">
                <div>
                  <div className="text-[#64748B]">Education Stream</div>
                  <div className="font-medium text-[#0F172A]">{student.stream}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Class / Marhala</div>
                  <div className="font-medium text-[#0F172A]">{student.classLevel}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Campus</div>
                  <div className="font-medium text-[#0F172A]">{student.campus}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Blood Group</div>
                  <div className="font-semibold text-[#991B1B]">{student.bloodGroup}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Guardian</div>
                  <div className="font-medium text-[#0F172A]">{student.guardianName}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Emergency Phone</div>
                  <div className="font-medium text-[#0F172A] tabular-nums">{student.guardianPhone}</div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex items-end justify-between text-[11.5px] text-[#64748B]">
                <div>
                  <div>Class Teacher: {student.classTeacher}</div>
                  <div className="mt-0.5">
                    {student.hostelResident
                      ? `Hostel: ${student.hostelRoom} (${student.hostelBed})`
                      : 'Status: Day Scholar'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="border-t border-[#94A3B8] pt-1 px-4 text-[#0F172A] font-medium">
                    Principal Signature
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 no-print">
            <SecondaryButton onClick={() => setIdModalOpen(false)}>Close</SecondaryButton>
            <PrimaryButton onClick={() => window.print()}>
              <span className="inline-flex items-center gap-1.5">
                <Printer className="w-4 h-4" />
                Print ID Card
              </span>
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Printable Examination Admit Card Modal */}
      <Modal
        open={admitModalOpen}
        title="Examination Admit Card"
        subtitle="Official hall entry permit synced with Examination & Accounts status"
        onClose={() => setAdmitModalOpen(false)}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="border border-[#E2E8F0] rounded-lg p-4 sm:p-6 bg-white space-y-5">
            <div className="text-center pb-4 border-b border-[#E2E8F0]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#14532D]">
                Mahadush Shaikh Idris Al-Islami · Office of the Controller of Examinations
              </div>
              <h3 className="text-[18px] font-bold text-[#0F172A] mt-1">
                {upcomingExam?.examName || 'Annual Examination 2026'}
              </h3>
              <div className="text-[13px] text-[#64748B] font-bengali">
                {upcomingExam?.examNameBengali || 'বার্ষিক পরীক্ষা ২০২৬ — প্রবেশপত্র'}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start justify-between gap-6 pb-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] flex-1">
                <div className="space-y-2">
                  <div>
                    <span className="text-[#64748B]">Candidate Name: </span>
                    <span className="font-semibold text-[#0F172A]">{student.name}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Student ID: </span>
                    <span className="font-semibold text-[#14532D] tabular-nums">{student.id}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Class Roll No: </span>
                    <span className="font-semibold text-[#0F172A] tabular-nums">{student.rollNo}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Guardian: </span>
                    <span className="text-[#0F172A]">{student.guardianName}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div>
                    <span className="text-[#64748B]">Stream: </span>
                    <span className="font-medium text-[#0F172A]">{student.stream}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Class / Marhala: </span>
                    <span className="font-medium text-[#0F172A]">{student.classLevel}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Exam Dates: </span>
                    <span className="tabular-nums text-[#0F172A]">
                      {upcomingExam
                        ? `${formatPortalDate(upcomingExam.startDate, calendarMode)} – ${formatPortalDate(
                            upcomingExam.endDate,
                            calendarMode
                          )}`
                        : '15 Dec – 26 Dec 2026'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Hall / Rooms: </span>
                    <span className="text-[#0F172A]">
                      {upcomingExam?.rooms || 'Main Campus Examination Hall'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Candidate Photograph on Admit Card */}
              <div className="shrink-0 flex flex-col items-center">
                <div className="w-24 h-28 border-2 border-[#14532D] rounded bg-[#F8FAFC] overflow-hidden shadow-sm flex items-center justify-center">
                  {student.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={student.avatarUrl} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="text-[#14532D] font-bold text-[18px]">{initials}</span>
                  )}
                </div>
                <span className="text-[10px] uppercase font-bold text-[#14532D] tracking-wider mt-1">Verified Photo</span>
              </div>
            </div>

            <div className="p-3.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-4 h-4 ${myDue === 0 ? 'text-[#14532D]' : 'text-[#92400E]'}`}
                />
                <span className="font-medium text-[#0F172A]">
                  Accounts Clearance:{' '}
                  {myDue === 0
                    ? 'All dues cleared — Eligible for Hall Entry'
                    : `Outstanding Fee Balance ${formatBDT(myDue)} — Settle at Accounts Desk`}
                </span>
              </div>
              <StatusLabel
                status={myDue === 0 ? 'Paid' : 'Pending'}
                label={myDue === 0 ? 'Cleared' : 'Due Pending'}
              />
            </div>

            <div className="pt-8 grid grid-cols-2 gap-8 text-[12px] text-[#64748B]">
              <div className="border-t border-[#CBD5E1] pt-2 text-center">Candidate Signature</div>
              <div className="border-t border-[#CBD5E1] pt-2 text-center">
                Controller of Examinations
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 no-print">
            <SecondaryButton onClick={() => setAdmitModalOpen(false)}>Close</SecondaryButton>
            <PrimaryButton onClick={() => window.print()}>
              <span className="inline-flex items-center gap-1.5">
                <Printer className="w-4 h-4" />
                Print Admit Card
              </span>
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      <StudentAvatarModal
        open={photoModalOpen}
        student={student}
        actor={{ actorName: student.name, actorRole: currentUser.role }}
        onClose={() => setPhotoModalOpen(false)}
        onSaveAvatar={updateStudentAvatar}
      />
    </div>
  );
}

/* ============================================================================
   2. STUDENT FEES & RECEIPTS VIEW
   ============================================================================ */
interface StudentReceiptItem {
  receiptNo: string;
  date: string;
  method: string;
  amount: number;
  collectedBy: string;
  status: string;
  narration: string;
}

export function StudentFeesView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp } = useErp();
  const { invoices, vouchers } = useAccounting();
  const student = resolveActiveStudent(erp.students, currentUser);

  const [selectedReceipt, setSelectedReceipt] = useState<StudentReceiptItem | null>(null);

  const studentInvoices = useMemo(() => {
    if (!student) return [];
    const matched = invoices.filter((inv) => inv.studentId === student.id);
    if (matched.length > 0) return matched;
    return student.feeHistory.map((f) => ({
      invoiceNo: f.invoiceNo,
      studentId: student.id,
      studentName: student.name,
      stream: student.stream,
      category: f.description,
      dueDate: f.date,
      amount: f.amount,
      paid: f.paid,
      status: f.status,
    }));
  }, [invoices, student]);

  const studentReceipts = useMemo<StudentReceiptItem[]>(() => {
    if (!student) return [];
    const seedPays: StudentReceiptItem[] = INITIAL_PAYMENTS.filter(
      (p) => p.studentId === student.id
    ).map((p) => ({
      receiptNo: p.receiptNo,
      date: p.date,
      method: p.method,
      amount: p.amount,
      collectedBy: p.collectedBy,
      status: p.status,
      narration: 'Monthly Tuition & Boarding Fee Settlement',
    }));

    const voucherPays: StudentReceiptItem[] = vouchers
      .filter(
        (v) =>
          v.voucherType === 'FR' &&
          v.status === 'Posted' &&
          (v.referenceId === student.id ||
            v.partyName.toLowerCase() === student.name.toLowerCase())
      )
      .map((v) => ({
        receiptNo: v.voucherNo,
        date: v.date,
        method: v.paymentMode,
        amount: v.amount,
        collectedBy: v.approvedBy || v.preparedBy,
        status: 'Approved',
        narration: v.narrationEn,
      }));

    const seen = new Set<string>();
    const combined: StudentReceiptItem[] = [];
    for (const item of [...voucherPays, ...seedPays]) {
      if (!seen.has(item.receiptNo)) {
        seen.add(item.receiptNo);
        combined.push(item);
      }
    }
    return combined;
  }, [student, vouchers]);

  if (!student) {
    return (
      <EmptyState
        icon={Receipt}
        title="Student billing profile unavailable"
        description="No active student record is linked to this session."
      />
    );
  }

  const totalBilled = studentInvoices.reduce((s, inv) => s + inv.amount, 0);
  const totalPaid = studentInvoices.reduce((s, inv) => s + inv.paid, 0);
  const totalDue = studentInvoices.reduce((s, inv) => s + Math.max(0, inv.amount - inv.paid), 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-[16px] font-semibold text-[#0F172A]">My Fees &amp; Official Receipts</h2>
        <p className="text-[13px] text-[#64748B] mt-0.5">
          {student.name} ({student.id}) · Live ledger statement synced with Mahadush Shaikh Idris Al-Islami Accounts Office
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Total Billed"
          value={formatBDT(totalBilled)}
          trend={`${studentInvoices.length} invoice(s)`}
        />
        <StatCard
          title="Total Paid"
          value={formatBDT(totalPaid)}
          trend={`${studentReceipts.length} official receipt(s)`}
          tone="success"
        />
        <StatCard
          title="Outstanding Due"
          value={formatBDT(totalDue)}
          trend={totalDue === 0 ? 'All fee dues cleared' : 'Payable via Accounts Desk / bKash / Bank'}
          tone={totalDue > 0 ? 'warning' : 'success'}
        />
      </div>

      {/* Invoices Table */}
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Tuition &amp; Boarding Invoices"
          subtitle="Current academic session fee invoices and payment allocation"
        />
        <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          {studentInvoices.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No fee invoices posted"
              description="Invoices generated by the Accounts Office will appear here automatically."
            />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2.5 pr-4 font-medium">Invoice No</th>
                  <th className="py-2.5 pr-4 font-medium">Fee Category</th>
                  <th className="py-2.5 pr-4 font-medium">Due Date</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Billed</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Paid</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Balance</th>
                  <th className="py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {studentInvoices.map((inv) => {
                  const balance = Math.max(0, inv.amount - inv.paid);
                  return (
                    <tr key={inv.invoiceNo} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-mono-tabular font-semibold text-[#14532D] tabular-nums">
                        {inv.invoiceNo}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#0F172A]">{inv.category}</td>
                      <td className="py-3 pr-4 tabular-nums text-[#475569]">
                        {formatPortalDate(inv.dueDate, calendarMode)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums text-[#0F172A]">
                        {formatBDT(inv.amount)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums text-[#14532D] font-medium">
                        {formatBDT(inv.paid)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#0F172A]">
                        {formatBDT(balance)}
                      </td>
                      <td className="py-3">
                        <StatusLabel status={inv.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Surface>

      {/* Payment Receipts History */}
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Payment History &amp; Receipts"
          subtitle="Click any receipt to view or print your official payment confirmation"
        />
        <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          {studentReceipts.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No fee receipts recorded yet"
              description="Once a fee payment is posted by the Accounts Office, your printable receipt will appear here."
            />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2.5 pr-4 font-medium">Receipt / Voucher</th>
                  <th className="py-2.5 pr-4 font-medium">Payment Date</th>
                  <th className="py-2.5 pr-4 font-medium">Method</th>
                  <th className="py-2.5 pr-4 font-medium">Collected By</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Amount</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {studentReceipts.map((rec) => (
                  <tr key={rec.receiptNo} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-mono-tabular font-semibold text-[#14532D] tabular-nums">
                      {rec.receiptNo}
                    </td>
                    <td className="py-3 pr-4 tabular-nums text-[#475569]">
                      {formatPortalDate(rec.date, calendarMode)}
                    </td>
                    <td className="py-3 pr-4 text-[#0F172A]">{rec.method}</td>
                    <td className="py-3 pr-4 text-[#475569]">{rec.collectedBy}</td>
                    <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#0F172A]">
                      {formatBDT(rec.amount)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusLabel status={rec.status} />
                    </td>
                    <td className="py-3 text-right">
                      <SecondaryButton onClick={() => setSelectedReceipt(rec)}>
                        <span className="inline-flex items-center gap-1.5">
                          <Printer className="w-3.5 h-3.5" />
                          Receipt
                        </span>
                      </SecondaryButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Surface>

      {/* Official Fee Receipt Modal */}
      <Modal
        open={Boolean(selectedReceipt)}
        title={`Official Fee Receipt — ${selectedReceipt?.receiptNo ?? ''}`}
        subtitle="Mahadush Shaikh Idris Al-Islami Accounts & Finance Office"
        onClose={() => setSelectedReceipt(null)}
        maxWidth="max-w-lg"
      >
        {selectedReceipt && (
          <div className="space-y-4">
            <div className="border border-[#E2E8F0] rounded-lg p-5 bg-white space-y-4 text-[13px]">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <div className="text-[15px] font-bold text-[#14532D]">Mahadush Shaikh Idris Al-Islami</div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Sector 11, Uttara, Dhaka · Official Cash/Fee Receipt
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-mono-tabular font-semibold text-[#0F172A]">
                    {selectedReceipt.receiptNo}
                  </div>
                  <div className="text-[11.5px] text-[#64748B]">
                    {formatPortalDate(selectedReceipt.date, calendarMode)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[11.5px] text-[#64748B]">Student Name</div>
                  <div className="font-semibold text-[#0F172A]">{student.name}</div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#64748B]">Student ID</div>
                  <div className="font-semibold text-[#14532D] tabular-nums">{student.id}</div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#64748B]">Stream &amp; Class</div>
                  <div className="text-[#0F172A]">
                    {student.stream} · {student.classLevel}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#64748B]">Payment Method</div>
                  <div className="text-[#0F172A]">{selectedReceipt.method}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-[11.5px] text-[#14532D] font-medium">Amount Received</div>
                  <div className="text-[12px] text-[#475569] mt-0.5">
                    {numberToWordsEn(selectedReceipt.amount)}
                  </div>
                </div>
                <div className="text-[20px] font-bold text-[#14532D] tabular-nums shrink-0">
                  {formatBDT(selectedReceipt.amount)}
                </div>
              </div>

              <div className="text-[12px] text-[#475569]">
                <span className="font-medium text-[#0F172A]">Narration: </span>
                {selectedReceipt.narration}
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-[11.5px] text-[#64748B]">
                <span>Collected By: {selectedReceipt.collectedBy}</span>
                <StatusLabel status={selectedReceipt.status} />
              </div>
            </div>

            <div className="flex justify-end gap-2 no-print">
              <SecondaryButton onClick={() => setSelectedReceipt(null)}>Close</SecondaryButton>
              <PrimaryButton onClick={() => window.print()}>
                <span className="inline-flex items-center gap-1.5">
                  <Printer className="w-4 h-4" />
                  Print Receipt
                </span>
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ============================================================================
   3. STUDENT PERSONAL ATTENDANCE LOG VIEW
   ============================================================================ */
export function StudentAttendanceView({
  currentUser,
  calendarMode,
  onNavigate,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  onNavigate?: (id: ModuleId) => void;
}) {
  const { state: erp } = useErp();
  const student = resolveActiveStudent(erp.students, currentUser);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Present' | 'Absent' | 'Late' | 'Leave' | 'Excused'>('All');

  if (!student) {
    return (
      <EmptyState
        icon={CalendarCheck}
        title="Attendance record unavailable"
        description="No student profile is linked to this account."
      />
    );
  }

  const logs = student.attendanceLogs;
  const presentCount = logs.filter((l) => l.status === 'Present').length;
  const lateOrLeaveCount = logs.filter((l) => l.status === 'Late' || l.status === 'Leave' || l.status === 'Excused').length;
  const absentCount = logs.filter((l) => l.status === 'Absent').length;

  const filteredLogs = logs.filter((l) => statusFilter === 'All' || l.status === statusFilter);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-[#0F172A]">My Attendance Record</h2>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            {student.name} ({student.id}) · {student.stream} · Class Teacher: {student.classTeacher}
          </p>
        </div>
        {onNavigate && (
          <PrimaryButton onClick={() => onNavigate('leaves')} className="w-full sm:w-auto">
            Apply for Leave
          </PrimaryButton>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Overall Attendance"
          value={`${student.attendanceRate}%`}
          trend={`${logs.length} recorded days`}
          tone="success"
        />
        <StatCard
          title="Present Days"
          value={presentCount.toString()}
          trend="On-time assembly & class attendance"
          tone="success"
        />
        <StatCard
          title="Late / Approved Leave"
          value={lateOrLeaveCount.toString()}
          trend="Tardy or excused entries"
          tone={lateOrLeaveCount > 0 ? 'warning' : 'neutral'}
        />
        <StatCard
          title="Absent Days"
          value={absentCount.toString()}
          trend={absentCount === 0 ? 'Zero unexcused absences' : 'Review remarks below'}
          tone={absentCount > 0 ? 'danger' : 'neutral'}
        />
      </div>

      <Surface className="p-4 sm:p-6 space-y-4">
        <SectionHeader
          title="Daily Roll-Call Log"
          subtitle="Entries posted directly by your Class Teacher or Darul Iqamah supervisor"
          action={
            <select
              aria-label="Filter attendance by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className={`${inputClassName} w-full sm:w-44`}
            >
              <option value="All">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Leave">Leave</option>
              <option value="Excused">Excused</option>
              <option value="Absent">Absent</option>
            </select>
          }
        />

        {filteredLogs.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No attendance entries found"
            description="No attendance logs match the selected status filter."
          />
        ) : (
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 pr-4 font-medium">Remarks / Assembly Note</th>
                  <th className="py-2.5 font-medium">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {filteredLogs.map((log, idx) => (
                  <tr key={`${log.date}-${idx}`} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 tabular-nums font-medium text-[#0F172A]">
                      {formatPortalDate(log.date, calendarMode)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusLabel status={log.status} />
                    </td>
                    <td className="py-3 pr-4 text-[#475569]">{log.remarks || '—'}</td>
                    <td className="py-3 text-[#64748B]">{log.recordedBy || student.classTeacher}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Surface>
    </div>
  );
}

/* ============================================================================
   4. STUDENT HOSTEL (DARUL IQAMAH) VIEW
   ============================================================================ */
export function StudentHostelView({
  currentUser,
  calendarMode,
  onNavigate,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  onNavigate?: (id: ModuleId) => void;
}) {
  const { state: erp, addHostelComplaint } = useErp();
  const student = resolveActiveStudent(erp.students, currentUser);

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [category, setCategory] = useState<HostelComplaint['category']>('Maintenance');
  const [description, setDescription] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  if (!student) {
    return (
      <EmptyState
        icon={Building2}
        title="Hostel profile unavailable"
        description="Unable to resolve the active student account."
      />
    );
  }

  if (!student.hostelResident) {
    return (
      <EmptyState
        icon={Building2}
        title="Day Scholar Account"
        description={`${student.name} (${student.id}) is enrolled as a Day Scholar and does not have an active Darul Iqamah hostel room allocation.`}
        actionLabel={onNavigate ? 'Return to Dashboard' : undefined}
        onAction={onNavigate ? () => onNavigate('dashboard') : undefined}
      />
    );
  }

  const roomNo = student.hostelRoom || 'Assigned';
  const roomDetails = erp.hostelRooms.find((r) => r.roomNo === roomNo);
  const roomBeds = erp.hostelBeds.filter((b) => b.roomNo === roomNo);
  const myComplaints = erp.hostelComplaints.filter(
    (c) => c.roomNo === roomNo || c.reportedBy === student.name
  );

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    addHostelComplaint(
      {
        date: new Date().toISOString().slice(0, 10),
        roomNo,
        reportedBy: student.name,
        category,
        description: description.trim(),
      },
      { actorName: student.name, actorRole: currentUser.role }
    );
    setDescription('');
    setRequestModalOpen(false);
    setFeedbackMessage(`Room request submitted for Room ${roomNo}. The Hostel Warden will review it shortly.`);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-[#0F172A]">My Hostel — Darul Iqamah</h2>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            {student.hostelBlock || 'Darul Iqamah'} · Room {roomNo} · {student.hostelBed || 'Bed Assigned'}
          </p>
        </div>
        <PrimaryButton onClick={() => setRequestModalOpen(true)} className="w-full sm:w-auto">
          <span className="inline-flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" />
            Submit Room Request
          </span>
        </PrimaryButton>
      </div>

      {feedbackMessage && (
        <div className="p-3.5 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-[13px] text-[#14532D] font-medium flex items-center justify-between gap-2">
          <span>{feedbackMessage}</span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-[12px] underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Room &amp; Bed Allocation"
          value={`${roomNo} · ${student.hostelBed || 'Assigned'}`}
          trend={student.hostelBlock || 'Darul Iqamah'}
          tone="success"
        />
        <StatCard
          title="Boarding &amp; Meal Plan"
          value={student.mealPlan || 'Full Boarding'}
          trend={roomDetails ? `Room Monitor: ${roomDetails.monitorName}` : 'Active boarding plan'}
        />
        <StatCard
          title="Hostel Warden"
          value={student.wardenName || 'Ustadh Belal Hossain'}
          trend={roomDetails ? `${roomDetails.floor} · ${roomDetails.status}` : 'Active Supervision'}
          tone="info"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Roommates & Bed Roster */}
        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title={`Room ${roomNo} Bed Roster`}
            subtitle={
              roomDetails
                ? `${roomDetails.occupied}/${roomDetails.capacity} occupied · ${roomDetails.floor}`
                : 'Assigned room occupancy'
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {roomBeds.length === 0 ? (
              <p className="text-[13px] text-[#64748B] py-4">
                Your bed ({student.hostelBed || 'Bed 01'}) is active in Room {roomNo}.
              </p>
            ) : (
              roomBeds.map((bed) => {
                const isMe = bed.studentId === student.id;
                return (
                  <div key={bed.id} className="py-3 flex items-center justify-between gap-3 text-[13px]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#14532D] shrink-0">
                        <BedDouble className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-[#0F172A] truncate">
                          {bed.bedLabel}{' '}
                          {isMe && (
                            <span className="text-[11px] font-semibold text-[#14532D] ml-1">(You)</span>
                          )}
                        </div>
                        <div className="text-[12px] text-[#64748B] truncate">
                          {bed.status === 'Occupied' ? bed.studentName : 'Vacant Bed'}
                        </div>
                      </div>
                    </div>
                    <StatusLabel status={bed.status} />
                  </div>
                );
              })
            )}
          </div>
        </Surface>

        {/* Room Complaints & Maintenance Requests */}
        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title={`Room ${roomNo} Maintenance &amp; Dining Requests`}
            subtitle="Track maintenance or dining requests submitted for your room"
          />
          <div className="mt-4 space-y-3">
            {myComplaints.length === 0 ? (
              <EmptyState
                icon={Building2}
                title="No room requests logged"
                description="Everything in your room is currently operating normally."
                actionLabel="Submit Request"
                onAction={() => setRequestModalOpen(true)}
              />
            ) : (
              myComplaints.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F172A]">
                      {c.category} · Room {c.roomNo}
                    </span>
                    <StatusLabel status={c.status} />
                  </div>
                  <p className="text-[12.5px] text-[#475569]">{c.description}</p>
                  <div className="text-[11px] text-[#64748B] tabular-nums">
                    Reported by {c.reportedBy} · {formatPortalDate(c.date, calendarMode)}
                  </div>
                </div>
              ))
            )}
          </div>
        </Surface>
      </div>

      <Modal
        open={requestModalOpen}
        title={`Submit Hostel Request — Room ${roomNo}`}
        subtitle="Send a maintenance, sanitation, or dining notice directly to Darul Iqamah administration"
        onClose={() => setRequestModalOpen(false)}
      >
        <form onSubmit={handleSubmitRequest} className="space-y-4">
          <FormField label="Request Category" required>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as HostelComplaint['category'])}
              className={inputClassName}
            >
              <option value="Maintenance">Maintenance (Electrical / Plumbing / Fan)</option>
              <option value="Sanitation">Sanitation &amp; Water Filter</option>
              <option value="Dining">Dining &amp; Mess Feedback</option>
              <option value="Discipline">Quiet Hours / Study Environment</option>
            </select>
          </FormField>
          <FormField label="Details" required>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue in your room or block clearly..."
              className={inputClassName}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setRequestModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Submit Request</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
