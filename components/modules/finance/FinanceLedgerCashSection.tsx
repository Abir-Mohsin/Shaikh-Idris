'use client';

import React, { useMemo, useState } from 'react';
import { Download, Plus, Search } from 'lucide-react';
import { formatBDT } from '@/lib/data';
import { computeGeneralLedger, downloadCsv } from '@/lib/accounting-store';
import {
  AccountingVoucher,
  ChartOfAccount,
  PaymentMode,
  StaffMember,
} from '@/lib/types';
import {
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatCard,
  StatusLabel,
  Surface,
  TabBar,
  inputClassName,
} from '@/components/ui/Primitives';

export function FinanceLedgerSection({
  accounts,
  vouchers,
  canManageAccounts = true,
  onAddAccountHead,
  onPrintVoucher,
}: {
  accounts: ChartOfAccount[];
  vouchers: AccountingVoucher[];
  canManageAccounts?: boolean;
  onAddAccountHead: (input: {
    code: string;
    name: string;
    nameBengali: string;
    type: ChartOfAccount['type'];
    parentGroup: string;
    openingBalance: number;
  }) => { ok: boolean; error?: string };
  onPrintVoucher: (voucher: AccountingVoucher) => void;
}) {
  const [subTab, setSubTab] = useState<'coa' | 'gl'>('coa');
  const [typeFilter, setTypeFilter] = useState<'All' | ChartOfAccount['type']>('All');
  const [coaSearch, setCoaSearch] = useState('');
  const [selectedCode, setSelectedCode] = useState<string>(accounts[1]?.code ?? '1102');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Add Account Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<ChartOfAccount['type']>('Expense');
  const [newParent, setNewParent] = useState('Operating Expenses');
  const [newOpeningBalance, setNewOpeningBalance] = useState('0');
  const [addError, setAddError] = useState('');

  const filteredAccounts = useMemo(() => {
    const q = coaSearch.trim().toLowerCase();
    return accounts.filter((a) => {
      if (typeFilter !== 'All' && a.type !== typeFilter) return false;
      if (!q) return true;
      return (
        a.code.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.parentGroup.toLowerCase().includes(q)
      );
    });
  }, [accounts, typeFilter, coaSearch]);

  const ledgerData = useMemo(
    () => computeGeneralLedger(selectedCode, accounts, vouchers),
    [selectedCode, accounts, vouchers]
  );

  const visibleLedgerRows = useMemo(() => {
    return ledgerData.rows.filter((r) => {
      if (dateFrom && r.date < dateFrom) return false;
      if (dateTo && r.date > dateTo) return false;
      return true;
    });
  }, [ledgerData.rows, dateFrom, dateTo]);

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    const res = onAddAccountHead({
      code: newCode,
      name: newName,
      nameBengali: newName.trim(),
      type: newType,
      parentGroup: newParent,
      openingBalance: Number(newOpeningBalance) || 0,
    });
    if (!res.ok) {
      setAddError(res.error ?? 'Failed to add account head.');
      return;
    }
    setAddModalOpen(false);
    setNewCode('');
    setNewName('');
    setNewOpeningBalance('0');
  };

  const handleExportCoaCsv = () => {
    downloadCsv(
      'mahadush-shaikh-idris-chart-of-accounts.csv',
      ['Code', 'Account Head', 'Type', 'Parent Group', 'Opening Balance', 'Live Balance'],
      filteredAccounts.map((a) => [
        a.code,
        a.name,
        a.type,
        a.parentGroup,
        a.openingBalance,
        a.balance,
      ])
    );
  };

  const handleExportLedgerCsv = () => {
    const headers = [
      'Date',
      'Voucher No',
      'Type',
      'Fund',
      'Particulars',
      'Contra Account',
      'Debit (BDT)',
      'Credit (BDT)',
      'Running Balance (BDT)',
    ];
    const rows = visibleLedgerRows.map((r) => [
      r.date,
      r.voucherNo,
      r.voucherType,
      r.fundCategory,
      r.particulars,
      r.contraAccount,
      r.debit,
      r.credit,
      r.runningBalance,
    ]);
    downloadCsv(`general-ledger-${selectedCode}.csv`, headers, rows);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Chart of Accounts & General Ledger"
          subtitle="Live account balances derived from opening positions plus posted double-entry vouchers"
          action={
            <div className="flex flex-wrap items-center gap-2">
              {subTab === 'coa' ? (
                <SecondaryButton onClick={handleExportCoaCsv}>
                  <Download className="w-3.5 h-3.5 mr-1.5 inline" />
                  Export COA CSV
                </SecondaryButton>
              ) : (
                <SecondaryButton onClick={handleExportLedgerCsv}>
                  <Download className="w-3.5 h-3.5 mr-1.5 inline" />
                  Export Ledger CSV
                </SecondaryButton>
              )}
              {canManageAccounts && (
                <PrimaryButton onClick={() => setAddModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-1.5 inline" />
                  Add Account Head
                </PrimaryButton>
              )}
            </div>
          }
        />

        <div className="mt-3">
          <TabBar
            tabs={[
              { id: 'coa', label: 'Chart of Accounts', count: accounts.length },
              { id: 'gl', label: 'General Ledger Statement', count: ledgerData.rows.length },
            ]}
            activeTab={subTab}
            onChange={(id) => setSubTab(id as 'coa' | 'gl')}
          />
        </div>

        {subTab === 'coa' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Asset', 'Liability', 'Equity', 'Income', 'Expense'] as const).map(
                  (t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className={`px-3 py-1 text-[12px] rounded-[4px] border cursor-pointer transition-colors ${
                        typeFilter === t
                          ? 'bg-[#14532D] text-white border-[#14532D] font-medium'
                          : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {t}
                    </button>
                  )
                )}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={coaSearch}
                  onChange={(e) => setCoaSearch(e.target.value)}
                  placeholder="Search code, head, or group..."
                  aria-label="Search chart of accounts"
                  className={`${inputClassName} pl-8 py-1.5 text-[12.5px]`}
                />
              </div>
            </div>

            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Code</th>
                    <th className="py-2.5 pr-4 font-medium">Account Head</th>
                    <th className="py-2.5 pr-4 font-medium">Type</th>
                    <th className="py-2.5 pr-4 font-medium">Group</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Opening</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Live Balance</th>
                    <th className="py-2.5 font-medium text-right">Ledger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {filteredAccounts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#64748B]">
                        No account heads match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredAccounts.map((acc) => (
                      <tr key={acc.code} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 pr-4 tabular-nums font-semibold text-[#14532D]">
                          {acc.code}
                        </td>
                        <td className="py-2.5 pr-4">
                          <div className="font-medium text-[#0F172A]">{acc.name}</div>
                        </td>
                        <td className="py-2.5 pr-4 text-[#475569]">{acc.type}</td>
                        <td className="py-2.5 pr-4 text-[#64748B]">{acc.parentGroup}</td>
                        <td className="py-2.5 pr-4 text-right tabular-nums text-[#64748B]">
                          {formatBDT(acc.openingBalance)}
                        </td>
                        <td className="py-2.5 pr-4 text-right tabular-nums font-semibold text-[#0F172A]">
                          {formatBDT(acc.balance)}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCode(acc.code);
                              setSubTab('gl');
                            }}
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            View Ledger
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {subTab === 'gl' && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-6">
                <FormField label="Select Ledger Account">
                  <select
                    value={selectedCode}
                    onChange={(e) => setSelectedCode(e.target.value)}
                    className={inputClassName}
                  >
                    {accounts.map((acc) => (
                      <option key={acc.code} value={acc.code}>
                        {acc.code} — {acc.name} ({acc.type})
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
              <div className="md:col-span-2">
                <FormField label="From Date">
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className={`${inputClassName} tabular-nums`}
                  />
                </FormField>
              </div>
              <div className="md:col-span-2">
                <FormField label="To Date">
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className={`${inputClassName} tabular-nums`}
                  />
                </FormField>
              </div>
              <div className="md:col-span-2 flex items-end">
                {(dateFrom || dateTo) && (
                  <SecondaryButton
                    onClick={() => {
                      setDateFrom('');
                      setDateTo('');
                    }}
                    className="w-full"
                  >
                    Clear Dates
                  </SecondaryButton>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 sm:p-4 text-[13px]">
              <div>
                <div className="text-[11px] text-[#64748B]">Opening Balance</div>
                <div className="font-semibold text-[#0F172A] tabular-nums mt-0.5">
                  {formatBDT(ledgerData.account?.openingBalance ?? 0)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Period Debits (DR)</div>
                <div className="font-semibold text-[#0F172A] tabular-nums mt-0.5">
                  {formatBDT(ledgerData.totalDebit)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Period Credits (CR)</div>
                <div className="font-semibold text-[#0F172A] tabular-nums mt-0.5">
                  {formatBDT(ledgerData.totalCredit)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Closing Balance</div>
                <div className="font-semibold text-[#14532D] tabular-nums mt-0.5">
                  {formatBDT(ledgerData.closingBalance)}
                </div>
              </div>
            </div>

            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-3 font-medium">Date</th>
                    <th className="py-2.5 pr-3 font-medium">Voucher #</th>
                    <th className="py-2.5 pr-3 font-medium">Fund</th>
                    <th className="py-2.5 pr-3 font-medium">Particulars &amp; Contra A/C</th>
                    <th className="py-2.5 pr-3 font-medium text-right">Debit</th>
                    <th className="py-2.5 pr-3 font-medium text-right">Credit</th>
                    <th className="py-2.5 pr-3 font-medium text-right">Running Balance</th>
                    <th className="py-2.5 font-medium text-right">Slip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                  <tr className="bg-[#F8FAFC]">
                    <td className="py-2.5 pr-3 text-[#64748B]">Opening</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">—</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">—</td>
                    <td className="py-2.5 pr-3 font-medium text-[#475569]">
                      Balance Brought Forward (Opening Position)
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-[#94A3B8]">—</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-[#94A3B8]">—</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums font-semibold text-[#0F172A]">
                      {formatBDT(ledgerData.account?.openingBalance ?? 0)}
                    </td>
                    <td className="py-2.5 text-right text-[#94A3B8]">—</td>
                  </tr>
                  {visibleLedgerRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-[#64748B]">
                        No posted voucher entries match the current account or date filters.
                      </td>
                    </tr>
                  ) : (
                    visibleLedgerRows.map((row) => {
                      const originalVoucher = vouchers.find((v) => v.id === row.voucherId);
                      return (
                        <tr key={row.voucherId} className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 pr-3 tabular-nums text-[#64748B] whitespace-nowrap">
                            {row.date}
                          </td>
                          <td className="py-2.5 pr-3 tabular-nums font-medium text-[#0F172A] whitespace-nowrap">
                            {row.voucherNo}
                          </td>
                          <td className="py-2.5 pr-3 text-[#475569] whitespace-nowrap">
                            {row.fundCategory}
                          </td>
                          <td className="py-2.5 pr-3">
                            <div className="text-[#0F172A]">{row.particulars}</div>
                            <div className="text-[11px] text-[#64748B]">
                              Contra: {row.contraAccount}
                            </div>
                          </td>
                          <td className="py-2.5 pr-3 text-right tabular-nums">
                            {row.debit > 0 ? formatBDT(row.debit) : '—'}
                          </td>
                          <td className="py-2.5 pr-3 text-right tabular-nums">
                            {row.credit > 0 ? formatBDT(row.credit) : '—'}
                          </td>
                          <td className="py-2.5 pr-3 text-right tabular-nums font-semibold text-[#14532D]">
                            {formatBDT(row.runningBalance)}
                          </td>
                          <td className="py-2.5 text-right">
                            {originalVoucher && (
                              <button
                                type="button"
                                onClick={() => onPrintVoucher(originalVoucher)}
                                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                              >
                                Print
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Surface>

      {/* Add Account Head Modal */}
      <Modal
        open={addModalOpen}
        title="Add New Chart of Accounts Head"
        subtitle="Create a custom Asset, Liability, Equity, Income, or Expense ledger head"
        onClose={() => setAddModalOpen(false)}
      >
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="4-Digit Account Code" required>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="e.g., 5309"
                className={`${inputClassName} tabular-nums`}
              />
            </FormField>
            <FormField label="Account Type" required>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as ChartOfAccount['type'])}
                className={inputClassName}
              >
                <option value="Asset">Asset</option>
                <option value="Liability">Liability</option>
                <option value="Equity">Equity</option>
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Account Name" required>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Examination Printing & Stationery"
                className={inputClassName}
              />
            </FormField>
            <FormField label="Opening Balance (BDT)" required>
              <input
                type="number"
                required
                min={0}
                value={newOpeningBalance}
                onChange={(e) => setNewOpeningBalance(e.target.value)}
                placeholder="0"
                className={`${inputClassName} tabular-nums`}
              />
            </FormField>
          </div>

          <FormField label="Parent Group" required>
            <input
              type="text"
              required
              value={newParent}
              onChange={(e) => setNewParent(e.target.value)}
              placeholder="e.g., Academic Expenses"
              className={inputClassName}
            />
          </FormField>

          {addError && <p className="text-[12px] text-[#991B1B]">{addError}</p>}

          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setAddModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Create Account Head</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function FinanceCashBankPayrollSection({
  accounts,
  vouchers,
  staff,
  isPeriodLocked = false,
  canTransact = true,
  onOpenContraModal,
  onDisburseSalary,
  onPrintVoucher,
}: {
  accounts: ChartOfAccount[];
  vouchers: AccountingVoucher[];
  staff: StaffMember[];
  isPeriodLocked?: boolean;
  canTransact?: boolean;
  onOpenContraModal: () => void;
  onDisburseSalary: (staffMember: StaffMember, paymentMode: PaymentMode) => void;
  onPrintVoucher: (voucher: AccountingVoucher) => void;
}) {
  const [salaryPaymentMode, setSalaryPaymentMode] = useState<PaymentMode>('Islami Bank');
  const [payrollSearch, setPayrollSearch] = useState('');
  const [payrollStatusFilter, setPayrollStatusFilter] = useState<'All' | 'Pending' | 'Paid'>('All');

  const liquidityAccounts = useMemo(
    () =>
      accounts.filter(
        (a) => a.parentGroup === 'Current Assets' || a.parentGroup === 'Bank Accounts'
      ),
    [accounts]
  );

  const accountFlows = useMemo(() => {
    const posted = vouchers.filter((v) => v.status === 'Posted');
    return liquidityAccounts.map((acc) => {
      const inflow = posted
        .filter((v) => v.debitAccountCode === acc.code)
        .reduce((s, v) => s + v.amount, 0);
      const outflow = posted
        .filter((v) => v.creditAccountCode === acc.code)
        .reduce((s, v) => s + v.amount, 0);
      return {
        ...acc,
        inflow,
        outflow,
      };
    });
  }, [liquidityAccounts, vouchers]);

  const filteredStaff = useMemo(() => {
    const q = payrollSearch.trim().toLowerCase();
    return staff.filter((st) => {
      if (payrollStatusFilter !== 'All' && st.payrollStatus !== payrollStatusFilter) return false;
      if (!q) return true;
      return (
        st.id.toLowerCase().includes(q) ||
        st.name.toLowerCase().includes(q) ||
        st.department.toLowerCase().includes(q)
      );
    });
  }, [staff, payrollSearch, payrollStatusFilter]);

  const totalCashAndBank = liquidityAccounts.reduce((s, a) => s + a.balance, 0);
  const totalMonthlyPayroll = staff.reduce(
    (s, m) => s + (m.basicSalary + m.allowances - m.deductions),
    0
  );
  const pendingStaffCount = staff.filter((s) => s.payrollStatus === 'Pending').length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Total Liquid Cash & Bank"
          value={formatBDT(totalCashAndBank)}
          trend={`Across ${liquidityAccounts.length} treasury accounts`}
          tone="success"
        />
        <StatCard
          title="Monthly Staff Payroll"
          value={formatBDT(totalMonthlyPayroll)}
          trend={`${staff.length} active faculty & staff`}
        />
        <StatCard
          title="Pending Salary Vouchers"
          value={pendingStaffCount.toString()}
          trend="Ready for SV disbursement"
          tone={pendingStaffCount > 0 ? 'warning' : 'neutral'}
        />
      </div>

      {/* Cash & Islamic Bank Register */}
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Cash Book & Islamic Bank Treasury Register"
          subtitle="Live reconciled balances with period inflow/outflow and contra treasury transfers"
          action={
            canTransact ? (
              <PrimaryButton disabled={isPeriodLocked} onClick={onOpenContraModal}>
                New Contra Transfer (CV)
              </PrimaryButton>
            ) : undefined
          }
        />

        <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">A/C Code</th>
                <th className="py-2.5 pr-4 font-medium">Cash / Bank Account</th>
                <th className="py-2.5 pr-4 font-medium text-right">Opening</th>
                <th className="py-2.5 pr-4 font-medium text-right">Posted Inflow (DR)</th>
                <th className="py-2.5 pr-4 font-medium text-right">Posted Outflow (CR)</th>
                <th className="py-2.5 pr-4 font-medium text-right">Closing Balance</th>
                <th className="py-2.5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {accountFlows.map((acc) => (
                <tr key={acc.code} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 pr-4 tabular-nums font-semibold text-[#14532D]">
                    {acc.code}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-[#0F172A]">{acc.name}</div>
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums text-[#64748B]">
                    {formatBDT(acc.openingBalance)}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums text-[#14532D]">
                    +{formatBDT(acc.inflow)}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums text-[#991B1B]">
                    -{formatBDT(acc.outflow)}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#0F172A]">
                    {formatBDT(acc.balance)}
                  </td>
                  <td className="py-3 text-right">
                    <StatusLabel status="Active" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      {/* Staff Payroll Disbursement & Salary Vouchers */}
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Payroll Disbursement & Salary Vouchers (SV)"
          subtitle="Disbursing salary automatically posts a double-entry SV voucher (DR 5101 / CR Cash or Bank)"
          action={
            canTransact ? (
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <span className="text-[12px] text-[#64748B] whitespace-nowrap">Pay From:</span>
                <select
                  aria-label="Payroll Payment Account"
                  value={salaryPaymentMode}
                  onChange={(e) => setSalaryPaymentMode(e.target.value as PaymentMode)}
                  className={`${inputClassName} py-1.5 flex-1 sm:flex-none sm:w-52`}
                >
                  <option value="Islami Bank">1102 — Islami Bank Main</option>
                  <option value="Cash">1101 — Cash in Hand</option>
                  <option value="Al-Arafah Bank">1103 — Al-Arafah Bank</option>
                </select>
              </div>
            ) : undefined
          }
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={payrollSearch}
              onChange={(e) => setPayrollSearch(e.target.value)}
              placeholder="Search staff ID, name, dept..."
              aria-label="Search payroll staff"
              className={`${inputClassName} pl-8 py-1.5 text-[12.5px]`}
            />
          </div>
          <div className="flex items-center gap-1.5">
            {(['All', 'Pending', 'Paid'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setPayrollStatusFilter(status)}
                className={`px-3 py-1 text-[12px] rounded-[4px] border cursor-pointer transition-colors ${
                  payrollStatusFilter === status
                    ? 'bg-[#14532D] text-white border-[#14532D] font-medium'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">Staff ID</th>
                <th className="py-2.5 pr-4 font-medium">Faculty / Staff Name</th>
                <th className="py-2.5 pr-4 font-medium">Department</th>
                <th className="py-2.5 pr-4 font-medium text-right">Basic</th>
                <th className="py-2.5 pr-4 font-medium text-right">Allowances</th>
                <th className="py-2.5 pr-4 font-medium text-right">Deductions</th>
                <th className="py-2.5 pr-4 font-medium text-right">Net Payable</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 font-medium text-right">Voucher Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-[#64748B]">
                    No staff records match the selected payroll filter.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((st) => {
                  const net = st.basicSalary + st.allowances - st.deductions;
                  const matchingVoucher = vouchers.find(
                    (v) =>
                      v.voucherType === 'SV' &&
                      v.status === 'Posted' &&
                      v.partyName.includes(st.id)
                  );
                  return (
                    <tr key={st.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 tabular-nums font-medium text-[#0F172A]">
                        {st.id}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#0F172A]">{st.name}</div>
                      </td>
                      <td className="py-3 pr-4 text-[#475569]">{st.department}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">
                        {formatBDT(st.basicSalary)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums">
                        {formatBDT(st.allowances)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums text-[#64748B]">
                        {formatBDT(st.deductions)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#14532D]">
                        {formatBDT(net)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusLabel status={st.payrollStatus} />
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        {st.payrollStatus === 'Pending' ? (
                          canTransact ? (
                            <button
                              type="button"
                              disabled={isPeriodLocked}
                              onClick={() => onDisburseSalary(st, salaryPaymentMode)}
                              className="text-[12.5px] font-medium text-[#14532D] hover:underline disabled:opacity-40 cursor-pointer"
                            >
                              Disburse &amp; Issue SV
                            </button>
                          ) : (
                            <span className="text-[12px] text-[#64748B]">Awaiting Accounts</span>
                          )
                        ) : matchingVoucher ? (
                          <button
                            type="button"
                            onClick={() => onPrintVoucher(matchingVoucher)}
                            className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Print {matchingVoucher.voucherNo}
                          </button>
                        ) : canTransact ? (
                          <button
                            type="button"
                            disabled={isPeriodLocked}
                            onClick={() => onDisburseSalary(st, salaryPaymentMode)}
                            className="text-[12.5px] font-medium text-[#64748B] hover:text-[#14532D] hover:underline disabled:opacity-40 cursor-pointer"
                          >
                            Issue SV
                          </button>
                        ) : (
                          <span className="text-[12px] text-[#64748B]">Settled</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
}
