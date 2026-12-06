'use client';

import React, { useMemo } from 'react';
import { formatBDT } from '@/lib/data';
import { CalendarMode, formatPortalDate, UiLanguage } from '@/lib/calendar-utils';
import { useAccounting } from '@/lib/accounting-store';
import { useCmsData } from '@/lib/cms-store';
import { useErp } from '@/lib/erp-store';
import { canAccessModule, PortalUserSession } from '@/lib/rbac';
import { FinanceSectionId, ModuleId } from '@/lib/types';
import {
  SecondaryButton,
  SectionHeader,
  StatCard,
  StatusLabel,
  Surface,
} from '@/components/ui/Primitives';
import {
  GuardianPortalDashboard,
  StudentPortalDashboard,
  TeacherPortalDashboard,
} from './PortalRoleViews';
import {
  AccountsOfficerDashboard,
  FeeCollectionPrefill,
} from './finance/AccountsOfficerDashboard';
import { PrincipalDashboard } from './PrincipalDashboard';
import { AcademicCoordinatorDashboard } from './AcademicCoordinatorDashboard';

export function DashboardView({
  academicYear,
  currentUser,
  calendarMode,
  language,
  onNavigate,
  onSelectFinanceSection,
  onSelectStudent,
  onStartFeeCollection,
}: {
  academicYear: string;
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  language: UiLanguage;
  onNavigate: (id: ModuleId) => void;
  onSelectFinanceSection: (sec: FinanceSectionId) => void;
  onSelectStudent: (studentId: string) => void;
  onStartFeeCollection?: (prefill: FeeCollectionPrefill) => void;
}) {
  const { state: erp } = useErp();
  const { accounts, vouchers, invoices, statements } = useAccounting();
  const { data: cmsData } = useCmsData();

  // Live ERP & Accounting Metrics (Zero Hardcoded KPIs)
  const totalStudents = erp.students.length;
  const activeStudents = erp.students.filter((s) => s.status === 'Active').length;
  const totalStaff = erp.staff.length;
  const avgAttendanceRate = useMemo(() => {
    if (erp.students.length === 0) return 0;
    const sum = erp.students.reduce((acc, s) => acc + s.attendanceRate, 0);
    return Math.round((sum / erp.students.length) * 10) / 10;
  }, [erp.students]);

  const pendingAdmissionsCount =
    erp.admissions.filter((a) => a.status === 'Pending' || a.status === 'Verified').length +
    cmsData.publicApplications.filter((a) => a.status === 'Pending').length;

  const monthlyCollected = useMemo(
    () => invoices.reduce((s, inv) => s + inv.paid, 0),
    [invoices]
  );

  const outstandingFeesTotal = useMemo(
    () => invoices.reduce((sum, inv) => sum + Math.max(0, inv.amount - inv.paid), 0),
    [invoices]
  );

  const cashBankBalance = useMemo(
    () =>
      accounts
        .filter((a) => a.parentGroup === 'Current Assets' || a.parentGroup === 'Bank Accounts')
        .reduce((s, a) => s + a.balance, 0),
    [accounts]
  );

  const pendingApprovals = useMemo(() => {
    const list: { id: string; module: ModuleId; label: string; detail: string; status: string }[] = [];
    vouchers
      .filter((v) => v.status === 'Pending')
      .slice(0, 3)
      .forEach((v) =>
        list.push({
          id: v.voucherNo,
          module: 'finance',
          label: `Voucher Approval (${v.voucherNo})`,
          detail: `${v.partyName} · ${formatBDT(v.amount)}`,
          status: 'Pending',
        })
      );
    erp.leaveRequests
      .filter((l) => l.status === 'Pending')
      .slice(0, 3)
      .forEach((l) =>
        list.push({
          id: l.id,
          module: 'leaves',
          label: `Leave Request (${l.applicantName})`,
          detail: `${l.fromDate} to ${l.toDate} · ${l.applicantType}`,
          status: 'Pending',
        })
      );
    erp.purchaseRequests
      .filter((p) => p.status === 'Pending')
      .slice(0, 2)
      .forEach((p) =>
        list.push({
          id: p.id,
          module: 'inventory',
          label: `Purchase Request (${p.id})`,
          detail: `${p.itemName} · ${formatBDT(p.estimatedCost)}`,
          status: 'Pending',
        })
      );
    return list;
  }, [vouchers, erp.leaveRequests, erp.purchaseRequests]);

  // Stream distribution computed directly from live student directory
  const streamCounts = useMemo(() => {
    const map = new Map<string, number>();
    erp.students.forEach((s) => {
      map.set(s.stream, (map.get(s.stream) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [erp.students]);

  const maxStreamCount = Math.max(1, ...streamCounts.map((s) => s.count));

  // Dedicated Portals (Part 04)
  if (currentUser.portal === 'teacher') {
    return (
      <TeacherPortalDashboard
        currentUser={currentUser}
        calendarMode={calendarMode}
        onNavigate={onNavigate}
      />
    );
  }
  if (currentUser.portal === 'student') {
    return (
      <StudentPortalDashboard
        currentUser={currentUser}
        calendarMode={calendarMode}
        onNavigate={onNavigate}
      />
    );
  }
  if (currentUser.portal === 'guardian') {
    return (
      <GuardianPortalDashboard
        currentUser={currentUser}
        calendarMode={calendarMode}
        onNavigate={onNavigate}
      />
    );
  }

  if (currentUser.role === 'Principal') {
    return (
      <PrincipalDashboard
        academicYear={academicYear}
        currentUser={currentUser}
        calendarMode={calendarMode}
        language={language}
        onNavigate={onNavigate}
        onSelectFinanceSection={onSelectFinanceSection}
        onSelectStudent={onSelectStudent}
      />
    );
  }

  if (currentUser.role === 'Academic Coordinator') {
    return (
      <AcademicCoordinatorDashboard
        academicYear={academicYear}
        currentUser={currentUser}
        calendarMode={calendarMode}
        language={language}
        onNavigate={onNavigate}
      />
    );
  }

  if (currentUser.role === 'Accounts Officer') {
    return (
      <AccountsOfficerDashboard
        academicYear={academicYear}
        currentUser={currentUser}
        onNavigate={onNavigate}
        onSelectFinanceSection={onSelectFinanceSection}
        onStartFeeCollection={onStartFeeCollection}
      />
    );
  }

  const occupiedBeds = erp.hostelBeds.filter((b) => b.status === 'Occupied').length;
  const totalBeds = erp.hostelBeds.length;
  const pendingPayrollCount = erp.staff.filter((s) => s.payrollStatus === 'Pending').length;
  const staffPresentToday = erp.staffAttendance.filter((a) => a.status === 'Present' || a.status === 'Late').length;

  const isHostelLead = currentUser.role === 'Hostel Manager';
  const isHrLead = currentUser.role === 'HR Officer';

  return (
    <div className="space-y-4 sm:space-y-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Role-Aware Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em] leading-snug">
            {currentUser.role} Workspace
          </h2>
          <p className="text-[12.5px] sm:text-[13px] text-[#64748B] mt-0.5 truncate">
            {academicYear} · {currentUser.department ?? 'Mahadush Shaikh Idris Al-Islami'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canAccessModule(currentUser.role, 'students') && (
            <SecondaryButton onClick={() => onNavigate('students')}>
              Student Directory
            </SecondaryButton>
          )}
          {canAccessModule(currentUser.role, 'attendance') && (
            <SecondaryButton onClick={() => onNavigate('attendance')}>
              Daily Attendance
            </SecondaryButton>
          )}
          {canAccessModule(currentUser.role, 'finance') && (
            <SecondaryButton onClick={() => onSelectFinanceSection('overview')}>
              Finance Command
            </SecondaryButton>
          )}
        </div>
      </div>

      {/* Role-Specific Live KPI Cards */}
      {isHostelLead ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard title="Hostel Bed Occupancy" value={`${occupiedBeds} / ${totalBeds}`} trend={`${Math.round((occupiedBeds / Math.max(1, totalBeds)) * 100)}% beds allocated`} tone="success" />
          <StatCard title="Hostel Residents" value={erp.students.filter((s) => s.hostelResident).length.toString()} trend="Darul Iqamah active boarders" />
          <StatCard title="Open Hostel Complaints" value={erp.hostelComplaints.filter((c) => c.status === 'Pending').length.toString()} trend="Maintenance & dining" tone="warning" />
          <StatCard title="Pending Resident Leaves" value={erp.leaveRequests.filter((l) => l.status === 'Pending').length.toString()} trend="Awaiting clearance" />
        </div>
      ) : isHrLead ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard title="Total Faculty & Staff" value={totalStaff.toString()} trend="Active personnel roster" />
          <StatCard title="Staff Present Today" value={`${staffPresentToday} / ${totalStaff}`} trend="Logged check-in register" tone="success" />
          <StatCard title="Pending Payroll" value={pendingPayrollCount.toString()} trend="Awaiting SV disbursement" tone="warning" />
          <StatCard title="Staff Leave Requests" value={erp.leaveRequests.filter((l) => l.applicantType === 'Staff' && l.status === 'Pending').length.toString()} trend="Pending HR review" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <StatCard title="Total Students" value={totalStudents.toString()} trend={`${activeStudents} currently active`} />
          <StatCard title="Teachers & Staff" value={totalStaff.toString()} trend={`${staffPresentToday} checked in today`} />
          <StatCard title="Avg. Attendance" value={`${avgAttendanceRate}%`} trend="Computed from daily logs" tone="success" />
          <StatCard title="Pending Admissions" value={pendingAdmissionsCount.toString()} trend="Internal & online intake" tone={pendingAdmissionsCount > 0 ? 'warning' : 'neutral'} />
          <StatCard title="Fee Collected" value={formatBDT(monthlyCollected)} trend={`Receivable: ${formatBDT(outstandingFeesTotal)}`} />
          <StatCard title="Cash & Bank" value={formatBDT(cashBankBalance)} trend={`${pendingApprovals.length} pending approvals`} />
        </div>
      )}

      {/* Middle Section: Stream Distribution + Pending Approvals Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <Surface className="lg:col-span-7 p-4 sm:p-6">
          <SectionHeader
            title="Live Enrollment by Education Stream"
            subtitle="Calculated dynamically from active student records"
            action={
              canAccessModule(currentUser.role, 'academics') && (
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                >
                  Academic Structure
                </button>
              )
            }
          />
          <div className="mt-4 sm:mt-5 space-y-3.5">
            {streamCounts.map((stream) => {
              const pct = Math.round((stream.count / Math.max(1, totalStudents)) * 100);
              const barWidth = Math.max(8, Math.round((stream.count / maxStreamCount) * 100));
              return (
                <div key={stream.name} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-[13px]">
                    <span className="font-medium text-[#0F172A] truncate">{stream.name}</span>
                    <span className="text-[12px] text-[#475569] tabular-nums shrink-0">
                      <strong className="text-[#0F172A]">{stream.count}</strong> ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#14532D] rounded-full transition-all"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Surface>

        <Surface className="lg:col-span-5 p-4 sm:p-6">
          <SectionHeader
            title="Pending Approvals & Alerts"
            subtitle="Vouchers, leaves, and procurement requiring action"
            action={
              canAccessModule(currentUser.role, 'settings') && (
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                >
                  Audit Trail
                </button>
              )
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {pendingApprovals.length === 0 ? (
              <p className="py-6 text-[13px] text-[#64748B] text-center">
                No pending institutional approvals right now.
              </p>
            ) : (
              pendingApprovals.map((item) => (
                <div key={item.id} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#0F172A] truncate">
                      {item.label}
                    </div>
                    <div className="text-[12px] text-[#64748B] truncate">{item.detail}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusLabel status={item.status} />
                    {canAccessModule(currentUser.role, item.module) && (
                      <button
                        type="button"
                        onClick={() => onNavigate(item.module)}
                        className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Review
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Surface>
      </div>

      {/* Bottom Section: Recent Activities + Upcoming Examinations + Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <Surface className="lg:col-span-5 p-4 sm:p-6">
          <SectionHeader
            title="Live System Activities"
            subtitle="Automated events across ERP modules"
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {erp.activities.slice(0, 5).map((act) => (
              <div key={act.id} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <span className="font-semibold text-[#14532D]">{act.category}</span>
                  <span className="tabular-nums">{act.timestamp}</span>
                </div>
                <div className="text-[13px] font-medium text-[#0F172A] mt-0.5">{act.title}</div>
                <div className="text-[12px] text-[#64748B] mt-0.5">{act.detail}</div>
              </div>
            ))}
          </div>
          {canAccessModule(currentUser.role, 'students') && erp.students[0] && (
            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-[12px]">
              <span className="text-[#64748B]">Quick Inspect Student 360°</span>
              <button
                type="button"
                onClick={() => onSelectStudent(erp.students[0].id)}
                className="text-[#14532D] font-semibold hover:underline cursor-pointer truncate"
              >
                {erp.students[0].name}
              </button>
            </div>
          )}
        </Surface>

        <Surface className="lg:col-span-3 p-4 sm:p-6">
          <SectionHeader
            title="Examinations"
            subtitle="Schedules & workflow"
            action={
              canAccessModule(currentUser.role, 'examinations') && (
                <button
                  type="button"
                  onClick={() => onNavigate('examinations')}
                  className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                >
                  Open
                </button>
              )
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {erp.exams.slice(0, 3).map((exam) => (
              <div key={exam.id} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-[13px] font-medium text-[#0F172A] leading-snug min-w-0">
                    {exam.examName}
                  </div>
                  <StatusLabel status={exam.workflowState ?? exam.status} />
                </div>
                <div className="text-[11.5px] text-[#64748B] tabular-nums mt-1">
                  {exam.stream} · {formatPortalDate(exam.startDate, calendarMode, language)}
                </div>
              </div>
            ))}
          </div>
        </Surface>

        <Surface className="lg:col-span-4 p-4 sm:p-6">
          <SectionHeader
            title="Notice Board"
            subtitle="Institutional circulars"
            action={
              canAccessModule(currentUser.role, 'notices') && (
                <button
                  type="button"
                  onClick={() => onNavigate('notices')}
                  className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                >
                  All Notices
                </button>
              )
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {erp.notices.slice(0, 3).map((notice) => (
              <article key={notice.id} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <span>{notice.audience}</span>
                  <span className="tabular-nums">
                    {formatPortalDate(notice.date, calendarMode, language)}
                  </span>
                </div>
                <h3 className="text-[13.5px] font-semibold text-[#0F172A] mt-1 leading-snug">
                  {notice.titleEnglish || notice.title}
                </h3>
                {notice.titleEnglish && notice.title && (
                  <p className="text-[12px] text-[#475569] font-bengali mt-0.5 line-clamp-1">
                    {notice.title}
                  </p>
                )}
              </article>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
