'use client';

import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { VOUCHER_TYPE_META, formatBDT } from '@/lib/data';
import { CreateVoucherInput } from '@/lib/accounting-store';
import {
  AccountingVoucher,
  ChartOfAccount,
  FundCategory,
  FundSummary,
  PaymentMode,
  VoucherStatus,
  VoucherType,
} from '@/lib/types';
import {
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  inputClassName,
} from '@/components/ui/Primitives';

const PAYMENT_MODES: PaymentMode[] = [
  'Cash',
  'Islami Bank',
  'Al-Arafah Bank',
  'bKash',
  'Nagad',
  'Journal Adjustment',
];

const FUND_OPTIONS: FundCategory[] = [
  'General Fund',
  'Zakat Fund',
  'Lillah Boarding Fund',
  'Sadaqah & Fitrah',
  'Waqf / Development',
];

function getDefaultAccountsForType(
  voucherType: VoucherType,
  zvMode: 'Inflow' | 'Outflow'
): {
  debitCode: string;
  creditCode: string;
  fund: FundCategory;
  mode: PaymentMode;
} {
  switch (voucherType) {
    case 'RV':
      return { debitCode: '1102', creditCode: '4201', fund: 'General Fund', mode: 'Islami Bank' };
    case 'PV':
      return { debitCode: '5102', creditCode: '1101', fund: 'General Fund', mode: 'Cash' };
    case 'CV':
      return { debitCode: '1102', creditCode: '1101', fund: 'General Fund', mode: 'Islami Bank' };
    case 'JV':
      return {
        debitCode: '1201',
        creditCode: '4101',
        fund: 'General Fund',
        mode: 'Journal Adjustment',
      };
    case 'ZV':
      return zvMode === 'Inflow'
        ? { debitCode: '1103', creditCode: '2201', fund: 'Zakat Fund', mode: 'Al-Arafah Bank' }
        : { debitCode: '5301', creditCode: '1101', fund: 'Zakat Fund', mode: 'Cash' };
    case 'SV':
      return { debitCode: '5101', creditCode: '1102', fund: 'General Fund', mode: 'Islami Bank' };
    default:
      return { debitCode: '1101', creditCode: '4101', fund: 'General Fund', mode: 'Cash' };
  }
}

export function VoucherFormModal({
  open,
  initialType = 'RV',
  initialZvMode = 'Inflow',
  initialFund,
  initialPartyName = '',
  initialAmount = '',
  initialReferenceId = '',
  initialNarration = '',
  preparedBy,
  isPeriodLocked = false,
  accounts,
  fundSummaries,
  onClose,
  onCreateVoucher,
  onOpenPrint,
}: {
  open: boolean;
  initialType?: VoucherType;
  initialZvMode?: 'Inflow' | 'Outflow';
  initialFund?: FundCategory;
  initialPartyName?: string;
  initialAmount?: string;
  initialReferenceId?: string;
  initialNarration?: string;
  preparedBy?: string;
  isPeriodLocked?: boolean;
  accounts: ChartOfAccount[];
  fundSummaries: FundSummary[];
  onClose: () => void;
  onCreateVoucher: (input: CreateVoucherInput) => AccountingVoucher;
  onOpenPrint?: (voucher: AccountingVoucher) => void;
}) {
  const defaults = getDefaultAccountsForType(initialType, initialZvMode);

  const [voucherType, setVoucherType] = useState<VoucherType>(initialType);
  const [zvMode, setZvMode] = useState<'Inflow' | 'Outflow'>(initialZvMode);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [fundCategory, setFundCategory] = useState<FundCategory>(initialFund ?? defaults.fund);
  const [partyName, setPartyName] = useState(initialPartyName);
  const [partyRole, setPartyRole] = useState('');
  const [referenceId, setReferenceId] = useState(initialReferenceId);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(defaults.mode);
  const [debitCode, setDebitCode] = useState(defaults.debitCode);
  const [creditCode, setCreditCode] = useState(defaults.creditCode);
  const [amount, setAmount] = useState(initialAmount);
  const [narrationEn, setNarrationEn] = useState(initialNarration);
  const [status, setStatus] = useState<VoucherStatus>('Posted');
  const [printAfterSave, setPrintAfterSave] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const applyTypeDefaults = (nextType: VoucherType, nextZvMode: 'Inflow' | 'Outflow') => {
    const next = getDefaultAccountsForType(nextType, nextZvMode);
    setDebitCode(next.debitCode);
    setCreditCode(next.creditCode);
    if (nextType === 'ZV') {
      setFundCategory((prev) => (prev === 'General Fund' ? 'Zakat Fund' : prev));
    } else if (nextType === 'CV' || nextType === 'JV') {
      setFundCategory('General Fund');
    }
    setPaymentMode(next.mode);
    setErrorMsg('');
  };

  const cashBankAccounts = accounts.filter(
    (a) => a.parentGroup === 'Current Assets' || a.parentGroup === 'Bank Accounts'
  );

  const debitOptions =
    voucherType === 'CV'
      ? cashBankAccounts
      : voucherType === 'RV' || (voucherType === 'ZV' && zvMode === 'Inflow')
        ? cashBankAccounts
        : voucherType === 'PV' || (voucherType === 'ZV' && zvMode === 'Outflow')
          ? accounts.filter((a) => a.type === 'Expense' || a.type === 'Liability')
          : accounts;

  const creditOptions =
    voucherType === 'CV'
      ? cashBankAccounts
      : voucherType === 'RV' || (voucherType === 'ZV' && zvMode === 'Inflow')
        ? accounts.filter((a) => a.type === 'Income' || a.type === 'Liability' || a.type === 'Equity')
        : voucherType === 'PV' || (voucherType === 'ZV' && zvMode === 'Outflow')
          ? cashBankAccounts
          : accounts;

  const selectedFundSummary = fundSummaries.find((f) => f.fund === fundCategory);
  const isOutflow =
    voucherType === 'PV' ||
    voucherType === 'SV' ||
    (voucherType === 'ZV' && zvMode === 'Outflow');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (isPeriodLocked) {
      setErrorMsg('Fiscal period is locked. Posting new vouchers is currently disabled.');
      return;
    }
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      setErrorMsg('Please enter a valid positive amount.');
      return;
    }
    if (debitCode === creditCode) {
      setErrorMsg('Debit and Credit accounts cannot be identical.');
      return;
    }
    if (!partyName.trim() || !narrationEn.trim()) {
      setErrorMsg('Party / Payee name and Narration are required.');
      return;
    }
    if (
      status === 'Posted' &&
      isOutflow &&
      selectedFundSummary?.restricted &&
      amt > selectedFundSummary.availableBalance
    ) {
      setErrorMsg(
        `Insufficient ${fundCategory} balance (${formatBDT(selectedFundSummary.availableBalance)} available). Shariah governance prevents disbursing beyond restricted fund balance.`
      );
      return;
    }

    const created = onCreateVoucher({
      voucherType,
      date,
      fundCategory,
      partyName,
      partyRole: partyRole || undefined,
      referenceId: referenceId || undefined,
      paymentMode,
      debitAccountCode: debitCode,
      creditAccountCode: creditCode,
      amount: amt,
      narrationEn,
      preparedBy,
      status,
      flowDirection:
        voucherType === 'CV'
          ? 'Transfer'
          : voucherType === 'JV'
            ? 'Adjustment'
            : isOutflow
              ? 'Outflow'
              : 'Inflow',
    });

    onClose();
    if (printAfterSave && onOpenPrint) {
      onOpenPrint(created);
    }
  };

  return (
    <Modal
      open={open}
      title="Issue Double-Entry Voucher"
      subtitle="Posted entries immediately update Chart of Accounts, General Ledger, Fund Balances, and Statements"
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {isPeriodLocked && (
          <div className="flex items-center gap-2.5 text-[12.5px] text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 rounded-md">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              Financial Period Lock is active. Voucher posting is blocked until unlocked in System
              Settings.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FormField label="Voucher Type" required>
            <select
              value={voucherType}
              onChange={(e) => {
                const nextType = e.target.value as VoucherType;
                setVoucherType(nextType);
                applyTypeDefaults(nextType, zvMode);
              }}
              className={inputClassName}
            >
              {(['RV', 'PV', 'CV', 'JV', 'ZV'] as VoucherType[]).map((t) => (
                <option key={t} value={t}>
                  {t} — {VOUCHER_TYPE_META[t].label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Voucher Date" required>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${inputClassName} tabular-nums`}
            />
          </FormField>

          <FormField label="Shariah Fund Tag" required>
            <select
              value={fundCategory}
              onChange={(e) => setFundCategory(e.target.value as FundCategory)}
              className={inputClassName}
            >
              {FUND_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        {voucherType === 'ZV' && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3.5 py-2.5">
            <div className="text-[12px] text-[#475569]">
              Zakat / Lillah / Donation Direction:
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setZvMode('Inflow');
                  applyTypeDefaults('ZV', 'Inflow');
                }}
                className={`px-3 py-1 text-[12px] rounded-[4px] border cursor-pointer transition-colors ${
                  zvMode === 'Inflow'
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                Donation Receipt (Inflow)
              </button>
              <button
                type="button"
                onClick={() => {
                  setZvMode('Outflow');
                  applyTypeDefaults('ZV', 'Outflow');
                }}
                className={`px-3 py-1 text-[12px] rounded-[4px] border cursor-pointer transition-colors ${
                  zvMode === 'Outflow'
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                Mustahiq / Boarding Grant (Outflow)
              </button>
            </div>
          </div>
        )}

        {selectedFundSummary && (
          <div className="flex items-center justify-between text-[12px] px-3.5 py-2 border border-[#E2E8F0] bg-[#F8FAFC] rounded-md">
            <span className="text-[#475569]">
              Available Balance ({selectedFundSummary.fund}):
            </span>
            <span className="font-semibold text-[#14532D] tabular-nums">
              {formatBDT(selectedFundSummary.availableBalance)}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField
            label={
              voucherType === 'RV' || (voucherType === 'ZV' && zvMode === 'Inflow')
                ? 'Received From (Donor / Party)'
                : voucherType === 'CV'
                  ? 'Transfer Label'
                  : 'Paid To (Payee / Vendor / Student)'
            }
            required
          >
            <input
              type="text"
              required
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              placeholder={
                voucherType === 'CV'
                  ? 'e.g., Cash Deposit to Islami Bank'
                  : 'e.g., Haji Md. Abdul Karim / Uttara Agro'
              }
              className={inputClassName}
            />
          </FormField>

          <FormField label="Payment / Settlement Mode" required>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
              className={inputClassName}
            >
              {PAYMENT_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Debit Account (DR)" required>
            <select
              value={debitCode}
              onChange={(e) => setDebitCode(e.target.value)}
              className={inputClassName}
            >
              {debitOptions.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.code} — {a.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Credit Account (CR)" required>
            <select
              value={creditCode}
              onChange={(e) => setCreditCode(e.target.value)}
              className={inputClassName}
            >
              {creditOptions.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.code} — {a.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FormField label="Amount (BDT)" required>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g., 25000"
              className={`${inputClassName} tabular-nums`}
            />
          </FormField>

          <FormField label="Party Role / Category">
            <input
              type="text"
              value={partyRole}
              onChange={(e) => setPartyRole(e.target.value)}
              placeholder="e.g., Zakat Donor / Mess Vendor"
              className={inputClassName}
            />
          </FormField>

          <FormField label="External Reference / Bill #">
            <input
              type="text"
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              placeholder="e.g., BILL-2026-44"
              className={inputClassName}
            />
          </FormField>
        </div>

        <FormField label="Narration" required>
          <input
            type="text"
            required
            value={narrationEn}
            onChange={(e) => setNarrationEn(e.target.value)}
            placeholder="Clear institutional description for audit & ledger"
            className={inputClassName}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <FormField label="Posting Status">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as VoucherStatus)}
              className={inputClassName}
            >
              <option value="Posted">Approve &amp; Post Immediately</option>
              <option value="Pending">Save as Pending Approval</option>
            </select>
          </FormField>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-[12.5px] text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={printAfterSave}
                onChange={(e) => setPrintAfterSave(e.target.checked)}
                className="accent-[#14532D] w-4 h-4"
              />
              <span>Open printable voucher slip after saving</span>
            </label>
          </div>
        </div>

        {errorMsg && (
          <div className="text-[12.5px] text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-md">
            {errorMsg}
          </div>
        )}

        <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton type="submit" disabled={isPeriodLocked}>
            {status === 'Posted' ? 'Post Voucher' : 'Save Pending Voucher'}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
