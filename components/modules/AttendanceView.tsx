'use client';

import React, { useMemo, useState } from 'react';
import { CalendarCheck2, CheckCircle2, Plus } from 'lucide-react';
import { EDUCATION_STREAMS } from '@/lib/data';
import { CalendarMode, formatPortalDate } from '@/lib/calendar-utils';
import { useErp } from '@/lib/erp-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import { ModuleId, StaffAttendanceRecord } from '@/lib/types';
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
import {
  resolveActiveStudent,
  StudentAttendanceView,
} from '@/components/modules/StudentPortalModules';

type AttendanceChoice = 'Present' | 'Absent' | 'Late' | 'Leave' | 'Excused';

/* ---------------- 1. Student Attendance View ---------------- */
export function AttendanceView({
  currentUser,
  calendarMode,
  onNavigate,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  onNavigate?: (id: ModuleId) => void;
}) {
  const { state: erp, saveStudentAttendanceBatch } = useErp();
  const canEdit = hasPermission(currentUser.role, 'attendance', 'CREATE');

  const [date, setDate] = useState('2026-11-24');
  const [streamFilter, setStreamFilter] = useState<string>('All');
  const [savedMessage, setSavedMessage] = useState('');
  const [draftOverrides, setDraftOverrides] = useState<Record<string, AttendanceChoice>>({});
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});

  const visibleStudents = useMemo(() => {
    let list = erp.students;
    if (currentUser.portal === 'student' && currentUser.linkedStudentId) {
      list = list.filter((s) => s.id === currentUser.linkedStudentId);
    } else if (currentUser.portal === 'guardian' && currentUser.linkedGuardianId) {
      const guardian = erp.guardians.find((g) => g.id === currentUser.linkedGuardianId);
      const ids = guardian?.studentIds ?? [];
      list = list.filter((s) => ids.includes(s.id));
    }
    return list.filter((s) => streamFilter === 'All' || s.stream === streamFilter);
  }, [erp.students, erp.guardians, currentUser, streamFilter]);

  const resolvedMarks = useMemo(() => {
    const out: Record<string, AttendanceChoice> = {};
    visibleStudents.forEach((s) => {
      const overrideKey = `${date}::${s.id}`;
      if (draftOverrides[overrideKey]) {
        out[s.id] = draftOverrides[overrideKey];
        return;
      }
      const existing = s.attendanceLogs.find((l) => l.date === date);
      out[s.id] = existing?.status ?? 'Present';
    });
    return out;
  }, [visibleStudents, date, draftOverrides]);

  const summary = useMemo(() => {
    const counts = { Present: 0, Absent: 0, Late: 0, Leave: 0, Excused: 0 };
    visibleStudents.forEach((s) => {
      const choice = resolvedMarks[s.id] ?? 'Present';
      counts[choice]++;
    });
    return counts;
  }, [visibleStudents, resolvedMarks]);

  const handleSetMark = (id: string, choice: AttendanceChoice) => {
    setDraftOverrides((prev) => ({ ...prev, [`${date}::${id}`]: choice }));
    setSavedMessage('');
  };

  const handleMarkAllPresent = () => {
    const next: Record<string, AttendanceChoice> = { ...draftOverrides };
    visibleStudents.forEach((s) => {
      next[`${date}::${s.id}`] = 'Present';
    });
    setDraftOverrides(next);
    setSavedMessage('');
  };

  const handleSave = () => {
    const entries = visibleStudents.map((s) => ({
      studentId: s.id,
      status: resolvedMarks[s.id] ?? 'Present',
      remarks: remarksMap[s.id] || undefined,
    }));
    const res = saveStudentAttendanceBatch(date, entries, {
      actorName: currentUser.name,
      actorRole: currentUser.role,
    });
    const absentees = entries.filter((e) => e.status === 'Absent').length;
    setSavedMessage(
      `Saved ${entries.length} records for ${formatPortalDate(date, calendarMode)} (${res.savedCount} new, ${res.updatedCount} updated)${
        absentees > 0 ? ` · ${absentees} Guardian Absence SMS alert(s) logged.` : '.'
      }`
    );
  };

  if (currentUser.portal === 'student') {
    return (
      <StudentAttendanceView
        currentUser={currentUser}
        calendarMode={calendarMode}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <StatCard title="Present" value={summary.Present.toString()} trend="Marked for selected date" tone="success" />
        <StatCard title="Absent" value={summary.Absent.toString()} trend="Triggers guardian notice" tone={summary.Absent > 0 ? 'warning' : 'neutral'} />
        <StatCard title="Late" value={summary.Late.toString()} trend="After assembly bell" />
        <StatCard title="Leave / Excused" value={(summary.Leave + summary.Excused).toString()} trend="Approved exemptions" />
      </div>

      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Student Daily Attendance Register"
          subtitle="Persists directly to Student 360° logs, recalculates rates, and prevents duplicate date records"
          action={
            canEdit ? (
              <div className="flex flex-wrap items-center gap-2">
                <SecondaryButton onClick={handleMarkAllPresent}>Mark All Present</SecondaryButton>
                <PrimaryButton onClick={handleSave}>Save Attendance</PrimaryButton>
              </div>
            ) : undefined
          }
        />

        <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <input
              type="date"
              aria-label="Attendance date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setSavedMessage('');
              }}
              className="flex-1 sm:flex-none px-3 py-2 text-[13px] text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#14532D] transition-colors tabular-nums"
            />
            <span className="text-[12px] text-[#64748B] whitespace-nowrap">
              {formatPortalDate(date, calendarMode)}
            </span>
            <select
              aria-label="Filter by Education Stream"
              value={streamFilter}
              onChange={(e) => setStreamFilter(e.target.value)}
              className="w-full sm:w-auto sm:min-w-[190px] px-3 py-2 text-[13px] text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#14532D] transition-colors"
            >
              <option value="All">All Education Streams</option>
              {EDUCATION_STREAMS.map((st) => (
                <option key={st.name} value={st.name}>
                  {st.name}
                </option>
              ))}
            </select>
          </div>
          {savedMessage && (
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#14532D]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {savedMessage}
            </span>
          )}
        </div>

        <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">Student ID</th>
                <th className="py-2.5 pr-4 font-medium">Student Name</th>
                <th className="py-2.5 pr-4 font-medium">Stream &amp; Class</th>
                <th className="py-2.5 pr-4 font-medium">Overall Rate</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                {canEdit && <th className="py-2.5 pr-4 font-medium">Remark</th>}
                {canEdit && <th className="py-2.5 font-medium text-right">Mark</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {visibleStudents.map((student) => {
                const current = resolvedMarks[student.id] ?? 'Present';
                const existing = student.attendanceLogs.find((l) => l.date === date);
                return (
                  <tr key={student.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                      {student.id}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-[#0F172A]">{student.name}</div>
                    </td>
                    <td className="py-3 pr-4 text-[#475569]">
                      {student.stream} · {student.classLevel}
                    </td>
                    <td className="py-3 pr-4 tabular-nums font-medium text-[#0F172A]">
                      {student.attendanceRate}%
                    </td>
                    <td className="py-3 pr-4">
                      <StatusLabel status={current} />
                    </td>
                    {canEdit && (
                      <td className="py-3 pr-4">
                        <input
                          type="text"
                          value={remarksMap[student.id] ?? existing?.remarks ?? ''}
                          onChange={(e) =>
                            setRemarksMap((prev) => ({ ...prev, [student.id]: e.target.value }))
                          }
                          placeholder="Optional note..."
                          className="w-36 px-2 py-1 text-[12px] border border-[#CBD5E1] rounded-[5px] bg-white focus:outline-none focus:border-[#14532D]"
                        />
                      </td>
                    )}
                    {canEdit && (
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1 border border-[#E2E8F0] rounded-[6px] p-0.5 bg-[#F8FAFC]">
                          {(['Present', 'Absent', 'Late', 'Leave'] as AttendanceChoice[]).map(
                            (choice) => (
                              <button
                                key={choice}
                                type="button"
                                onClick={() => handleSetMark(student.id, choice)}
                                className={`px-2.5 py-1 text-[11.5px] rounded-[4px] transition-colors cursor-pointer ${
                                  current === choice
                                    ? 'bg-[#14532D] text-white font-medium'
                                    : 'text-[#475569] hover:text-[#0F172A]'
                                }`}
                              >
                                {choice}
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
}

/* ---------------- 2. Staff Attendance View ---------------- */
export function StaffAttendanceView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp, saveStaffAttendance } = useErp();
  const [date, setDate] = useState('2026-11-24');
  const [deptFilter, setDeptFilter] = useState('All');
  const [feedback, setFeedback] = useState('');

  const departments = useMemo(
    () => Array.from(new Set(erp.staff.map((s) => s.department))),
    [erp.staff]
  );

  const filteredStaff = useMemo(
    () => erp.staff.filter((s) => deptFilter === 'All' || s.department === deptFilter),
    [erp.staff, deptFilter]
  );

  const getRecordForStaff = (staffId: string) =>
    erp.staffAttendance.find((r) => r.staffId === staffId && r.date === date);

  const handleMarkStaff = (
    staffId: string,
    status: StaffAttendanceRecord['status']
  ) => {
    saveStaffAttendance(
      date,
      staffId,
      status,
      status === 'Leave' || status === 'Absent' ? '—' : '07:55 AM',
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setFeedback(`Updated staff attendance for ${formatPortalDate(date, calendarMode)}.`);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Total Faculty & Staff"
          value={erp.staff.length.toString()}
          trend="Active payroll roster"
        />
        <StatCard
          title="Logged for Selected Date"
          value={erp.staffAttendance.filter((r) => r.date === date).length.toString()}
          trend={formatPortalDate(date, calendarMode)}
          tone="success"
        />
        <StatCard
          title="On Approved Leave"
          value={erp.staffAttendance
            .filter((r) => r.date === date && r.status === 'Leave')
            .length.toString()}
          trend="Synced with Leave Management"
        />
      </div>

      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Faculty & Staff Attendance Register"
          subtitle="Daily check-in tracking across Kitab, Hifz, General Education, and Administration"
        />

        <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <input
              type="date"
              aria-label="Staff attendance date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setFeedback('');
              }}
              className="w-full sm:w-auto px-3 py-2 text-[13px] text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#14532D] transition-colors tabular-nums"
            />
            <select
              aria-label="Filter by Department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full sm:w-auto sm:min-w-[190px] px-3 py-2 text-[13px] text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#14532D] transition-colors"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          {feedback && (
            <span className="text-[12.5px] font-medium text-[#14532D]">{feedback}</span>
          )}
        </div>

        <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">Staff ID</th>
                <th className="py-2.5 pr-4 font-medium">Name &amp; Designation</th>
                <th className="py-2.5 pr-4 font-medium">Department</th>
                <th className="py-2.5 pr-4 font-medium">Check-In</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 font-medium text-right">Mark Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {filteredStaff.map((member) => {
                const rec = getRecordForStaff(member.id);
                const status = rec?.status ?? 'Present';
                return (
                  <tr key={member.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                      {member.id}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-[#0F172A]">{member.name}</div>
                      <div className="text-[11.5px] text-[#64748B]">{member.designation}</div>
                    </td>
                    <td className="py-3 pr-4 text-[#475569]">{member.department}</td>
                    <td className="py-3 pr-4 tabular-nums text-[#64748B]">
                      {rec?.checkInTime ?? '08:00 AM'}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusLabel status={status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1 border border-[#E2E8F0] rounded-[6px] p-0.5 bg-[#F8FAFC]">
                        {(['Present', 'Late', 'Absent', 'Leave'] as StaffAttendanceRecord['status'][]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleMarkStaff(member.id, st)}
                              className={`px-2.5 py-1 text-[11.5px] rounded-[4px] transition-colors cursor-pointer ${
                                status === st
                                  ? 'bg-[#14532D] text-white font-medium'
                                  : 'text-[#475569] hover:text-[#0F172A]'
                              }`}
                            >
                              {st}
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
}

/* ---------------- 3. Leave Management View ---------------- */
export function LeaveManagementView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp, submitLeaveRequest, decideLeaveRequest } = useErp();
  const canApprove = hasPermission(currentUser.role, 'leaves', 'APPROVE');

  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [applicantType, setApplicantType] = useState<'Student' | 'Staff'>(
    currentUser.portal === 'teacher' ? 'Staff' : 'Student'
  );
  const [applicantId, setApplicantId] = useState(
    currentUser.linkedStudentId ||
      currentUser.linkedStaffId ||
      erp.students[0]?.id ||
      'MS-2026-0101'
  );
  const [fromDate, setFromDate] = useState('2026-11-26');
  const [toDate, setToDate] = useState('2026-11-28');
  const [reason, setReason] = useState('');

  const isStudentPortal = currentUser.portal === 'student';
  const activeStudent = isStudentPortal
    ? resolveActiveStudent(erp.students, currentUser)
    : undefined;

  const isStudentLeaveOnly =
    currentUser.role === 'Academic Coordinator' || currentUser.role === 'Hostel Manager';

  const scopedAllRequests = useMemo(() => {
    if (isStudentPortal) {
      return activeStudent
        ? erp.leaveRequests.filter(
            (l) => l.applicantType === 'Student' && l.applicantId === activeStudent.id
          )
        : [];
    }
    if (currentUser.portal === 'guardian' && currentUser.linkedGuardianId) {
      const guardian = erp.guardians.find((g) => g.id === currentUser.linkedGuardianId);
      const ids = guardian?.studentIds ?? [];
      return erp.leaveRequests.filter(
        (l) => l.applicantType === 'Student' && ids.includes(l.applicantId)
      );
    }
    if (currentUser.portal === 'teacher' && currentUser.linkedStaffId) {
      return erp.leaveRequests.filter(
        (l) => l.applicantId === currentUser.linkedStaffId || l.applicantType === 'Student'
      );
    }
    if (isStudentLeaveOnly) {
      return erp.leaveRequests.filter((l) => l.applicantType === 'Student');
    }
    return erp.leaveRequests;
  }, [erp.leaveRequests, erp.guardians, currentUser, isStudentPortal, activeStudent, isStudentLeaveOnly]);

  const visibleRequests = useMemo(
    () =>
      scopedAllRequests.filter(
        (l) => statusFilter === 'All' || l.status === statusFilter
      ),
    [scopedAllRequests, statusFilter]
  );

  const handleSubmitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    const submitType: 'Student' | 'Staff' = isStudentPortal ? 'Student' : applicantType;
    const submitApplicantId =
      isStudentPortal && activeStudent ? activeStudent.id : applicantId;

    let applicantName = currentUser.name;
    let departmentOrClass = currentUser.department || 'General';
    if (submitType === 'Student') {
      const st = erp.students.find((s) => s.id === submitApplicantId);
      if (st) {
        applicantName = st.name;
        departmentOrClass = `${st.stream} · ${st.classLevel}`;
      }
    } else {
      const staff = erp.staff.find((s) => s.id === submitApplicantId);
      if (staff) {
        applicantName = staff.name;
        departmentOrClass = staff.department;
      }
    }
    submitLeaveRequest(
      {
        applicantType: submitType,
        applicantId: submitApplicantId,
        applicantName,
        departmentOrClass,
        fromDate,
        toDate,
        reason: reason.trim(),
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setModalOpen(false);
    setReason('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Pending Approvals"
          value={scopedAllRequests.filter((l) => l.status === 'Pending').length.toString()}
          trend="Awaiting review"
          tone="warning"
        />
        <StatCard
          title="Approved Leaves"
          value={scopedAllRequests.filter((l) => l.status === 'Approved').length.toString()}
          trend="Current session"
          tone="success"
        />
        <StatCard
          title="Total Requests"
          value={scopedAllRequests.length.toString()}
          trend={isStudentPortal ? 'My leave applications' : 'Students & Faculty'}
        />
      </div>

      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Leave Management & Approvals"
          subtitle="Submit student/guardian or staff leave requests and process official approvals"
          action={
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1.5 inline" />
              Submit Leave Request
            </PrimaryButton>
          }
        />

        <div className="mt-4 flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${inputClassName} w-full sm:max-w-[190px]`}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="mt-5">
          {visibleRequests.length === 0 ? (
            <EmptyState
              icon={CalendarCheck2}
              title="No leave requests match this filter"
              description="Submit a new leave request or clear your status filter."
            />
          ) : (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Request ID</th>
                    <th className="py-2.5 pr-4 font-medium">Applicant</th>
                    <th className="py-2.5 pr-4 font-medium">Department / Class</th>
                    <th className="py-2.5 pr-4 font-medium">Duration</th>
                    <th className="py-2.5 pr-4 font-medium">Reason</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    {canApprove && <th className="py-2.5 font-medium text-right">Decision</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {visibleRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                        {req.id}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#0F172A]">{req.applicantName}</div>
                        <div className="text-[11.5px] text-[#64748B]">
                          {req.applicantType} · {req.applicantId}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-[#475569]">{req.departmentOrClass}</td>
                      <td className="py-3 pr-4 tabular-nums text-[#475569] whitespace-nowrap">
                        {formatPortalDate(req.fromDate, calendarMode)} →{' '}
                        {formatPortalDate(req.toDate, calendarMode)}
                      </td>
                      <td className="py-3 pr-4 text-[#475569] max-w-xs">{req.reason}</td>
                      <td className="py-3 pr-4">
                        <StatusLabel status={req.status} />
                        {req.reviewedBy && (
                          <div className="text-[11px] text-[#64748B] mt-0.5">
                            by {req.reviewedBy}
                          </div>
                        )}
                      </td>
                      {canApprove && (
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          {req.status === 'Pending' ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  decideLeaveRequest(req.id, 'Approved', {
                                    actorName: currentUser.name,
                                    actorRole: currentUser.role,
                                  })
                                }
                                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  decideLeaveRequest(req.id, 'Rejected', {
                                    actorName: currentUser.name,
                                    actorRole: currentUser.role,
                                  })
                                }
                                className="text-[12px] font-medium text-[#991B1B] hover:underline cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-[12px] text-[#64748B]">Finalized</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Surface>

      <Modal
        open={modalOpen}
        title="Submit Leave Application"
        subtitle="Leave approvals automatically synchronize with Audit Trail"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmitLeave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Applicant Type" required>
              <select
                value={isStudentPortal || isStudentLeaveOnly ? 'Student' : applicantType}
                disabled={isStudentPortal || isStudentLeaveOnly}
                onChange={(e) => {
                  const t = e.target.value as 'Student' | 'Staff';
                  setApplicantType(t);
                  setApplicantId(
                    t === 'Student'
                      ? erp.students[0]?.id ?? ''
                      : erp.staff[0]?.id ?? ''
                  );
                }}
                className={inputClassName}
              >
                <option value="Student">Student</option>
                {currentUser.portal !== 'guardian' && !isStudentPortal && !isStudentLeaveOnly && (
                  <option value="Staff">Faculty / Staff</option>
                )}
              </select>
            </FormField>
            <FormField
              label={
                isStudentPortal || applicantType === 'Student'
                  ? 'Select Student'
                  : 'Select Staff'
              }
              required
            >
              <select
                value={
                  isStudentPortal && activeStudent ? activeStudent.id : applicantId
                }
                disabled={isStudentPortal}
                onChange={(e) => setApplicantId(e.target.value)}
                className={inputClassName}
              >
                {isStudentPortal && activeStudent
                  ? [activeStudent].map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id} — {s.name}
                      </option>
                    ))
                  : applicantType === 'Student'
                  ? erp.students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id} — {s.name}
                      </option>
                    ))
                  : erp.staff.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.id} — {st.name}
                      </option>
                    ))}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="From Date" required>
              <input
                type="date"
                required
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="To Date" required>
              <input
                type="date"
                required
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Reason for Leave" required>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Family travel / Medical leave / Official duty..."
              className={inputClassName}
            />
          </FormField>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Submit Request</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
