'use client';

import React, { useMemo, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { formatBDT } from '@/lib/data';
import { CalendarMode, formatPortalDate, UiLanguage } from '@/lib/calendar-utils';
import { useAccounting } from '@/lib/accounting-store';
import { useCmsData } from '@/lib/cms-store';
import { useErp } from '@/lib/erp-store';
import { PortalUserSession } from '@/lib/rbac';
import { AccountingVoucher, FinanceSectionId, ModuleId } from '@/lib/types';
import {
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatCard,
  StatusLabel,
  Surface,
} from '@/components/ui/Primitives';
import { VoucherPrintModal } from './VoucherPrintModal';

export function PrincipalDashboard({
  academicYear,
  currentUser,
  calendarMode,
  language,
  onNavigate,
  onSelectFinanceSection,
  onSelectStudent,
}: {
  academicYear: string;
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  language: UiLanguage;
  onNavigate: (id: ModuleId) => void;
  onSelectFinanceSection: (sec: FinanceSectionId) => void;
  onSelectStudent: (studentId: string) => void;
}) {
  const {
    state: erp,
    advanceExamWorkflow,
    advancePurchaseRequest,
  } = useErp();
  const {
    accounts,
    vouchers,
    invoices,
    fundSummaries,
    trialBalance,
    statements,
    approveVoucher,
  } = useAccounting();
  const { data: cmsData } = useCmsData();

  const [printVoucher, setPrintVoucher] = useState<AccountingVoucher | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const actor = useMemo(
    () => ({ actorName: currentUser.name, actorRole: currentUser.role }),
    [currentUser.name, currentUser.role]
  );

  // Student & Academic Metrics
  const totalStudents = erp.students.length;
  const activeStudents = erp.students.filter((s) => s.status === 'Active').length;
  const avgAttendanceRate = useMemo(() => {
    if (erp.students.length === 0) return 0;
    const sum = erp.students.reduce((acc, s) => acc + s.attendanceRate, 0);
    return Math.round((sum / erp.students.length) * 10) / 10;
  }, [erp.students]);

  const occupiedBeds = erp.hostelBeds.filter((b) => b.status === 'Occupied').length;
  const totalBeds = erp.hostelBeds.length;
  const staffPresentToday = erp.staffAttendance.filter(
    (a) => a.status === 'Present' || a.status === 'Late'
  ).length;

  // Finance Oversight Metrics (Read-only Checker)
  const cashBankBalance = useMemo(
    () =>
      accounts
        .filter((a) => a.parentGroup === 'Current Assets' || a.parentGroup === 'Bank Accounts')
        .reduce((s, a) => s + a.balance, 0),
    [accounts]
  );

  const restrictedFundsTotal = useMemo(
    () =>
      fundSummaries
        .filter((f) => f.restricted)
        .reduce((s, f) => s + f.availableBalance, 0),
    [fundSummaries]
  );

  const collectedTotal = useMemo(
    () => invoices.reduce((s, inv) => s + inv.paid, 0),
    [invoices]
  );

  const outstandingFeesTotal = useMemo(
    () => invoices.reduce((s, inv) => s + Math.max(0, inv.amount - inv.paid), 0),
    [invoices]
  );

  const overdueInvoicesCount = useMemo(
    () => invoices.filter((i) => i.status === 'Overdue' && i.amount > i.paid).length,
    [invoices]
  );

  // Executive Approval Queues
  const pendingVouchers = useMemo(
    () => vouchers.filter((v) => v.status === 'Pending'),
    [vouchers]
  );

  const examsAwaitingApproval = useMemo(
    () => erp.exams.filter((e) => e.workflowState === 'Verified'),
    [erp.exams]
  );

  const pendingPortalAdmissions = useMemo(
    () => erp.admissions.filter((a) => a.status === 'Pending' || a.status === 'Verified'),
    [erp.admissions]
  );

  const pendingWebAdmissions = useMemo(
    () => cmsData.publicApplications.filter((a) => a.status === 'Pending'),
    [cmsData.publicApplications]
  );

  const pendingAdmissionsCount = pendingPortalAdmissions.length + pendingWebAdmissions.length;

  const pendingPurchaseRequests = useMemo(
    () => erp.purchaseRequests.filter((p) => p.status === 'Pending'),
    [erp.purchaseRequests]
  );

  const pendingLeaveRequests = useMemo(
    () => erp.leaveRequests.filter((l) => l.status === 'Pending'),
    [erp.leaveRequests]
  );

  const openAffairsCases = useMemo(
    () => erp.studentAffairs.filter((a) => a.status === 'Open'),
    [erp.studentAffairs]
  );

  const totalActionItems =
    pendingVouchers.length +
    examsAwaitingApproval.length +
    pendingAdmissionsCount +
    pendingPurchaseRequests.length +
    pendingLeaveRequests.length +
    openAffairsCases.length;

  // Stream Enrollment Distribution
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

  const openTasks = useMemo(
    () => erp.tasks.filter((t) => t.status !== 'Completed'),
    [erp.tasks]
  );

  return (
    <div className="space-y-4 sm:space-y-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em] leading-snug">
            Principal&apos;s Office
          </h2>
          <p className="text-[12.5px] sm:text-[13px] text-[#64748B] mt-0.5 truncate">
            {academicYear} · {currentUser.name} · Institutional Oversight &amp; Approvals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SecondaryButton onClick={() => onNavigate('admissions')}>
            Admissions ({pendingAdmissionsCount})
          </SecondaryButton>
          <SecondaryButton onClick={() => onNavigate('reports')}>
            Institutional Reports
          </SecondaryButton>
          <PrimaryButton onClick={() => onSelectFinanceSection('overview')}>
            Financial Audit
          </PrimaryButton>
        </div>
      </div>

      {/* Period Lock Notice */}
      {erp.financialPeriodClosed && (
        <div className="px-3.5 sm:px-4 py-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-[12.5px] sm:text-[13px] text-[#92400E]">
          <div className="flex items-start sm:items-center gap-2 font-medium">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>
              Fiscal Period Closed — Voucher postings and approvals are paused until reopened in Settings &amp; Audit.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="text-[12.5px] font-semibold underline shrink-0 self-start sm:self-auto cursor-pointer"
          >
            Governance Settings
          </button>
        </div>
      )}

      {actionNotice && (
        <div className="px-3.5 sm:px-4 py-2.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg flex items-center justify-between gap-3 text-[12.5px] sm:text-[13px] text-[#14532D]">
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-[12px] font-medium underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4 Primary Executive KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('students')}
          className="text-left block w-full h-full rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          <StatCard
            title="Enrolled Students"
            value={`${activeStudents} / ${totalStudents}`}
            trend={`${avgAttendanceRate}% avg attendance · ${occupiedBeds}/${totalBeds} hostel beds`}
            tone="success"
          />
        </button>

        <button
          type="button"
          onClick={() => onSelectFinanceSection('reports')}
          className="text-left block w-full h-full rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          <StatCard
            title="YTD Net Surplus"
            value={formatBDT(statements.netSurplus)}
            trend={`Income ${formatBDT(statements.totalIncome)} · Exp ${formatBDT(statements.totalExpense)}`}
          />
        </button>

        <button
          type="button"
          onClick={() => onSelectFinanceSection('funds')}
          className="text-left block w-full h-full rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          <StatCard
            title="Treasury & Shariah Reserves"
            value={formatBDT(cashBankBalance)}
            trend={`${formatBDT(restrictedFundsTotal)} restricted Zakat & Lillah`}
          />
        </button>

        <button
          type="button"
          onClick={() =>
            pendingVouchers.length > 0
              ? onSelectFinanceSection('vouchers')
              : onNavigate('admissions')
          }
          className="text-left block w-full h-full rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          <StatCard
            title="Executive Action Queue"
            value={totalActionItems.toString()}
            trend={`${pendingVouchers.length} vouchers · ${examsAwaitingApproval.length} exams · ${pendingAdmissionsCount} admissions`}
            tone={totalActionItems > 0 ? 'warning' : 'neutral'}
          />
        </button>
      </div>

      {/* Middle Row: Executive Approval Center + Finance Checker Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <Surface className="lg:col-span-7 p-4 sm:p-6">
          <SectionHeader
            title="Executive Approval Center"
            subtitle="Pending vouchers, verified exam results, admissions, purchase requests, and leaves"
            action={
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Audit Log
              </button>
            }
          />

          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {totalActionItems === 0 ? (
              <p className="py-8 text-center text-[13px] text-[#64748B]">
                All executive approvals across finance, examinations, admissions, and HR are up to date.
              </p>
            ) : (
              <>
                {pendingVouchers.slice(0, 4).map((v) => (
                  <div
                    key={v.id}
                    className="py-3 first:pt-1 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#0F172A] truncate">
                        Voucher Approval · <span className="tabular-nums">{v.voucherNo}</span>
                      </div>
                      <div className="text-[12px] text-[#64748B] truncate tabular-nums">
                        {v.partyName} · {v.fundCategory} · {formatBDT(v.amount)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPrintVoucher(v)}
                        className="text-[12px] text-[#475569] hover:text-[#0F172A] hover:underline cursor-pointer"
                      >
                        Slip
                      </button>
                      {!erp.financialPeriodClosed && (
                        <button
                          type="button"
                          onClick={() => {
                            approveVoucher(v.id, currentUser.name);
                            setActionNotice(
                              `Voucher ${v.voucherNo} (${formatBDT(v.amount)}) approved and posted to General Ledger.`
                            );
                          }}
                          className="text-[12px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                        >
                          Approve &amp; Post
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectFinanceSection('vouchers')}
                        className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}

                {examsAwaitingApproval.map((exam) => (
                  <div
                    key={exam.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#0F172A] truncate">
                        Exam Result Approval · {exam.examName}
                      </div>
                      <div className="text-[12px] text-[#64748B] truncate">
                        {exam.stream} · Verified by Academic Office, ready for Principal approval
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StatusLabel status={exam.workflowState ?? 'Verified'} />
                      <button
                        type="button"
                        onClick={() => {
                          advanceExamWorkflow(exam.id, 'Approved', actor);
                          setActionNotice(`${exam.examName} approved for publication.`);
                        }}
                        className="text-[12px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                      >
                        Approve Result
                      </button>
                    </div>
                  </div>
                ))}

                {pendingPurchaseRequests.slice(0, 3).map((pr) => (
                  <div
                    key={pr.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#0F172A] truncate">
                        Purchase Request · <span className="tabular-nums">{pr.id}</span>
                      </div>
                      <div className="text-[12px] text-[#64748B] truncate tabular-nums">
                        {pr.itemName} (Qty {pr.quantity}) · {formatBDT(pr.estimatedCost)} · {pr.requestedBy}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          advancePurchaseRequest(pr.id, 'Approved', actor);
                          setActionNotice(`Purchase Request ${pr.id} approved.`);
                        }}
                        className="text-[12px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                      >
                        Approve PR
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('inventory')}
                        className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}

                {pendingAdmissionsCount > 0 && (
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#0F172A]">
                        Admission Applications Pending Decision
                      </div>
                      <div className="text-[12px] text-[#64748B] tabular-nums">
                        {pendingPortalAdmissions.length} internal &amp; {pendingWebAdmissions.length} online intake candidate(s)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('admissions')}
                      className="text-[12px] font-semibold text-[#14532D] hover:underline shrink-0 cursor-pointer"
                    >
                      Review Intake
                    </button>
                  </div>
                )}

                {pendingLeaveRequests.slice(0, 3).map((lr) => (
                  <div
                    key={lr.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#0F172A] truncate">
                        Leave Request · {lr.applicantName} ({lr.applicantType})
                      </div>
                      <div className="text-[12px] text-[#64748B] truncate tabular-nums">
                        {lr.fromDate} to {lr.toDate} · {lr.reason}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('leaves')}
                      className="text-[12px] font-medium text-[#14532D] hover:underline shrink-0 cursor-pointer"
                    >
                      Review
                    </button>
                  </div>
                ))}

                {openAffairsCases.length > 0 && (
                  <div className="py-3 last:pb-1 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#0F172A]">
                        Open Student Affairs &amp; Tarbiyah Cases ({openAffairsCases.length})
                      </div>
                      <div className="text-[12px] text-[#64748B] truncate">
                        Latest: {openAffairsCases[0]?.studentName} — {openAffairsCases[0]?.type}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('affairs')}
                      className="text-[12px] font-medium text-[#14532D] hover:underline shrink-0 cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </Surface>

        {/* Read-Only Finance & Accounts Checker Oversight */}
        <Surface className="lg:col-span-5 p-4 sm:p-6">
          <SectionHeader
            title="Accounts & Treasury Oversight"
            subtitle="Read-only Maker-Checker audit · Cashier entries restricted to Accounts Officer"
            action={
              <button
                type="button"
                onClick={() => onSelectFinanceSection('reports')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Statements
              </button>
            }
          />

          <div className="mt-4 space-y-5">
            <div className="px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md flex items-center justify-between gap-3 text-[12px]">
              <span className="flex items-center gap-1.5 text-[#475569] font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-[#14532D] shrink-0" aria-hidden="true" />
                {trialBalance.isBalanced
                  ? 'Double-entry Trial Balance balanced (DR = CR)'
                  : 'Trial Balance review required'}
              </span>
              <button
                type="button"
                onClick={() => onSelectFinanceSection('vouchers')}
                className="text-[#14532D] font-semibold hover:underline shrink-0 cursor-pointer"
              >
                Vouchers ({vouchers.length})
              </button>
            </div>

            <div className="divide-y divide-[#E2E8F0] text-[13px]">
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="text-[#64748B]">Fee Collected (Cycle)</span>
                <span className="tabular-nums font-semibold text-[#14532D]">
                  {formatBDT(collectedTotal)}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="text-[#64748B]">
                  Outstanding Receivables ({overdueInvoicesCount} overdue)
                </span>
                <span className="tabular-nums font-semibold text-[#0F172A]">
                  {formatBDT(outstandingFeesTotal)}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11.5px] font-semibold text-[#64748B]">
                  Segregated Fund Balances
                </span>
                <button
                  type="button"
                  onClick={() => onSelectFinanceSection('funds')}
                  className="text-[11.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                >
                  Fund Ledger
                </button>
              </div>
              <div className="divide-y divide-[#E2E8F0] text-[13px]">
                {fundSummaries.map((f) => (
                  <div key={f.fund} className="py-2 flex items-center justify-between gap-3">
                    <span className="text-[#0F172A] truncate">
                      {f.fund}
                      {f.restricted && (
                        <span className="text-[11px] text-[#64748B] ml-1.5">· Restricted</span>
                      )}
                    </span>
                    <span className="tabular-nums font-semibold text-[#14532D] shrink-0">
                      {formatBDT(f.availableBalance)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Surface>
      </div>

      {/* Bottom Row: Campus & Stream Summary + Shura Tasks + Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <Surface className="lg:col-span-5 p-4 sm:p-6">
          <SectionHeader
            title="Academic Streams & Campus Summary"
            subtitle={`Staff present today: ${staffPresentToday}/${erp.staff.length} · Hostel occupancy: ${occupiedBeds}/${totalBeds}`}
            action={
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Academics
              </button>
            }
          />
          <div className="mt-4 space-y-3">
            {streamCounts.map((stream) => {
              const pct = Math.round((stream.count / Math.max(1, totalStudents)) * 100);
              const barWidth = Math.max(8, Math.round((stream.count / maxStreamCount) * 100));
              return (
                <div key={stream.name} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                    <span className="font-medium text-[#0F172A] truncate">{stream.name}</span>
                    <span className="text-[12px] text-[#475569] tabular-nums shrink-0">
                      <strong className="text-[#0F172A]">{stream.count}</strong> ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#14532D] rounded-full"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {erp.students[0] && (
            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[12px]">
              <span className="text-[#64748B]">Inspect Student 360° Dossier</span>
              <button
                type="button"
                onClick={() => onSelectStudent(erp.students[0].id)}
                className="text-[#14532D] font-semibold hover:underline cursor-pointer"
              >
                {erp.students[0].name}
              </button>
            </div>
          )}
        </Surface>

        <Surface className="lg:col-span-4 p-4 sm:p-6">
          <SectionHeader
            title="Majlis-e-Shura & Action Items"
            subtitle="Delegated departmental tasks & council minutes"
            action={
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Tasks &amp; Meetings
              </button>
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {openTasks.length === 0 ? (
              <p className="py-6 text-[13px] text-[#64748B] text-center">
                No open departmental tasks.
              </p>
            ) : (
              openTasks.slice(0, 4).map((task) => (
                <div key={task.id} className="py-2.5 first:pt-1 last:pb-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[13px] font-medium text-[#0F172A] leading-snug min-w-0">
                      {task.title}
                    </div>
                    <StatusLabel status={task.priority === 'High' ? 'Overdue' : 'Scheduled'} label={task.priority} />
                  </div>
                  <div className="text-[11.5px] text-[#64748B] mt-0.5 tabular-nums">
                    {task.assignedTo} · Due {formatPortalDate(task.deadline, calendarMode, language)}
                  </div>
                </div>
              ))
            )}
          </div>
        </Surface>

        <Surface className="lg:col-span-3 p-4 sm:p-6">
          <SectionHeader
            title="Active Notices"
            subtitle="Institutional circulars"
            action={
              <button
                type="button"
                onClick={() => onNavigate('notices')}
                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                All Notices
              </button>
            }
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {erp.notices.slice(0, 3).map((notice) => (
              <article key={notice.id} className="py-2.5 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <span>{notice.audience}</span>
                  <span className="tabular-nums">
                    {formatPortalDate(notice.date, calendarMode, language)}
                  </span>
                </div>
                <h3 className="text-[13px] font-semibold text-[#0F172A] mt-1 leading-snug">
                  {notice.titleEnglish || notice.title}
                </h3>
              </article>
            ))}
          </div>
        </Surface>
      </div>

      <VoucherPrintModal
        voucher={printVoucher}
        accounts={accounts}
        onClose={() => setPrintVoucher(null)}
      />
    </div>
  );
}
