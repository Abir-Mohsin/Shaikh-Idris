'use client';

import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { FUND_METADATA, VOUCHER_TYPE_META, formatBDT, numberToWordsEn } from '@/lib/data';
import { AccountingVoucher, ChartOfAccount } from '@/lib/types';
import { PrimaryButton, SecondaryButton, StatusLabel } from '@/components/ui/Primitives';

export function VoucherPrintModal({
  voucher,
  accounts,
  onClose,
}: {
  voucher: AccountingVoucher | null;
  accounts: ChartOfAccount[];
  onClose: () => void;
}) {
  useEffect(() => {
    if (!voucher) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [voucher, onClose]);

  if (!voucher) return null;

  const typeMeta = VOUCHER_TYPE_META[voucher.voucherType];
  const fundMeta = FUND_METADATA.find((f) => f.fund === voucher.fundCategory);
  const debitAcc = accounts.find((a) => a.code === voucher.debitAccountCode);
  const creditAcc = accounts.find((a) => a.code === voucher.creditAccountCode);

  const flowTag =
    voucher.flowDirection === 'Inflow'
      ? 'Credit / Receipt'
      : voucher.flowDirection === 'Outflow'
        ? 'Debit / Disbursement'
        : voucher.flowDirection === 'Transfer'
          ? 'Contra Transfer'
          : 'Journal Adjustment';

  return (
    <div
      className="print-voucher-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Print Voucher ${voucher.voucherNo}`}
    >
      <div className="print-voucher-dialog w-full max-w-3xl bg-white border border-[#E2E8F0] rounded-lg max-h-[92vh] flex flex-col">
        {/* Top Modal Controls — hidden on print */}
        <div className="no-print flex items-center justify-between gap-4 px-6 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] rounded-t-lg">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              Official Voucher Preview ({voucher.voucherNo})
            </h3>
            <p className="text-[12px] text-[#64748B]">
              A4/A5 institutional voucher slip · Ready for print or PDF export
            </p>
          </div>
          <div className="flex items-center gap-2">
            <PrimaryButton
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </PrimaryButton>
            <SecondaryButton onClick={onClose}>Close</SecondaryButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close voucher preview"
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md hover:bg-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Institutional Slip */}
        <div className="print-voucher-sheet p-6 sm:p-8 overflow-y-auto bg-white">
          <div className="border border-[#CBD5E1] p-6 sm:p-7 bg-white">
            {/* Institutional Header */}
            <div className="text-center pb-4 border-b-2 border-[#14532D]">
              <div className="font-arabic text-[15px] text-[#14532D]" dir="rtl">
                بسم الله الرحمن الرحيم · معهد الشيخ إدريس الإسلامي
              </div>
              <div className="mt-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-center sm:gap-3">
                <h2 className="text-[20px] font-semibold text-[#14532D] tracking-[-0.015em] uppercase">
                  Mahadush Shaikh Idris Al-Islami
                </h2>
              </div>
              <p className="text-[11.5px] text-[#64748B] mt-1">
                Main Campus: Sector 11, Uttara, Dhaka-1230 · Accounts &amp; Treasury Office
              </p>

              {/* Voucher Title Banner */}
              <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 border border-[#14532D] px-5 py-1.5 bg-[#F8FAFC]">
                <span className="text-[13px] font-semibold uppercase tracking-[0.04em] text-[#14532D]">
                  {typeMeta.label}
                </span>
              </div>
            </div>

            {/* Voucher Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-[#E2E8F0] text-[12.5px]">
              <div>
                <div className="text-[11px] text-[#64748B]">Voucher No.</div>
                <div className="font-semibold text-[#0F172A] tabular-nums mt-0.5">
                  {voucher.voucherNo}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Date</div>
                <div className="font-medium text-[#0F172A] tabular-nums mt-0.5">
                  {voucher.date}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Fund</div>
                <div className="font-medium text-[#14532D] mt-0.5">{voucher.fundCategory}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Mode</div>
                <div className="font-medium text-[#0F172A] mt-0.5 flex items-center gap-2">
                  <span>{voucher.paymentMode}</span>
                  <span className="no-print">
                    <StatusLabel status={voucher.status} />
                  </span>
                </div>
              </div>
            </div>

            {/* Party & Reference */}
            <div className="py-3.5 border-b border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px]">
              <div>
                <span className="text-[#64748B]">Received From / Paid To: </span>
                <span className="font-semibold text-[#0F172A]">{voucher.partyName}</span>
                {voucher.partyRole && (
                  <span className="block text-[11.5px] text-[#64748B] mt-0.5">
                    {voucher.partyRole}
                  </span>
                )}
              </div>
              <div className="sm:text-right">
                <span className="text-[#64748B]">Entry Class: </span>
                <span className="font-medium text-[#0F172A]">{flowTag}</span>
                {voucher.referenceId && (
                  <span className="block text-[11.5px] text-[#64748B] tabular-nums mt-0.5">
                    Ref: {voucher.referenceId}
                  </span>
                )}
              </div>
            </div>

            {/* Double-Entry Ledger Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse border border-[#CBD5E1]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#CBD5E1] text-[11.5px] text-[#475569]">
                    <th className="py-2 px-3 border-r border-[#CBD5E1] font-semibold">A/C Code</th>
                    <th className="py-2 px-3 border-r border-[#CBD5E1] font-semibold">
                      Account Head &amp; Particulars
                    </th>
                    <th className="py-2 px-3 border-r border-[#CBD5E1] text-right font-semibold">
                      Debit
                    </th>
                    <th className="py-2 px-3 text-right font-semibold">Credit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                  <tr>
                    <td className="py-2.5 px-3 border-r border-[#CBD5E1] tabular-nums font-medium text-[#14532D]">
                      {voucher.debitAccountCode}
                    </td>
                    <td className="py-2.5 px-3 border-r border-[#CBD5E1]">
                      <div className="font-medium text-[#0F172A]">
                        {debitAcc?.name ?? voucher.debitAccountCode}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 border-r border-[#CBD5E1] text-right tabular-nums font-semibold text-[#0F172A]">
                      {formatBDT(voucher.amount)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#94A3B8]">—</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 border-r border-[#CBD5E1] tabular-nums font-medium text-[#14532D]">
                      {voucher.creditAccountCode}
                    </td>
                    <td className="py-2.5 px-3 border-r border-[#CBD5E1]">
                      <div className="font-medium text-[#0F172A]">
                        {creditAcc?.name ?? voucher.creditAccountCode}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 border-r border-[#CBD5E1] text-right tabular-nums text-[#94A3B8]">
                      —
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">
                      {formatBDT(voucher.amount)}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className="bg-[#F8FAFC] border-t-2 border-[#CBD5E1] text-[13px] font-semibold text-[#0F172A]">
                    <td colSpan={2} className="py-2.5 px-3 border-r border-[#CBD5E1] text-right">
                      Total
                    </td>
                    <td className="py-2.5 px-3 border-r border-[#CBD5E1] text-right tabular-nums text-[#14532D]">
                      {formatBDT(voucher.amount)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#14532D]">
                      {formatBDT(voucher.amount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Amount in Words & Narration */}
            <div className="mt-4 space-y-2 text-[12.5px] bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <div>
                <span className="text-[#64748B]">Amount in Words: </span>
                <span className="font-semibold text-[#0F172A]">
                  {numberToWordsEn(voucher.amount)}
                </span>
              </div>
              <div>
                <span className="text-[#64748B]">Narration: </span>
                <span className="text-[#0F172A]">{voucher.narrationEn}</span>
              </div>
            </div>

            {/* Shariah Fund Governance Footnote when restricted */}
            {fundMeta?.restricted && (
              <div className="mt-3 text-[11px] text-[#14532D] border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2">
                Shariah Fund Governance ({voucher.fundCategory}): {fundMeta.governanceNote}.
              </div>
            )}

            {/* Signature Blocks */}
            <div className="mt-12 pt-4 grid grid-cols-3 gap-6 text-center text-[11.5px] text-[#475569]">
              <div>
                <div className="text-[11px] text-[#0F172A] font-medium mb-1">
                  {voucher.preparedBy}
                </div>
                <div className="border-t border-[#94A3B8] pt-1.5">Prepared By</div>
              </div>
              <div>
                <div className="text-[11px] text-[#0F172A] font-medium mb-1">&nbsp;</div>
                <div className="border-t border-[#94A3B8] pt-1.5">Checked By</div>
              </div>
              <div>
                <div className="text-[11px] text-[#0F172A] font-medium mb-1">
                  {voucher.approvedBy || 'Pending Approval'}
                </div>
                <div className="border-t border-[#94A3B8] pt-1.5">Approved By (Mudir)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
