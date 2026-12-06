'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Camera, ChevronLeft, Download, Search } from 'lucide-react';
import { ACADEMIC_YEARS, EDUCATION_STREAMS, formatBDT } from '@/lib/data';
import { downloadCsv, useAccounting } from '@/lib/accounting-store';
import { useErp } from '@/lib/erp-store';
import { canAccessModule, hasPermission, PortalUserSession } from '@/lib/rbac';
import { EducationStream, EnrollmentStatus, Student } from '@/lib/types';
import { StudentAvatarModal } from './StudentAvatarModal';
import {
  EmptyState,
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusLabel,
  Surface,
  TabBar,
  inputClassName,
} from '@/components/ui/Primitives';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'personal', label: 'Personal' },
  { id: 'guardian', label: 'Guardian' },
  { id: 'academic', label: 'Academic' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'results', label: 'Examination' },
  { id: 'hifz', label: 'Hifz' },
  { id: 'fees', label: 'Finance' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'library', label: 'Library' },
  { id: 'documents', label: 'Documents' },
  { id: 'history', label: 'History' },
];

export function StudentsView({
  selectedStudentId,
  onSelectStudent,
  currentUser,
}: {
  selectedStudentId: string | null;
  onSelectStudent: (id: string | null) => void;
  currentUser: PortalUserSession;
}) {
  const { state: erp, addStudent, updateStudentStatus, promoteStudent, updateStudentAvatar } = useErp();
  const { invoices, vouchers } = useAccounting();

  const [search, setSearch] = useState('');
  const [streamFilter, setStreamFilter] = useState<string>('All');
  const [campusFilter, setCampusFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'id' | 'name' | 'classLevel'>('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [promoteModalOpen, setPromoteModalOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [promoteNextClass, setPromoteNextClass] = useState('');
  const [promoteNextSession, setPromoteNextSession] = useState(ACADEMIC_YEARS[2]);
  const [profileTab, setProfileTab] = useState('overview');
  const [formError, setFormError] = useState('');

  // New student form state
  const [newName, setNewName] = useState('');
  const [newNameArabic, setNewNameArabic] = useState('');
  const [newStream, setNewStream] = useState<EducationStream>('Kitab / Qawmi');
  const [newClassLevel, setNewClassLevel] = useState('Mishkat (Fazilat 1st Year)');
  const [newCampus, setNewCampus] = useState('Main Campus — Uttara');
  const [newGuardian, setNewGuardian] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newHostel, setNewHostel] = useState(false);

  const actor = { actorName: currentUser.name, actorRole: currentUser.role };
  const canCreate = hasPermission(currentUser.role, 'students', 'CREATE');
  const canEdit = hasPermission(currentUser.role, 'students', 'EDIT');
  const canExport = hasPermission(currentUser.role, 'students', 'EXPORT');
  const canViewFinance = canAccessModule(currentUser.role, 'finance');
  const visibleProfileTabs = useMemo(
    () => (canViewFinance ? PROFILE_TABS : PROFILE_TABS.filter((t) => t.id !== 'fees')),
    [canViewFinance]
  );
  const activeProfileTab = visibleProfileTabs.some((t) => t.id === profileTab)
    ? profileTab
    : 'overview';

  const selectedStudent = useMemo(
    () => erp.students.find((s) => s.id === selectedStudentId) ?? null,
    [erp.students, selectedStudentId]
  );

  const campuses = useMemo(
    () => Array.from(new Set(erp.students.map((s) => s.campus))),
    [erp.students]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return erp.students
      .filter((s) => {
        if (streamFilter !== 'All' && s.stream !== streamFilter) return false;
        if (campusFilter !== 'All' && s.campus !== campusFilter) return false;
        if (statusFilter !== 'All' && s.status !== statusFilter) return false;
        if (
          q &&
          !s.id.toLowerCase().includes(q) &&
          !s.name.toLowerCase().includes(q) &&
          !s.guardianName.toLowerCase().includes(q) &&
          !s.guardianPhone.toLowerCase().includes(q) &&
          !s.nameBengali.includes(search.trim())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const valA = a[sortBy].toLowerCase();
        const valB = b[sortBy].toLowerCase();
        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
  }, [erp.students, search, streamFilter, campusFilter, statusFilter, sortBy, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (col: 'id' | 'name' | 'classLevel') => {
    if (sortBy === col) setSortAsc((prev) => !prev);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  const handleBulkStatus = (status: EnrollmentStatus) => {
    selectedIds.forEach((id) => updateStudentStatus(id, status, actor, 'Bulk directory update'));
    setSelectedIds([]);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'mahadush-shaikh-idris-students.csv',
      ['Student ID', 'Name', 'Bengali Name', 'Stream', 'Class', 'Section', 'Campus', 'Guardian', 'Phone', 'Attendance %', 'Status'],
      filtered.map((s) => [
        s.id,
        s.name,
        s.nameBengali,
        s.stream,
        s.classLevel,
        s.section,
        s.campus,
        s.guardianName,
        s.guardianPhone,
        s.attendanceRate,
        s.status,
      ])
    );
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!newName.trim() || !newGuardian.trim()) return;
    const nextNum = 109 + erp.students.length;
    const created: Student = {
      id: `MS-2026-0${nextNum}`,
      name: newName.trim(),
      nameBengali: newName.trim(),
      nameArabic: newNameArabic.trim() || 'طالب العلم',
      stream: newStream,
      classLevel: newClassLevel.trim() || 'Level 1',
      section: 'Section A',
      campus: newCampus,
      guardianName: newGuardian.trim(),
      guardianPhone: newPhone.trim() || '+880 1700-000000',
      guardianRelation: 'Father',
      status: 'Active',
      admissionDate: new Date().toISOString().slice(0, 10),
      dateOfBirth: '2012-01-01',
      bloodGroup: 'O+',
      address: 'Dhaka, Bangladesh',
      rollNo: String(erp.students.length + 1).padStart(2, '0'),
      classTeacher: 'Maulana Abdur Rahman',
      attendanceRate: 100,
      feeBalance: 0,
      hostelResident: newHostel,
      hostelBlock: newHostel ? 'Darul Iqamah — Block A' : undefined,
      attendanceLogs: [
        {
          date: new Date().toISOString().slice(0, 10),
          status: 'Present',
          remarks: 'Initial enrollment check-in',
        },
      ],
      results: [],
      feeHistory: [],
      documents: [
        {
          title: 'Admission Application Form',
          type: 'PDF',
          uploadedAt: new Date().toISOString().slice(0, 10),
          verified: true,
        },
      ],
    };

    const res = addStudent(created, actor);
    if (!res.ok) {
      setFormError(res.error ?? 'Failed to add student.');
      return;
    }
    setAddModalOpen(false);
    setNewName('');
    setNewNameArabic('');
    setNewGuardian('');
    setNewPhone('');
    setNewHostel(false);
  };

  // ---------------- STUDENT 360° PROFILE (12 TABS) ----------------
  if (selectedStudent) {
    const linkedGuardian = erp.guardians.find(
      (g) => g.id === selectedStudent.guardianId || g.studentIds.includes(selectedStudent.id)
    );
    const liveInvoices = invoices.filter((i) => i.studentId === selectedStudent.id);
    const liveReceipts = vouchers.filter(
      (v) => v.voucherType === 'FR' && (v.referenceId === selectedStudent.id || v.partyName.includes(selectedStudent.id))
    );
    const liveOutstanding = liveInvoices.reduce(
      (sum, i) => sum + Math.max(0, i.amount - i.paid),
      0
    );
    const studentHifzLogs = erp.hifzRecords.filter((h) => h.studentId === selectedStudent.id);
    const studentBed = erp.hostelBeds.find((b) => b.studentId === selectedStudent.id);
    const studentBooks = erp.libraryIssues.filter((i) => i.studentId === selectedStudent.id);

    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 min-w-0">
            <SecondaryButton onClick={() => onSelectStudent(null)} className="inline-flex items-center gap-1.5 self-start">
              <ChevronLeft className="w-4 h-4" />
              Directory
            </SecondaryButton>
            <div className="flex items-center gap-3 relative min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedStudent.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedStudent.id}`}
                alt={selectedStudent.name}
                onClick={() => canEdit && setPhotoModalOpen(true)}
                className={`w-12 h-12 rounded-full object-cover border-2 border-[#14532D] shadow-sm bg-[#F0FDF4] shrink-0 ${canEdit ? 'cursor-pointer hover:ring-2 hover:ring-[#14532D]' : ''}`}
                referrerPolicy="no-referrer"
                title={canEdit ? 'Click to change photo / ছবি পরিবর্তন' : selectedStudent.name}
              />
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(true)}
                  className="absolute left-8 top-7 p-1 rounded-full bg-[#14532D] text-white hover:bg-[#114224] shadow-sm border border-white cursor-pointer"
                  title="Change photo / ছবি পরিবর্তন"
                  aria-label="Change photo"
                >
                  <Camera className="w-2.5 h-2.5" />
                </button>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[16.5px] sm:text-[18px] font-semibold text-[#0F172A] truncate">
                    {selectedStudent.name} — 360°
                  </h2>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setPhotoModalOpen(true)}
                      className="text-[11px] font-medium text-[#14532D] hover:underline flex items-center gap-1 cursor-pointer bg-[#F0FDF4] px-1.5 py-0.5 rounded border border-[#BBF7D0]"
                    >
                      <Camera className="w-3 h-3" />
                      ছবি পরিবর্তন
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] sm:text-[12.5px] text-[#64748B] mt-0.5">
                  <span className="tabular-nums font-semibold text-[#14532D]">{selectedStudent.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-arabic">{selectedStudent.nameArabic}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusLabel status={selectedStudent.status} />
            {canEdit && (
              <>
                <select
                  aria-label="Update enrollment status"
                  value={selectedStudent.status}
                  onChange={(e) =>
                    updateStudentStatus(
                      selectedStudent.id,
                      e.target.value as EnrollmentStatus,
                      actor
                    )
                  }
                  className="px-2.5 py-1.5 text-[12px] bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] focus:outline-none focus:border-[#14532D] cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Graduated">Graduated</option>
                  <option value="Inactive">Archive / Inactive</option>
                </select>
                <SecondaryButton
                  onClick={() => {
                    setPromoteNextClass(`${selectedStudent.classLevel} (Next Level)`);
                    setPromoteModalOpen(true);
                  }}
                >
                  Promote / Transfer
                </SecondaryButton>
              </>
            )}
          </div>
        </div>

        <Surface>
          <div className="px-4 sm:px-6 pt-2">
            <TabBar tabs={visibleProfileTabs} activeTab={activeProfileTab} onChange={setProfileTab} />
          </div>

          <div className="p-4 sm:p-6">
            {activeProfileTab === 'overview' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="p-4 border border-[#E2E8F0] rounded-md min-w-0">
                  <div className="text-[11.5px] text-[#64748B]">Class &amp; Stream</div>
                  <div className="text-[14px] font-semibold text-[#0F172A] mt-1 truncate">
                    {selectedStudent.stream}
                  </div>
                  <div className="text-[12px] text-[#475569] mt-0.5 truncate">
                    {selectedStudent.classLevel} ({selectedStudent.section})
                  </div>
                </div>
                <div className="p-4 border border-[#E2E8F0] rounded-md min-w-0">
                  <div className="text-[11.5px] text-[#64748B]">Attendance Rate</div>
                  <div className="text-[22px] font-semibold text-[#14532D] tabular-nums mt-1">
                    {selectedStudent.attendanceRate}%
                  </div>
                  <div className="text-[12px] text-[#64748B] mt-0.5">
                    {selectedStudent.attendanceLogs.length} daily records
                  </div>
                </div>
                {canViewFinance ? (
                  <div className="p-4 border border-[#E2E8F0] rounded-md min-w-0">
                    <div className="text-[11.5px] text-[#64748B]">Live Fee Receivable</div>
                    <div className="text-[22px] font-semibold text-[#0F172A] tabular-nums mt-1">
                      {formatBDT(
                        liveInvoices.length > 0 ? liveOutstanding : selectedStudent.feeBalance
                      )}
                    </div>
                    <div className="text-[12px] text-[#64748B] mt-0.5">
                      {liveInvoices.length} accounting invoices
                    </div>
                  </div>
                ) : (
                  <div className="p-4 border border-[#E2E8F0] rounded-md min-w-0">
                    <div className="text-[11.5px] text-[#64748B]">Academic &amp; Hifz Track</div>
                    <div className="text-[22px] font-semibold text-[#0F172A] tabular-nums mt-1">
                      {selectedStudent.results.length} Exam Records
                    </div>
                    <div className="text-[12px] text-[#64748B] mt-0.5 truncate">
                      {selectedStudent.hifzParaProgress || 'Kitab / General Curriculum'}
                    </div>
                  </div>
                )}
                <div className="p-4 border border-[#E2E8F0] rounded-md min-w-0">
                  <div className="text-[11.5px] text-[#64748B]">Hostel &amp; Library</div>
                  <div className="text-[14px] font-semibold text-[#0F172A] mt-1 truncate">
                    {studentBed
                      ? `${studentBed.roomNo} (${studentBed.bedLabel})`
                      : selectedStudent.hostelResident
                        ? selectedStudent.hostelRoom ?? 'Assigned'
                        : 'Day Scholar'}
                  </div>
                  <div className="text-[12px] text-[#64748B] mt-0.5">
                    {studentBooks.filter((b) => b.status !== 'Returned').length} active book issue(s)
                  </div>
                </div>
              </div>
            )}

            {profileTab === 'personal' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                  <div className="relative shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedStudent.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedStudent.id}`}
                      alt={selectedStudent.name}
                      className="w-20 h-20 rounded-full object-cover border-2 border-[#14532D] shadow-sm bg-white"
                      referrerPolicy="no-referrer"
                    />
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setPhotoModalOpen(true)}
                        className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-[#14532D] text-white hover:bg-[#114224] shadow border-2 border-white cursor-pointer"
                        title="Change photo / ছবি আপলোড বা পরিবর্তন"
                      >
                        <Camera className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="min-w-0 text-center sm:text-left flex-1 space-y-1">
                    <div className="text-[15px] font-semibold text-[#0F172A]">{selectedStudent.name}</div>
                    <div className="text-[12px] text-[#14532D] font-mono-tabular">
                      ID: {selectedStudent.id} · Roll: {selectedStudent.rollNo}
                    </div>
                    <div className="text-[12px] text-[#64748B]">
                      Official student photograph registered for ID card, exam hall admit card, and academic transcripts.
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setPhotoModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] font-medium text-[#14532D] border border-[#BBF7D0] bg-[#F0FDF4] hover:bg-[#DCFCE7] rounded transition-colors cursor-pointer mt-1"
                      >
                        <Camera className="w-3 h-3" />
                        ছবি আপলোড বা পরিবর্তন করুন
                      </button>
                    )}
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-[13px]">
                  <div>
                    <dt className="text-[#64748B]">Full Name</dt>
                    <dd className="font-medium text-[#0F172A] mt-0.5">{selectedStudent.name}</dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Arabic Name</dt>
                    <dd className="font-medium font-arabic text-[#0F172A] mt-0.5">{selectedStudent.nameArabic}</dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Date of Birth</dt>
                    <dd className="font-medium tabular-nums text-[#0F172A] mt-0.5">{selectedStudent.dateOfBirth}</dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Blood Group</dt>
                    <dd className="font-medium text-[#0F172A] mt-0.5">{selectedStudent.bloodGroup}</dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Permanent / Present Address</dt>
                    <dd className="font-medium text-[#0F172A] mt-0.5">{selectedStudent.address}</dd>
                  </div>
                </dl>
              </div>
            )}

            {profileTab === 'guardian' && (
              <div className="space-y-4">
                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-[13px]">
                  <div>
                    <dt className="text-[#64748B]">Guardian Name</dt>
                    <dd className="font-semibold text-[#0F172A] mt-0.5">
                      {linkedGuardian?.name ?? selectedStudent.guardianName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Relation</dt>
                    <dd className="text-[#0F172A] mt-0.5">
                      {linkedGuardian?.relation ?? selectedStudent.guardianRelation}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Primary Phone</dt>
                    <dd className="tabular-nums font-medium text-[#14532D] mt-0.5">
                      {linkedGuardian?.phone ?? selectedStudent.guardianPhone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Guardian Email</dt>
                    <dd className="text-[#0F172A] mt-0.5">{linkedGuardian?.email ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Occupation &amp; NID</dt>
                    <dd className="text-[#0F172A] mt-0.5 tabular-nums">
                      {linkedGuardian ? `${linkedGuardian.occupation} · ${linkedGuardian.nidNumber}` : 'Verified on file'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Guardian Address</dt>
                    <dd className="text-[#0F172A] mt-0.5">{linkedGuardian?.address ?? selectedStudent.address}</dd>
                  </div>
                </dl>
              </div>
            )}

            {profileTab === 'academic' && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-[13px]">
                <div>
                  <dt className="text-[#64748B]">Academic Session</dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">
                    {selectedStudent.academicSession ?? ACADEMIC_YEARS[0]}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Education Stream</dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">{selectedStudent.stream}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Class / Jamaat &amp; Section</dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">
                    {selectedStudent.classLevel} · {selectedStudent.section}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Roll Number</dt>
                  <dd className="tabular-nums font-medium text-[#0F172A] mt-0.5">{selectedStudent.rollNo}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Class Ustadh / Coordinator</dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">{selectedStudent.classTeacher}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Campus</dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">{selectedStudent.campus}</dd>
                </div>
              </dl>
            )}

            {profileTab === 'attendance' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#64748B]">Cumulative Attendance Percentage</span>
                  <span className="font-semibold text-[#14532D] tabular-nums">
                    {selectedStudent.attendanceRate}%
                  </span>
                </div>
                {selectedStudent.attendanceLogs.length === 0 ? (
                  <EmptyState
                    title="No attendance logs yet"
                    description="Daily attendance submitted in the Attendance module automatically syncs here."
                  />
                ) : (
                  <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                        <th className="py-2 pr-4 font-medium">Date</th>
                        <th className="py-2 pr-4 font-medium">Status</th>
                        <th className="py-2 pr-4 font-medium">Remarks</th>
                        <th className="py-2 font-medium text-right">Recorded By</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                      {selectedStudent.attendanceLogs.map((log, i) => (
                        <tr key={`${log.date}-${i}`}>
                          <td className="py-2.5 pr-4 tabular-nums whitespace-nowrap">{log.date}</td>
                          <td className="py-2.5 pr-4">
                            <StatusLabel status={log.status} />
                          </td>
                          <td className="py-2.5 pr-4 text-[#475569]">{log.remarks}</td>
                          <td className="py-2.5 text-right text-[#64748B]">{log.recordedBy ?? 'Register'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                )}
              </div>
            )}

            {profileTab === 'results' && (
              selectedStudent.results.length === 0 ? (
                <EmptyState
                  title="No examination marks recorded"
                  description="Subject marks entered in Examinations will appear here automatically."
                />
              ) : (
                <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2 pr-4 font-medium">Term</th>
                      <th className="py-2 pr-4 font-medium">Subject / Kitab</th>
                      <th className="py-2 pr-4 font-medium text-right">Marks</th>
                      <th className="py-2 pr-4 font-medium text-right">Grade</th>
                      <th className="py-2 font-medium text-right">Taqdir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {selectedStudent.results.map((r, i) => (
                      <tr key={i}>
                        <td className="py-2.5 pr-4 text-[#64748B]">{r.term}</td>
                        <td className="py-2.5 pr-4 font-medium text-[#0F172A]">{r.subject}</td>
                        <td className="py-2.5 pr-4 text-right tabular-nums whitespace-nowrap">
                          {r.marksObtained} / {r.totalMarks}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-semibold text-[#14532D]">{r.grade}</td>
                        <td className="py-2.5 text-right text-[#475569]">{r.taqdir ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              )
            )}

            {profileTab === 'hifz' && (
              <div className="space-y-4">
                <div className="text-[13px] text-[#475569]">
                  Current Milestone: <strong className="text-[#14532D]">{selectedStudent.hifzParaProgress ?? 'General Tilawah / Nazera Track'}</strong>
                </div>
                {studentHifzLogs.length === 0 ? (
                  <EmptyState
                    title="No daily Hifz Sabaq logs"
                    description="Records logged in Hifz Management (Sabaq, Sabqi, Manzil) appear here."
                  />
                ) : (
                  <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                        <th className="py-2 pr-4 font-medium">Date</th>
                        <th className="py-2 pr-4 font-medium">Para</th>
                        <th className="py-2 pr-4 font-medium">Sabaq</th>
                        <th className="py-2 pr-4 font-medium">Sabqi</th>
                        <th className="py-2 pr-4 font-medium">Manzil</th>
                        <th className="py-2 font-medium text-right">Quality</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                      {studentHifzLogs.map((h) => (
                        <tr key={h.id}>
                          <td className="py-2.5 pr-4 tabular-nums whitespace-nowrap">{h.date}</td>
                          <td className="py-2.5 pr-4 tabular-nums font-medium">Para {h.currentPara}</td>
                          <td className="py-2.5 pr-4">{h.sabaqLines}</td>
                          <td className="py-2.5 pr-4">{h.sabqiPages}</td>
                          <td className="py-2.5 pr-4">{h.manzilPara}</td>
                          <td className="py-2.5 text-right"><StatusLabel status={h.quality} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                )}
              </div>
            )}

            {activeProfileTab === 'fees' && canViewFinance && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[14px] font-semibold text-[#0F172A] mb-3">
                    Live Accounting Invoices (Synced with Finance Ledger)
                  </h3>
                  {liveInvoices.length === 0 ? (
                    <p className="text-[13px] text-[#64748B]">No open invoices found in Finance Ledger.</p>
                  ) : (
                    <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                          <th className="py-2 pr-4 font-medium">Invoice #</th>
                          <th className="py-2 pr-4 font-medium">Category</th>
                          <th className="py-2 pr-4 font-medium">Due Date</th>
                          <th className="py-2 pr-4 font-medium text-right">Amount</th>
                          <th className="py-2 pr-4 font-medium text-right">Paid</th>
                          <th className="py-2 font-medium text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                        {liveInvoices.map((inv) => (
                          <tr key={inv.invoiceNo}>
                            <td className="py-2.5 pr-4 tabular-nums font-medium whitespace-nowrap">{inv.invoiceNo}</td>
                            <td className="py-2.5 pr-4">{inv.category}</td>
                            <td className="py-2.5 pr-4 tabular-nums text-[#64748B] whitespace-nowrap">{inv.dueDate}</td>
                            <td className="py-2.5 pr-4 text-right tabular-nums whitespace-nowrap">{formatBDT(inv.amount)}</td>
                            <td className="py-2.5 pr-4 text-right tabular-nums text-[#14532D] whitespace-nowrap">{formatBDT(inv.paid)}</td>
                            <td className="py-2.5 text-right"><StatusLabel status={inv.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  )}
                </div>

                {liveReceipts.length > 0 && (
                  <div>
                    <h4 className="text-[13.5px] font-semibold text-[#0F172A] mb-2">Official Fee Receipts (FR)</h4>
                    <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-md">
                      {liveReceipts.map((r) => (
                        <div key={r.id} className="px-4 py-2.5 flex items-center justify-between text-[12.5px]">
                          <div>
                            <span className="font-semibold tabular-nums">{r.voucherNo}</span> · {r.date} · {r.paymentMode}
                          </div>
                          <div className="font-semibold text-[#14532D] tabular-nums">{formatBDT(r.amount)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {profileTab === 'hostel' && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-[13px]">
                <div>
                  <dt className="text-[#64748B]">Residency Status</dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">
                    {selectedStudent.hostelResident ? 'Full Boarding Resident' : 'Day Scholar'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Hostel Block</dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">
                    {studentBed?.block ?? selectedStudent.hostelBlock ?? '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Room &amp; Bed</dt>
                  <dd className="font-medium tabular-nums text-[#0F172A] mt-0.5">
                    {studentBed ? `${studentBed.roomNo} · ${studentBed.bedLabel}` : selectedStudent.hostelRoom ?? '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Meal Plan</dt>
                  <dd className="text-[#0F172A] mt-0.5">{selectedStudent.mealPlan ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Assigned Warden (Nigran)</dt>
                  <dd className="text-[#0F172A] mt-0.5">{selectedStudent.wardenName ?? '—'}</dd>
                </div>
              </dl>
            )}

            {profileTab === 'library' && (
              studentBooks.length === 0 ? (
                <EmptyState
                  title="No library book issues"
                  description="Books issued from the Kutubkhana (Library) module will appear here."
                />
              ) : (
                <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2 pr-4 font-medium">Issue ID</th>
                      <th className="py-2 pr-4 font-medium">Book Title</th>
                      <th className="py-2 pr-4 font-medium">Issue / Due Date</th>
                      <th className="py-2 pr-4 font-medium text-right">Fine</th>
                      <th className="py-2 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {studentBooks.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 pr-4 tabular-nums font-medium whitespace-nowrap">{b.id}</td>
                        <td className="py-2.5 pr-4">{b.bookTitle}</td>
                        <td className="py-2.5 pr-4 tabular-nums text-[#64748B] whitespace-nowrap">
                          {b.issueDate} → {b.dueDate}
                        </td>
                        <td className="py-2.5 pr-4 text-right tabular-nums whitespace-nowrap">{formatBDT(b.fineAmount)}</td>
                        <td className="py-2.5 text-right"><StatusLabel status={b.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              )
            )}

            {profileTab === 'documents' && (
              <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-md">
                {selectedStudent.documents.map((doc, i) => (
                  <div key={i} className="px-4 py-3 flex items-center justify-between text-[13px]">
                    <div>
                      <div className="font-medium text-[#0F172A]">{doc.title}</div>
                      <div className="text-[11.5px] text-[#64748B] tabular-nums">
                        {doc.type} · Uploaded {doc.uploadedAt}
                      </div>
                    </div>
                    <StatusLabel status={doc.verified ? 'Verified' : 'Pending'} />
                  </div>
                ))}
              </div>
            )}

            {profileTab === 'history' && (
              <div className="divide-y divide-[#E2E8F0]">
                {(selectedStudent.history ?? []).map((h) => (
                  <div key={h.id} className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-[13px] font-semibold text-[#0F172A]">{h.title}</div>
                      <div className="text-[12.5px] text-[#475569] mt-0.5">{h.detail}</div>
                      <div className="text-[11.5px] text-[#64748B] mt-0.5">By {h.actor}</div>
                    </div>
                    <div className="text-[12px] text-[#64748B] tabular-nums shrink-0">{h.date}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Surface>

        {/* Promote / Transfer Modal */}
        <Modal
          open={promoteModalOpen}
          title="Promote / Transfer Student"
          subtitle="Preserves previous academic history while updating current session and class"
          onClose={() => setPromoteModalOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              promoteStudent(selectedStudent.id, promoteNextClass, promoteNextSession, actor);
              setPromoteModalOpen(false);
            }}
            className="space-y-4"
          >
            <FormField label="Target Class / Level" required>
              <input
                type="text"
                required
                value={promoteNextClass}
                onChange={(e) => setPromoteNextClass(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Target Academic Session" required>
              <select
                value={promoteNextSession}
                onChange={(e) => setPromoteNextSession(e.target.value)}
                className={inputClassName}
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
              <SecondaryButton onClick={() => setPromoteModalOpen(false)}>Cancel</SecondaryButton>
              <PrimaryButton type="submit">Confirm Promotion</PrimaryButton>
            </div>
          </form>
        </Modal>

        <StudentAvatarModal
          open={photoModalOpen}
          student={selectedStudent}
          actor={actor}
          onClose={() => setPhotoModalOpen(false)}
          onSaveAvatar={updateStudentAvatar}
        />
      </div>
    );
  }

  // ---------------- STUDENT DIRECTORY ----------------
  return (
    <div className="space-y-4 sm:space-y-6">
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Student Directory (Student 360°)"
          subtitle={`${erp.students.length} enrolled records across 7 education streams · Persistent Central Registry`}
          action={
            <div className="flex flex-wrap items-center gap-2">
              {canExport && (
                <SecondaryButton onClick={handleExportCsv} className="inline-flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </SecondaryButton>
              )}
              {canCreate && (
                <PrimaryButton
                  onClick={() => {
                    setFormError('');
                    setAddModalOpen(true);
                  }}
                >
                  Enroll Student
                </PrimaryButton>
              )}
            </div>
          }
        />

        {/* Multi-Filter Toolbar */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, student name, phone..."
              className={`${inputClassName} pl-8`}
            />
          </div>
          <select
            aria-label="Filter by Stream"
            value={streamFilter}
            onChange={(e) => {
              setStreamFilter(e.target.value);
              setPage(1);
            }}
            className={inputClassName}
          >
            <option value="All">All Streams</option>
            {EDUCATION_STREAMS.map((st) => (
              <option key={st.name} value={st.name}>
                {st.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by Campus"
            value={campusFilter}
            onChange={(e) => {
              setCampusFilter(e.target.value);
              setPage(1);
            }}
            className={inputClassName}
          >
            <option value="All">All Campuses</option>
            {campuses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className={inputClassName}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Graduated">Graduated</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Bulk Action Bar */}
        {canEdit && selectedIds.length > 0 && (
          <div className="mt-4 px-4 py-2.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
            <span className="font-medium text-[#14532D] tabular-nums">
              {selectedIds.length} student(s) selected
            </span>
            <div className="flex items-center gap-2">
              <SecondaryButton onClick={() => handleBulkStatus('Active')} className="py-1 px-2.5 text-[12px]">
                Mark Active
              </SecondaryButton>
              <SecondaryButton onClick={() => handleBulkStatus('Inactive')} className="py-1 px-2.5 text-[12px]">
                Archive Selected
              </SecondaryButton>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-[#64748B] hover:underline cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          {paginated.length === 0 ? (
            <EmptyState
              title="No matching students"
              description="Adjust your filters or enroll a new student into the institutional registry."
              actionLabel={canCreate ? 'Enroll Student' : undefined}
              onAction={canCreate ? () => setAddModalOpen(true) : undefined}
            />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  {canEdit && (
                    <th className="py-2.5 pr-3 w-8">
                      <input
                        type="checkbox"
                        aria-label="Select all on page"
                        checked={
                          paginated.length > 0 &&
                          paginated.every((s) => selectedIds.includes(s.id))
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds(Array.from(new Set([...selectedIds, ...paginated.map((s) => s.id)])));
                          } else {
                            const pageSet = new Set(paginated.map((s) => s.id));
                            setSelectedIds(selectedIds.filter((id) => !pageSet.has(id)));
                          }
                        }}
                      />
                    </th>
                  )}
                  <th className="py-2.5 pr-4 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort('id')}
                      className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                    >
                      Student ID
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 pr-4 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                    >
                      Student Name
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 pr-4 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort('classLevel')}
                      className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                    >
                      Stream &amp; Class
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 pr-4 font-medium">Guardian &amp; Phone</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Attendance</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {paginated.map((st) => (
                  <tr key={st.id} className="hover:bg-[#F8FAFC]">
                    {canEdit && (
                      <td className="py-3 pr-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${st.name}`}
                          checked={selectedIds.includes(st.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedIds([...selectedIds, st.id]);
                            else setSelectedIds(selectedIds.filter((id) => id !== st.id));
                          }}
                        />
                      </td>
                    )}
                    <td className="py-3 pr-4 tabular-nums font-semibold text-[#14532D] whitespace-nowrap">
                      {st.id}
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileTab('overview');
                          onSelectStudent(st.id);
                        }}
                        className="flex items-center gap-2.5 font-semibold text-[#0F172A] hover:text-[#14532D] text-left cursor-pointer group"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={st.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${st.id}`}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0] bg-[#F8FAFC] shrink-0 group-hover:border-[#14532D]"
                          referrerPolicy="no-referrer"
                        />
                        <span className="group-hover:underline">{st.name}</span>
                      </button>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="text-[#0F172A]">{st.stream}</div>
                      <div className="text-[11.5px] text-[#64748B]">{st.classLevel}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="text-[#0F172A]">{st.guardianName}</div>
                      <div className="text-[11px] text-[#64748B] tabular-nums">{st.guardianPhone}</div>
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums font-medium text-[#0F172A]">
                      {st.attendanceRate}%
                    </td>
                    <td className="py-3 pr-4">
                      <StatusLabel status={st.status} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileTab('overview');
                          onSelectStudent(st.id);
                        }}
                        className="text-[12.5px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                      >
                        360° View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[12px] text-[#64748B]">
          <span className="tabular-nums">
            Showing {paginated.length} of {filtered.length} students (Page {currentPage} of {totalPages})
          </span>
          <div className="flex items-center gap-2">
            <SecondaryButton
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="py-1 px-2.5 text-[12px]"
            >
              Previous
            </SecondaryButton>
            <SecondaryButton
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="py-1 px-2.5 text-[12px]"
            >
              Next
            </SecondaryButton>
          </div>
        </div>
      </Surface>

      {/* Enroll New Student Modal */}
      <Modal
        open={addModalOpen}
        title="Enroll New Student"
        subtitle="Automatically verifies duplicates and links Guardian profile"
        onClose={() => setAddModalOpen(false)}
      >
        <form onSubmit={handleCreateStudent} className="space-y-4">
          {formError && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-[12.5px] text-[#991B1B]">
              {formError}
            </div>
          )}
          <FormField label="Student Name" required>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className={inputClassName}
            />
          </FormField>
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
            <FormField label="Class / Jamaat" required>
              <input
                type="text"
                required
                value={newClassLevel}
                onChange={(e) => setNewClassLevel(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Guardian Name" required>
              <input
                type="text"
                required
                value={newGuardian}
                onChange={(e) => setNewGuardian(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Guardian Phone" required>
              <input
                type="text"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+880 17XX-XXXXXX"
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <FormField label="Arabic Name">
              <input
                type="text"
                dir="rtl"
                value={newNameArabic}
                onChange={(e) => setNewNameArabic(e.target.value)}
                className={`${inputClassName} font-arabic`}
              />
            </FormField>
          </div>
          <label className="flex items-center gap-2.5 text-[13px] text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={newHostel}
              onChange={(e) => setNewHostel(e.target.checked)}
            />
            <span>Register as Darul Iqamah Hostel Resident</span>
          </label>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setAddModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Enroll Student</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
