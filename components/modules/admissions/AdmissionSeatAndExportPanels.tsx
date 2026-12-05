'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Download,
  FileSpreadsheet,
  Plus,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { ACADEMIC_YEARS, EDUCATION_STREAMS } from '@/lib/data';
import {
  AdmissionFilterState,
  UnifiedAdmissionRecord,
} from '@/lib/admission-engine';
import { ExportMode } from '@/app/api/admissions/export/route';
import { PdfReportPreset } from './AdmissionPrintModal';
import { EducationStream, SeatCapacityRecord } from '@/lib/types';
import {
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusLabel,
  Surface,
  inputClassName,
} from '@/components/ui/Primitives';

export function SeatAvailabilityPanel({
  seatCapacities,
  allRecords,
  academicYear,
  canEdit,
  canApprove,
  onUpdateCapacity,
  onAddCapacity,
  onPromoteWaitlisted,
}: {
  seatCapacities: SeatCapacityRecord[];
  allRecords: UnifiedAdmissionRecord[];
  academicYear: string;
  canEdit: boolean;
  canApprove: boolean;
  onUpdateCapacity: (id: string, totalCapacity: number, reservedSeats: number) => void;
  onAddCapacity: (record: Omit<SeatCapacityRecord, 'id'>) => void;
  onPromoteWaitlisted: (recordId: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [capInput, setCapInput] = useState('');
  const [resInput, setResInput] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const [newStream, setNewStream] = useState<EducationStream>('Hifz');
  const [newClass, setNewClass] = useState('');
  const [newCampus, setNewCampus] = useState('Main Campus — Uttara');
  const [newGender, setNewGender] = useState<'Male' | 'Female' | 'Co-Ed'>('Male');
  const [newTotal, setNewTotal] = useState('30');
  const [newReserved, setNewReserved] = useState('2');

  const visibleSeats = seatCapacities.filter(
    (s) => academicYear === 'All' || s.academicYear === academicYear
  );

  const waitlistedApplicants = allRecords.filter(
    (r) =>
      r.status === 'Waitlisted' &&
      (academicYear === 'All' || r.academicYear === academicYear)
  );

  const handleSaveEdit = (id: string) => {
    onUpdateCapacity(id, Math.max(0, Number(capInput) || 0), Math.max(0, Number(resInput) || 0));
    setEditingId(null);
  };

  const handleCreateSeat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClass.trim()) return;
    onAddCapacity({
      academicYear: academicYear === 'All' ? ACADEMIC_YEARS[0] : academicYear,
      stream: newStream,
      className: newClass.trim(),
      campus: newCampus,
      genderAllowed: newGender,
      totalCapacity: Math.max(1, Number(newTotal) || 30),
      reservedSeats: Math.max(0, Number(newReserved) || 0),
    });
    setAddOpen(false);
    setNewClass('');
  };

  return (
    <div className="space-y-6">
      <Surface className="p-6">
        <SectionHeader
          title="Class-wise Seat Capacity & Occupancy Management"
          subtitle="Approved applications and actual Enrolled Students are tracked separately; over-enrollment is blocked server/store-side"
          action={
            canEdit && (
              <PrimaryButton
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Configure Class Seats</span>
              </PrimaryButton>
            )
          }
        />

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">Class / Marhala</th>
                <th className="py-2.5 pr-4 font-medium">Stream &amp; Campus</th>
                <th className="py-2.5 pr-4 font-medium text-right">Total Capacity</th>
                <th className="py-2.5 pr-4 font-medium text-right">Reserved</th>
                <th className="py-2.5 pr-4 font-medium text-right">Approved (Unenrolled)</th>
                <th className="py-2.5 pr-4 font-medium text-right">Enrolled</th>
                <th className="py-2.5 pr-4 font-medium text-right">Remaining Seats</th>
                <th className="py-2.5 pr-4 font-medium text-right">Waitlist</th>
                <th className="py-2.5 pr-4 font-medium">Utilization %</th>
                {canEdit && <th className="py-2.5 font-medium text-right">Adjust</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {visibleSeats.map((sc) => {
                const matching = allRecords.filter(
                  (r) =>
                    r.targetClass === sc.className &&
                    r.campus === sc.campus &&
                    r.academicYear === sc.academicYear
                );
                const approvedUnenrolled = matching.filter(
                  (r) => r.status === 'Approved' && !r.isEnrolled
                ).length;
                const enrolled = matching.filter((r) => r.isEnrolled).length;
                const waitlistCount = matching.filter((r) => r.status === 'Waitlisted').length;
                const openSeats = Math.max(0, sc.totalCapacity - sc.reservedSeats);
                const remaining = Math.max(0, openSeats - enrolled);
                const utilization =
                  openSeats > 0 ? Math.min(100, Math.round((enrolled / openSeats) * 100)) : 0;
                const isEditing = editingId === sc.id;

                return (
                  <tr key={sc.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-semibold text-[#0F172A]">
                      {sc.className}
                      <div className="text-[11px] font-normal text-[#64748B]">
                        Gender: {sc.genderAllowed}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="text-[#0F172A]">{sc.stream}</div>
                      <div className="text-[11.5px] text-[#64748B]">{sc.campus}</div>
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          value={capInput}
                          onChange={(e) => setCapInput(e.target.value)}
                          className="w-16 px-2 py-1 border border-[#CBD5E1] rounded text-right text-[12px]"
                        />
                      ) : (
                        sc.totalCapacity
                      )}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          value={resInput}
                          onChange={(e) => setResInput(e.target.value)}
                          className="w-16 px-2 py-1 border border-[#CBD5E1] rounded text-right text-[12px]"
                        />
                      ) : (
                        sc.reservedSeats
                      )}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums text-[#1E40AF]">
                      {approvedUnenrolled}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#14532D]">
                      {enrolled}
                    </td>
                    <td
                      className={`py-3 pr-4 text-right tabular-nums font-semibold ${
                        remaining === 0 ? 'text-[#991B1B]' : 'text-[#14532D]'
                      }`}
                    >
                      {remaining}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums text-[#92400E]">
                      {waitlistCount}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              utilization >= 90 ? 'bg-[#991B1B]' : 'bg-[#14532D]'
                            }`}
                            style={{ width: `${utilization}%` }}
                          />
                        </div>
                        <span className="text-[11.5px] tabular-nums text-[#475569]">
                          {utilization}%
                        </span>
                      </div>
                    </td>
                    {canEdit && (
                      <td className="py-3 text-right whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(sc.id)}
                              className="text-[12px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="text-[12px] text-[#64748B] hover:underline cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(sc.id);
                              setCapInput(String(sc.totalCapacity));
                              setResInput(String(sc.reservedSeats));
                            }}
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Edit Seats
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>

      {/* Waitlist Management */}
      <Surface className="p-6">
        <SectionHeader
          title="Waitlist Management Queue"
          subtitle="Promote waitlisted applicants to Approved when class capacity permits"
        />
        {waitlistedApplicants.length === 0 ? (
          <p className="mt-4 text-[13px] text-[#64748B]">
            No applicants currently on the waitlist for the selected academic year.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2 pr-4 font-medium">App ID</th>
                  <th className="py-2 pr-4 font-medium">Applicant</th>
                  <th className="py-2 pr-4 font-medium">Target Class &amp; Campus</th>
                  <th className="py-2 pr-4 font-medium text-right">Score</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  {canApprove && <th className="py-2 font-medium text-right">Waitlist Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {waitlistedApplicants.map((w) => {
                  const sc = seatCapacities.find(
                    (s) =>
                      s.className === w.targetClass &&
                      s.campus === w.campus &&
                      s.academicYear === w.academicYear
                  );
                  const enrolledInClass = allRecords.filter(
                    (r) =>
                      r.isEnrolled &&
                      r.targetClass === w.targetClass &&
                      r.campus === w.campus &&
                      r.academicYear === w.academicYear
                  ).length;
                  const remaining = sc
                    ? Math.max(0, sc.totalCapacity - sc.reservedSeats - enrolledInClass)
                    : 1;
                  return (
                    <tr key={w.id}>
                      <td className="py-2.5 pr-4 font-semibold tabular-nums">{w.id}</td>
                      <td className="py-2.5 pr-4">
                        <div className="font-medium text-[#0F172A]">{w.applicantName}</div>
                      </td>
                      <td className="py-2.5 pr-4">
                        {w.targetClass} · <span className="text-[#64748B]">{w.campus}</span>
                      </td>
                      <td className="py-2.5 pr-4 text-right tabular-nums">
                        {w.assessmentScore}/100
                      </td>
                      <td className="py-2.5 pr-4">
                        <StatusLabel status="Waitlisted" />
                      </td>
                      {canApprove && (
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            disabled={remaining === 0}
                            onClick={() => onPromoteWaitlisted(w.id)}
                            className="px-2.5 py-1 text-[11.5px] font-medium text-white bg-[#14532D] hover:bg-[#114224] disabled:opacity-40 rounded cursor-pointer"
                          >
                            {remaining > 0 ? `Promote (${remaining} left)` : 'Class Full'}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Surface>

      <Modal
        open={addOpen}
        title="Configure Class Seat Capacity"
        subtitle="Set seat capacity and reserved quota for a class and campus"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleCreateSeat} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Education Stream">
              <select
                value={newStream}
                onChange={(e) => setNewStream(e.target.value as EducationStream)}
                className={inputClassName}
              >
                {EDUCATION_STREAMS.map((st) => (
                  <option key={st.name} value={st.name}>
                    {st.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Class / Marhala" required>
              <input
                type="text"
                required
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
                placeholder="e.g. Class 6"
                className={inputClassName}
              />
            </FormField>
            <FormField label="Campus">
              <select
                value={newCampus}
                onChange={(e) => setNewCampus(e.target.value)}
                className={inputClassName}
              >
                <option value="Main Campus — Uttara">Main Campus — Uttara</option>
                <option value="Banani Branch">Banani Branch</option>
                <option value="Girls Wing — Mirpur">Girls Wing — Mirpur</option>
              </select>
            </FormField>
            <FormField label="Gender Eligibility">
              <select
                value={newGender}
                onChange={(e) => setNewGender(e.target.value as 'Male' | 'Female' | 'Co-Ed')}
                className={inputClassName}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Co-Ed">Co-Ed</option>
              </select>
            </FormField>
            <FormField label="Total Seat Capacity" required>
              <input
                type="number"
                min={1}
                required
                value={newTotal}
                onChange={(e) => setNewTotal(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Reserved Seats">
              <input
                type="number"
                min={0}
                value={newReserved}
                onChange={(e) => setNewReserved(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setAddOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Seat Config</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function AdmissionExportCenter({
  filters,
  filteredCount,
  totalCount,
  selectedCount,
  exportingMode,
  canExport,
  onTriggerExcelExport,
  onTriggerPdfReport,
}: {
  filters: AdmissionFilterState;
  filteredCount: number;
  totalCount: number;
  selectedCount: number;
  exportingMode: ExportMode | null;
  canExport: boolean;
  onTriggerExcelExport: (mode: ExportMode, extra?: { targetAcademicYear?: string; targetStream?: string }) => void;
  onTriggerPdfReport: (preset: PdfReportPreset) => void;
}) {
  const [exportYear, setExportYear] = useState<string>(filters.academicYear);
  const [exportStream, setExportStream] = useState<string>('Hifz');

  const excelButtons: { mode: ExportMode; label: string; desc: string }[] = [
    {
      mode: 'filtered',
      label: `Export Filtered Applications (${filteredCount})`,
      desc: 'Exports only rows matching active search & filter criteria',
    },
    {
      mode: 'all',
      label: `Export All Applications (${totalCount})`,
      desc: 'Complete admission database across all sessions',
    },
    {
      mode: 'class_report',
      label: 'Export Class-wise Report (3 Sheets)',
      desc: 'Generates Summary, Detailed Applications, and Status Breakdown sheets',
    },
    {
      mode: 'campus_report',
      label: 'Export Campus-wise Report',
      desc: 'Campus summary sheet + branch-filtered applications',
    },
    {
      mode: 'approved',
      label: 'Export Approved Applications',
      desc: 'Approved candidates from current filtered scope',
    },
    {
      mode: 'pending',
      label: 'Export Pending Applications',
      desc: 'Pending & document verification queue',
    },
    {
      mode: 'enrolled',
      label: 'Export Enrolled Students',
      desc: 'Completed enrollments with assigned Student IDs',
    },
    {
      mode: 'waitlisted',
      label: 'Export Waitlisted Applications',
      desc: 'Seat waitlist queue',
    },
    {
      mode: 'rejected',
      label: 'Export Rejected Applications',
      desc: 'Declined applications archive',
    },
  ];

  const pdfReports: { preset: PdfReportPreset; label: string; desc: string }[] = [
    {
      preset: 'complete',
      label: 'Complete Admission Report',
      desc: 'Full institutional print/PDF report respecting active filters',
    },
    {
      preset: 'class_wise',
      label: 'Class-wise Admission Report',
      desc: 'Class demand, pending, approved, enrolled & available seats',
    },
    {
      preset: 'campus_wise',
      label: 'Campus-wise Admission Report',
      desc: 'Branch comparison across Uttara, Banani & Mirpur',
    },
    {
      preset: 'academic_year',
      label: 'Academic Year Summary',
      desc: 'Executive KPI totals & applicant register',
    },
    {
      preset: 'pending',
      label: 'Pending Application Report',
      desc: 'Pending & verified queue awaiting decision',
    },
    {
      preset: 'approved_enrolled',
      label: 'Approved & Enrolled Student List',
      desc: 'Official approved & enrolled admission roster',
    },
  ];

  return (
    <div className="space-y-6">
      {!canExport && (
        <div className="px-4 py-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] text-[13px] text-[#92400E] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Your current role does not include EXPORT permission for Admission reports.</span>
        </div>
      )}

      {/* Excel XLSX Export Center */}
      <Surface className="p-6">
        <SectionHeader
          title="Excel (.XLSX) Export Center"
          subtitle="Server-generated XLSX workbooks with bold frozen headers, Excel auto-filters, and consistent date formatting"
        />

        {/* Targeted Academic Year & Stream Exports */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="flex flex-wrap items-end gap-2">
            <FormField label="Export by Academic Year" className="flex-1 min-w-[200px]">
              <select
                value={exportYear}
                onChange={(e) => setExportYear(e.target.value)}
                className={inputClassName}
              >
                <option value="All">All Academic Years</option>
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </FormField>
            <SecondaryButton
              disabled={!canExport || exportingMode !== null}
              onClick={() =>
                onTriggerExcelExport('academic_year', { targetAcademicYear: exportYear })
              }
              className="inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export Year</span>
            </SecondaryButton>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <FormField label="Export by Education Stream" className="flex-1 min-w-[200px]">
              <select
                value={exportStream}
                onChange={(e) => setExportStream(e.target.value)}
                className={inputClassName}
              >
                {EDUCATION_STREAMS.map((st) => (
                  <option key={st.name} value={st.name}>
                    {st.name}
                  </option>
                ))}
              </select>
            </FormField>
            <SecondaryButton
              disabled={!canExport || exportingMode !== null}
              onClick={() => onTriggerExcelExport('stream', { targetStream: exportStream })}
              className="inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export Stream</span>
            </SecondaryButton>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {excelButtons.map((item) => (
            <button
              key={item.mode}
              type="button"
              disabled={!canExport || exportingMode !== null}
              onClick={() => onTriggerExcelExport(item.mode)}
              className="text-left p-4 rounded-lg border border-[#E2E8F0] hover:border-[#14532D] hover:bg-[#F8FAFC] disabled:opacity-50 transition-all cursor-pointer flex items-start gap-3"
            >
              <FileSpreadsheet
                className="w-5 h-5 text-[#14532D] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#0F172A]">
                  {exportingMode === item.mode ? 'Generating XLSX...' : item.label}
                </div>
                <div className="text-[11.5px] text-[#64748B] mt-0.5">{item.desc}</div>
              </div>
            </button>
          ))}
          {selectedCount > 0 && (
            <button
              type="button"
              disabled={!canExport || exportingMode !== null}
              onClick={() => onTriggerExcelExport('selected')}
              className="text-left p-4 rounded-lg border border-[#14532D] bg-[#F0FDF4] hover:bg-[#DCFCE7] disabled:opacity-50 transition-all cursor-pointer flex items-start gap-3"
            >
              <ShieldCheck
                className="w-5 h-5 text-[#14532D] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#14532D]">
                  Export Selected ({selectedCount})
                </div>
                <div className="text-[11.5px] text-[#14532D]/80 mt-0.5">
                  Exports only checked rows from the table
                </div>
              </div>
            </button>
          )}
        </div>
      </Surface>

      {/* Printable PDF Reports */}
      <Surface className="p-6">
        <SectionHeader
          title="Printable PDF Reports"
          subtitle="Formatted with institutional letterhead, applied filter summary, and page numbering"
        />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {pdfReports.map((rep) => (
            <button
              key={rep.preset}
              type="button"
              disabled={!canExport}
              onClick={() => onTriggerPdfReport(rep.preset)}
              className="text-left p-4 rounded-lg border border-[#E2E8F0] hover:border-[#14532D] hover:bg-[#F8FAFC] disabled:opacity-50 transition-all cursor-pointer flex items-start gap-3"
            >
              <Printer className="w-5 h-5 text-[#1E40AF] mt-0.5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#0F172A]">{rep.label}</div>
                <div className="text-[11.5px] text-[#64748B] mt-0.5">{rep.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </Surface>

      <div className="text-[12px] text-[#64748B] flex items-center gap-2">
        <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>
          Every Excel export and report generation event is recorded in the Admission Audit Log.
        </span>
      </div>
    </div>
  );
}
