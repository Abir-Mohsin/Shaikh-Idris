'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Camera,
  GraduationCap,
  Lock,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { formatBDT } from '@/lib/data';
import { CalendarMode, formatPortalDate } from '@/lib/calendar-utils';
import { useAccounting } from '@/lib/accounting-store';
import { useErp } from '@/lib/erp-store';
import { PORTAL_DEMO_USERS, PortalUserSession } from '@/lib/rbac';
import { ModuleId, PortalId } from '@/lib/types';
import { StudentAvatarModal } from './StudentAvatarModal';
import {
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

/* ============================================================================
   1. TEACHER PORTAL DASHBOARD (Part 04)
   ============================================================================ */
export function TeacherPortalDashboard({
  currentUser,
  calendarMode,
  onNavigate,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  onNavigate: (id: ModuleId) => void;
}) {
  const { state: erp } = useErp();

  const assignedSubjects = useMemo(
    () =>
      erp.subjects.filter(
        (s) =>
          s.assignedTeacher.toLowerCase().includes(currentUser.name.split(' ')[1]?.toLowerCase() ?? 'zakaria') ||
          s.stream === 'Hifz'
      ),
    [erp.subjects, currentUser.name]
  );

  const teacherRoutine = useMemo(
    () =>
      erp.routines.filter(
        (r) =>
          r.teacher.toLowerCase().includes(currentUser.name.split(' ')[1]?.toLowerCase() ?? 'zakaria') ||
          r.classLevel.includes('Hifz')
      ),
    [erp.routines, currentUser.name]
  );

  const pendingEvaluations = erp.lmsSubmissions.filter((s) => s.status === 'Submitted').length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <div className="text-[11.5px] sm:text-[12px] font-medium text-[#14532D]">
            Teacher Portal · {currentUser.department || 'Faculty'}
          </div>
          <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.02em] mt-0.5 leading-snug">
            Assalamu Alaikum, {currentUser.name}
          </h1>
          <p className="text-[12px] sm:text-[12.5px] text-[#64748B] mt-0.5 leading-snug">
            Today: {formatPortalDate(new Date().toISOString().slice(0, 10), calendarMode)} · Manage class attendance, Hifz logs, marks entry &amp; LMS assignments
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SecondaryButton onClick={() => onNavigate('hifz')}>Log Daily Hifz</SecondaryButton>
          <PrimaryButton onClick={() => onNavigate('attendance')}>Take Attendance</PrimaryButton>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Assigned Subjects"
          value={(assignedSubjects.length || 3).toString()}
          trend="Active curriculum load"
        />
        <StatCard
          title="Weekly Classes"
          value={(teacherRoutine.length || 4).toString()}
          trend="Conflict-free routine"
          tone="success"
        />
        <StatCard
          title="LMS Pending Grading"
          value={pendingEvaluations.toString()}
          trend="Student submissions awaiting review"
          tone={pendingEvaluations > 0 ? 'warning' : 'neutral'}
        />
        <StatCard
          title="Recent Hifz Entries"
          value={erp.hifzRecords.length.toString()}
          trend="Sabaq · Sabqi · Manzil"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Surface className="p-4 sm:p-6 lg:col-span-2">
          <SectionHeader
            title="Teaching Schedule & Assigned Classes"
            subtitle="Your active periods across Kitab, Hifz, and General streams"
            action={
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Full Routine
              </button>
            }
          />
          <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[460px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2 pr-4 font-medium">Day</th>
                  <th className="py-2 pr-4 font-medium">Time</th>
                  <th className="py-2 pr-4 font-medium">Class</th>
                  <th className="py-2 pr-4 font-medium">Subject</th>
                  <th className="py-2 font-medium">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {(teacherRoutine.length > 0 ? teacherRoutine : erp.routines.slice(0, 5)).map((r) => (
                  <tr key={r.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 pr-4 font-medium text-[#0F172A] whitespace-nowrap">{r.day}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-[#475569] whitespace-nowrap">{r.time}</td>
                    <td className="py-2.5 pr-4 text-[#475569] whitespace-nowrap">{r.classLevel}</td>
                    <td className="py-2.5 pr-4 font-medium text-[#14532D]">{r.subject}</td>
                    <td className="py-2.5 text-[#64748B] whitespace-nowrap">{r.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Surface>

        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title="Faculty Quick Actions"
            subtitle="Direct module shortcuts"
          />
          <div className="mt-4 space-y-2.5">
            {[
              { id: 'attendance' as ModuleId, label: 'Mark Student Attendance', desc: 'Daily roll call & guardian SMS' },
              { id: 'hifz' as ModuleId, label: 'Record Sabaq / Sabqi / Manzil', desc: 'Update daily Para fluency' },
              { id: 'examinations' as ModuleId, label: 'Submit Exam Marks', desc: 'Written & oral viva evaluation' },
              { id: 'lms' as ModuleId, label: 'Evaluate LMS Assignments', desc: 'Review student coursework' },
              { id: 'leaves' as ModuleId, label: 'Apply for Faculty Leave', desc: 'Track leave approval status' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="w-full text-left p-3 border border-[#E2E8F0] rounded-[6px] hover:bg-[#F8FAFC] flex items-center justify-between gap-2 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#0F172A]">{item.label}</div>
                  <div className="text-[11.5px] text-[#64748B]">{item.desc}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </button>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}

/* ============================================================================
   2. STUDENT PORTAL DASHBOARD (Part 04)
   ============================================================================ */
export function StudentPortalDashboard({
  currentUser,
  calendarMode,
  onNavigate,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  onNavigate: (id: ModuleId) => void;
}) {
  const { state: erp, updateStudentAvatar } = useErp();
  const { invoices } = useAccounting();
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const student =
    erp.students.find((s) => s.id === currentUser.linkedStudentId) ?? erp.students[0];

  if (!student) return null;

  const todayIso = new Date().toISOString().slice(0, 10);
  const myInvoices = invoices.filter((inv) => inv.studentId === student.id);
  const myDue = myInvoices.reduce((s, inv) => s + Math.max(0, inv.amount - inv.paid), 0);
  const myBooks = erp.libraryIssues.filter(
    (i) => i.studentId === student.id && i.status !== 'Returned'
  );
  const myHifzLogs = erp.hifzRecords.filter((h) => h.studentId === student.id);
  const isHifzTrack =
    student.stream === 'Hifz' || student.stream === 'Nazera' || Boolean(student.hifzParaProgress);

  const submittedIds = new Set(
    erp.lmsSubmissions.filter((s) => s.studentId === student.id).map((s) => s.assignmentId)
  );
  const streamAssignments = erp.lmsAssignments.filter(
    (a) => a.status === 'Active' && a.stream === student.stream
  );
  const pendingAssignmentsCount = streamAssignments.filter(
    (a) => !submittedIds.has(a.id)
  ).length;

  const publishedResults = student.results.filter(
    (r) => !r.approvalStatus || r.approvalStatus === 'Approved' || r.approvalStatus === 'Published'
  );

  const studentNotices = erp.notices.filter(
    (n) =>
      n.status === 'Active' &&
      (n.audience === 'All' ||
        n.audience === 'Students & Guardians' ||
        (student.hostelResident && n.audience === 'Hostel Residents'))
  );

  const quickLinks: { id: ModuleId; label: string; meta: string }[] = [
    { id: 'student-profile', label: 'My Profile & ID', meta: 'Digital ID & Admit Card' },
    { id: 'attendance', label: 'My Attendance', meta: `${student.attendanceRate}% standing` },
    { id: 'leaves', label: 'Leave Requests', meta: 'Apply & track status' },
    { id: 'student-fees', label: 'Fees & Receipts', meta: myDue === 0 ? 'All cleared' : `${formatBDT(myDue)} due` },
    { id: 'academics', label: 'Routine & Subjects', meta: `${student.stream}` },
    ...(student.hostelResident
      ? [{ id: 'hostel' as ModuleId, label: 'My Hostel', meta: `${student.hostelRoom || 'Darul Iqamah'}` }]
      : []),
    ...(isHifzTrack
      ? [{ id: 'hifz' as ModuleId, label: 'Hifz Progress', meta: 'Sabaq · Sabqi · Manzil' }]
      : []),
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 bg-white sm:bg-transparent border border-[#E2E8F0] sm:border-0 rounded-lg p-4 sm:p-0">
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 relative min-w-0">
          <div className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={student.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.id}`}
              alt={student.name}
              onClick={() => setPhotoModalOpen(true)}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-[#14532D] shadow-sm bg-[#F0FDF4] cursor-pointer hover:ring-2 hover:ring-[#14532D] transition-all"
              referrerPolicy="no-referrer"
              title="Click to update photo / ছবি আপলোড বা পরিবর্তন করুন"
            />
            <button
              type="button"
              onClick={() => setPhotoModalOpen(true)}
              className="absolute -bottom-0.5 -right-0.5 p-1.5 rounded-full bg-[#14532D] text-white hover:bg-[#114224] shadow-sm border-2 border-white cursor-pointer transition-transform hover:scale-105"
              title="Change photo / ছবি পরিবর্তন করুন"
              aria-label="Change photo"
            >
              <Camera className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[11.5px] sm:text-[12px] font-medium text-[#14532D]">
                Student Portal · {student.id} · {student.stream}
              </span>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(true)}
                className="text-[11px] font-medium text-[#14532D] hover:underline inline-flex items-center gap-1 cursor-pointer bg-[#F0FDF4] px-1.5 py-0.5 rounded border border-[#BBF7D0]"
              >
                <Camera className="w-3 h-3" />
                ছবি যোগ/পরিবর্তন
              </button>
            </div>
            <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.02em] mt-0.5 leading-snug truncate">
              Assalamu Alaikum, {student.name}
            </h1>
            <p className="text-[12px] sm:text-[12.5px] text-[#64748B] mt-0.5 leading-snug">
              {student.classLevel} ({student.section}) · Roll {student.rollNo} ·{' '}
              {formatPortalDate(todayIso, calendarMode)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SecondaryButton onClick={() => onNavigate('student-profile')}>ID &amp; Admit Card</SecondaryButton>
          <SecondaryButton onClick={() => onNavigate('examinations')}>Results</SecondaryButton>
          <PrimaryButton onClick={() => onNavigate('lms')}>Open LMS</PrimaryButton>
        </div>
      </div>

      {/* Clickable Summary StatCards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('attendance')}
          className="text-left block w-full h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer"
        >
          <StatCard
            title="Attendance Rate"
            value={`${student.attendanceRate}%`}
            trend={`${student.attendanceLogs.length} logged days · View log`}
            tone="success"
          />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('student-fees')}
          className="text-left block w-full h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer"
        >
          <StatCard
            title="Fee Balance"
            value={formatBDT(myDue)}
            trend={myDue === 0 ? 'All dues cleared · View receipts' : 'Due balance · Open fee ledger'}
            tone={myDue > 0 ? 'warning' : 'success'}
          />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('lms')}
          className="text-left block w-full h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer"
        >
          <StatCard
            title="Pending LMS Tasks"
            value={pendingAssignmentsCount.toString()}
            trend={`${streamAssignments.length} active in ${student.stream}`}
            tone={pendingAssignmentsCount > 0 ? 'info' : 'neutral'}
          />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('library')}
          className="text-left block w-full h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer"
        >
          <StatCard
            title="Library Books Held"
            value={myBooks.length.toString()}
            trend={student.hostelResident ? `Hostel: ${student.hostelRoom}` : 'Day Scholar · Library catalog'}
          />
        </button>
      </div>

      {/* Quick Student Shortcuts */}
      <Surface className="p-3 sm:p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
          {quickLinks.map((ql) => (
            <button
              key={ql.id}
              type="button"
              onClick={() => onNavigate(ql.id)}
              className="text-left px-3 sm:px-3.5 py-2.5 rounded-md border border-[#E2E8F0] hover:border-[#14532D] hover:bg-[#F8FAFC] transition-colors cursor-pointer min-w-0"
            >
              <div className="text-[12.5px] font-semibold text-[#0F172A] truncate">{ql.label}</div>
              <div className="text-[11px] text-[#64748B] mt-0.5 truncate">{ql.meta}</div>
            </button>
          ))}
        </div>
      </Surface>

      {/* Main Content Grid: Results & Student Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title="Published Examination Results"
            subtitle="Verified academic transcript entries"
            action={
              <button
                type="button"
                onClick={() => onNavigate('examinations')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Marksheet
              </button>
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {publishedResults.length === 0 ? (
              <p className="py-4 text-[13px] text-[#64748B]">
                No published examination results available yet.
              </p>
            ) : (
              publishedResults.map((res, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-3 text-[13px]">
                  <div className="min-w-0">
                    <div className="font-medium text-[#0F172A] truncate">{res.subject}</div>
                    <div className="text-[11.5px] text-[#64748B] truncate">{res.term}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="tabular-nums font-semibold text-[#14532D]">
                      {res.marksObtained}/{res.totalMarks} ({res.grade})
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">{res.taqdir || 'Published'}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Surface>

        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title="Latest Student Notices"
            subtitle="Active circulars relevant to your enrollment"
            action={
              <button
                type="button"
                onClick={() => onNavigate('notices')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Notice Board
              </button>
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {studentNotices.length === 0 ? (
              <p className="py-4 text-[13px] text-[#64748B]">No active notices right now.</p>
            ) : (
              studentNotices.slice(0, 4).map((n) => (
                <div key={n.id} className="py-3 text-[13px]">
                  <div className="font-medium text-[#0F172A] leading-snug">{n.titleEnglish}</div>
                  <div className="text-[12px] text-[#475569] font-bengali mt-0.5">{n.title}</div>
                  <div className="text-[11.5px] text-[#64748B] mt-1 tabular-nums">
                    {formatPortalDate(n.date, calendarMode)} · {n.audience}
                  </div>
                </div>
              ))
            )}
          </div>
        </Surface>
      </div>

      {/* Dedicated Hifz Card (only shown when Hifz/Nazera track has logs) */}
      {isHifzTrack && myHifzLogs.length > 0 && (
        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title="My Hifz Progress"
            subtitle={student.hifzParaProgress || 'Daily memorization tracker'}
            action={
              <button
                type="button"
                onClick={() => onNavigate('hifz')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Full Hifz Tracker
              </button>
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {myHifzLogs.slice(0, 4).map((h) => (
              <div key={h.id} className="py-3 flex items-center justify-between gap-3 text-[13px]">
                <div className="min-w-0">
                  <div className="font-medium text-[#0F172A]">
                    Para {h.currentPara} · {h.sabaqLines}
                  </div>
                  <div className="text-[11.5px] text-[#64748B] tabular-nums">
                    {formatPortalDate(h.date, calendarMode)} · Sabqi: {h.sabqiPages} · Manzil: {h.manzilPara}
                  </div>
                </div>
                <StatusLabel status="Approved" label={h.quality} />
              </div>
            ))}
          </div>
        </Surface>
      )}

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
   3. GUARDIAN PORTAL DASHBOARD (Part 04 — Multi-Child Selector)
   ============================================================================ */
export function GuardianPortalDashboard({
  currentUser,
  calendarMode,
  onNavigate,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  onNavigate: (id: ModuleId) => void;
}) {
  const { state: erp } = useErp();
  const { invoices } = useAccounting();

  const guardian =
    erp.guardians.find((g) => g.id === currentUser.linkedGuardianId) ?? erp.guardians[0];

  const linkedChildren = useMemo(() => {
    const ids = guardian?.studentIds ?? [];
    const matched = erp.students.filter((s) => ids.includes(s.id));
    return matched.length > 0 ? matched : [erp.students[0]].filter(Boolean);
  }, [erp.students, guardian]);

  const [selectedChildId, setSelectedChildId] = useState(linkedChildren[0]?.id ?? '');
  const activeChild =
    linkedChildren.find((c) => c.id === selectedChildId) ?? linkedChildren[0];

  const childInvoices = invoices.filter((inv) => inv.studentId === activeChild?.id);
  const childDue = childInvoices.reduce((s, inv) => s + Math.max(0, inv.amount - inv.paid), 0);
  const childHifz = erp.hifzRecords.filter((h) => h.studentId === activeChild?.id);

  if (!activeChild) return null;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 bg-white sm:bg-transparent border border-[#E2E8F0] sm:border-0 rounded-lg p-4 sm:p-0">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeChild.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeChild.id}`}
            alt={activeChild.name}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-[#14532D] shadow-sm bg-[#F0FDF4] shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <div className="text-[11.5px] sm:text-[12px] font-medium text-[#14532D] truncate">
              Guardian Portal · Child: {activeChild.name} ({activeChild.id})
            </div>
            <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.02em] mt-0.5 leading-snug truncate">
              Assalamu Alaikum, {guardian?.name || currentUser.name}
            </h1>
            <p className="text-[12px] sm:text-[12.5px] text-[#64748B] mt-0.5 truncate">
              {activeChild.stream} · {activeChild.classLevel} · Roll {activeChild.rollNo}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {linkedChildren.length > 1 && (
            <select
              aria-label="Select linked child"
              value={activeChild.id}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className={`${inputClassName} w-full sm:w-auto sm:max-w-[240px]`}
            >
              {linkedChildren.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.name} ({child.classLevel})
                </option>
              ))}
            </select>
          )}
          <SecondaryButton onClick={() => onNavigate('leaves')}>Request Leave</SecondaryButton>
          <PrimaryButton onClick={() => onNavigate('communication')}>Message Madrasa</PrimaryButton>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Child Attendance"
          value={`${activeChild.attendanceRate}%`}
          trend={`${activeChild.stream} · ${activeChild.classLevel}`}
          tone="success"
        />
        <StatCard
          title="Tuition Fee Due"
          value={formatBDT(childDue)}
          trend={`${childInvoices.length} tracked invoice(s)`}
          tone={childDue > 0 ? 'warning' : 'success'}
        />
        <StatCard
          title="Academic Standing"
          value={activeChild.results[0]?.grade ?? 'A'}
          trend={activeChild.results[0]?.taqdir ?? 'Verified transcript'}
        />
        <StatCard
          title="Boarding / Hifz Status"
          value={activeChild.hostelResident ? activeChild.hostelRoom || 'Resident' : 'Day Scholar'}
          trend={activeChild.hifzParaProgress || 'Regular track'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title={`Tuition & Fee Invoices — ${activeChild.name}`}
            subtitle="Live double-entry billing status"
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {childInvoices.length === 0 ? (
              <p className="text-[13px] text-[#64748B] py-4">No pending fee invoices found.</p>
            ) : (
              childInvoices.map((inv) => (
                <div key={inv.invoiceNo} className="py-3 flex items-center justify-between gap-3 text-[13px]">
                  <div className="min-w-0">
                    <div className="font-medium text-[#0F172A] truncate">{inv.category}</div>
                    <div className="text-[11.5px] font-mono-tabular text-[#64748B] truncate">
                      {inv.invoiceNo} · Due {formatPortalDate(inv.dueDate, calendarMode)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="tabular-nums font-semibold text-[#0F172A]">
                      {formatBDT(inv.amount)}
                    </div>
                    <StatusLabel status={inv.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </Surface>

        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title={`Recent Attendance & Hifz Updates`}
            subtitle={`Class Teacher: ${activeChild.classTeacher}`}
            action={
              <button
                type="button"
                onClick={() => onNavigate('attendance')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Full Log
              </button>
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {activeChild.attendanceLogs.slice(0, 4).map((log, i) => (
              <div key={i} className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
                <div className="min-w-0">
                  <span className="tabular-nums font-medium text-[#0F172A]">
                    {formatPortalDate(log.date, calendarMode)}
                  </span>
                  {log.remarks && (
                    <span className="text-[12px] text-[#64748B] ml-2 break-words">{log.remarks}</span>
                  )}
                </div>
                <StatusLabel status={log.status} />
              </div>
            ))}
            {childHifz.slice(0, 2).map((h) => (
              <div key={h.id} className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
                <div className="min-w-0">
                  <span className="font-medium text-[#14532D]">Hifz Sabaq:</span>{' '}
                  <span className="text-[#0F172A]">
                    Para {h.currentPara} ({h.sabaqLines})
                  </span>
                </div>
                <StatusLabel status="Approved" label={h.quality} />
              </div>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}

/* ============================================================================
   4. MULTI-PORTAL AUTHENTICATION SCREEN (Part 04 & Part 08)
   ============================================================================ */
export function PortalAuthScreen({
  onSelectUser,
}: {
  onSelectUser: (user: PortalUserSession) => void;
}) {
  const [selectedPortal, setSelectedPortal] = useState<PortalId>('admin');
  const [email, setEmail] = useState('principal@mahadushshaikhidris.edu.bd');
  const [password, setPassword] = useState('••••••••••••');

  const portalUsers = PORTAL_DEMO_USERS.filter((u) => u.portal === selectedPortal);

  const handlePortalPick = (portal: PortalId) => {
    setSelectedPortal(portal);
    const first = PORTAL_DEMO_USERS.find((u) => u.portal === portal);
    if (first) setEmail(first.email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched =
      PORTAL_DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ??
      portalUsers[0] ??
      PORTAL_DEMO_USERS[0];
    onSelectUser(matched);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-3 sm:p-8">
      <div className="w-full max-w-4xl bg-white border border-[#E2E8F0] rounded-[10px] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-5">
        {/* Left Institutional Context */}
        <div className="md:col-span-2 bg-[#14532D] text-white p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] sm:text-[12px] uppercase tracking-[0.08em] text-[#BBF7D0] font-semibold">
                Institutional ERP &amp; LMS
              </div>
              <Link
                href="/"
                className="md:hidden inline-flex items-center gap-1 text-[11.5px] font-medium text-white hover:underline shrink-0"
              >
                <ArrowLeft className="w-3 h-3" />
                Public Site
              </Link>
            </div>
            <h1 className="text-[19px] sm:text-[22px] font-bold tracking-[-0.02em] mt-1.5 sm:mt-2 leading-snug">
              Mahadush Shaikh Idris Al-Islami
            </h1>
            <p className="text-[12.5px] sm:text-[13px] text-[#DCFCE7] mt-1.5 sm:mt-2 leading-relaxed">
              Unified Governance Portal for Administration, Faculty &amp; Ustadhs, Students, and Guardians.
            </p>
          </div>

          <div className="hidden md:block mt-8 space-y-3 text-[12.5px] text-[#DCFCE7]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>14-Role RBAC Access &amp; Audit Trail</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Hifz, Kitab, General &amp; LMS Sync</span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 shrink-0" />
              <span>Gregorian · Hijri · Bangla Calendars</span>
            </div>
          </div>

          <div className="hidden md:block mt-8 pt-4 border-t border-[#166534]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-white hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Public Website
            </Link>
          </div>
        </div>

        {/* Right Sign-In & Role Selector */}
        <div className="md:col-span-3 p-4 sm:p-8 space-y-5 sm:space-y-6">
          <div>
            <h2 className="text-[17px] sm:text-[18px] font-semibold text-[#0F172A]">Sign In to Portal</h2>
            <p className="text-[12px] sm:text-[12.5px] text-[#64748B] mt-0.5">
              Choose your portal and sign in with your institutional credentials
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { id: 'admin', label: 'Admin', icon: ShieldCheck },
                { id: 'teacher', label: 'Teacher', icon: GraduationCap },
                { id: 'student', label: 'Student', icon: BookOpen },
                { id: 'guardian', label: 'Guardian', icon: Users },
              ] as const
            ).map((p) => {
              const Icon = p.icon;
              const active = selectedPortal === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePortalPick(p.id)}
                  className={`p-2.5 rounded-[6px] border text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#14532D] bg-[#F2F7F4] text-[#14532D]'
                      : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {p.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Portal Email / ID" required>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Password" required>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClassName}
                />
                <Lock className="w-3.5 h-3.5 text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </FormField>
            <PrimaryButton type="submit" className="w-full justify-center py-2.5">
              Enter {selectedPortal.charAt(0).toUpperCase() + selectedPortal.slice(1)} Portal
            </PrimaryButton>
          </form>

          <div className="pt-4 border-t border-[#E2E8F0]">
            <div className="text-[11.5px] font-medium text-[#64748B] mb-2">
              Authorized {selectedPortal} accounts:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {portalUsers.map((u) => (
                <button
                  key={u.userId}
                  type="button"
                  onClick={() => onSelectUser(u)}
                  className="text-left p-2.5 border border-[#E2E8F0] rounded-[6px] hover:border-[#14532D] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <div className="text-[12.5px] font-semibold text-[#0F172A]">{u.name}</div>
                  <div className="text-[11px] text-[#14532D] font-medium">{u.role}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. PORTAL & ROLE SWITCHER MODAL
   ============================================================================ */
export function PortalSwitcherModal({
  open,
  currentUser,
  onClose,
  onSelectUser,
}: {
  open: boolean;
  currentUser: PortalUserSession;
  onClose: () => void;
  onSelectUser: (user: PortalUserSession) => void;
}) {
  const groups: { portal: PortalId; label: string }[] = [
    { portal: 'admin', label: 'Administration & Treasury' },
    { portal: 'teacher', label: 'Faculty' },
    { portal: 'student', label: 'Students' },
    { portal: 'guardian', label: 'Guardians' },
  ];

  return (
    <Modal
      open={open}
      title="Switch Account & Workspace"
      subtitle="Select an institutional account to open its role-scoped workspace"
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {groups.map((grp) => {
          const users = PORTAL_DEMO_USERS.filter((u) => u.portal === grp.portal);
          if (users.length === 0) return null;
          return (
            <div key={grp.portal}>
              <div className="text-[11.5px] font-semibold text-[#64748B] mb-2">
                {grp.label}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {users.map((u) => {
                  const active = u.userId === currentUser.userId;
                  return (
                    <button
                      key={u.userId}
                      type="button"
                      onClick={() => {
                        onSelectUser(u);
                        onClose();
                      }}
                      className={`text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#14532D] bg-[#F0FDF4]'
                          : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[13.5px] font-semibold text-[#0F172A] truncate">
                          {u.name}
                        </div>
                        {active && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#14532D] shrink-0">
                            <UserCheck className="w-3.5 h-3.5" />
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-[#475569] mt-0.5">
                        {u.role}
                        {u.department ? ` · ${u.department}` : ''}
                      </div>
                      <div className="text-[11px] text-[#94A3B8] mt-0.5 truncate">{u.email}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
