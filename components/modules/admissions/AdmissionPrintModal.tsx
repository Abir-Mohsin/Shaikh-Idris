'use client';

import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import {
  AdmissionFilterState,
  ClassAnalyticsRow,
  DashboardAdmissionMetrics,
  UnifiedAdmissionRecord,
} from '@/lib/admission-engine';
import { PrimaryButton, SecondaryButton, StatusLabel } from '@/components/ui/Primitives';

export type PdfReportPreset =
  | 'complete'
  | 'class_wise'
  | 'campus_wise'
  | 'academic_year'
  | 'pending'
  | 'approved_enrolled'
  | 'individual'
  | 'selected';

export function AdmissionPrintModal({
  open,
  preset,
  records,
  classRows,
  campusRows,
  metrics,
  filters,
  individualRecord,
  onClose,
}: {
  open: boolean;
  preset: PdfReportPreset;
  records: UnifiedAdmissionRecord[];
  classRows: ClassAnalyticsRow[];
  campusRows: { campus: string; total: number; approved: number; enrolled: number; pending: number }[];
  metrics: DashboardAdmissionMetrics;
  filters: AdmissionFilterState;
  individualRecord?: UnifiedAdmissionRecord | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const presetTitles: Record<PdfReportPreset, string> = {
    complete: 'Complete Admission Report',
    class_wise: 'Class-wise Admission Report',
    campus_wise: 'Campus-wise Admission Report',
    academic_year: 'Academic Year Admission Summary',
    pending: 'Pending & Verification Queue Report',
    approved_enrolled: 'Approved & Enrolled Student List',
    individual: `Applicant Dossier — ${individualRecord?.id ?? ''}`,
    selected: 'Selected Applications Print Report',
  };

  const reportRecords = (() => {
    if (preset === 'pending') {
      return records.filter((r) => r.status === 'Pending' || r.status === 'Verified');
    }
    if (preset === 'approved_enrolled') {
      return records.filter((r) => r.status === 'Approved' || r.isEnrolled);
    }
    return records;
  })();

  const generatedDate = new Date().toISOString().slice(0, 16).replace('T', ' ');

  return (
    <div
      className="print-voucher-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={presetTitles[preset]}
    >
      <div className="print-voucher-dialog w-full max-w-5xl bg-white border border-[#E2E8F0] rounded-lg max-h-[92vh] flex flex-col">
        {/* Top Modal Action Bar — Hidden on Print */}
        <div className="no-print flex items-center justify-between gap-4 px-6 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              {presetTitles[preset]}
            </h3>
            <p className="text-[12px] text-[#64748B]">
              Print-ready PDF layout with official institutional letterhead
            </p>
          </div>
          <div className="flex items-center gap-2">
            <PrimaryButton
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save as PDF</span>
            </PrimaryButton>
            <SecondaryButton onClick={onClose}>Close</SecondaryButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="print-voucher-sheet p-6 sm:p-8 overflow-y-auto bg-white">
          <div className="border border-[#CBD5E1] p-6 sm:p-8 bg-white">
            {/* Institution Letterhead */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#14532D]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-md bg-[#14532D] text-white flex items-center justify-center font-semibold text-[15px] tracking-tight shrink-0">
                  MSI
                </div>
                <div>
                  <h2 className="text-[19px] font-semibold text-[#14532D] tracking-[-0.015em]">
                    MAHADUSH SHAIKH IDRIS AL-ISLAMI
                  </h2>
                  <p className="text-[11px] text-[#64748B]">
                    Main Campus: Sector 11, Uttara, Dhaka-1230 · Official Admission Report
                  </p>
                </div>
              </div>
              <div className="text-right text-[11px] text-[#475569] tabular-nums space-y-0.5">
                <div className="font-semibold text-[#0F172A]">{presetTitles[preset]}</div>
                <div>Academic Year: {filters.academicYear}</div>
                <div>Generated: {generatedDate}</div>
                <div>Page 1 of 1</div>
              </div>
            </div>

            {/* Applied Filter Context */}
            {preset !== 'individual' && (
              <div className="mt-4 px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-[11.5px] text-[#475569] flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  <strong>Stream:</strong> {filters.stream}
                </span>
                <span>
                  <strong>Class:</strong> {filters.targetClass}
                </span>
                <span>
                  <strong>Campus:</strong> {filters.campus}
                </span>
                <span>
                  <strong>Status:</strong> {filters.status}
                </span>
                <span>
                  <strong>Records:</strong>{' '}
                  <span className="tabular-nums font-semibold text-[#0F172A]">
                    {reportRecords.length}
                  </span>
                </span>
              </div>
            )}

            {/* Individual Application Dossier */}
            {preset === 'individual' && individualRecord ? (
              <div className="mt-5 space-y-5 text-[13px]">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded">
                  <div>
                    <div className="text-[11px] text-[#64748B]">Application ID</div>
                    <div className="font-semibold text-[#14532D] tabular-nums">
                      {individualRecord.id}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">Applied Date</div>
                    <div className="font-medium text-[#0F172A] tabular-nums">
                      {individualRecord.appliedDate}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">Status</div>
                    <div className="mt-0.5">
                      <StatusLabel status={individualRecord.displayStatus} />
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">Assessment Score</div>
                    <div className="font-semibold text-[#0F172A] tabular-nums">
                      {individualRecord.assessmentScore}/100
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-[#E2E8F0] rounded p-4 space-y-1.5">
                    <h4 className="text-[12px] font-semibold uppercase tracking-wide text-[#14532D]">
                      Applicant Details
                    </h4>
                    <div>
                      <strong>Name:</strong> {individualRecord.applicantName}
                    </div>
                    <div>
                      <strong>Gender / DOB:</strong> {individualRecord.gender} ·{' '}
                      <span className="tabular-nums">{individualRecord.dateOfBirth}</span>
                    </div>
                    <div>
                      <strong>Previous Institution:</strong> {individualRecord.previousInstitution}
                    </div>
                  </div>
                  <div className="border border-[#E2E8F0] rounded p-4 space-y-1.5">
                    <h4 className="text-[12px] font-semibold uppercase tracking-wide text-[#14532D]">
                      Program &amp; Guardian
                    </h4>
                    <div>
                      <strong>Academic Year:</strong> {individualRecord.academicYear}
                    </div>
                    <div>
                      <strong>Stream &amp; Class:</strong> {individualRecord.stream} —{' '}
                      {individualRecord.targetClass}
                    </div>
                    <div>
                      <strong>Campus:</strong> {individualRecord.campus} ({individualRecord.admissionType})
                    </div>
                    <div>
                      <strong>Guardian:</strong> {individualRecord.guardianName} (
                      <span className="tabular-nums">{individualRecord.guardianPhone}</span>)
                    </div>
                    {individualRecord.enrolledStudentId && (
                      <div>
                        <strong>Enrolled Student ID:</strong>{' '}
                        <span className="font-semibold text-[#14532D] tabular-nums">
                          {individualRecord.enrolledStudentId}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border border-[#E2E8F0] rounded p-4">
                  <h4 className="text-[12px] font-semibold uppercase tracking-wide text-[#14532D] mb-2">
                    Administrative Workflow Timeline
                  </h4>
                  <div className="space-y-1.5 text-[12px]">
                    {individualRecord.timeline.map((ev) => (
                      <div key={ev.id} className="flex items-start justify-between gap-4 border-b border-[#F1F5F9] pb-1">
                        <div>
                          <strong>{ev.stage}</strong> — {ev.notes} ({ev.actorName})
                        </div>
                        <div className="tabular-nums text-[#64748B] shrink-0">{ev.timestamp}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : preset === 'class_wise' ? (
              <table className="mt-5 w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr className="border-b-2 border-[#14532D] text-[#0F172A]">
                    <th className="py-2 pr-3 font-semibold">Class / Marhala</th>
                    <th className="py-2 pr-3 font-semibold">Stream</th>
                    <th className="py-2 pr-3 font-semibold">Campus</th>
                    <th className="py-2 pr-3 font-semibold text-right">Total</th>
                    <th className="py-2 pr-3 font-semibold text-right">Pending</th>
                    <th className="py-2 pr-3 font-semibold text-right">Approved</th>
                    <th className="py-2 pr-3 font-semibold text-right">Enrolled</th>
                    <th className="py-2 font-semibold text-right">Avail. Seats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
                  {classRows.map((c) => (
                    <tr key={c.key}>
                      <td className="py-2 pr-3 font-medium text-[#0F172A]">{c.className}</td>
                      <td className="py-2 pr-3">{c.stream}</td>
                      <td className="py-2 pr-3">{c.campus}</td>
                      <td className="py-2 pr-3 text-right font-semibold">{c.totalApplications}</td>
                      <td className="py-2 pr-3 text-right">{c.pendingCount}</td>
                      <td className="py-2 pr-3 text-right">{c.approvedTotalCount}</td>
                      <td className="py-2 pr-3 text-right font-semibold text-[#14532D]">
                        {c.enrolledCount}
                      </td>
                      <td className="py-2 text-right">{c.availableSeats}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : preset === 'campus_wise' ? (
              <table className="mt-5 w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr className="border-b-2 border-[#14532D] text-[#0F172A]">
                    <th className="py-2 pr-3 font-semibold">Campus / Branch</th>
                    <th className="py-2 pr-3 font-semibold text-right">Total Applications</th>
                    <th className="py-2 pr-3 font-semibold text-right">Pending / Verified</th>
                    <th className="py-2 pr-3 font-semibold text-right">Approved</th>
                    <th className="py-2 font-semibold text-right">Enrolled Students</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
                  {campusRows.map((c) => (
                    <tr key={c.campus}>
                      <td className="py-2 pr-3 font-medium text-[#0F172A]">{c.campus}</td>
                      <td className="py-2 pr-3 text-right font-semibold">{c.total}</td>
                      <td className="py-2 pr-3 text-right">{c.pending}</td>
                      <td className="py-2 pr-3 text-right">{c.approved}</td>
                      <td className="py-2 text-right font-semibold text-[#14532D]">
                        {c.enrolled}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <>
                {preset === 'academic_year' && (
                  <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                    <div className="p-3 border border-[#E2E8F0] rounded">
                      <div className="text-[11px] text-[#64748B]">Total Apps</div>
                      <div className="text-[18px] font-semibold tabular-nums">
                        {metrics.totalApplications}
                      </div>
                    </div>
                    <div className="p-3 border border-[#E2E8F0] rounded">
                      <div className="text-[11px] text-[#64748B]">Pending/Verified</div>
                      <div className="text-[18px] font-semibold tabular-nums">
                        {metrics.pendingVerification + metrics.verifiedApplications}
                      </div>
                    </div>
                    <div className="p-3 border border-[#E2E8F0] rounded">
                      <div className="text-[11px] text-[#64748B]">Approved</div>
                      <div className="text-[18px] font-semibold tabular-nums">
                        {metrics.approvedApplications}
                      </div>
                    </div>
                    <div className="p-3 border border-[#E2E8F0] rounded">
                      <div className="text-[11px] text-[#64748B]">Enrolled</div>
                      <div className="text-[18px] font-semibold text-[#14532D] tabular-nums">
                        {metrics.enrolledStudents}
                      </div>
                    </div>
                    <div className="p-3 border border-[#E2E8F0] rounded">
                      <div className="text-[11px] text-[#64748B]">Remaining Seats</div>
                      <div className="text-[18px] font-semibold tabular-nums">
                        {metrics.remainingSeats}
                      </div>
                    </div>
                  </div>
                )}

                <table className="mt-5 w-full text-left border-collapse text-[11.5px]">
                  <thead>
                    <tr className="border-b-2 border-[#14532D] text-[#0F172A]">
                      <th className="py-2 pr-2 font-semibold">App ID</th>
                      <th className="py-2 pr-2 font-semibold">Applicant</th>
                      <th className="py-2 pr-2 font-semibold">Stream &amp; Class</th>
                      <th className="py-2 pr-2 font-semibold">Campus</th>
                      <th className="py-2 pr-2 font-semibold">Guardian &amp; Mobile</th>
                      <th className="py-2 pr-2 font-semibold text-right">Score</th>
                      <th className="py-2 pr-2 font-semibold">Applied</th>
                      <th className="py-2 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {reportRecords.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2 pr-2 font-semibold tabular-nums whitespace-nowrap">
                          {r.id}
                        </td>
                        <td className="py-2 pr-2">
                          <div className="font-medium text-[#0F172A]">{r.applicantName}</div>
                        </td>
                        <td className="py-2 pr-2">
                          <div>{r.stream}</div>
                          <div className="text-[#64748B]">{r.targetClass}</div>
                        </td>
                        <td className="py-2 pr-2">{r.campus}</td>
                        <td className="py-2 pr-2">
                          <div>{r.guardianName}</div>
                          <div className="tabular-nums text-[#64748B]">{r.guardianPhone}</div>
                        </td>
                        <td className="py-2 pr-2 text-right tabular-nums">
                          {r.assessmentScore}/100
                        </td>
                        <td className="py-2 pr-2 tabular-nums whitespace-nowrap">
                          {r.appliedDate}
                        </td>
                        <td className="py-2 whitespace-nowrap font-medium">
                          {r.displayStatus}
                          {r.enrolledStudentId ? ` (${r.enrolledStudentId})` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* Official Signature Footer */}
            <div className="mt-10 pt-5 border-t border-[#CBD5E1] grid grid-cols-3 gap-6 text-[11px] text-[#64748B]">
              <div>
                <div className="border-t border-[#94A3B8] pt-1 w-40">Prepared By (Admissions)</div>
              </div>
              <div className="text-center">
                <div className="border-t border-[#94A3B8] pt-1 w-40 mx-auto">
                  Academic Coordinator
                </div>
              </div>
              <div className="text-right">
                <div className="border-t border-[#94A3B8] pt-1 w-40 ml-auto">
                  Principal / Mudir Approval
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
