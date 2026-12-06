'use client';

import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { formatBDT } from '@/lib/data';
import {
  computeFinancialStatements,
  computeTrialBalance,
  downloadCsv,
} from '@/lib/accounting-store';
import { AccountingVoucher, ChartOfAccount, FundSummary } from '@/lib/types';
import {
  SecondaryButton,
  SectionHeader,
  StatusLabel,
  Surface,
  TabBar,
} from '@/components/ui/Primitives';

export function FinanceReportsSection({
  accounts,
  vouchers,
  trialBalance,
  statements,
  fundSummaries,
  onPrintVoucher,
}: {
  accounts: ChartOfAccount[];
  vouchers: AccountingVoucher[];
  trialBalance: ReturnType<typeof computeTrialBalance>;
  statements: ReturnType<typeof computeFinancialStatements>;
  fundSummaries: FundSummary[];
  onPrintVoucher: (voucher: AccountingVoucher) => void;
  onResetDefaults?: () => void;
}) {
  const [reportTab, setReportTab] = useState<
    'trial-balance' | 'income-exp' | 'balance-sheet' | 'funds' | 'day-book'
  >('trial-balance');

  const postedVouchers = vouchers.filter((v) => v.status === 'Posted');

  const handleExportActiveReportCsv = () => {
    if (reportTab === 'trial-balance') {
      downloadCsv(
        'mahadush-shaikh-idris-trial-balance.csv',
        ['Code', 'Account Name', 'Type', 'Parent Group', 'Debit (BDT)', 'Credit (BDT)'],
        [
          ...trialBalance.rows.map((r) => [
            r.code,
            r.name,
            r.type,
            r.parentGroup,
            r.debit,
            r.credit,
          ]),
          [
            'TOTAL',
            'Trial Balance Equilibrium',
            '',
            '',
            trialBalance.totalDebit,
            trialBalance.totalCredit,
          ],
        ]
      );
      return;
    }

    if (reportTab === 'income-exp') {
      downloadCsv(
        'mahadush-shaikh-idris-income-expenditure.csv',
        ['Section', 'Code', 'Account Name', 'Amount (BDT)'],
        [
          ...statements.incomeRows.map((r) => ['Income', r.code, r.name, r.balance]),
          ['Income', 'TOTAL', 'Total Revenue & Grants', statements.totalIncome],
          ...statements.expenseRows.map((r) => ['Expenditure', r.code, r.name, r.balance]),
          ['Expenditure', 'TOTAL', 'Total Operating & Welfare Expenses', statements.totalExpense],
          ['Summary', 'SURPLUS', 'Net Institutional Surplus', statements.netSurplus],
        ]
      );
      return;
    }

    if (reportTab === 'balance-sheet') {
      downloadCsv(
        'mahadush-shaikh-idris-balance-sheet.csv',
        ['Section', 'Code', 'Account Name', 'Amount (BDT)'],
        [
          ...statements.assetRows.map((r) => ['Assets', r.code, r.name, r.balance]),
          ['Assets', 'TOTAL', 'Total Assets', statements.totalAssets],
          ...statements.liabilityRows.map((r) => ['Liabilities', r.code, r.name, r.balance]),
          ...statements.equityRows.map((r) => ['Waqf & Equity', r.code, r.name, r.balance]),
          ['Surplus', 'NET', 'Current Session Net Surplus', statements.netSurplus],
          [
            'Summary',
            'TOTAL',
            'Total Liabilities & Institutional Funds',
            statements.totalLiabilitiesAndEquity,
          ],
        ]
      );
      return;
    }

    if (reportTab === 'funds') {
      downloadCsv(
        'mahadush-shaikh-idris-fund-utilization.csv',
        [
          'Fund Category',
          'Classification',
          'Opening Balance',
          'Inflow (BDT)',
          'Outflow (BDT)',
          'Closing Available (BDT)',
        ],
        fundSummaries.map((f) => [
          f.fund,
          f.restricted ? 'Restricted Shariah Trust' : 'Unrestricted General',
          f.openingBalance,
          f.totalInflow,
          f.totalOutflow,
          f.availableBalance,
        ])
      );
      return;
    }

    downloadCsv(
      'mahadush-shaikh-idris-day-book.csv',
      ['Date', 'Voucher No', 'Type', 'Fund', 'Party', 'Debit A/C', 'Credit A/C', 'Amount (BDT)'],
      postedVouchers.map((v) => [
        v.date,
        v.voucherNo,
        v.voucherType,
        v.fundCategory,
        v.partyName,
        v.debitAccountCode,
        v.creditAccountCode,
        v.amount,
      ])
    );
  };

  const accountNameByCode = new Map(accounts.map((a) => [a.code, `${a.code} — ${a.name}`]));

  return (
    <Surface className="p-4 sm:p-6">
      <SectionHeader
        title="Institutional Financial Statements & Audit Reports"
        subtitle="Real-time double-entry statements computed directly from Chart of Accounts and Posted Vouchers"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton onClick={handleExportActiveReportCsv}>
              <Download className="w-3.5 h-3.5 mr-1.5 inline" />
              Export CSV
            </SecondaryButton>
            <SecondaryButton onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5 mr-1.5 inline" />
              Print Statement
            </SecondaryButton>
          </div>
        }
      />

      <div className="mt-3">
        <TabBar
          tabs={[
            { id: 'trial-balance', label: 'Trial Balance' },
            { id: 'income-exp', label: 'Income & Expenditure' },
            { id: 'balance-sheet', label: 'Balance Sheet' },
            { id: 'funds', label: 'Zakat & Lillah Utilization' },
            { id: 'day-book', label: 'Day Book', count: postedVouchers.length },
          ]}
          activeTab={reportTab}
          onChange={(id) => setReportTab(id as typeof reportTab)}
        />
      </div>

      {/* 1. Trial Balance */}
      {reportTab === 'trial-balance' && (
        <div className="mt-5 space-y-4">
          <div
            className={`px-4 py-3 border rounded-lg flex flex-wrap items-center justify-between gap-3 text-[13px] ${
              trialBalance.isBalanced
                ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            <div className="font-medium">
              {trialBalance.isBalanced
                ? 'Trial Balance Equilibrium Verified: Total Debits equal Total Credits.'
                : 'Trial Balance Variance Detected — inspect recent journal adjustments.'}
            </div>
            <div className="tabular-nums font-semibold">
              DR {formatBDT(trialBalance.totalDebit)} · CR {formatBDT(trialBalance.totalCredit)}
            </div>
          </div>

          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2.5 pr-4 font-medium">A/C Code</th>
                  <th className="py-2.5 pr-4 font-medium">Account Head</th>
                  <th className="py-2.5 pr-4 font-medium">Type</th>
                  <th className="py-2.5 pr-4 font-medium">Group</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Debit (৳)</th>
                  <th className="py-2.5 font-medium text-right">Credit (৳)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {trialBalance.rows.map((row) => (
                  <tr key={row.code} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 pr-4 tabular-nums font-medium text-[#14532D]">
                      {row.code}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-[#0F172A]">{row.name}</td>
                    <td className="py-2.5 pr-4 text-[#475569]">{row.type}</td>
                    <td className="py-2.5 pr-4 text-[#64748B]">{row.parentGroup}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">
                      {row.debit > 0 ? formatBDT(row.debit) : '—'}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {row.credit > 0 ? formatBDT(row.credit) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#F8FAFC] border-t-2 border-[#E2E8F0] text-[13.5px] font-semibold text-[#0F172A]">
                  <td colSpan={4} className="py-3 pr-4 text-right">
                    Total Trial Balance
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums text-[#14532D]">
                    {formatBDT(trialBalance.totalDebit)}
                  </td>
                  <td className="py-3 text-right tabular-nums text-[#14532D]">
                    {formatBDT(trialBalance.totalCredit)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* 2. Income & Expenditure Statement */}
      {reportTab === 'income-exp' && (
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:pr-6 lg:border-r lg:border-[#E2E8F0]">
            <h3 className="text-[14px] font-semibold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
              Institutional Income &amp; Revenue (YTD)
            </h3>
            <dl className="mt-3 space-y-2.5 text-[13px]">
              {statements.incomeRows.map((row) => (
                <div key={row.code} className="flex justify-between gap-4">
                  <dt className="text-[#475569]">
                    <span className="tabular-nums text-[#64748B] mr-2">{row.code}</span>
                    {row.name}
                  </dt>
                  <dd className="tabular-nums font-medium text-[#0F172A] shrink-0">
                    {formatBDT(row.balance)}
                  </dd>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t border-[#E2E8F0] font-semibold text-[#14532D]">
                <dt>Total Revenue &amp; Grants</dt>
                <dd className="tabular-nums">{formatBDT(statements.totalIncome)}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
              Institutional Expenditure (YTD)
            </h3>
            <dl className="mt-3 space-y-2.5 text-[13px]">
              {statements.expenseRows.map((row) => (
                <div key={row.code} className="flex justify-between gap-4">
                  <dt className="text-[#475569]">
                    <span className="tabular-nums text-[#64748B] mr-2">{row.code}</span>
                    {row.name}
                  </dt>
                  <dd className="tabular-nums font-medium text-[#0F172A] shrink-0">
                    {formatBDT(row.balance)}
                  </dd>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t border-[#E2E8F0] font-semibold text-[#0F172A]">
                <dt>Total Operating &amp; Welfare Expenses</dt>
                <dd className="tabular-nums">{formatBDT(statements.totalExpense)}</dd>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[#E2E8F0] text-[14px] font-semibold text-[#14532D]">
                <dt>Net Institutional Surplus (Income - Expense)</dt>
                <dd className="tabular-nums">{formatBDT(statements.netSurplus)}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* 3. Balance Sheet */}
      {reportTab === 'balance-sheet' && (
        <div className="mt-5 space-y-5">
          <div
            className={`px-4 py-2.5 border rounded-lg flex flex-wrap items-center justify-between gap-2 text-[13px] ${
              statements.balanceSheetBalanced
                ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            <span className="font-medium">
              {statements.balanceSheetBalanced
                ? 'Balance Sheet Reconciled: Total Assets = Total Liabilities + Waqf/Endowment + Net Surplus'
                : 'Balance Sheet Reconciliation Variance'}
            </span>
            <span className="tabular-nums font-semibold">
              {formatBDT(statements.totalAssets)} ={' '}
              {formatBDT(statements.totalLiabilitiesAndEquity)}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:pr-6 lg:border-r lg:border-[#E2E8F0]">
              <h3 className="text-[14px] font-semibold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
                Assets (Cash, Bank &amp; Receivables)
              </h3>
              <dl className="mt-3 space-y-2.5 text-[13px]">
                {statements.assetRows.map((row) => (
                  <div key={row.code} className="flex justify-between gap-4">
                    <dt className="text-[#475569]">
                      <span className="tabular-nums text-[#64748B] mr-2">{row.code}</span>
                      {row.name}
                    </dt>
                    <dd className="tabular-nums font-medium text-[#0F172A]">
                      {formatBDT(row.balance)}
                    </dd>
                  </div>
                ))}
                <div className="flex justify-between pt-3 border-t border-[#E2E8F0] font-semibold text-[#14532D]">
                  <dt>Total Assets</dt>
                  <dd className="tabular-nums">{formatBDT(statements.totalAssets)}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-[14px] font-semibold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
                Liabilities, Restricted Reserves &amp; Waqf Equity
              </h3>
              <dl className="mt-3 space-y-2.5 text-[13px]">
                {statements.liabilityRows.map((row) => (
                  <div key={row.code} className="flex justify-between gap-4">
                    <dt className="text-[#475569]">
                      <span className="tabular-nums text-[#64748B] mr-2">{row.code}</span>
                      {row.name}
                    </dt>
                    <dd className="tabular-nums font-medium text-[#0F172A]">
                      {formatBDT(row.balance)}
                    </dd>
                  </div>
                ))}
                {statements.equityRows.map((row) => (
                  <div key={row.code} className="flex justify-between gap-4 pt-1">
                    <dt className="text-[#475569]">
                      <span className="tabular-nums text-[#64748B] mr-2">{row.code}</span>
                      {row.name}
                    </dt>
                    <dd className="tabular-nums font-medium text-[#0F172A]">
                      {formatBDT(row.balance)}
                    </dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4">
                  <dt className="text-[#475569]">Current Session Net Surplus</dt>
                  <dd className="tabular-nums font-medium text-[#14532D]">
                    {formatBDT(statements.netSurplus)}
                  </dd>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E2E8F0] font-semibold text-[#14532D]">
                  <dt>Total Liabilities &amp; Institutional Funds</dt>
                  <dd className="tabular-nums">
                    {formatBDT(statements.totalLiabilitiesAndEquity)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* 4. Fund Utilization */}
      {reportTab === 'funds' && (
        <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">Fund Category</th>
                <th className="py-2.5 pr-4 font-medium">Shariah Classification</th>
                <th className="py-2.5 pr-4 font-medium text-right">Opening Balance</th>
                <th className="py-2.5 pr-4 font-medium text-right">Receipts (Inflow)</th>
                <th className="py-2.5 pr-4 font-medium text-right">Disbursed (Outflow)</th>
                <th className="py-2.5 font-medium text-right">Closing Available</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {fundSummaries.map((f) => (
                <tr key={f.fund} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 pr-4">
                    <div className="font-medium text-[#0F172A]">{f.fund}</div>
                  </td>
                  <td className="py-3 pr-4 text-[12.5px] text-[#475569]">
                    {f.restricted ? 'Restricted Shariah Trust' : 'Unrestricted General'}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums">
                    {formatBDT(f.openingBalance)}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums text-[#14532D]">
                    +{formatBDT(f.totalInflow)}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums text-[#991B1B]">
                    -{formatBDT(f.totalOutflow)}
                  </td>
                  <td className="py-3 text-right tabular-nums font-semibold text-[#14532D]">
                    {formatBDT(f.availableBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. Day Book */}
      {reportTab === 'day-book' && (
        <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-3 font-medium">Date</th>
                <th className="py-2.5 pr-3 font-medium">Voucher #</th>
                <th className="py-2.5 pr-3 font-medium">Party &amp; Fund</th>
                <th className="py-2.5 pr-3 font-medium">Debit Account</th>
                <th className="py-2.5 pr-3 font-medium">Credit Account</th>
                <th className="py-2.5 pr-3 font-medium text-right">Amount</th>
                <th className="py-2.5 pr-3 font-medium text-right">Status</th>
                <th className="py-2.5 font-medium text-right">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
              {postedVouchers.map((v) => (
                <tr key={v.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 pr-3 tabular-nums text-[#64748B] whitespace-nowrap">
                    {v.date}
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums font-medium text-[#0F172A] whitespace-nowrap">
                    {v.voucherNo}
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="font-medium text-[#0F172A]">{v.partyName}</div>
                    <div className="text-[11px] text-[#64748B]">{v.fundCategory}</div>
                  </td>
                  <td className="py-2.5 pr-3 text-[#475569]">
                    {accountNameByCode.get(v.debitAccountCode) ?? v.debitAccountCode}
                  </td>
                  <td className="py-2.5 pr-3 text-[#475569]">
                    {accountNameByCode.get(v.creditAccountCode) ?? v.creditAccountCode}
                  </td>
                  <td className="py-2.5 pr-3 text-right tabular-nums font-semibold text-[#0F172A]">
                    {formatBDT(v.amount)}
                  </td>
                  <td className="py-2.5 pr-3 text-right">
                    <StatusLabel status={v.status} />
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onPrintVoucher(v)}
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
      )}
    </Surface>
  );
}
