'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Edit3,
  FileCheck2,
  Printer,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { EDUCATION_STREAMS } from '@/lib/data';
import { DuplicateMatch, UnifiedAdmissionRecord } from '@/lib/admission-engine';
import {
  AdmissionApplication,
  AdmissionAssessmentRecord,
  AdmissionTypeOption,
  EducationStream,
  ScholarshipStatusOption,
} from '@/lib/types';
import {
  FormField,
  PrimaryButton,
  SecondaryButton,
  StatusLabel,
  inputClassName,
} from '@/components/ui/Primitives';

export function AdmissionApplicationDrawer(props: {
  record: UnifiedAdmissionRecord | null;
  duplicates: DuplicateMatch[];
  canEdit: boolean;
  canApprove: boolean;
  startInEditMode?: boolean;
  onClose: () => void;
  onSaveEdit: (id: string, patch: Partial<AdmissionApplication>, summary: string) => void;
  onVerifyDocuments: (id: string, verified: boolean) => void;
  onRecordAssessment: (id: string, assessment: Omit<AdmissionAssessmentRecord, 'id'>) => void;
  onChangeStatus: (id: string, status: AdmissionApplication['status'], notes?: string) => void;
  onEnroll: (record: UnifiedAdmissionRecord) => void;
  onResolveDuplicate: (id: string) => void;
  onOpenStudent: (studentId: string) => void;
  onPrintIndividual: (record: UnifiedAdmissionRecord) => void;
}) {
  const { record, startInEditMode = false, onClose } = props;

  useEffect(() => {
    if (!record) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [record, onClose]);

  if (!record) return null;

  return (
    <AdmissionDrawerBody
      key={`${record.id}-${startInEditMode ? 'edit' : 'view'}`}
      {...props}
      record={record}
      startInEditMode={startInEditMode}
    />
  );
}

function AdmissionDrawerBody({
  record,
  duplicates,
  canEdit,
  canApprove,
  startInEditMode = false,
  onClose,
  onSaveEdit,
  onVerifyDocuments,
  onRecordAssessment,
  onChangeStatus,
  onEnroll,
  onResolveDuplicate,
  onOpenStudent,
  onPrintIndividual,
}: {
  record: UnifiedAdmissionRecord;
  duplicates: DuplicateMatch[];
  canEdit: boolean;
  canApprove: boolean;
  startInEditMode?: boolean;
  onClose: () => void;
  onSaveEdit: (id: string, patch: Partial<AdmissionApplication>, summary: string) => void;
  onVerifyDocuments: (id: string, verified: boolean) => void;
  onRecordAssessment: (id: string, assessment: Omit<AdmissionAssessmentRecord, 'id'>) => void;
  onChangeStatus: (id: string, status: AdmissionApplication['status'], notes?: string) => void;
  onEnroll: (record: UnifiedAdmissionRecord) => void;
  onResolveDuplicate: (id: string) => void;
  onOpenStudent: (studentId: string) => void;
  onPrintIndividual: (record: UnifiedAdmissionRecord) => void;
}) {
  const isPortalRecord = record.source === 'Portal';

  const [editing, setEditing] = useState(startInEditMode && isPortalRecord);
  const [applicantName, setApplicantName] = useState(record.applicantName);
  const [gender, setGender] = useState<'Male' | 'Female'>(record.gender);
  const [dateOfBirth, setDateOfBirth] = useState(record.dateOfBirth);
  const [guardianName, setGuardianName] = useState(record.guardianName);
  const [guardianPhone, setGuardianPhone] = useState(record.guardianPhone);
  const [previousInstitution, setPreviousInstitution] = useState(record.previousInstitution);
  const [stream, setStream] = useState<EducationStream>(record.stream);
  const [targetClass, setTargetClass] = useState(record.targetClass);
  const [campus, setCampus] = useState(record.campus);
  const [admissionType, setAdmissionType] = useState<AdmissionTypeOption>(record.admissionType);
  const [scholarshipStatus, setScholarshipStatus] = useState<ScholarshipStatusOption>(
    record.scholarshipStatus
  );
  const [notesDraft, setNotesDraft] = useState(record.interviewNotes);

  // Assessment Entry State
  const [showAssessForm, setShowAssessForm] = useState(false);
  const [oralScore, setOralScore] = useState('42');
  const [writtenScore, setWrittenScore] = useState('43');
  const [recommendation, setRecommendation] =
    useState<AdmissionAssessmentRecord['recommendation']>('Eligible');
  const [assessNote, setAssessNote] = useState('');

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEdit(
      record.id,
      {
        applicantName: applicantName.trim(),
        gender,
        dateOfBirth,
        guardianName: guardianName.trim(),
        guardianPhone: guardianPhone.trim(),
        previousInstitution: previousInstitution.trim(),
        stream,
        targetClass: targetClass.trim(),
        campus,
        admissionType,
        scholarshipStatus,
        interviewNotes: notesDraft.trim(),
      },
      `Updated applicant profile & target placement (${stream} · ${targetClass})`
    );
    setEditing(false);
  };

  const handleAddAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    const oral = Math.max(0, Math.min(50, Number(oralScore) || 0));
    const written = Math.max(0, Math.min(50, Number(writtenScore) || 0));
    onRecordAssessment(record.id, {
      date: new Date().toISOString().slice(0, 10),
      assessor: 'Admissions Evaluation Panel',
      oralScore: oral,
      writtenScore: written,
      totalScore: oral + written,
      recommendation,
      notes: assessNote.trim() || 'Entry evaluation recorded.',
    });
    setShowAssessForm(false);
    setAssessNote('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-label={`Application Dossier ${record.id}`}
    >
      <div className="w-full max-w-2xl bg-white h-full border-l border-[#E2E8F0] flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold text-[#14532D] tabular-nums">
                {record.id}
              </span>
              <StatusLabel status={record.displayStatus} />
              <span className="text-[11px] text-[#64748B]">{record.source}</span>
            </div>
            <h3 className="mt-1 text-[18px] font-semibold text-[#0F172A] truncate">
              {record.applicantName}
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <SecondaryButton
              onClick={() => onPrintIndividual(record)}
              className="inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print</span>
            </SecondaryButton>
            {canEdit && isPortalRecord && !editing && (
              <SecondaryButton
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit</span>
              </SecondaryButton>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close application drawer"
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md hover:bg-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Duplicate Detection Warning */}
          {duplicates.length > 0 && !record.duplicateResolved && (
            <div className="p-4 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-[#92400E] font-semibold text-[13px]">
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Possible Duplicate Application / Student Detected</span>
                </div>
                {canApprove && isPortalRecord && (
                  <button
                    type="button"
                    onClick={() => onResolveDuplicate(record.id)}
                    className="text-[11.5px] font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Mark Reviewed
                  </button>
                )}
              </div>
              <ul className="space-y-1 text-[12px] text-[#78350F]">
                {duplicates.map((d, idx) => (
                  <li key={`${d.matchedWithId}-${idx}`}>
                    <strong>
                      [{d.matchedType}] {d.matchedWithId}
                    </strong>{' '}
                    — {d.matchedWithName}: {d.reasons.join(', ')}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Enrolled Student Link Banner */}
          {record.enrolledStudentId && (
            <div className="p-4 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] flex items-center justify-between gap-3">
              <div className="text-[13px] text-[#14532D]">
                <strong>Student Enrollment Completed:</strong> ID{' '}
                <span className="tabular-nums font-semibold">{record.enrolledStudentId}</span>{' '}
                {record.enrolledAt ? `on ${record.enrolledAt}` : ''}
              </div>
              <button
                type="button"
                onClick={() => onOpenStudent(record.enrolledStudentId!)}
                className="text-[12px] font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Student 360°
              </button>
            </div>
          )}

          {/* Edit Form OR Read View */}
          {editing ? (
            <form onSubmit={handleSaveDetails} className="space-y-4 border border-[#E2E8F0] rounded-lg p-5 bg-[#F8FAFC]">
              <h4 className="text-[14px] font-semibold text-[#0F172A]">Edit Application Information</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <FormField label="Applicant Name" required>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Gender">
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                    className={inputClassName}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </FormField>
                <FormField label="Date of Birth">
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Guardian Name" required>
                  <input
                    type="text"
                    required
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Guardian Mobile" required>
                  <input
                    type="text"
                    required
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Education Stream">
                  <select
                    value={stream}
                    onChange={(e) => setStream(e.target.value as EducationStream)}
                    className={inputClassName}
                  >
                    {EDUCATION_STREAMS.map((st) => (
                      <option key={st.name} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Class / Marhala">
                  <input
                    type="text"
                    value={targetClass}
                    onChange={(e) => setTargetClass(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Campus">
                  <select
                    value={campus}
                    onChange={(e) => setCampus(e.target.value)}
                    className={inputClassName}
                  >
                    <option value="Main Campus — Uttara">Main Campus — Uttara</option>
                    <option value="Banani Branch">Banani Branch</option>
                    <option value="Girls Wing — Mirpur">Girls Wing — Mirpur</option>
                  </select>
                </FormField>
                <FormField label="Admission Type">
                  <select
                    value={admissionType}
                    onChange={(e) => setAdmissionType(e.target.value as AdmissionTypeOption)}
                    className={inputClassName}
                  >
                    <option value="New Admission">New Admission</option>
                    <option value="Transfer">Transfer</option>
                    <option value="Re-Admission">Re-Admission</option>
                    <option value="Residential Boarding">Residential Boarding</option>
                    <option value="Day Scholar">Day Scholar</option>
                  </select>
                </FormField>
                <FormField label="Scholarship / Financial Assistance">
                  <select
                    value={scholarshipStatus}
                    onChange={(e) => setScholarshipStatus(e.target.value as ScholarshipStatusOption)}
                    className={inputClassName}
                  >
                    <option value="None">None</option>
                    <option value="Applied">Applied</option>
                    <option value="Partial Waiver">Partial Waiver</option>
                    <option value="Full Lillah Scholarship">Full Lillah Scholarship</option>
                  </select>
                </FormField>
                <FormField label="Previous Institution">
                  <input
                    type="text"
                    value={previousInstitution}
                    onChange={(e) => setPreviousInstitution(e.target.value)}
                    className={inputClassName}
                  />
                </FormField>
              </div>
              <FormField label="Internal Administrative Notes">
                <textarea
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className={inputClassName}
                />
              </FormField>
              <div className="flex justify-end gap-2 pt-2">
                <SecondaryButton onClick={() => setEditing(false)}>Cancel</SecondaryButton>
                <PrimaryButton type="submit">Save Changes</PrimaryButton>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Personal Information */}
              <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-2 text-[13px]">
                <h4 className="text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Personal &amp; Educational Info
                </h4>
                <div>
                  <span className="text-[#64748B]">Academic Year:</span>{' '}
                  <strong className="text-[#0F172A]">{record.academicYear}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Gender / DOB:</span>{' '}
                  <span className="text-[#0F172A] tabular-nums">
                    {record.gender} · {record.dateOfBirth}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B]">Previous Institution:</span>{' '}
                  <span className="text-[#0F172A]">{record.previousInstitution}</span>
                </div>
                <div>
                  <span className="text-[#64748B]">Applied Date:</span>{' '}
                  <span className="text-[#0F172A] tabular-nums">{record.appliedDate}</span>
                </div>
              </div>

              {/* Guardian & Program */}
              <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-2 text-[13px]">
                <h4 className="text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Guardian &amp; Placement Target
                </h4>
                <div>
                  <span className="text-[#64748B]">Guardian:</span>{' '}
                  <strong className="text-[#0F172A]">{record.guardianName}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Mobile:</span>{' '}
                  <span className="text-[#0F172A] tabular-nums">{record.guardianPhone}</span>
                </div>
                <div>
                  <span className="text-[#64748B]">Stream &amp; Class:</span>{' '}
                  <strong className="text-[#14532D]">
                    {record.stream} · {record.targetClass}
                  </strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Campus &amp; Type:</span>{' '}
                  <span className="text-[#0F172A]">
                    {record.campus} · {record.admissionType}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B]">Scholarship:</span>{' '}
                  <span className="text-[#0F172A]">{record.scholarshipStatus}</span>
                </div>
              </div>
            </div>
          )}

          {/* Uploaded Documents & Verification */}
          <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-[13.5px] font-semibold text-[#0F172A] flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                Uploaded Documents
              </h4>
              {canEdit && isPortalRecord && (
                <button
                  type="button"
                  onClick={() => onVerifyDocuments(record.id, !record.documentVerified)}
                  className="text-[12px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                >
                  {record.documentVerified ? 'Mark Pending' : 'Verify All Documents'}
                </button>
              )}
            </div>
            <div className="divide-y divide-[#E2E8F0] text-[12.5px]">
              {record.documents.map((doc) => (
                <div key={doc.id} className="py-2 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium text-[#0F172A]">{doc.title}</div>
                    <div className="text-[11px] text-[#64748B] tabular-nums">
                      {doc.type} · Uploaded {doc.uploadedAt}
                    </div>
                  </div>
                  <StatusLabel status={doc.verified ? 'Verified' : 'Pending'} />
                </div>
              ))}
            </div>
          </div>

          {/* Assessment Results */}
          <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-[13.5px] font-semibold text-[#0F172A] flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                  Assessment Results (Score: <span className="tabular-nums">{record.assessmentScore}/100</span>)
                </h4>
              </div>
              {canEdit && isPortalRecord && (
                <SecondaryButton onClick={() => setShowAssessForm((v) => !v)}>
                  {showAssessForm ? 'Cancel' : 'Record Assessment'}
                </SecondaryButton>
              )}
            </div>

            {showAssessForm && (
              <form
                onSubmit={handleAddAssessment}
                className="p-3.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FormField label="Oral / Tajweed (0–50)">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={oralScore}
                      onChange={(e) => setOralScore(e.target.value)}
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField label="Written / Literacy (0–50)">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={writtenScore}
                      onChange={(e) => setWrittenScore(e.target.value)}
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField label="Recommendation">
                    <select
                      value={recommendation}
                      onChange={(e) =>
                        setRecommendation(
                          e.target.value as AdmissionAssessmentRecord['recommendation']
                        )
                      }
                      className={inputClassName}
                    >
                      <option value="Highly Recommended">Highly Recommended</option>
                      <option value="Eligible">Eligible</option>
                      <option value="Borderline">Borderline</option>
                      <option value="Not Eligible">Not Eligible</option>
                    </select>
                  </FormField>
                </div>
                <FormField label="Assessor Notes">
                  <input
                    type="text"
                    value={assessNote}
                    onChange={(e) => setAssessNote(e.target.value)}
                    placeholder="Makharij fluency, arithmetic readiness, etc."
                    className={inputClassName}
                  />
                </FormField>
                <div className="flex justify-end">
                  <PrimaryButton type="submit">Save Assessment Score</PrimaryButton>
                </div>
              </form>
            )}

            {record.assessmentRecords.length === 0 ? (
              <p className="text-[12.5px] text-[#64748B]">
                No formal assessment breakdown logged yet.
              </p>
            ) : (
              <div className="space-y-2">
                {record.assessmentRecords.map((asr) => (
                  <div
                    key={asr.id}
                    className="p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[12.5px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0F172A]">
                        Total: <span className="tabular-nums">{asr.totalScore}/100</span> (Oral{' '}
                        {asr.oralScore} · Written {asr.writtenScore})
                      </span>
                      <span className="text-[11px] font-medium text-[#14532D]">
                        {asr.recommendation}
                      </span>
                    </div>
                    <p className="text-[#475569] mt-1">{asr.notes}</p>
                    <p className="text-[11px] text-[#64748B] mt-1 tabular-nums">
                      {asr.assessor} · {asr.date}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Internal Notes */}
          {record.interviewNotes && (
            <div className="border border-[#E2E8F0] rounded-lg p-4 text-[13px]">
              <h4 className="text-[12px] font-semibold uppercase tracking-wide text-[#64748B] mb-1">
                Internal Administrative Notes
              </h4>
              <p className="text-[#0F172A]">{record.interviewNotes}</p>
            </div>
          )}

          {/* Application Timeline */}
          <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-3">
            <h4 className="text-[13.5px] font-semibold text-[#0F172A] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
              Application Workflow Timeline
            </h4>
            <div className="space-y-3">
              {record.timeline.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-start gap-3 pb-3 border-b border-[#F1F5F9] last:border-b-0 last:pb-0"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#14532D] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 text-[12.5px]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#0F172A]">{ev.stage}</span>
                      <span className="text-[11px] text-[#64748B] tabular-nums">
                        {ev.timestamp}
                      </span>
                    </div>
                    {ev.notes && <p className="text-[#475569] mt-0.5">{ev.notes}</p>}
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      {ev.actorName} ({ev.actorRole})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Administrative Actions */}
        {(canEdit || canApprove) && (
          <div className="px-6 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {canEdit && isPortalRecord && record.status === 'Pending' && (
                <SecondaryButton onClick={() => onChangeStatus(record.id, 'Verified')}>
                  Verify Documents
                </SecondaryButton>
              )}
              {canApprove &&
                (record.status === 'Pending' ||
                  record.status === 'Verified' ||
                  record.status === 'Waitlisted') && (
                  <PrimaryButton onClick={() => onChangeStatus(record.id, 'Approved')}>
                    Approve Application
                  </PrimaryButton>
                )}
              {canApprove && !record.isEnrolled && record.status !== 'Waitlisted' && (
                <SecondaryButton onClick={() => onChangeStatus(record.id, 'Waitlisted')}>
                  Waitlist
                </SecondaryButton>
              )}
              {canApprove && !record.isEnrolled && record.status !== 'Rejected' && (
                <button
                  type="button"
                  onClick={() => onChangeStatus(record.id, 'Rejected')}
                  className="px-3 py-2 text-[12.5px] font-medium text-[#991B1B] border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-md cursor-pointer"
                >
                  Reject
                </button>
              )}
            </div>

            {canApprove && record.status === 'Approved' && !record.isEnrolled && (
              <PrimaryButton
                onClick={() => onEnroll(record)}
                className="inline-flex items-center gap-1.5"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>Enroll Student</span>
              </PrimaryButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
