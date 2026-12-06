'use client';

import React, { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { formatBDT } from '@/lib/data';
import { useAccounting } from '@/lib/accounting-store';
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
import { VoucherPrintModal } from '../VoucherPrintModal';

export interface FeeCollectionPrefill {
  studentId: string;
  invoiceNo?: string;
  amount?: number;
}

export function AccountsOfficerDashboard({
  academicYear,
  currentUser,
  onNavigate,
  onSelectFinanceSection,
  onStartFeeCollection,
}: {
  academicYear: string;
  currentUser: PortalUserSession;
  onNavigate: (id: ModuleId) => void;
  onSelectFinanceSection: (sec: FinanceSectionId) => void;
  onStartFeeCollection?: (prefill: FeeCollectionPrefill) => void;
}) {
  const { state: erp } = useErp();
  const { accounts, vouchers, invoices, fundSummaries, trialBalance, statements } =
    useAccounting();
  const [printVoucher, setPrintVoucher] = useState<AccountingVoucher | null>(null);

  const liquidityAccounts = useMemo(
    () =>
      accounts.filter(
        (a) => a.parentGroup === 'Current Assets' || a.parentGroup === 'Bank Accounts'
      ),
    [accounts]
  );

  const cashBankBalance = useMemo(
    () => liquidityAccounts.reduce((s, a) => s + a.balance, 0),
    [liquidityAccounts]
  );

  const collectedTotal = useMemo(
    () => invoices.reduce((s, inv) => s + inv.paid, 0),
    [invoices]
  );

  const outstandingReceivables = useMemo(
    () => invoices.reduce((s, inv) => s + Math.max(0, inv.amount - inv.paid), 0),
    [invoices]
  );

  const paidInvoicesCount = useMemo(
    () => invoices.filter((i) => i.status === 'Paid').length,
    [invoices]
  );

  const unpaidQueue = useMemo(() => {
    const priority: Record<string, number> = { Overdue: 0, Partial: 1, Pending: 2 };
    return invoices
      .filter((inv) => inv.amount > inv.paid)
      .slice()
      .sort(
        (a, b) =>
          (priority[a.status] ?? 9) - (priority[b.status] ?? 9) ||
          a.dueDate.localeCompare(b.dueDate)
      );
  }, [invoices]);

  const overdueCount = useMemo(
    () => unpaidQueue.filter((i) => i.status === 'Overdue').length,
    [unpaidQueue]
  );

  const pendingVouchersCount = useMemo(
    () => vouchers.filter((v) => v.status === 'Pending').length,
    [vouchers]
  );

  const pendingPayroll = useMemo(
    () => erp.staff.filter((s) => s.payrollStatus === 'Pending'),
    [erp.staff]
  );

  const pendingPayrollAmount = useMemo(
    () =>
      pendingPayroll.reduce(
        (sum, st) => sum + (st.basicSalary + st.allowances - st.deductions),
        0
      ),
    [pendingPayroll]
  );

  const handleCollectClick = (studentId: string, invoiceNo: string, dueAmount: number) => {
    if (onStartFeeCollection) {
      onStartFeeCollection({ studentId, invoiceNo, amount: dueAmount });
    } else {
      onSelectFinanceSection('fees');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em] leading-snug">
            Accounts &amp; Treasury Workspace
          </h2>
          <p className="text-[12.5px] sm:text-[13px] text-[#64748B] mt-0.5 truncate">
            {academicYear} · {currentUser.department ?? 'Finance & Accounts'} ·{' '}
            {trialBalance.isBalanced
              ? 'Trial Balance Balanced (DR = CR)'
              : 'Trial Balance Review Needed'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <SecondaryButton onClick={() => onSelectFinanceSection('vouchers')}>
            Voucher Register
          </SecondaryButton>
          <PrimaryButton onClick={() => onSelectFinanceSection('fees')}>
            Collect Student Fee
          </PrimaryButton>
        </div>
      </div>

      {/* Period Lock Notice */}
      {erp.financialPeriodClosed && (
        <div className="px-3.5 sm:px-4 py-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-[12.5px] sm:text-[13px] text-[#92400E]">
          <div className="flex items-start sm:items-center gap-2 font-medium">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              Fiscal Period Closed — New voucher postings, fee collections, and payroll disbursements are temporarily locked.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectFinanceSection('reports')}
            className="text-[12.5px] font-semibold underline shrink-0 self-start sm:self-auto cursor-pointer"
          >
            View Statements
          </button>
        </div>
      )}

      {/* 4 Financial KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onSelectFinanceSection('cashbank')}
          className="text-left block w-full h-full rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          <StatCard
            title="Cash & Bank Position"
            value={formatBDT(cashBankBalance)}
            trend={`Across ${liquidityAccounts.length} liquid accounts`}
            tone="success"
          />
        </button>

        <button
          type="button"
          onClick={() => onSelectFinanceSection('fees')}
          className="text-left block w-full h-full rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          <StatCard
            title="Fee Collected (Cycle)"
            value={formatBDT(collectedTotal)}
            trend={`${paidInvoicesCount} of ${invoices.length} invoices settled`}
          />
        </button>

        <button
          type="button"
          onClick={() => onSelectFinanceSection('fees')}
          className="text-left block w-full h-full rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          <StatCard
            title="Outstanding Receivables"
            value={formatBDT(outstandingReceivables)}
            trend={
              overdueCount > 0
                ? `${overdueCount} overdue · ${unpaidQueue.length} open invoices`
                : `${unpaidQueue.length} open invoices`
            }
            tone={overdueCount > 0 ? 'warning' : 'neutral'}
          />
        </button>

        <button
          type="button"
          onClick={() => onSelectFinanceSection('expenses')}
          className="text-left block w-full h-full rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          <StatCard
            title="YTD Institutional Expenses"
            value={formatBDT(statements.totalExpense)}
            trend={`${pendingVouchersCount} pending vouchers · ${pendingPayroll.length} payroll due`}
            tone={pendingVouchersCount > 0 ? 'info' : 'neutral'}
          />
        </button>
      </div>

      {/* Middle Row: Fee Collection Queue + Treasury & Shariah Funds */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <Surface className="lg:col-span-7 p-4 sm:p-6">
          <SectionHeader
            title="Student Fee Collection Queue"
            subtitle="Overdue, partial, and pending invoices ready for counter receipt"
            action={
              <button
                type="button"
                onClick={() => onSelectFinanceSection('fees')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Open Fee Counter
              </button>
            }
          />

          <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            {unpaidQueue.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-[#64748B]">
                All active student fee invoices are settled.
              </p>
            ) : (
              <table className="w-full text-left border-collapse min-w-[480px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2 pr-3 font-medium">Invoice &amp; Due</th>
                    <th className="py-2 pr-3 font-medium">Student</th>
                    <th className="py-2 pr-3 font-medium text-right">Due Balance</th>
                    <th className="py-2 pr-3 font-medium text-right">Status</th>
                    <th className="py-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {unpaidQueue.slice(0, 6).map((inv) => {
                    const due = Math.max(0, inv.amount - inv.paid);
                    return (
                      <tr key={inv.invoiceNo} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <div className="font-medium text-[#0F172A] tabular-nums">
                            {inv.invoiceNo}
                          </div>
                          <div className="text-[11px] text-[#64748B] tabular-nums">
                            Due {inv.dueDate}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 min-w-0">
                          <div className="font-medium text-[#0F172A] truncate">
                            {inv.studentName}
                          </div>
                          <div className="text-[11px] text-[#64748B] truncate">
                            {inv.category}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 text-right tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                          {formatBDT(due)}
                        </td>
                        <td className="py-2.5 pr-3 text-right">
                          <StatusLabel status={inv.status} />
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleCollectClick(inv.studentId, inv.invoiceNo, due)}
                            className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Collect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Surface>

        <Surface className="lg:col-span-5 p-4 sm:p-6">
          <SectionHeader
            title="Cash, Bank & Fund Balances"
            subtitle="Liquid treasury accounts and Shariah fund reserves"
            action={
              <button
                type="button"
                onClick={() => onSelectFinanceSection('funds')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                Shariah Funds
              </button>
            }
          />

          <div className="mt-4 space-y-5">
            <div>
              <div className="text-[11.5px] font-semibold text-[#64748B] mb-2">
                Liquid Accounts
              </div>
              <div className="divide-y divide-[#E2E8F0] text-[13px]">
                {liquidityAccounts.map((acc) => (
                  <div key={acc.code} className="py-2 flex items-center justify-between gap-3">
                    <span className="text-[#0F172A] truncate">
                      <span className="tabular-nums text-[#64748B] mr-2">{acc.code}</span>
                      {acc.name}
                    </span>
                    <span className="tabular-nums font-semibold text-[#0F172A] shrink-0">
                      {formatBDT(acc.balance)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0]">
              <div className="text-[11.5px] font-semibold text-[#64748B] mb-2">
                Segregated Funds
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

      {/* Bottom Row: Recent Vouchers + Quick Treasury Actions & Payroll */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <Surface className="lg:col-span-7 p-4 sm:p-6">
          <SectionHeader
            title="Recent Institutional Vouchers"
            subtitle="Latest accounting entries across receipts, expenses, and payroll"
            action={
              <button
                type="button"
                onClick={() => onSelectFinanceSection('vouchers')}
                className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
              >
                All Vouchers ({vouchers.length})
              </button>
            }
          />

          <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[480px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2 pr-3 font-medium">Voucher</th>
                  <th className="py-2 pr-3 font-medium">Party &amp; Fund</th>
                  <th className="py-2 pr-3 font-medium text-right">Amount</th>
                  <th className="py-2 pr-3 font-medium text-right">Status</th>
                  <th className="py-2 font-medium text-right">Slip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {vouchers.slice(0, 5).map((v) => (
                  <tr key={v.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <div className="font-medium text-[#0F172A] tabular-nums">
                        {v.voucherNo}
                      </div>
                      <div className="text-[11px] text-[#64748B] tabular-nums">{v.date}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-[#0F172A] truncate">{v.partyName}</div>
                      <div className="text-[11px] text-[#64748B]">{v.fundCategory}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                      {formatBDT(v.amount)}
                    </td>
                    <td className="py-2.5 pr-3 text-right">
                      <StatusLabel status={v.status} />
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setPrintVoucher(v)}
                        className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Surface>

        <Surface className="lg:col-span-5 p-4 sm:p-6">
          <SectionHeader
            title="Treasury Shortcuts & Payroll"
            subtitle="Direct jump to daily accounting operations"
          />

          <div className="mt-4 space-y-4">
            {pendingPayroll.length > 0 && (
              <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-md flex items-center justify-between gap-3">
                <div>
                  <div className="text-[13px] font-semibold text-[#92400E]">
                    {pendingPayroll.length} Staff Salaries Pending
                  </div>
                  <div className="text-[11.5px] text-[#92400E] tabular-nums mt-0.5">
                    Total net payable: {formatBDT(pendingPayrollAmount)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectFinanceSection('cashbank')}
                  className="text-[12.5px] font-semibold text-[#14532D] hover:underline shrink-0 cursor-pointer"
                >
                  Disburse SV
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Vouchers & Entries', sub: 'RV, PV, CV, JV, ZV', onClick: () => onSelectFinanceSection('vouchers') },
                { label: 'Expenses & Payables', sub: 'Bills & maintenance', onClick: () => onSelectFinanceSection('expenses') },
                { label: 'Chart of Accounts', sub: 'General ledger', onClick: () => onSelectFinanceSection('ledger') },
                { label: 'Cash & Payroll', sub: 'Treasury & SV slips', onClick: () => onSelectFinanceSection('cashbank') },
                { label: 'Financial Statements', sub: 'Trial balance & P&L', onClick: () => onSelectFinanceSection('reports') },
                { label: 'Export CSV Center', sub: 'Fee & trial reports', onClick: () => onNavigate('reports') },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="text-left p-3 border border-[#E2E8F0] rounded-md hover:border-[#14532D] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <div className="text-[13px] font-semibold text-[#0F172A] truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-0.5 truncate">{item.sub}</div>
                </button>
              ))}
            </div>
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
