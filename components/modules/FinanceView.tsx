'use client';

import React, { useMemo, useState } from 'react';
import {
  Download,
  FileText,
  Lock,
  Plus,
  Receipt,
  Search,
  Wallet,
} from 'lucide-react';
import { FINANCE_SECTIONS, VOUCHER_TYPE_META, formatBDT } from '@/lib/data';
import { downloadCsv, useAccounting } from '@/lib/accounting-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import {
  AccountingVoucher,
  FinanceSectionId,
  FundCategory,
  InvoiceRecord,
  PaymentMode,
  StaffMember,
  Student,
  VoucherStatus,
  VoucherType,
} from '@/lib/types';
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
import { VoucherPrintModal } from './VoucherPrintModal';
import { VoucherFormModal } from './finance/VoucherFormModal';
import {
  FinanceCashBankPayrollSection,
  FinanceLedgerSection,
} from './finance/FinanceLedgerCashSection';
import { FinanceReportsSection } from './finance/FinanceReportsSection';
import { FeeCollectionPrefill } from './finance/AccountsOfficerDashboard';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDefaultMonthDue(): { monthLabel: string; dueDate: string } {
  const now = new Date();
  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const due = new Date(now.getFullYear(), now.getMonth(), Math.min(28, now.getDate() + 10));
  return { monthLabel, dueDate: due.toISOString().slice(0, 10) };
}

/* ============================================================================
   KEYED FEE COLLECTION FORM (No useEffect state sync needed)
   ============================================================================ */
function FeeCollectionForm({
  students,
  invoices,
  prefill,
  isPeriodLocked,
  onClearPrefill,
  onCollect,
  onPrint,
}: {
  students: Student[];
  invoices: InvoiceRecord[];
  prefill?: FeeCollectionPrefill | null;
  isPeriodLocked: boolean;
  onClearPrefill?: () => void;
  onCollect: (input: {
    student: Student;
    invoiceNo?: string;
    amount: number;
    paymentMode: PaymentMode;
    date: string;
    narrationEn?: string;
  }) => AccountingVoucher;
  onPrint: (voucher: AccountingVoucher) => void;
}) {
  const initialStudentId = prefill?.studentId ?? students[0]?.id ?? 'MS-2026-0102';
  const initialUnpaid = invoices.filter(
    (inv) => inv.studentId === initialStudentId && inv.paid < inv.amount
  );
  const initialInvoiceNo = prefill?.invoiceNo ?? initialUnpaid[0]?.invoiceNo ?? '';
  const initialAmount = prefill?.amount
    ? String(prefill.amount)
    : initialUnpaid[0]
      ? String(initialUnpaid[0].amount - initialUnpaid[0].paid)
      : '3500';

  const [feeStudentId, setFeeStudentId] = useState(initialStudentId);
  const [feeInvoiceNo, setFeeInvoiceNo] = useState(initialInvoiceNo);
  const [feeAmount, setFeeAmount] = useState(initialAmount);
  const [feeMode, setFeeMode] = useState<PaymentMode>('Cash');
  const [feeDate, setFeeDate] = useState(getTodayIso);
  const [feeRemarks, setFeeRemarks] = useState('');
  const [lastIssuedFeeVoucher, setLastIssuedFeeVoucher] = useState<AccountingVoucher | null>(
    null
  );
  const [formError, setFormError] = useState('');

  const studentUnpaidInvoices = useMemo(
    () => invoices.filter((inv) => inv.studentId === feeStudentId && inv.paid < inv.amount),
    [invoices, feeStudentId]
  );

  const handleStudentChange = (nextId: string) => {
    setFeeStudentId(nextId);
    setFormError('');
    const nextUnpaid = invoices.filter(
      (inv) => inv.studentId === nextId && inv.paid < inv.amount
    );
    if (nextUnpaid.length > 0) {
      setFeeInvoiceNo(nextUnpaid[0].invoiceNo);
      setFeeAmount(String(nextUnpaid[0].amount - nextUnpaid[0].paid));
    } else {
      setFeeInvoiceNo('');
      const st = students.find((s) => s.id === nextId);
      setFeeAmount(st?.hostelResident ? '7000' : '3500');
    }
    if (onClearPrefill) onClearPrefill();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (isPeriodLocked) {
      setFormError('Fiscal period is locked. Fee collection is disabled.');
      return;
    }
    const stu = students.find((s) => s.id === feeStudentId);
    const amt = Number(feeAmount);
    if (!stu) {
      setFormError('Please select a valid student.');
      return;
    }
    if (!amt || amt <= 0) {
      setFormError('Please enter a valid positive fee amount.');
      return;
    }

    const voucher = onCollect({
      student: stu,
      invoiceNo: feeInvoiceNo || undefined,
      amount: amt,
      paymentMode: feeMode,
      date: feeDate,
      narrationEn: feeRemarks || undefined,
    });
    setLastIssuedFeeVoucher(voucher);
    setFeeRemarks('');
    setFeeInvoiceNo('');
    if (onClearPrefill) onClearPrefill();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="lg:col-span-5 border border-[#E2E8F0] rounded-lg p-4 sm:p-5 space-y-4 bg-[#F8FAFC]"
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
        <h3 className="text-[14px] font-semibold text-[#0F172A]">
          Collect Student Fee &amp; Issue Slip
        </h3>
        {prefill && (
          <span className="text-[11px] font-medium text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] px-2 py-0.5 rounded-[4px]">
            Invoice Pre-filled
          </span>
        )}
      </div>

      <FormField label="Select Student" required>
        <select
          value={feeStudentId}
          onChange={(e) => handleStudentChange(e.target.value)}
          className={inputClassName}
        >
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id} — {s.name} ({s.stream})
            </option>
          ))}
        </select>
      </FormField>

      {studentUnpaidInvoices.length > 0 && (
        <FormField label="Apply to Pending Invoice">
          <select
            value={feeInvoiceNo}
            onChange={(e) => {
              const invNo = e.target.value;
              setFeeInvoiceNo(invNo);
              const match = studentUnpaidInvoices.find((i) => i.invoiceNo === invNo);
              if (match) setFeeAmount(String(match.amount - match.paid));
            }}
            className={inputClassName}
          >
            <option value="">Auto-apply to earliest unpaid invoice</option>
            {studentUnpaidInvoices.map((inv) => (
              <option key={inv.invoiceNo} value={inv.invoiceNo}>
                {inv.invoiceNo} — Due {formatBDT(inv.amount - inv.paid)} ({inv.status})
              </option>
            ))}
          </select>
        </FormField>
      )}

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Amount (BDT)" required>
          <input
            type="number"
            required
            min={1}
            value={feeAmount}
            onChange={(e) => setFeeAmount(e.target.value)}
            className={`${inputClassName} tabular-nums`}
          />
        </FormField>
        <FormField label="Collection Date" required>
          <input
            type="date"
            required
            value={feeDate}
            onChange={(e) => setFeeDate(e.target.value)}
            className={`${inputClassName} tabular-nums`}
          />
        </FormField>
      </div>

      <FormField label="Payment Account / Mode" required>
        <select
          value={feeMode}
          onChange={(e) => setFeeMode(e.target.value as PaymentMode)}
          className={inputClassName}
        >
          <option value="Cash">Cash (1101 — Uttara Counter)</option>
          <option value="Islami Bank">Islami Bank (1102 — Main A/C)</option>
          <option value="Al-Arafah Bank">Al-Arafah Bank (1103 — Hostel A/C)</option>
          <option value="bKash">bKash Merchant (1104)</option>
          <option value="Nagad">Nagad Merchant (1104)</option>
        </select>
      </FormField>

      <FormField label="Remarks / Month Note">
        <input
          type="text"
          value={feeRemarks}
          onChange={(e) => setFeeRemarks(e.target.value)}
          placeholder="e.g., Monthly Tuition & Darul Iqamah Fee"
          className={inputClassName}
        />
      </FormField>

      {formError && (
        <div className="text-[12px] text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-md">
          {formError}
        </div>
      )}

      {lastIssuedFeeVoucher && (
        <div className="p-3 bg-white border border-[#BBF7D0] rounded-md flex items-center justify-between gap-2 text-[12.5px]">
          <span className="text-[#14532D] font-medium tabular-nums">
            Issued {lastIssuedFeeVoucher.voucherNo} ({formatBDT(lastIssuedFeeVoucher.amount)})
          </span>
          <button
            type="button"
            onClick={() => onPrint(lastIssuedFeeVoucher)}
            className="font-semibold text-[#14532D] hover:underline cursor-pointer whitespace-nowrap"
          >
            Print Slip
          </button>
        </div>
      )}

      <PrimaryButton type="submit" disabled={isPeriodLocked} className="w-full">
        Collect Fee &amp; Post Official Receipt
      </PrimaryButton>
    </form>
  );
}

/* ============================================================================
   MAIN FINANCE VIEW
   ============================================================================ */
export function FinanceView({
  activeSection,
  onSelectSection,
  students,
  staff,
  onMarkStaffPaid,
  currentUser,
  isPeriodLocked = false,
  feePrefill,
  onClearFeePrefill,
}: {
  activeSection: FinanceSectionId;
  onSelectSection: (section: FinanceSectionId) => void;
  students: Student[];
  staff: StaffMember[];
  onMarkStaffPaid: (staffId: string) => void;
  currentUser?: PortalUserSession;
  isPeriodLocked?: boolean;
  feePrefill?: FeeCollectionPrefill | null;
  onClearFeePrefill?: () => void;
}) {
  const {
    accounts,
    vouchers,
    invoices,
    trialBalance,
    fundSummaries,
    statements,
    createVoucher,
    approveVoucher,
    cancelVoucher,
    collectStudentFee,
    generateMonthlyInvoices,
    addAccountHead,
    disburseStaffPayroll,
    resetAccountingDefaults,
  } = useAccounting();

  const canPostOrApprove = currentUser
    ? hasPermission(currentUser.role, 'finance', 'APPROVE') ||
      hasPermission(currentUser.role, 'finance', 'POST')
    : true;
  const canCreateFinance = currentUser
    ? hasPermission(currentUser.role, 'finance', 'CREATE')
    : true;
  const canExportFinance = currentUser
    ? hasPermission(currentUser.role, 'finance', 'EXPORT')
    : true;

  // Print Preview Modal
  const [printVoucher, setPrintVoucher] = useState<AccountingVoucher | null>(null);

  // Voucher Creation Modal state
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [voucherPresetType, setVoucherPresetType] = useState<VoucherType>('RV');
  const [voucherPresetZvMode, setVoucherPresetZvMode] = useState<'Inflow' | 'Outflow'>('Inflow');
  const [voucherPresetFund, setVoucherPresetFund] = useState<FundCategory | undefined>(undefined);
  const [voucherModalSeq, setVoucherModalSeq] = useState(0);

  // 2-step void confirmation state
  const [confirmVoidId, setConfirmVoidId] = useState<string | null>(null);

  const openNewVoucherModal = (
    type: VoucherType,
    zvMode: 'Inflow' | 'Outflow' = 'Inflow',
    fund?: FundCategory
  ) => {
    setVoucherPresetType(type);
    setVoucherPresetZvMode(zvMode);
    setVoucherPresetFund(fund);
    setVoucherModalSeq((n) => n + 1);
    setVoucherModalOpen(true);
  };

  // Vouchers & Entries filters
  const [voucherSearch, setVoucherSearch] = useState('');
  const [voucherTypeFilter, setVoucherTypeFilter] = useState<'All' | VoucherType>('All');
  const [voucherFundFilter, setVoucherFundFilter] = useState<'All' | FundCategory>('All');
  const [voucherStatusFilter, setVoucherStatusFilter] = useState<'All' | VoucherStatus>('All');

  // Fee Billing filters & inline prefill from Invoice table
  const [localFeePrefill, setLocalFeePrefill] = useState<FeeCollectionPrefill | null>(null);
  const [localPrefillSeq, setLocalPrefillSeq] = useState(0);
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<
    'All' | InvoiceRecord['status']
  >('All');
  const [receiptSearch, setReceiptSearch] = useState('');

  const activePrefill = localFeePrefill ?? feePrefill ?? null;
  const feeFormKey = activePrefill
    ? `${activePrefill.studentId}-${activePrefill.invoiceNo ?? 'auto'}-${localPrefillSeq}`
    : 'default-fee-form';

  // Batch Invoice Modal
  const defaultBatch = getDefaultMonthDue();
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchMonthLabel, setBatchMonthLabel] = useState(defaultBatch.monthLabel);
  const [batchDueDate, setBatchDueDate] = useState(defaultBatch.dueDate);
  const [batchDayTuition, setBatchDayTuition] = useState('3500');
  const [batchHostelFee, setBatchHostelFee] = useState('3500');
  const [batchMessage, setBatchMessage] = useState('');

  // Funds filter
  const [selectedFundFilter, setSelectedFundFilter] = useState<'All' | FundCategory>('All');

  // Expenses filter
  const [expenseSearch, setExpenseSearch] = useState('');
  const [expenseFundFilter, setExpenseFundFilter] = useState<'All' | FundCategory>('All');
  const [expenseStatusFilter, setExpenseStatusFilter] = useState<'All' | VoucherStatus>('All');

  // Derived Totals
  const liquidCashBank = useMemo(
    () =>
      accounts
        .filter((a) => a.parentGroup === 'Current Assets' || a.parentGroup === 'Bank Accounts')
        .reduce((s, a) => s + a.balance, 0),
    [accounts]
  );

  const restrictedZakatLillahTotal = useMemo(
    () =>
      fundSummaries
        .filter((f) => f.fund === 'Zakat Fund' || f.fund === 'Lillah Boarding Fund')
        .reduce((s, f) => s + f.availableBalance, 0),
    [fundSummaries]
  );

  const outstandingInvoicesAmount = useMemo(
    () => invoices.reduce((s, inv) => s + Math.max(0, inv.amount - inv.paid), 0),
    [invoices]
  );

  const accountNameByCode = useMemo(
    () => new Map(accounts.map((a) => [a.code, `${a.code} — ${a.name}`])),
    [accounts]
  );

  const filteredVouchers = useMemo(() => {
    const q = voucherSearch.trim().toLowerCase();
    return vouchers.filter((v) => {
      if (voucherTypeFilter !== 'All' && v.voucherType !== voucherTypeFilter) return false;
      if (voucherFundFilter !== 'All' && v.fundCategory !== voucherFundFilter) return false;
      if (voucherStatusFilter !== 'All' && v.status !== voucherStatusFilter) return false;
      if (!q) return true;
      return (
        v.voucherNo.toLowerCase().includes(q) ||
        v.partyName.toLowerCase().includes(q) ||
        v.narrationEn.toLowerCase().includes(q) ||
        (v.referenceId ?? '').toLowerCase().includes(q)
      );
    });
  }, [vouchers, voucherSearch, voucherTypeFilter, voucherFundFilter, voucherStatusFilter]);

  const filteredVouchersAmount = useMemo(
    () =>
      filteredVouchers
        .filter((v) => v.status !== 'Cancelled')
        .reduce((s, v) => s + v.amount, 0),
    [filteredVouchers]
  );

  const feeReceipts = useMemo(() => {
    const q = receiptSearch.trim().toLowerCase();
    return vouchers.filter((v) => {
      if (v.voucherType !== 'FR') return false;
      if (!q) return true;
      return (
        v.voucherNo.toLowerCase().includes(q) ||
        v.partyName.toLowerCase().includes(q) ||
        v.paymentMode.toLowerCase().includes(q)
      );
    });
  }, [vouchers, receiptSearch]);

  const filteredInvoices = useMemo(() => {
    const q = invoiceSearch.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (invoiceStatusFilter !== 'All' && inv.status !== invoiceStatusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNo.toLowerCase().includes(q) ||
        inv.studentName.toLowerCase().includes(q) ||
        inv.studentId.toLowerCase().includes(q) ||
        inv.category.toLowerCase().includes(q)
      );
    });
  }, [invoices, invoiceSearch, invoiceStatusFilter]);

  const allExpenseVouchers = useMemo(
    () => vouchers.filter((v) => v.voucherType === 'PV'),
    [vouchers]
  );

  const filteredExpenses = useMemo(() => {
    const q = expenseSearch.trim().toLowerCase();
    return allExpenseVouchers.filter((v) => {
      if (expenseFundFilter !== 'All' && v.fundCategory !== expenseFundFilter) return false;
      if (expenseStatusFilter !== 'All' && v.status !== expenseStatusFilter) return false;
      if (!q) return true;
      return (
        v.voucherNo.toLowerCase().includes(q) ||
        v.partyName.toLowerCase().includes(q) ||
        v.narrationEn.toLowerCase().includes(q)
      );
    });
  }, [allExpenseVouchers, expenseSearch, expenseFundFilter, expenseStatusFilter]);

  const fundVouchers = useMemo(() => {
    return vouchers.filter((v) => {
      if (selectedFundFilter !== 'All') return v.fundCategory === selectedFundFilter;
      return v.fundCategory !== 'General Fund' || v.voucherType === 'ZV';
    });
  }, [vouchers, selectedFundFilter]);

  const handleBatchInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPeriodLocked) return;
    const createdCount = generateMonthlyInvoices({
      students,
      monthLabel: batchMonthLabel.trim() || defaultBatch.monthLabel,
      dueDate: batchDueDate,
      dayScholarAmount: Number(batchDayTuition) || 3500,
      hostelBoardingAmount: Number(batchHostelFee) || 3500,
    });
    setBatchMessage(
      createdCount > 0
        ? `Generated ${createdCount} new student fee invoices for ${batchMonthLabel}.`
        : `All active students already have invoices billed for ${batchMonthLabel}.`
    );
    setBatchModalOpen(false);
  };

  const handleDisburseSalary = (staffMember: StaffMember, paymentMode: PaymentMode) => {
    if (isPeriodLocked) return;
    const voucher = disburseStaffPayroll({
      staffMember,
      paymentMode,
      date: getTodayIso(),
      preparedBy: currentUser?.name,
    });
    onMarkStaffPaid(staffMember.id);
    setPrintVoucher(voucher);
  };

  const handleExportVouchersCsv = () => {
    downloadCsv(
      'mahadush-shaikh-idris-vouchers.csv',
      [
        'Voucher No',
        'Date',
        'Type',
        'Fund Category',
        'Party',
        'Mode',
        'Debit A/C',
        'Credit A/C',
        'Amount (BDT)',
        'Status',
        'Prepared By',
        'Narration',
      ],
      filteredVouchers.map((v) => [
        v.voucherNo,
        v.date,
        v.voucherType,
        v.fundCategory,
        v.partyName,
        v.paymentMode,
        v.debitAccountCode,
        v.creditAccountCode,
        v.amount,
        v.status,
        v.preparedBy,
        v.narrationEn,
      ])
    );
  };

  const handleExportInvoicesCsv = () => {
    downloadCsv(
      'mahadush-shaikh-idris-fee-invoices.csv',
      ['Invoice No', 'Student ID', 'Student Name', 'Stream', 'Category', 'Due Date', 'Billed', 'Paid', 'Balance', 'Status'],
      filteredInvoices.map((inv) => [
        inv.invoiceNo,
        inv.studentId,
        inv.studentName,
        inv.stream,
        inv.category,
        inv.dueDate,
        inv.amount,
        inv.paid,
        Math.max(0, inv.amount - inv.paid),
        inv.status,
      ])
    );
  };

  const handleExportFundLedgerCsv = () => {
    downloadCsv(
      'mahadush-shaikh-idris-shariah-funds.csv',
      ['Voucher No', 'Date', 'Fund Category', 'Party', 'Direction', 'Mode', 'Amount (BDT)', 'Status', 'Narration'],
      fundVouchers.map((v) => [
        v.voucherNo,
        v.date,
        v.fundCategory,
        v.partyName,
        v.flowDirection ?? '',
        v.paymentMode,
        v.amount,
        v.status,
        v.narrationEn,
      ])
    );
  };

  const handleExportExpensesCsv = () => {
    downloadCsv(
      'mahadush-shaikh-idris-expenses.csv',
      ['Voucher No', 'Date', 'Payee', 'Expense Head', 'Fund', 'Mode', 'Amount (BDT)', 'Status', 'Narration'],
      filteredExpenses.map((e) => [
        e.voucherNo,
        e.date,
        e.partyName,
        accountNameByCode.get(e.debitAccountCode) ?? e.debitAccountCode,
        e.fundCategory,
        e.paymentMode,
        e.amount,
        e.status,
        e.narrationEn,
      ])
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Compact Finance Section Navigation Strip */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg px-2.5 sm:px-3 py-2 flex items-center gap-1 overflow-x-auto">
        {FINANCE_SECTIONS.map((sec) => {
          const active = sec.id === activeSection;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              className={`px-3 py-1.5 text-[12.5px] rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#14532D] text-white font-medium'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Period Lock Notice */}
      {isPeriodLocked && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3 flex items-center gap-3 text-[13px] text-[#92400E]">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Financial Period Lock is active. Creating, posting, voiding, or disbursing entries is
            paused until unlocked in System Settings.
          </span>
        </div>
      )}

      {/* Principal Checker Audit Notice (Maker-Checker Separation) */}
      {currentUser?.role === 'Principal' && (
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#475569]">
          <span>
            <strong className="text-[#0F172A]">Principal Audit &amp; Approval Mode:</strong>{' '}
            Full visibility into ledgers, Shariah funds, fee records, and statements with voucher Approve/Void authority. Cashier entries, fee collection, and disbursements remain restricted to Accounts Officer.
          </span>
        </div>
      )}

      {/* 1. FINANCIAL OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              title="YTD Operating Revenue & Grants"
              value={formatBDT(statements.totalIncome)}
              trend="Tuition, boarding, Sadaqah & Zakat"
            />
            <StatCard
              title="YTD Institutional Expenses"
              value={formatBDT(statements.totalExpense)}
              trend="Payroll, mess, utilities & grants"
            />
            <StatCard
              title="Cash & Islamic Bank Position"
              value={formatBDT(liquidCashBank)}
              trend="Reconciled across 4 liquid accounts"
              tone="success"
            />
            <StatCard
              title="Restricted Zakat & Lillah Reserve"
              value={formatBDT(restrictedZakatLillahTotal)}
              trend="Segregated Shariah trust funds"
            />
          </div>

          <Surface className="p-4 sm:p-6">
            <SectionHeader
              title={canCreateFinance ? 'Treasury Operations & Quick Vouchers' : 'Treasury & Fund Oversight'}
              subtitle={`Double-entry equilibrium: ${
                trialBalance.isBalanced ? 'Balanced (DR = CR)' : 'Attention Needed'
              } · ${vouchers.filter((v) => v.status === 'Pending').length} vouchers awaiting approval`}
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <SecondaryButton onClick={() => onSelectSection('reports')}>
                    Trial Balance
                  </SecondaryButton>
                  {canCreateFinance && (
                    <PrimaryButton
                      disabled={isPeriodLocked}
                      onClick={() => openNewVoucherModal('RV')}
                    >
                      <Plus className="w-4 h-4 mr-1.5 inline" />
                      Issue New Voucher
                    </PrimaryButton>
                  )}
                </div>
              }
            />

            {/* Quick Madrasa Voucher Launchers (Maker only) */}
            {canCreateFinance && (
              <div className="mt-5 grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
                {[
                  {
                    label: 'Receipt Voucher (RV)',
                    sub: 'Cash / Bank Inflow',
                    action: () => openNewVoucherModal('RV'),
                  },
                  {
                    label: 'Payment Voucher (PV)',
                    sub: 'Vendor / Mess / Utility',
                    action: () => openNewVoucherModal('PV'),
                  },
                  {
                    label: 'Contra Transfer (CV)',
                    sub: 'Cash / Bank Transfer',
                    action: () => openNewVoucherModal('CV'),
                  },
                  {
                    label: 'Zakat / Lillah (ZV)',
                    sub: 'Shariah Fund Slip',
                    action: () => openNewVoucherModal('ZV', 'Inflow', 'Zakat Fund'),
                  },
                  {
                    label: 'Collect Student Fee',
                    sub: 'Issue Official FR Slip',
                    action: () => onSelectSection('fees'),
                  },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    disabled={isPeriodLocked && btn.label !== 'Collect Student Fee'}
                    onClick={btn.action}
                    className="text-left p-3.5 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] hover:bg-white hover:border-[#14532D] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <div className="text-[13px] font-semibold text-[#14532D]">{btn.label}</div>
                    <div className="text-[11.5px] text-[#64748B] mt-0.5">{btn.sub}</div>
                  </button>
                ))}
              </div>
            )}

            <div
              className={`${
                canCreateFinance ? 'mt-6 pt-6 border-t border-[#E2E8F0]' : 'mt-5'
              } grid grid-cols-1 lg:grid-cols-12 gap-6`}
            >
              {/* Segregated Fund Balances (clean hairline list, no nested border box) */}
              <div className="lg:col-span-5 lg:pr-6 lg:border-r lg:border-[#E2E8F0]">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <h3 className="text-[14px] font-semibold text-[#0F172A]">
                    Segregated Fund Positions
                  </h3>
                  <button
                    type="button"
                    onClick={() => onSelectSection('funds')}
                    className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                  >
                    {canCreateFinance ? 'Manage Funds' : 'Fund Ledger'}
                  </button>
                </div>
                <div className="mt-2 divide-y divide-[#E2E8F0] text-[13px]">
                  {fundSummaries.map((f) => (
                    <div key={f.fund} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="font-medium text-[#0F172A]">{f.fund}</div>
                      <div className="text-right">
                        <div className="tabular-nums font-semibold text-[#14532D]">
                          {formatBDT(f.availableBalance)}
                        </div>
                        <div className="text-[11px] text-[#64748B] tabular-nums">
                          +{formatBDT(f.totalInflow)} / -{formatBDT(f.totalOutflow)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Vouchers with Print */}
              <div className="lg:col-span-7">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <h3 className="text-[14px] font-semibold text-[#0F172A]">
                    Recent Institutional Vouchers
                  </h3>
                  <button
                    type="button"
                    onClick={() => onSelectSection('vouchers')}
                    className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                  >
                    Open Voucher Register
                  </button>
                </div>
                <div className="mt-2 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-[11.5px] text-[#64748B]">
                        <th className="py-2 pr-3 font-medium">Voucher</th>
                        <th className="py-2 pr-3 font-medium">Party &amp; Fund</th>
                        <th className="py-2 pr-3 font-medium text-right">Amount</th>
                        <th className="py-2 pr-3 font-medium text-right">Status</th>
                        <th className="py-2 text-right font-medium">Slip</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                      {vouchers.slice(0, 6).map((v) => (
                        <tr key={v.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 pr-3 tabular-nums font-medium text-[#0F172A] whitespace-nowrap">
                            <div>{v.voucherNo}</div>
                            <div className="text-[11px] text-[#64748B]">{v.date}</div>
                          </td>
                          <td className="py-2.5 pr-3">
                            <div className="font-medium text-[#0F172A]">{v.partyName}</div>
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
                              className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                            >
                              Print
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </Surface>
        </div>
      )}

      {/* 2. VOUCHERS & ENTRIES */}
      {activeSection === 'vouchers' && (
        <Surface className="p-4 sm:p-6">
          <SectionHeader
            title="Vouchers & Double-Entry Register"
            subtitle="Issue, post, void, and print Receipt (RV), Payment (PV), Contra (CV), Journal (JV), Zakat/Lillah (ZV), Fee (FR), and Salary (SV) vouchers"
            action={
              <div className="flex flex-wrap items-center gap-2">
                {canExportFinance && (
                  <SecondaryButton onClick={handleExportVouchersCsv}>
                    <Download className="w-3.5 h-3.5 mr-1.5 inline" />
                    Export CSV
                  </SecondaryButton>
                )}
                {canCreateFinance && (
                  <>
                    <SecondaryButton
                      disabled={isPeriodLocked}
                      onClick={() => openNewVoucherModal('PV')}
                    >
                      Payment (PV)
                    </SecondaryButton>
                    <SecondaryButton
                      disabled={isPeriodLocked}
                      onClick={() => openNewVoucherModal('CV')}
                    >
                      Contra (CV)
                    </SecondaryButton>
                    <PrimaryButton
                      disabled={isPeriodLocked}
                      onClick={() => openNewVoucherModal('RV')}
                    >
                      <Plus className="w-4 h-4 mr-1.5 inline" />
                      New Voucher
                    </PrimaryButton>
                  </>
                )}
              </div>
            }
          />

          {/* Filters */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={voucherSearch}
                onChange={(e) => setVoucherSearch(e.target.value)}
                placeholder="Search voucher #, party, ref..."
                aria-label="Search vouchers"
                className={`${inputClassName} pl-9`}
              />
            </div>
            <select
              aria-label="Filter by voucher type"
              value={voucherTypeFilter}
              onChange={(e) => setVoucherTypeFilter(e.target.value as 'All' | VoucherType)}
              className={inputClassName}
            >
              <option value="All">All Voucher Types</option>
              {(['RV', 'PV', 'CV', 'JV', 'ZV', 'FR', 'SV'] as VoucherType[]).map((t) => (
                <option key={t} value={t}>
                  {t} — {VOUCHER_TYPE_META[t].label}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by fund category"
              value={voucherFundFilter}
              onChange={(e) => setVoucherFundFilter(e.target.value as 'All' | FundCategory)}
              className={inputClassName}
            >
              <option value="All">All Fund Categories</option>
              {fundSummaries.map((f) => (
                <option key={f.fund} value={f.fund}>
                  {f.fund}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by voucher status"
              value={voucherStatusFilter}
              onChange={(e) => setVoucherStatusFilter(e.target.value as 'All' | VoucherStatus)}
              className={inputClassName}
            >
              <option value="All">All Statuses</option>
              <option value="Posted">Posted</option>
              <option value="Pending">Pending Approval</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#64748B]">
            <span className="tabular-nums">
              Showing {filteredVouchers.length} of {vouchers.length} vouchers
            </span>
            <span className="tabular-nums font-medium text-[#0F172A]">
              Active Filter Volume: {formatBDT(filteredVouchersAmount)}
            </span>
          </div>

          <div className="mt-3 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            {filteredVouchers.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No vouchers match these filters"
                description="Clear the search query or adjust the voucher type, fund, or status filter."
                actionLabel="Reset Filters"
                onAction={() => {
                  setVoucherSearch('');
                  setVoucherTypeFilter('All');
                  setVoucherFundFilter('All');
                  setVoucherStatusFilter('All');
                }}
              />
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-3 font-medium">Date &amp; Voucher #</th>
                    <th className="py-2.5 pr-3 font-medium">Type &amp; Fund</th>
                    <th className="py-2.5 pr-3 font-medium">Party &amp; Narration</th>
                    <th className="py-2.5 pr-3 font-medium">Debit (DR) / Credit (CR)</th>
                    <th className="py-2.5 pr-3 font-medium text-right">Amount</th>
                    <th className="py-2.5 pr-3 font-medium text-right">Status</th>
                    <th className="py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                  {filteredVouchers.map((v) => (
                    <tr key={v.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="tabular-nums font-semibold text-[#0F172A]">
                          {v.voucherNo}
                        </div>
                        <div className="tabular-nums text-[11px] text-[#64748B]">{v.date}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-medium text-[#14532D]">
                          {VOUCHER_TYPE_META[v.voucherType].label}
                        </div>
                        <div className="text-[11px] text-[#64748B]">{v.fundCategory}</div>
                      </td>
                      <td className="py-3 pr-3 max-w-xs">
                        <div className="font-medium text-[#0F172A]">{v.partyName}</div>
                        <div className="text-[11.5px] text-[#64748B] truncate">{v.narrationEn}</div>
                      </td>
                      <td className="py-3 pr-3 text-[11.5px] text-[#475569]">
                        <div>
                          <span className="font-medium text-[#0F172A]">DR:</span>{' '}
                          {accountNameByCode.get(v.debitAccountCode) ?? v.debitAccountCode}
                        </div>
                        <div>
                          <span className="font-medium text-[#0F172A]">CR:</span>{' '}
                          {accountNameByCode.get(v.creditAccountCode) ?? v.creditAccountCode}
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-right tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                        {formatBDT(v.amount)}
                      </td>
                      <td className="py-3 pr-3 text-right">
                        <StatusLabel status={v.status} />
                      </td>
                      <td className="py-3 text-right whitespace-nowrap space-x-2">
                        {v.status === 'Pending' && canPostOrApprove && !isPeriodLocked && (
                          <button
                            type="button"
                            onClick={() => approveVoucher(v.id, currentUser?.name)}
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Approve &amp; Post
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setPrintVoucher(v)}
                          className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                        >
                          Print
                        </button>
                        {v.status !== 'Cancelled' &&
                          canPostOrApprove &&
                          !isPeriodLocked &&
                          (confirmVoidId === v.id ? (
                            <span className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  cancelVoucher(v.id);
                                  setConfirmVoidId(null);
                                }}
                                className="text-[11.5px] font-semibold text-white bg-[#991B1B] px-2 py-0.5 rounded-[4px] cursor-pointer"
                              >
                                Confirm Void
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmVoidId(null)}
                                className="text-[11.5px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmVoidId(v.id)}
                              className="text-[12px] font-medium text-[#991B1B] hover:underline cursor-pointer"
                            >
                              Void
                            </button>
                          ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Surface>
      )}

      {/* 3. FEE BILLING & COLLECTION */}
      {activeSection === 'fees' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              title="Total Active Invoices"
              value={invoices.length.toString()}
              trend="Tuition & Darul Iqamah billing"
            />
            <StatCard
              title="Collected on Open Cycle"
              value={formatBDT(invoices.reduce((s, i) => s + i.paid, 0))}
              trend={`${vouchers.filter((v) => v.voucherType === 'FR').length} official FR receipts`}
              tone="success"
            />
            <StatCard
              title="Outstanding Receivables"
              value={formatBDT(outstandingInvoicesAmount)}
              trend="Pending, partial & overdue"
              tone={outstandingInvoicesAmount > 0 ? 'warning' : 'neutral'}
            />
            <StatCard
              title="Overdue Invoices"
              value={invoices.filter((i) => i.status === 'Overdue').length.toString()}
              trend="Requires guardian reminder"
              tone={invoices.some((i) => i.status === 'Overdue') ? 'danger' : 'neutral'}
            />
          </div>

          <Surface className="p-4 sm:p-6">
            <SectionHeader
              title="Fee Billing & Official Student Receipt Collection (FR)"
              subtitle="Collecting a fee settles student invoices and posts DR Cash/Bank / CR Tuition Income"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  {canExportFinance && (
                    <SecondaryButton onClick={handleExportInvoicesCsv}>
                      <Download className="w-3.5 h-3.5 mr-1.5 inline" />
                      Export Invoices
                    </SecondaryButton>
                  )}
                  {canCreateFinance && (
                    <SecondaryButton
                      disabled={isPeriodLocked}
                      onClick={() => setBatchModalOpen(true)}
                    >
                      Generate Monthly Invoices
                    </SecondaryButton>
                  )}
                </div>
              }
            />

            {batchMessage && (
              <div className="mt-4 px-3.5 py-2 bg-[#F0FDF4] border border-[#BBF7D0] text-[#14532D] text-[12.5px] rounded-md">
                {batchMessage}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {canCreateFinance && (
                <FeeCollectionForm
                  key={feeFormKey}
                  students={students}
                  invoices={invoices}
                  prefill={activePrefill}
                  isPeriodLocked={isPeriodLocked}
                  onClearPrefill={() => {
                    setLocalFeePrefill(null);
                    if (onClearFeePrefill) onClearFeePrefill();
                  }}
                  onCollect={(input) =>
                    collectStudentFee({
                      ...input,
                      collectedBy: currentUser?.name,
                    })
                  }
                  onPrint={setPrintVoucher}
                />
              )}

              <div className={canCreateFinance ? 'lg:col-span-7 space-y-6' : 'lg:col-span-12 space-y-6'}>
                {/* Official Receipts */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 className="text-[14px] font-semibold text-[#0F172A]">
                      Official Fee Receipts (FR)
                    </h3>
                    <div className="relative w-full sm:w-56">
                      <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={receiptSearch}
                        onChange={(e) => setReceiptSearch(e.target.value)}
                        placeholder="Search receipt or student..."
                        aria-label="Search fee receipts"
                        className={`${inputClassName} pl-8 py-1.5 text-[12px]`}
                      />
                    </div>
                  </div>
                  <div className="overflow-x-auto border border-[#E2E8F0] rounded-lg">
                    {feeReceipts.length === 0 ? (
                      <div className="p-6 text-center text-[13px] text-[#64748B]">
                        No official fee receipts match your search.
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                            <th className="py-2 px-3 font-medium">Receipt #</th>
                            <th className="py-2 px-3 font-medium">Date</th>
                            <th className="py-2 px-3 font-medium">Student</th>
                            <th className="py-2 px-3 font-medium">Mode</th>
                            <th className="py-2 px-3 font-medium text-right">Amount</th>
                            <th className="py-2 px-3 font-medium text-right">Print</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                          {feeReceipts.map((r) => (
                            <tr key={r.id} className="hover:bg-[#F8FAFC]">
                              <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A] whitespace-nowrap">
                                {r.voucherNo}
                              </td>
                              <td className="py-2.5 px-3 tabular-nums text-[#64748B] whitespace-nowrap">
                                {r.date}
                              </td>
                              <td className="py-2.5 px-3 text-[#0F172A]">{r.partyName}</td>
                              <td className="py-2.5 px-3 text-[#475569]">{r.paymentMode}</td>
                              <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#14532D] whitespace-nowrap">
                                {formatBDT(r.amount)}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setPrintVoucher(r)}
                                  className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                                >
                                  Print
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* Student Fee Invoices & Aging */}
                <div>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 mb-3">
                    <h3 className="text-[14px] font-semibold text-[#0F172A]">
                      Student Fee Invoices &amp; Aging Status
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      <input
                        type="search"
                        value={invoiceSearch}
                        onChange={(e) => setInvoiceSearch(e.target.value)}
                        placeholder="Search invoice or student..."
                        aria-label="Search student invoices"
                        className={`${inputClassName} py-1.5 text-[12px] flex-1 sm:flex-none sm:w-44`}
                      />
                      <select
                        aria-label="Filter invoice status"
                        value={invoiceStatusFilter}
                        onChange={(e) =>
                          setInvoiceStatusFilter(
                            e.target.value as 'All' | InvoiceRecord['status']
                          )
                        }
                        className={`${inputClassName} py-1.5 text-[12px] w-32 shrink-0`}
                      >
                        <option value="All">All Statuses</option>
                        <option value="Overdue">Overdue</option>
                        <option value="Pending">Pending</option>
                        <option value="Partial">Partial</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </div>
                  </div>
                  <div className="overflow-x-auto border border-[#E2E8F0] rounded-lg">
                    {filteredInvoices.length === 0 ? (
                      <div className="p-6 text-center text-[13px] text-[#64748B]">
                        No student invoices match the current filter.
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                            <th className="py-2 px-3 font-medium">Invoice #</th>
                            <th className="py-2 px-3 font-medium">Student</th>
                            <th className="py-2 px-3 font-medium">Due Date</th>
                            <th className="py-2 px-3 font-medium text-right">Billed</th>
                            <th className="py-2 px-3 font-medium text-right">Balance</th>
                            <th className="py-2 px-3 font-medium text-right">Status</th>
                            <th className="py-2 px-3 font-medium text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                          {filteredInvoices.map((inv) => {
                            const balance = Math.max(0, inv.amount - inv.paid);
                            return (
                              <tr key={inv.invoiceNo} className="hover:bg-[#F8FAFC]">
                                <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A] whitespace-nowrap">
                                  {inv.invoiceNo}
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="font-medium text-[#0F172A]">
                                    {inv.studentName}
                                  </div>
                                  <div className="text-[11px] text-[#64748B]">{inv.category}</div>
                                </td>
                                <td className="py-2.5 px-3 tabular-nums text-[#64748B] whitespace-nowrap">
                                  {inv.dueDate}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums">
                                  {formatBDT(inv.amount)}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums font-medium">
                                  {formatBDT(balance)}
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  <StatusLabel status={inv.status} />
                                </td>
                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  {canCreateFinance && balance > 0 && !isPeriodLocked ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setLocalFeePrefill({
                                          studentId: inv.studentId,
                                          invoiceNo: inv.invoiceNo,
                                          amount: balance,
                                        });
                                        setLocalPrefillSeq((n) => n + 1);
                                      }}
                                      className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                                    >
                                      Collect
                                    </button>
                                  ) : (
                                    <span className="text-[11.5px] text-[#94A3B8]">—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Surface>
        </div>
      )}

      {/* 4. MADRASA FUNDS & DONATIONS */}
      {activeSection === 'funds' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {fundSummaries.map((f) => (
              <div
                key={f.fund}
                className="bg-white border border-[#E2E8F0] rounded-lg p-3.5 sm:p-4 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11.5px] sm:text-[12px] font-semibold text-[#14532D]">{f.fund}</span>
                  <div className="text-[18px] sm:text-[22px] font-semibold text-[#0F172A] tabular-nums mt-2">
                    {formatBDT(f.availableBalance)}
                  </div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] text-[11px] text-[#64748B] space-y-1">
                  <div className="flex justify-between tabular-nums">
                    <span>Inflow:</span>
                    <span className="text-[#14532D] font-medium">+{formatBDT(f.totalInflow)}</span>
                  </div>
                  <div className="flex justify-between tabular-nums">
                    <span>Outflow:</span>
                    <span className="text-[#991B1B] font-medium">-{formatBDT(f.totalOutflow)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Surface className="p-4 sm:p-6">
            <SectionHeader
              title="Shariah Fund Governance — Zakat, Lillah Boarding, Sadaqah & Waqf"
              subtitle="Restricted funds are isolated from general campus expenditure and protected against over-disbursement"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  {canExportFinance && (
                    <SecondaryButton onClick={handleExportFundLedgerCsv}>
                      <Download className="w-3.5 h-3.5 mr-1.5 inline" />
                      Export CSV
                    </SecondaryButton>
                  )}
                  {canCreateFinance && (
                    <>
                      <SecondaryButton
                        disabled={isPeriodLocked}
                        onClick={() => openNewVoucherModal('ZV', 'Outflow', 'Zakat Fund')}
                      >
                        Disburse Grant
                      </SecondaryButton>
                      <PrimaryButton
                        disabled={isPeriodLocked}
                        onClick={() => openNewVoucherModal('ZV', 'Inflow', 'Zakat Fund')}
                      >
                        <Plus className="w-4 h-4 mr-1.5 inline" />
                        Record Zakat / Lillah Receipt
                      </PrimaryButton>
                    </>
                  )}
                </div>
              }
            />

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedFundFilter('All')}
                className={`px-3 py-1 text-[12px] rounded-[4px] border cursor-pointer transition-colors ${
                  selectedFundFilter === 'All'
                    ? 'bg-[#14532D] text-white border-[#14532D] font-medium'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                All Donation &amp; Restricted Funds
              </button>
              {fundSummaries.map((f) => (
                <button
                  key={f.fund}
                  type="button"
                  onClick={() => setSelectedFundFilter(f.fund)}
                  className={`px-3 py-1 text-[12px] rounded-[4px] border cursor-pointer transition-colors ${
                    selectedFundFilter === f.fund
                      ? 'bg-[#14532D] text-white border-[#14532D] font-medium'
                      : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {f.fund}
                </button>
              ))}
            </div>

            <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              {fundVouchers.length === 0 ? (
                <EmptyState
                  icon={Wallet}
                  title="No entries in this fund category"
                  description="Record a receipt or grant voucher tagged to this Shariah fund to begin tracking."
                  actionLabel="Show All Funds"
                  onAction={() => setSelectedFundFilter('All')}
                />
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-3 font-medium">Date &amp; Slip #</th>
                      <th className="py-2.5 pr-3 font-medium">Fund Category</th>
                      <th className="py-2.5 pr-3 font-medium">Donor / Mustahiq Recipient</th>
                      <th className="py-2.5 pr-3 font-medium">Direction</th>
                      <th className="py-2.5 pr-3 font-medium">Mode</th>
                      <th className="py-2.5 pr-3 font-medium text-right">Amount</th>
                      <th className="py-2.5 pr-3 font-medium text-right">Status</th>
                      <th className="py-2.5 font-medium text-right">Print Slip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                    {fundVouchers.map((v) => (
                      <tr key={v.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <div className="tabular-nums font-medium text-[#0F172A]">
                            {v.voucherNo}
                          </div>
                          <div className="tabular-nums text-[11px] text-[#64748B]">{v.date}</div>
                        </td>
                        <td className="py-3 pr-3 font-medium text-[#14532D]">{v.fundCategory}</td>
                        <td className="py-3 pr-3">
                          <div className="font-medium text-[#0F172A]">{v.partyName}</div>
                          <div className="text-[11px] text-[#64748B]">{v.narrationEn}</div>
                        </td>
                        <td className="py-3 pr-3 text-[#475569]">
                          {v.flowDirection === 'Inflow' ? 'Receipt (Inflow)' : 'Grant (Outflow)'}
                        </td>
                        <td className="py-3 pr-3 text-[#64748B]">{v.paymentMode}</td>
                        <td
                          className={`py-3 pr-3 text-right tabular-nums font-semibold whitespace-nowrap ${
                            v.flowDirection === 'Inflow' ? 'text-[#14532D]' : 'text-[#0F172A]'
                          }`}
                        >
                          {v.flowDirection === 'Inflow' ? '+' : '-'}
                          {formatBDT(v.amount)}
                        </td>
                        <td className="py-3 pr-3 text-right">
                          <StatusLabel status={v.status} />
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setPrintVoucher(v)}
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Print
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Surface>
        </div>
      )}

      {/* 5. EXPENSES & PAYABLES */}
      {activeSection === 'expenses' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <StatCard
              title="Posted Expense Vouchers (PV)"
              value={formatBDT(
                allExpenseVouchers
                  .filter((v) => v.status === 'Posted')
                  .reduce((s, v) => s + v.amount, 0)
              )}
              trend="Current cycle payment vouchers"
            />
            <StatCard
              title="Awaiting Principal Approval"
              value={allExpenseVouchers.filter((v) => v.status === 'Pending').length.toString()}
              trend="Pending PV authorization"
              tone={allExpenseVouchers.some((v) => v.status === 'Pending') ? 'warning' : 'neutral'}
            />
            <StatCard
              title="Payables Balance (2101 + 2102)"
              value={formatBDT(statements.totalLiabilities)}
              trend="Includes salary & vendor payables"
            />
          </div>

          <Surface className="p-4 sm:p-6">
            <SectionHeader
              title="Institutional Expenses & Payment Vouchers (PV)"
              subtitle="Darul Iqamah mess groceries, utilities, Kitab purchases, and campus maintenance bills"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  {canExportFinance && (
                    <SecondaryButton onClick={handleExportExpensesCsv}>
                      <Download className="w-3.5 h-3.5 mr-1.5 inline" />
                      Export CSV
                    </SecondaryButton>
                  )}
                  {canCreateFinance && (
                    <PrimaryButton
                      disabled={isPeriodLocked}
                      onClick={() => openNewVoucherModal('PV')}
                    >
                      <Plus className="w-4 h-4 mr-1.5 inline" />
                      Record Expense (PV)
                    </PrimaryButton>
                  )}
                </div>
              }
            />

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={expenseSearch}
                  onChange={(e) => setExpenseSearch(e.target.value)}
                  placeholder="Search payee, voucher #, bill..."
                  aria-label="Search expense vouchers"
                  className={`${inputClassName} pl-9`}
                />
              </div>
              <select
                aria-label="Filter expenses by fund"
                value={expenseFundFilter}
                onChange={(e) => setExpenseFundFilter(e.target.value as 'All' | FundCategory)}
                className={inputClassName}
              >
                <option value="All">All Fund Categories</option>
                {fundSummaries.map((f) => (
                  <option key={f.fund} value={f.fund}>
                    {f.fund}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter expenses by status"
                value={expenseStatusFilter}
                onChange={(e) => setExpenseStatusFilter(e.target.value as 'All' | VoucherStatus)}
                className={inputClassName}
              >
                <option value="All">All Statuses</option>
                <option value="Posted">Posted</option>
                <option value="Pending">Pending Approval</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              {filteredExpenses.length === 0 ? (
                <EmptyState
                  icon={Receipt}
                  title="No expense vouchers match these filters"
                  description="Adjust your search or filter criteria, or record a new Payment Voucher (PV)."
                  actionLabel="Clear Filters"
                  onAction={() => {
                    setExpenseSearch('');
                    setExpenseFundFilter('All');
                    setExpenseStatusFilter('All');
                  }}
                />
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-3 font-medium">Voucher #</th>
                      <th className="py-2.5 pr-3 font-medium">Date</th>
                      <th className="py-2.5 pr-3 font-medium">Payee &amp; Narration</th>
                      <th className="py-2.5 pr-3 font-medium">Expense Head (DR)</th>
                      <th className="py-2.5 pr-3 font-medium">Fund</th>
                      <th className="py-2.5 pr-3 font-medium text-right">Amount</th>
                      <th className="py-2.5 pr-3 font-medium text-right">Status</th>
                      <th className="py-2.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                    {filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-3 tabular-nums font-medium text-[#0F172A] whitespace-nowrap">
                          {exp.voucherNo}
                        </td>
                        <td className="py-3 pr-3 tabular-nums text-[#64748B] whitespace-nowrap">
                          {exp.date}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-medium text-[#0F172A]">{exp.partyName}</div>
                          <div className="text-[11.5px] text-[#64748B]">{exp.narrationEn}</div>
                        </td>
                        <td className="py-3 pr-3 text-[#475569]">
                          {accountNameByCode.get(exp.debitAccountCode) ?? exp.debitAccountCode}
                        </td>
                        <td className="py-3 pr-3 text-[#475569]">{exp.fundCategory}</td>
                        <td className="py-3 pr-3 text-right tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                          {formatBDT(exp.amount)}
                        </td>
                        <td className="py-3 pr-3 text-right">
                          <StatusLabel status={exp.status} />
                        </td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          {exp.status === 'Pending' && canPostOrApprove && !isPeriodLocked && (
                            <button
                              type="button"
                              onClick={() => approveVoucher(exp.id, currentUser?.name)}
                              className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                            >
                              Approve &amp; Post
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setPrintVoucher(exp)}
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Print PV
                          </button>
                          {exp.status !== 'Cancelled' &&
                            canPostOrApprove &&
                            !isPeriodLocked &&
                            (confirmVoidId === exp.id ? (
                              <span className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    cancelVoucher(exp.id);
                                    setConfirmVoidId(null);
                                  }}
                                  className="text-[11.5px] font-semibold text-white bg-[#991B1B] px-2 py-0.5 rounded-[4px] cursor-pointer"
                                >
                                  Confirm Void
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmVoidId(null)}
                                  className="text-[11.5px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmVoidId(exp.id)}
                                className="text-[12px] font-medium text-[#991B1B] hover:underline cursor-pointer"
                              >
                                Void
                              </button>
                            ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Surface>
        </div>
      )}

      {/* 6. CHART OF ACCOUNTS & LEDGERS */}
      {activeSection === 'ledger' && (
        <FinanceLedgerSection
          accounts={accounts}
          vouchers={vouchers}
          canManageAccounts={canCreateFinance}
          onAddAccountHead={addAccountHead}
          onPrintVoucher={setPrintVoucher}
        />
      )}

      {/* 7. CASH, BANK & PAYROLL */}
      {activeSection === 'cashbank' && (
        <FinanceCashBankPayrollSection
          accounts={accounts}
          vouchers={vouchers}
          staff={staff}
          isPeriodLocked={isPeriodLocked}
          canTransact={canCreateFinance}
          onOpenContraModal={() => openNewVoucherModal('CV')}
          onDisburseSalary={handleDisburseSalary}
          onPrintVoucher={setPrintVoucher}
        />
      )}

      {/* 8. FINANCIAL STATEMENTS */}
      {activeSection === 'reports' && (
        <FinanceReportsSection
          accounts={accounts}
          vouchers={vouchers}
          trialBalance={trialBalance}
          statements={statements}
          fundSummaries={fundSummaries}
          onPrintVoucher={setPrintVoucher}
          onResetDefaults={resetAccountingDefaults}
        />
      )}

      {/* Batch Generate Invoices Modal */}
      <Modal
        open={batchModalOpen}
        title="Generate Monthly Student Invoices"
        subtitle="Creates tuition and residential boarding invoices for all active students"
        onClose={() => setBatchModalOpen(false)}
      >
        <form onSubmit={handleBatchInvoiceSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Billing Month Label" required>
              <input
                type="text"
                required
                value={batchMonthLabel}
                onChange={(e) => setBatchMonthLabel(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Payment Due Date" required>
              <input
                type="date"
                required
                value={batchDueDate}
                onChange={(e) => setBatchDueDate(e.target.value)}
                className={`${inputClassName} tabular-nums`}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Base Tuition Fee (BDT)" required>
              <input
                type="number"
                required
                min={500}
                value={batchDayTuition}
                onChange={(e) => setBatchDayTuition(e.target.value)}
                className={`${inputClassName} tabular-nums`}
              />
            </FormField>
            <FormField label="Hostel Boarding Supplement (BDT)" required>
              <input
                type="number"
                required
                min={0}
                value={batchHostelFee}
                onChange={(e) => setBatchHostelFee(e.target.value)}
                className={`${inputClassName} tabular-nums`}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setBatchModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" disabled={isPeriodLocked}>
              Generate Invoices
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Double-Entry Voucher Creation Modal */}
      {voucherModalOpen && (
        <VoucherFormModal
          key={`${voucherPresetType}-${voucherPresetZvMode}-${voucherPresetFund ?? 'default'}-${voucherModalSeq}`}
          open={voucherModalOpen}
          initialType={voucherPresetType}
          initialZvMode={voucherPresetZvMode}
          initialFund={voucherPresetFund}
          preparedBy={currentUser?.name}
          isPeriodLocked={isPeriodLocked}
          accounts={accounts}
          fundSummaries={fundSummaries}
          onClose={() => setVoucherModalOpen(false)}
          onCreateVoucher={createVoucher}
          onOpenPrint={(created) => setPrintVoucher(created)}
        />
      )}

      {/* Printable Voucher Slip Modal */}
      <VoucherPrintModal
        voucher={printVoucher}
        accounts={accounts}
        onClose={() => setPrintVoucher(null)}
      />
    </div>
  );
}
