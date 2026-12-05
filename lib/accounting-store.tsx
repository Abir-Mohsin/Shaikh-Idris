'use client';

import React, { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import {
  CHART_OF_ACCOUNTS,
  FUND_METADATA,
  INITIAL_INVOICES,
  INITIAL_VOUCHERS,
  VOUCHER_TYPE_META,
} from './data';
import {
  AccountingVoucher,
  ChartOfAccount,
  FundCategory,
  FundSummary,
  GeneralLedgerRow,
  InvoiceRecord,
  PaymentMode,
  StaffMember,
  Student,
  TrialBalanceRow,
  VoucherStatus,
  VoucherType,
} from './types';

const STORAGE_KEY = 'madrasatus_sunnah_accounting_v1';
const ACCOUNTING_EVENT = 'madrasatus-accounting-change';

export interface AccountingState {
  accounts: ChartOfAccount[];
  vouchers: AccountingVoucher[];
  invoices: InvoiceRecord[];
}

const DEFAULT_ACCOUNTING_STATE: AccountingState = {
  accounts: CHART_OF_ACCOUNTS,
  vouchers: INITIAL_VOUCHERS,
  invoices: INITIAL_INVOICES,
};

let cachedRaw: string | null = null;
let cachedParsed: AccountingState = DEFAULT_ACCOUNTING_STATE;

function getAccountingSnapshot(): AccountingState {
  if (typeof window === 'undefined') return DEFAULT_ACCOUNTING_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = DEFAULT_ACCOUNTING_STATE;
      return DEFAULT_ACCOUNTING_STATE;
    }
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<AccountingState>;
    const normalized: AccountingState = {
      accounts: Array.isArray(parsed.accounts) && parsed.accounts.length > 0 ? parsed.accounts : CHART_OF_ACCOUNTS,
      vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : INITIAL_VOUCHERS,
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : INITIAL_INVOICES,
    };
    cachedRaw = raw;
    cachedParsed = normalized;
    return normalized;
  } catch {
    return DEFAULT_ACCOUNTING_STATE;
  }
}

function getServerSnapshot(): AccountingState {
  return DEFAULT_ACCOUNTING_STATE;
}

function subscribeAccounting(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  const onCustom = () => callback();
  window.addEventListener('storage', onStorage);
  window.addEventListener(ACCOUNTING_EVENT, onCustom);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(ACCOUNTING_EVENT, onCustom);
  };
}

function persistAccounting(next: AccountingState) {
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedParsed = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(ACCOUNTING_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function paymentModeToAccountCode(mode: PaymentMode): string {
  switch (mode) {
    case 'Cash':
      return '1101';
    case 'Islami Bank':
      return '1102';
    case 'Al-Arafah Bank':
      return '1103';
    case 'bKash':
    case 'Nagad':
      return '1104';
    default:
      return '1102';
  }
}

export function inferFlowDirection(
  voucherType: VoucherType,
  debitCode: string,
  creditCode: string
): AccountingVoucher['flowDirection'] {
  if (voucherType === 'CV') return 'Transfer';
  if (voucherType === 'JV') return 'Adjustment';
  if (voucherType === 'FR' || voucherType === 'RV') return 'Inflow';
  if (voucherType === 'PV' || voucherType === 'SV') return 'Outflow';
  const isCashBankDebit = debitCode.startsWith('11');
  const isCashBankCredit = creditCode.startsWith('11');
  if (isCashBankDebit && !isCashBankCredit) return 'Inflow';
  if (isCashBankCredit && !isCashBankDebit) return 'Outflow';
  return 'Adjustment';
}

export function computeLiveAccounts(
  accounts: ChartOfAccount[],
  vouchers: AccountingVoucher[]
): ChartOfAccount[] {
  const posted = vouchers.filter((v) => v.status === 'Posted');
  const debitTotals = new Map<string, number>();
  const creditTotals = new Map<string, number>();

  for (const v of posted) {
    debitTotals.set(v.debitAccountCode, (debitTotals.get(v.debitAccountCode) ?? 0) + v.amount);
    creditTotals.set(v.creditAccountCode, (creditTotals.get(v.creditAccountCode) ?? 0) + v.amount);
  }

  return accounts.map((acc) => {
    const dr = debitTotals.get(acc.code) ?? 0;
    const cr = creditTotals.get(acc.code) ?? 0;
    const isDebitNormal = acc.type === 'Asset' || acc.type === 'Expense';
    const liveBalance = isDebitNormal
      ? acc.openingBalance + dr - cr
      : acc.openingBalance + cr - dr;
    return {
      ...acc,
      balance: liveBalance,
    };
  });
}

export function computeTrialBalance(liveAccounts: ChartOfAccount[]): {
  rows: TrialBalanceRow[];
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
} {
  const rows: TrialBalanceRow[] = liveAccounts.map((acc) => {
    const isDebitNormal = acc.type === 'Asset' || acc.type === 'Expense';
    if (isDebitNormal) {
      return {
        code: acc.code,
        name: acc.name,
        type: acc.type,
        parentGroup: acc.parentGroup,
        debit: acc.balance >= 0 ? acc.balance : 0,
        credit: acc.balance < 0 ? Math.abs(acc.balance) : 0,
      };
    }
    return {
      code: acc.code,
      name: acc.name,
      type: acc.type,
      parentGroup: acc.parentGroup,
      debit: acc.balance < 0 ? Math.abs(acc.balance) : 0,
      credit: acc.balance >= 0 ? acc.balance : 0,
    };
  });

  const totalDebit = rows.reduce((s, r) => s + r.debit, 0);
  const totalCredit = rows.reduce((s, r) => s + r.credit, 0);

  return {
    rows,
    totalDebit,
    totalCredit,
    isBalanced: totalDebit === totalCredit,
  };
}

export function computeFundSummaries(vouchers: AccountingVoucher[]): FundSummary[] {
  const posted = vouchers.filter((v) => v.status === 'Posted');

  return FUND_METADATA.map((meta) => {
    const fundVouchers = posted.filter((v) => v.fundCategory === meta.fund);
    const totalInflow = fundVouchers
      .filter((v) => {
        const dir = v.flowDirection ?? inferFlowDirection(v.voucherType, v.debitAccountCode, v.creditAccountCode);
        return dir === 'Inflow';
      })
      .reduce((s, v) => s + v.amount, 0);

    const totalOutflow = fundVouchers
      .filter((v) => {
        const dir = v.flowDirection ?? inferFlowDirection(v.voucherType, v.debitAccountCode, v.creditAccountCode);
        return dir === 'Outflow';
      })
      .reduce((s, v) => s + v.amount, 0);

    return {
      fund: meta.fund,
      labelBengali: meta.labelBengali,
      restricted: meta.restricted,
      openingBalance: meta.openingBalance,
      totalInflow,
      totalOutflow,
      availableBalance: meta.openingBalance + totalInflow - totalOutflow,
      governanceNote: meta.governanceNote,
    };
  });
}

export function computeGeneralLedger(
  accountCode: string,
  accounts: ChartOfAccount[],
  vouchers: AccountingVoucher[]
): {
  account: ChartOfAccount | undefined;
  rows: GeneralLedgerRow[];
  totalDebit: number;
  totalCredit: number;
  closingBalance: number;
} {
  const account = accounts.find((a) => a.code === accountCode);
  const opening = account?.openingBalance ?? 0;
  const isDebitNormal = !account || account.type === 'Asset' || account.type === 'Expense';

  const accountLookup = new Map(accounts.map((a) => [a.code, `${a.code} — ${a.name}`]));

  const matching = vouchers
    .filter(
      (v) =>
        v.status === 'Posted' &&
        (v.debitAccountCode === accountCode || v.creditAccountCode === accountCode)
    )
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));

  const rows = matching.reduce<GeneralLedgerRow[]>((acc, v) => {
    const prev = acc.length > 0 ? acc[acc.length - 1].runningBalance : opening;
    const isDebit = v.debitAccountCode === accountCode;
    const debit = isDebit ? v.amount : 0;
    const credit = !isDebit ? v.amount : 0;
    const runningBalance = isDebitNormal ? prev + debit - credit : prev + credit - debit;
    const contraCode = isDebit ? v.creditAccountCode : v.debitAccountCode;
    return [
      ...acc,
      {
        voucherId: v.id,
        date: v.date,
        voucherNo: v.voucherNo,
        voucherType: v.voucherType,
        fundCategory: v.fundCategory,
        particulars: `${v.partyName} — ${v.narrationEn}`,
        contraAccount: accountLookup.get(contraCode) ?? contraCode,
        debit,
        credit,
        runningBalance,
      },
    ];
  }, []);

  const totalDebit = rows.reduce((s, r) => s + r.debit, 0);
  const totalCredit = rows.reduce((s, r) => s + r.credit, 0);
  const closingBalance = rows.length > 0 ? rows[rows.length - 1].runningBalance : opening;

  return {
    account,
    rows,
    totalDebit,
    totalCredit,
    closingBalance,
  };
}

export function computeFinancialStatements(liveAccounts: ChartOfAccount[]) {
  const incomeRows = liveAccounts.filter((a) => a.type === 'Income');
  const expenseRows = liveAccounts.filter((a) => a.type === 'Expense');
  const assetRows = liveAccounts.filter((a) => a.type === 'Asset');
  const liabilityRows = liveAccounts.filter((a) => a.type === 'Liability');
  const equityRows = liveAccounts.filter((a) => a.type === 'Equity');

  const totalIncome = incomeRows.reduce((s, a) => s + a.balance, 0);
  const totalExpense = expenseRows.reduce((s, a) => s + a.balance, 0);
  const netSurplus = totalIncome - totalExpense;

  const totalAssets = assetRows.reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = liabilityRows.reduce((s, a) => s + a.balance, 0);
  const totalEquity = equityRows.reduce((s, a) => s + a.balance, 0);
  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity + netSurplus;

  return {
    incomeRows,
    expenseRows,
    assetRows,
    liabilityRows,
    equityRows,
    totalIncome,
    totalExpense,
    netSurplus,
    totalAssets,
    totalLiabilities,
    totalEquity,
    totalLiabilitiesAndEquity,
    balanceSheetBalanced: totalAssets === totalLiabilitiesAndEquity,
  };
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface CreateVoucherInput {
  voucherType: VoucherType;
  date: string;
  fundCategory: FundCategory;
  partyName: string;
  partyRole?: string;
  referenceId?: string;
  paymentMode: PaymentMode;
  debitAccountCode: string;
  creditAccountCode: string;
  amount: number;
  narrationEn: string;
  narrationBn?: string;
  preparedBy?: string;
  status?: VoucherStatus;
  flowDirection?: AccountingVoucher['flowDirection'];
}

export interface AccountingContextValue {
  accounts: ChartOfAccount[];
  vouchers: AccountingVoucher[];
  invoices: InvoiceRecord[];
  trialBalance: ReturnType<typeof computeTrialBalance>;
  fundSummaries: FundSummary[];
  statements: ReturnType<typeof computeFinancialStatements>;
  createVoucher: (input: CreateVoucherInput) => AccountingVoucher;
  approveVoucher: (voucherId: string, approverName?: string) => void;
  cancelVoucher: (voucherId: string) => void;
  collectStudentFee: (input: {
    student: Student;
    invoiceNo?: string;
    amount: number;
    paymentMode: PaymentMode;
    date: string;
    narrationEn?: string;
    collectedBy?: string;
  }) => AccountingVoucher;
  generateMonthlyInvoices: (input: {
    students: Student[];
    monthLabel: string;
    dueDate: string;
    dayScholarAmount: number;
    hostelBoardingAmount: number;
  }) => number;
  addAccountHead: (input: {
    code: string;
    name: string;
    nameBengali: string;
    type: ChartOfAccount['type'];
    parentGroup: string;
  }) => { ok: boolean; error?: string };
  disburseStaffPayroll: (input: {
    staffMember: StaffMember;
    paymentMode: PaymentMode;
    date: string;
    preparedBy?: string;
  }) => AccountingVoucher;
  resetAccountingDefaults: () => void;
}

const AccountingContext = createContext<AccountingContextValue | null>(null);

export function AccountingProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeAccounting,
    getAccountingSnapshot,
    getServerSnapshot
  );

  const liveAccounts = useMemo(
    () => computeLiveAccounts(state.accounts, state.vouchers),
    [state.accounts, state.vouchers]
  );

  const trialBalance = useMemo(() => computeTrialBalance(liveAccounts), [liveAccounts]);
  const fundSummaries = useMemo(() => computeFundSummaries(state.vouchers), [state.vouchers]);
  const statements = useMemo(() => computeFinancialStatements(liveAccounts), [liveAccounts]);

  const createVoucher = useCallback((input: CreateVoucherInput): AccountingVoucher => {
    const current = getAccountingSnapshot();
    const meta = VOUCHER_TYPE_META[input.voucherType];
    const typeCount = current.vouchers.filter((v) => v.voucherType === input.voucherType).length;
    const seqNum = String(100 + typeCount + 1).padStart(3, '0');
    const voucherNo = `${meta.prefix}-${seqNum}`;
    const id = `VCH-${String(current.vouchers.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`;
    const status = input.status ?? 'Posted';

    const newVoucher: AccountingVoucher = {
      id,
      voucherNo,
      voucherType: input.voucherType,
      date: input.date,
      fundCategory: input.fundCategory,
      partyName: input.partyName.trim(),
      partyRole: input.partyRole?.trim(),
      referenceId: input.referenceId?.trim(),
      paymentMode: input.paymentMode,
      debitAccountCode: input.debitAccountCode,
      creditAccountCode: input.creditAccountCode,
      amount: Math.round(input.amount),
      narrationEn: input.narrationEn.trim(),
      narrationBn: input.narrationBn?.trim() || `${meta.labelBengali} — ${input.narrationEn.trim()}`,
      preparedBy: input.preparedBy || 'Md. Enamul Haque',
      approvedBy: status === 'Posted' ? 'Maulana Tariqul Islam' : undefined,
      status,
      flowDirection:
        input.flowDirection ??
        inferFlowDirection(input.voucherType, input.debitAccountCode, input.creditAccountCode),
    };

    persistAccounting({
      ...current,
      vouchers: [newVoucher, ...current.vouchers],
    });
    return newVoucher;
  }, []);

  const approveVoucher = useCallback((voucherId: string, approverName = 'Maulana Tariqul Islam') => {
    const current = getAccountingSnapshot();
    persistAccounting({
      ...current,
      vouchers: current.vouchers.map((v) =>
        v.id === voucherId ? { ...v, status: 'Posted', approvedBy: approverName } : v
      ),
    });
  }, []);

  const cancelVoucher = useCallback((voucherId: string) => {
    const current = getAccountingSnapshot();
    persistAccounting({
      ...current,
      vouchers: current.vouchers.map((v) =>
        v.id === voucherId ? { ...v, status: 'Cancelled' } : v
      ),
    });
  }, []);

  const collectStudentFee = useCallback(
    (input: {
      student: Student;
      invoiceNo?: string;
      amount: number;
      paymentMode: PaymentMode;
      date: string;
      narrationEn?: string;
      collectedBy?: string;
    }): AccountingVoucher => {
      const current = getAccountingSnapshot();
      const amt = Math.round(input.amount);
      const debitCode = paymentModeToAccountCode(input.paymentMode);
      const creditCode = input.student.hostelResident ? '4102' : '4101';

      let remaining = amt;
      const updatedInvoices = current.invoices.map((inv) => {
        if (input.invoiceNo && inv.invoiceNo !== input.invoiceNo) return inv;
        if (!input.invoiceNo && inv.studentId !== input.student.id) return inv;
        if (remaining <= 0 || inv.paid >= inv.amount) return inv;
        const due = inv.amount - inv.paid;
        const apply = Math.min(due, remaining);
        remaining -= apply;
        const nextPaid = inv.paid + apply;
        return {
          ...inv,
          paid: nextPaid,
          status: nextPaid >= inv.amount ? ('Paid' as const) : ('Partial' as const),
        };
      });

      const frCount = current.vouchers.filter((v) => v.voucherType === 'FR').length;
      const voucherNo = `FR-2026-${8825 + frCount}`;
      const newVoucher: AccountingVoucher = {
        id: `VCH-${String(current.vouchers.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
        voucherNo,
        voucherType: 'FR',
        date: input.date,
        fundCategory: 'General Fund',
        partyName: `${input.student.name} (${input.student.id})`,
        partyRole: `Student — ${input.student.stream}`,
        referenceId: input.invoiceNo || 'Direct Tuition Collection',
        paymentMode: input.paymentMode,
        debitAccountCode: debitCode,
        creditAccountCode: creditCode,
        amount: amt,
        narrationEn:
          input.narrationEn?.trim() ||
          `${input.student.stream} Tuition & Fee collected from ${input.student.name}`,
        narrationBn: `ছাত্র বেতন ও আবাসিক ফি আদায় — ${input.student.nameBengali || input.student.name}`,
        preparedBy: input.collectedBy || 'Md. Enamul Haque',
        approvedBy: 'Maulana Tariqul Islam',
        status: 'Posted',
        flowDirection: 'Inflow',
      };

      persistAccounting({
        ...current,
        invoices: updatedInvoices,
        vouchers: [newVoucher, ...current.vouchers],
      });

      return newVoucher;
    },
    []
  );

  const generateMonthlyInvoices = useCallback(
    (input: {
      students: Student[];
      monthLabel: string;
      dueDate: string;
      dayScholarAmount: number;
      hostelBoardingAmount: number;
    }): number => {
      const current = getAccountingSnapshot();
      const activeStudents = input.students.filter((s) => s.status === 'Active');
      const existingKeys = new Set(
        current.invoices.map((inv) => `${inv.studentId}::${inv.category}`)
      );

      const newInvoices: InvoiceRecord[] = [];
      let seq = current.invoices.length + 1110;

      for (const st of activeStudents) {
        const category = st.hostelResident
          ? `${input.monthLabel} — Tuition & Hostel Boarding`
          : `${input.monthLabel} — Monthly Tuition`;
        const key = `${st.id}::${category}`;
        if (existingKeys.has(key)) continue;
        seq += 1;
        newInvoices.push({
          invoiceNo: `INV-2026-${seq}`,
          studentId: st.id,
          studentName: st.name,
          stream: st.stream,
          category,
          dueDate: input.dueDate,
          amount: st.hostelResident
            ? input.dayScholarAmount + input.hostelBoardingAmount
            : input.dayScholarAmount,
          paid: 0,
          status: 'Pending',
        });
      }

      if (newInvoices.length > 0) {
        persistAccounting({
          ...current,
          invoices: [...newInvoices, ...current.invoices],
        });
      }
      return newInvoices.length;
    },
    []
  );

  const addAccountHead = useCallback(
    (input: {
      code: string;
      name: string;
      nameBengali: string;
      type: ChartOfAccount['type'];
      parentGroup: string;
      openingBalance?: number;
    }): { ok: boolean; error?: string } => {
      const current = getAccountingSnapshot();
      const trimmedCode = input.code.trim();
      if (!/^\d{4}$/.test(trimmedCode)) {
        return { ok: false, error: 'Account code must be a 4-digit numeric code (e.g. 5309).' };
      }
      if (current.accounts.some((a) => a.code === trimmedCode)) {
        return { ok: false, error: `Account code ${trimmedCode} already exists.` };
      }
      const opBal = Number(input.openingBalance) || 0;
      const nextAcc: ChartOfAccount = {
        code: trimmedCode,
        name: input.name.trim(),
        nameBengali: input.nameBengali.trim() || input.name.trim(),
        type: input.type,
        parentGroup: input.parentGroup.trim(),
        openingBalance: opBal,
        balance: opBal,
      };
      const sorted = [...current.accounts, nextAcc].sort((a, b) => a.code.localeCompare(b.code));
      persistAccounting({
        ...current,
        accounts: sorted,
      });
      return { ok: true };
    },
    []
  );

  const disburseStaffPayroll = useCallback(
    (input: {
      staffMember: StaffMember;
      paymentMode: PaymentMode;
      date: string;
      preparedBy?: string;
    }): AccountingVoucher => {
      const current = getAccountingSnapshot();
      const net =
        input.staffMember.basicSalary +
        input.staffMember.allowances -
        input.staffMember.deductions;
      const creditCode = paymentModeToAccountCode(input.paymentMode);
      const svCount = current.vouchers.filter((v) => v.voucherType === 'SV').length;
      const voucherNo = `SV-2026-${206 + svCount}`;

      const voucher: AccountingVoucher = {
        id: `VCH-${String(current.vouchers.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
        voucherNo,
        voucherType: 'SV',
        date: input.date,
        fundCategory: 'General Fund',
        partyName: `${input.staffMember.name} (${input.staffMember.id})`,
        partyRole: input.staffMember.designation,
        referenceId: `PAY-${input.date.slice(0, 7)}-${input.staffMember.id}`,
        paymentMode: input.paymentMode,
        debitAccountCode: '5101',
        creditAccountCode: creditCode,
        amount: net,
        narrationEn: `Monthly salary disbursement for ${input.staffMember.name} (${input.staffMember.department})`,
        narrationBn: `মাসিক বেতন ও ভাতা প্রদান — ${input.staffMember.nameBengali} (${input.staffMember.designation})`,
        preparedBy: input.preparedBy || 'Md. Enamul Haque',
        approvedBy: 'Maulana Tariqul Islam',
        status: 'Posted',
        flowDirection: 'Outflow',
      };

      persistAccounting({
        ...current,
        vouchers: [voucher, ...current.vouchers],
      });
      return voucher;
    },
    []
  );

  const resetAccountingDefaults = useCallback(() => {
    try {
      cachedRaw = null;
      cachedParsed = DEFAULT_ACCOUNTING_STATE;
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(ACCOUNTING_EVENT));
    } catch {
      // ignore
    }
  }, []);

  return (
    <AccountingContext.Provider
      value={{
        accounts: liveAccounts,
        vouchers: state.vouchers,
        invoices: state.invoices,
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
      }}
    >
      {children}
    </AccountingContext.Provider>
  );
}

export function useAccounting() {
  const ctx = useContext(AccountingContext);
  if (!ctx) {
    throw new Error('useAccounting must be used inside AccountingProvider');
  }
  return ctx;
}
