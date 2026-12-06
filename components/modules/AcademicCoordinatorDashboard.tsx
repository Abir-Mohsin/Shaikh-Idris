'use client';

import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
} from 'lucide-react';
import { EDUCATION_STREAMS } from '@/lib/data';
import { CalendarMode, formatPortalDate, UiLanguage } from '@/lib/calendar-utils';
import { useErp } from '@/lib/erp-store';
import { PortalUserSession } from '@/lib/rbac';
import { ModuleId } from '@/lib/types';
import {
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatCard,
  StatusLabel,
  Surface,
} from '@/components/ui/Primitives';

export function AcademicCoordinatorDashboard({
  academicYear,
  currentUser,
  calendarMode,
  language,
  onNavigate,
}: {
  academicYear: string;
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  language: UiLanguage;
  onNavigate: (id: ModuleId) => void;
}) {
  const { state: erp, advanceExamWorkflow, decideLeaveRequest } = useErp();

  const totalStudents = erp.students.length;
  const activeStudents = erp.students.filter((s) => s.status === 'Active').length;
  const avgAttendanceRate = useMemo(() => {
    if (erp.students.length === 0) return 0;
    const sum = erp.students.reduce((acc, s) => acc + s.attendanceRate, 0);
    return Math.round((sum / erp.students.length) * 10) / 10;
  }, [erp.students]);

  const publishedLessons = erp.lmsLessons.filter((l) => l.status === 'Published').length;
  const activeAssignments = erp.lmsAssignments.filter((a) => a.status === 'Active').length;
  const pendingSubmissions = useMemo(
    () => erp.lmsSubmissions.filter((s) => s.status === 'Submitted'),
    [erp.lmsSubmissions]
  );

  const examsToVerify = useMemo(
    () =>
      erp.exams.filter(
        (e) => (e.workflowState ?? 'Draft') === 'Draft' || e.workflowState === 'Submitted'
      ),
    [erp.exams]
  );

  const hifzStudentsCount = useMemo(
    () =>
      erp.students.filter(
        (s) => s.stream === 'Hifz' || s.stream === 'Nazera' || Boolean(s.hifzParaProgress)
      ).length,
    [erp.students]
  );

  const pendingStudentLeaves = useMemo(
    () => erp.leaveRequests.filter((l) => l.applicantType === 'Student' && l.status === 'Pending'),
    [erp.leaveRequests]
  );

  const streamCoverage = useMemo(() => {
    return EDUCATION_STREAMS.map((st) => {
      const studentsInStream = erp.students.filter((s) => s.stream === st.name);
      const subjectsInStream = erp.subjects.filter((sub) => sub.stream === st.name);
      const classesInStream = erp.classes.filter((c) => c.stream === st.name);
      return {
        name: st.name,
        arabicTitle: st.arabicTitle,
        studentsCount: studentsInStream.length,
        subjectsCount: subjectsInStream.length,
        classesCount: classesInStream.length,
      };
    });
  }, [erp.students, erp.subjects, erp.classes]);

  const maxStreamStudents = Math.max(1, ...streamCoverage.map((s) => s.studentsCount));
  const actor = { actorName: currentUser.name, actorRole: currentUser.role };
  const totalActionable =
    examsToVerify.length + pendingSubmissions.length + pendingStudentLeaves.length;

  return (
    <div className="space-y-4 sm:space-y-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em] leading-snug">
            Academic Affairs Office
          </h2>
          <p className="text-[12.5px] sm:text-[13px] text-[#64748B] mt-0.5 truncate">
            {academicYear} · {currentUser.name} · Curriculum, LMS, Examinations &amp; Hifz Coordination
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SecondaryButton onClick={() => onNavigate('academics')}>
            Academics &amp; Routine
          </SecondaryButton>
          <SecondaryButton onClick={() => onNavigate('examinations')}>
            Examinations
          </SecondaryButton>
          <PrimaryButton onClick={() => onNavigate('lms')}>
            LMS Workspace
          </PrimaryButton>
        </div>
      </div>

      {/* 4 Focused Academic KPIs (Zero Financial / Admission Clutter) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('attendance')}
          className="text-left block w-full h-full cursor-pointer focus:outline-none"
        >
          <StatCard
            title="Enrolled Students & Attendance"
            value={`${activeStudents} / ${totalStudents}`}
            trend={`${avgAttendanceRate}% average attendance rate`}
            tone="success"
          />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('academics')}
          className="text-left block w-full h-full cursor-pointer focus:outline-none"
        >
          <StatCard
            title="Curriculum & Class Routine"
            value={`${erp.subjects.length} Subjects`}
            trend={`${erp.routines.length} weekly slots · ${EDUCATION_STREAMS.length} streams`}
          />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('lms')}
          className="text-left block w-full h-full cursor-pointer focus:outline-none"
        >
          <StatCard
            title="LMS & Pending Grading"
            value={`${publishedLessons}L · ${activeAssignments}A`}
            trend={`${pendingSubmissions.length} submission(s) awaiting grading`}
            tone={pendingSubmissions.length > 0 ? 'warning' : 'success'}
          />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('examinations')}
          className="text-left block w-full h-full cursor-pointer focus:outline-none"
        >
          <StatCard
            title="Exams & Hifz Oversight"
            value={`${examsToVerify.length} To Verify`}
            trend={`${hifzStudentsCount} Hifz/Nazera · ${pendingStudentLeaves.length} student leaves`}
            tone={examsToVerify.length > 0 ? 'warning' : 'neutral'}
          />
        </button>
      </div>

      {/* Main Workspace Split: Academic Action Queue + Stream & Curriculum Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <Surface className="lg:col-span-7 p-4 sm:p-6">
          <SectionHeader
            title="Academic Verification & Coordination Queue"
            subtitle="Exam verifications, LMS grading backlog, and student leave approvals"
            action={
              <span className="text-[12px] font-medium text-[#64748B] tabular-nums">
                {totalActionable} open item{totalActionable === 1 ? '' : 's'}
              </span>
            }
          />

          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {examsToVerify.map((exam) => {
              const wf = exam.workflowState ?? 'Draft';
              const nextStage = wf === 'Draft' ? 'Submitted' : 'Verified';
              return (
                <div
                  key={exam.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                      <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                        {exam.examName}
                      </span>
                      <StatusLabel status={wf} />
                    </div>
                    <div className="text-[12px] text-[#64748B] mt-0.5 tabular-nums">
                      {exam.stream} · {formatPortalDate(exam.startDate, calendarMode)} →{' '}
                      {formatPortalDate(exam.endDate, calendarMode)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => advanceExamWorkflow(exam.id, nextStage, actor)}
                      className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                    >
                      {nextStage === 'Submitted' ? 'Submit Marks' : 'Mark Verified'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('examinations')}
                      className="text-[12px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              );
            })}

            {pendingSubmissions.slice(0, 4).map((sub) => {
              const asgTitle =
                erp.lmsAssignments.find((a) => a.id === sub.assignmentId)?.title ?? sub.assignmentId;
              return (
                <div
                  key={sub.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-[#92400E] shrink-0" />
                      <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                        LMS Submission · {sub.studentName}
                      </span>
                      <StatusLabel status={sub.status} />
                    </div>
                    <div className="text-[12px] text-[#64748B] mt-0.5 truncate">
                      {asgTitle} · Submitted {formatPortalDate(sub.submittedAt, calendarMode)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('lms')}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer shrink-0"
                  >
                    Grade in LMS
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}

            {pendingStudentLeaves.slice(0, 4).map((req) => (
              <div
                key={req.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                    <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                      Student Leave · {req.applicantName}
                    </span>
                    <StatusLabel status="Pending" />
                  </div>
                  <div className="text-[12px] text-[#64748B] mt-0.5">
                    {req.departmentOrClass} · {formatPortalDate(req.fromDate, calendarMode)} →{' '}
                    {formatPortalDate(req.toDate, calendarMode)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => decideLeaveRequest(req.id, 'Approved', actor)}
                    className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => decideLeaveRequest(req.id, 'Rejected', actor)}
                    className="text-[12px] font-medium text-[#991B1B] hover:underline cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}

            {totalActionable === 0 && (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-6 h-6 text-[#14532D] mx-auto mb-2" />
                <p className="text-[13px] font-medium text-[#0F172A]">
                  All academic verification queues are clear
                </p>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  No pending exam verifications, ungraded LMS submissions, or student leave requests.
                </p>
              </div>
            )}
          </div>
        </Surface>

        <Surface className="lg:col-span-5 p-4 sm:p-6">
          <SectionHeader
            title="Stream & Curriculum Coverage"
            subtitle="Live student enrollment and Kitab/subject allocation per stream"
            action={
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Manage Curriculum
              </button>
            }
          />
          <div className="mt-4 sm:mt-5 space-y-3.5">
            {streamCoverage.map((stream) => {
              const barWidth =
                stream.studentsCount > 0
                  ? Math.max(8, Math.round((stream.studentsCount / maxStreamStudents) * 100))
                  : 0;
              return (
                <div key={stream.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[12.5px]">
                    <div className="min-w-0">
                      <span className="font-medium text-[#0F172A]">{stream.name}</span>
                      <span className="ml-2 text-[11.5px] text-[#64748B]">
                        {stream.subjectsCount} subjects · {stream.classesCount} classes
                      </span>
                    </div>
                    <span className="tabular-nums font-semibold text-[#14532D] shrink-0">
                      {stream.studentsCount}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#14532D] rounded-full"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Surface>
      </div>

      {/* Bottom Split: Examination Governance Pipeline + Hifz & Academic Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <Surface className="lg:col-span-6 p-4 sm:p-6">
          <SectionHeader
            title="Examination Governance Pipeline"
            subtitle="Schedules verified here route to the Principal for final approval & publication"
            action={
              <button
                type="button"
                onClick={() => onNavigate('examinations')}
                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Open Examinations
              </button>
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {erp.exams.slice(0, 5).map((exam) => (
              <div
                key={exam.id}
                className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#0F172A] truncate">
                    {exam.examName}
                  </div>
                  <div className="text-[11.5px] text-[#64748B] tabular-nums mt-0.5">
                    {exam.stream} · {exam.rooms}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusLabel status={exam.workflowState ?? 'Draft'} />
                </div>
              </div>
            ))}
          </div>
        </Surface>

        <Surface className="lg:col-span-6 p-4 sm:p-6">
          <SectionHeader
            title="Daily Hifz Progress & Notices"
            subtitle="Recent Sabaq/Manzil evaluations and active academic circulars"
            action={
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('hifz')}
                  className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                >
                  Hifz Tracker
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('notices')}
                  className="text-[12px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  Notices
                </button>
              </div>
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {erp.hifzRecords.slice(0, 3).map((rec) => (
              <div
                key={rec.id}
                className="py-3 first:pt-1 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[13px] font-medium text-[#0F172A] truncate">
                    <GraduationCap className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                    <span className="truncate">{rec.studentName}</span>
                  </div>
                  <div className="text-[11.5px] text-[#64748B] tabular-nums mt-0.5">
                    Para {rec.currentPara} · Sabaq: {rec.sabaqLines} · Manzil: {rec.manzilPara}
                  </div>
                </div>
                <StatusLabel status={rec.quality} />
              </div>
            ))}
            {erp.notices.slice(0, 2).map((notice) => (
              <div
                key={notice.id}
                className="py-3 last:pb-1 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium text-[#0F172A] truncate">
                    {notice.titleEnglish}
                  </div>
                  <div className="text-[11.5px] text-[#64748B] mt-0.5">
                    Audience: {notice.audience} · {formatPortalDate(notice.date, calendarMode)}
                  </div>
                </div>
                <StatusLabel status={notice.status} />
              </div>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
