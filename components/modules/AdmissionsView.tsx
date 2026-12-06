'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  ChevronDown,
  Columns3,
  Download,
  Eye,
  FileSpreadsheet,
  Filter,
  History,
  MoreHorizontal,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ACADEMIC_YEARS, EDUCATION_STREAMS } from '@/lib/data';
import { STREAM_DEFAULT_TUITION } from '@/lib/calendar-utils';
import {
  AdmissionFilterState,
  AdmissionSortField,
  AdmissionWorkflowFilter,
  computeCampusAnalytics,
  computeClassWiseAnalytics,
  computeDashboardMetrics,
  computeFunnelAnalytics,
  computeStreamAnalytics,
  computeTrendAnalytics,
  DatePresetOption,
  DEFAULT_ADMISSION_FILTERS,
  detectDuplicateForCandidate,
  filterAdmissions,
  mapProgramNameToStream,
  normalizeAdmissionRecords,
  paginateAdmissions,
  scanAllDuplicateGroups,
  sortAdmissions,
  SortDirection,
  UnifiedAdmissionRecord,
} from '@/lib/admission-engine';
import { ExportMode } from '@/app/api/admissions/export/route';
import { useAccounting } from '@/lib/accounting-store';
import { useCmsData } from '@/lib/cms-store';
import { useErp } from '@/lib/erp-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import {
  AdmissionApplication,
  AdmissionTypeOption,
  EducationStream,
  ScholarshipStatusOption,
} from '@/lib/types';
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
import { AdmissionAnalyticsCharts } from './admissions/AdmissionAnalyticsCharts';
import { AdmissionApplicationDrawer } from './admissions/AdmissionApplicationDrawer';
import { AdmissionPrintModal, PdfReportPreset } from './admissions/AdmissionPrintModal';
import {
  AdmissionExportCenter,
  SeatAvailabilityPanel,
} from './admissions/AdmissionSeatAndExportPanels';

type AdmissionTabId = 'overview' | 'analytics' | 'seats' | 'exports' | 'audit';

type ColumnKey =
  | 'id'
  | 'applicant'
  | 'stream'
  | 'classLevel'
  | 'campus'
  | 'guardian'
  | 'mobile'
  | 'score'
  | 'appliedDate'
  | 'status';

const ALL_COLUMNS: { key: ColumnKey; label: string }[] = [
  { key: 'id', label: 'Application ID' },
  { key: 'applicant', label: 'Applicant' },
  { key: 'stream', label: 'Education Stream' },
  { key: 'classLevel', label: 'Class / Level' },
  { key: 'campus', label: 'Campus' },
  { key: 'guardian', label: 'Guardian' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'score', label: 'Score' },
  { key: 'appliedDate', label: 'Applied Date' },
  { key: 'status', label: 'Status' },
];

type BulkOperation = 'VERIFY' | 'APPROVE' | 'REJECT' | 'WAITLIST' | 'ASSIGN_ASSESSMENT';

export function AdmissionsView({
  currentUser,
  onSelectStudent,
  academicYear,
}: {
  currentUser: PortalUserSession;
  onSelectStudent: (studentId: string) => void;
  academicYear?: string;
}) {
  const {
    state: erp,
    appendAudit,
    addAdmission,
    updateAdmissionStatus,
    updateAdmissionRecord,
    recordAdmissionAssessment,
    bulkUpdateAdmissions,
    updateSeatCapacity,
    addSeatCapacity,
    enrollOnlineApplicant,
    enrollInternalApplicant,
  } = useErp();
  const { data: cmsData, updatePublicApplicationStatus } = useCmsData();
  const { invoices, generateMonthlyInvoices } = useAccounting();

  const actor = useMemo(
    () => ({ actorName: currentUser.name, actorRole: currentUser.role }),
    [currentUser.name, currentUser.role]
  );

  const canCreate = hasPermission(currentUser.role, 'admissions', 'CREATE');
  const canEdit = hasPermission(currentUser.role, 'admissions', 'EDIT');
  const canApprove = hasPermission(currentUser.role, 'admissions', 'APPROVE');
  const canExport = hasPermission(currentUser.role, 'admissions', 'EXPORT');

  const [activeTab, setActiveTab] = useState<AdmissionTabId>('overview');

  // Filter & Search State (staged + active sync)
  const [filters, setFilters] = useState<AdmissionFilterState>({
    ...DEFAULT_ADMISSION_FILTERS,
    academicYear: academicYear ?? ACADEMIC_YEARS[0],
  });
  const [draftFilters, setDraftFilters] = useState<AdmissionFilterState>({
    ...DEFAULT_ADMISSION_FILTERS,
    academicYear: academicYear ?? ACADEMIC_YEARS[0],
  });
  const [searchInput, setSearchInput] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(true);

  // Sorting & Pagination
  const [sortBy, setSortBy] = useState<AdmissionSortField>('appliedDate');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 25 | 50 | 100>(10);

  // Debounced search synchronization
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => (prev.search === searchInput ? prev : { ...prev, search: searchInput }));
      setDraftFilters((prev) =>
        prev.search === searchInput ? prev : { ...prev, search: searchInput }
      );
      setPage(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Column visibility & row action dropdown
  const [visibleCols, setVisibleCols] = useState<Record<ColumnKey, boolean>>({
    id: true,
    applicant: true,
    stream: true,
    classLevel: true,
    campus: true,
    guardian: true,
    mobile: true,
    score: true,
    appliedDate: true,
    status: true,
  });
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const colMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target as Node)) {
        setColMenuOpen(false);
      }
      setOpenRowMenuId(null);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  // Unified normalized dataset
  const allRecords = useMemo(
    () => normalizeAdmissionRecords(erp.admissions, cmsData.publicApplications),
    [erp.admissions, cmsData.publicApplications]
  );

  // Server-side query sync + deterministic instant fallback
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverPaginated, setServerPaginated] = useState<ReturnType<
    typeof paginateAdmissions<UnifiedAdmissionRecord>
  > | null>(null);

  const localFiltered = useMemo(
    () => filterAdmissions(allRecords, filters),
    [allRecords, filters]
  );
  const localSorted = useMemo(
    () => sortAdmissions(localFiltered, sortBy, sortDir),
    [localFiltered, sortBy, sortDir]
  );
  const localPaginated = useMemo(
    () => paginateAdmissions(localSorted, page, pageSize),
    [localSorted, page, pageSize]
  );

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const runQuery = async () => {
      await Promise.resolve();
      if (cancelled) return;
      setServerLoading(true);
      setServerError(null);
      try {
        const res = await fetch('/api/admissions/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            records: allRecords,
            seatCapacities: erp.seatCapacities,
            filters,
            sortBy,
            sortDir,
            page,
            pageSize,
          }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed to fetch server query results.');
        const payload = await res.json();
        if (!cancelled && payload?.paginated) {
          setServerPaginated(payload.paginated);
        }
      } catch (err) {
        if (!cancelled && (err as { name?: string })?.name !== 'AbortError') {
          setServerError('Live server query fallback active.');
          setServerPaginated(null);
        }
      } finally {
        if (!cancelled) setServerLoading(false);
      }
    };

    void runQuery();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [allRecords, erp.seatCapacities, filters, sortBy, sortDir, page, pageSize]);

  const activePaginated = serverPaginated ?? localPaginated;

  // Live Aggregations (synchronized with active filters)
  const metrics = useMemo(
    () => computeDashboardMetrics(localFiltered, allRecords, erp.seatCapacities, filters),
    [localFiltered, allRecords, erp.seatCapacities, filters]
  );
  const classRows = useMemo(
    () =>
      computeClassWiseAnalytics(
        localFiltered,
        allRecords,
        erp.seatCapacities,
        filters.academicYear
      ),
    [localFiltered, allRecords, erp.seatCapacities, filters.academicYear]
  );
  const streamRows = useMemo(() => computeStreamAnalytics(localFiltered), [localFiltered]);
  const campusRows = useMemo(() => computeCampusAnalytics(localFiltered), [localFiltered]);
  const trendRows = useMemo(() => computeTrendAnalytics(localFiltered), [localFiltered]);
  const funnelStages = useMemo(() => computeFunnelAnalytics(localFiltered), [localFiltered]);
  const duplicateGroups = useMemo(
    () => scanAllDuplicateGroups(allRecords, erp.students),
    [allRecords, erp.students]
  );

  const classFilterOptions = useMemo(() => {
    const set = new Set<string>();
    allRecords.forEach((r) => set.add(r.targetClass));
    erp.seatCapacities.forEach((s) => set.add(s.className));
    return Array.from(set).sort();
  }, [allRecords, erp.seatCapacities]);

  const campusFilterOptions = useMemo(() => {
    const set = new Set<string>([
      'Main Campus — Uttara',
      'Banani Branch',
      'Girls Wing — Mirpur',
    ]);
    allRecords.forEach((r) => set.add(r.campus));
    return Array.from(set);
  }, [allRecords]);

  // Selection & Feedback
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Application Drawer
  const [drawerRecordId, setDrawerRecordId] = useState<string | null>(null);
  const [drawerStartEdit, setDrawerStartEdit] = useState(false);

  const drawerRecord = useMemo(
    () => allRecords.find((r) => r.id === drawerRecordId) ?? null,
    [allRecords, drawerRecordId]
  );

  const drawerDuplicates = useMemo(() => {
    if (!drawerRecord) return [];
    return detectDuplicateForCandidate(
      {
        id: drawerRecord.id,
        applicantName: drawerRecord.applicantName,
        dateOfBirth: drawerRecord.dateOfBirth,
        guardianPhone: drawerRecord.guardianPhone,
        existingStudentId: drawerRecord.existingStudentId,
      },
      allRecords,
      erp.students
    );
  }, [drawerRecord, allRecords, erp.students]);

  // New Application Modal + Duplicate Guard
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newYear, setNewYear] = useState(ACADEMIC_YEARS[0]);
  const [newName, setNewName] = useState('');
  const [newGender, setNewGender] = useState<'Male' | 'Female'>('Male');
  const [newDob, setNewDob] = useState('2014-05-15');
  const [newGuardian, setNewGuardian] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPrevInst, setNewPrevInst] = useState('');
  const [newStream, setNewStream] = useState<EducationStream>('Hifz');
  const [newClass, setNewClass] = useState('Hifz Ibteedai');
  const [newCampus, setNewCampus] = useState('Main Campus — Uttara');
  const [newAdmType, setNewAdmType] = useState<AdmissionTypeOption>('New Admission');
  const [newScholarship, setNewScholarship] = useState<ScholarshipStatusOption>('None');
  const [newExistingSid, setNewExistingSid] = useState('');
  const [newScore, setNewScore] = useState('82');
  const [newFormError, setNewFormError] = useState('');
  const [ackDuplicateWarning, setAckDuplicateWarning] = useState(false);

  const liveCreateDuplicates = useMemo(() => {
    if (!newModalOpen) return [];
    if (!newName.trim() && !newPhone.trim() && !newExistingSid.trim()) return [];
    return detectDuplicateForCandidate(
      {
        applicantName: newName,
        dateOfBirth: newDob,
        guardianPhone: newPhone,
        existingStudentId: newExistingSid,
      },
      allRecords,
      erp.students
    );
  }, [newModalOpen, newName, newDob, newPhone, newExistingSid, allRecords, erp.students]);

  // Bulk Confirmation Modal
  const [bulkModalOp, setBulkModalOp] = useState<BulkOperation | null>(null);
  const [bulkNotes, setBulkNotes] = useState('');
  const [bulkAssessScore, setBulkAssessScore] = useState('80');

  // Export & Print State
  const [exportingMode, setExportingMode] = useState<ExportMode | null>(null);
  const [printModalState, setPrintModalState] = useState<{
    open: boolean;
    preset: PdfReportPreset;
    individual?: UnifiedAdmissionRecord | null;
  }>({ open: false, preset: 'complete', individual: null });

  const tableRef = useRef<HTMLDivElement>(null);

  const applyFiltersNow = useCallback((next: AdmissionFilterState) => {
    setFilters(next);
    setDraftFilters(next);
    setPage(1);
  }, []);

  const clearAllFilters = () => {
    setSearchInput('');
    const reset: AdmissionFilterState = {
      ...DEFAULT_ADMISSION_FILTERS,
      academicYear: 'All',
    };
    applyFiltersNow(reset);
  };

  const handleSort = (field: AdmissionSortField) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir(field === 'appliedDate' || field === 'assessmentScore' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const renderSortIcon = (field: AdmissionSortField) => {
    if (sortBy !== field) return <ArrowUpDown className="w-3 h-3 text-[#94A3B8]" aria-hidden="true" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-[#14532D]" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#14532D]" aria-hidden="true" />
    );
  };

  const handleKpiClick = (statusFilter: AdmissionWorkflowFilter) => {
    const next = { ...filters, status: statusFilter };
    applyFiltersNow(next);
    setActiveTab('overview');
    tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Enrollment Handler (strictly separate from approval, prevents duplicate invoices & over-enrollment)
  const handleEnrollRecord = (rec: UnifiedAdmissionRecord) => {
    if (rec.isEnrolled) {
      setFeedbackBanner({
        type: 'err',
        text: `Duplicate enrollment blocked: already enrolled as ${rec.enrolledStudentId}.`,
      });
      return;
    }

    if (rec.source === 'Public Web') {
      const publicSub = cmsData.publicApplications.find((p) => p.referenceNo === rec.id);
      if (!publicSub) return;
      const res = enrollOnlineApplicant(publicSub, actor);
      if (!res.ok || !res.studentId) {
        setFeedbackBanner({ type: 'err', text: res.error ?? 'Could not enroll applicant.' });
        return;
      }
      updatePublicApplicationStatus(publicSub.referenceNo, 'Approved', res.studentId);
      const alreadyInvoiced = invoices.some((inv) => inv.studentId === res.studentId);
      let createdInvoices = 0;
      if (!alreadyInvoiced) {
        createdInvoices = generateMonthlyInvoices({
          students: [
            {
              id: res.studentId,
              name: publicSub.studentName,
              nameBengali: publicSub.studentNameBengali,
              nameArabic: publicSub.studentName,
              stream: mapProgramNameToStream(publicSub.program),
              classLevel: publicSub.program,
              section: 'Section A',
              campus: publicSub.campus,
              guardianName: publicSub.guardianName,
              guardianPhone: publicSub.guardianPhone,
              guardianRelation: 'Guardian',
              status: 'Active',
              admissionDate: new Date().toISOString().slice(0, 10),
              dateOfBirth: publicSub.dateOfBirth,
              bloodGroup: 'O+',
              address: publicSub.campus,
              rollNo: '01',
              classTeacher: 'Assigned Coordinator',
              attendanceRate: 100,
              feeBalance: 0,
              hostelResident: publicSub.residentialType === 'Full Boarding',
              attendanceLogs: [],
              results: [],
              feeHistory: [],
              documents: [],
            },
          ],
          monthLabel: 'Admission Intake 2026',
          dueDate: (() => {
            const d = new Date();
            d.setDate(d.getDate() + 7);
            return d.toISOString().slice(0, 10);
          })(),
          dayScholarAmount: STREAM_DEFAULT_TUITION[mapProgramNameToStream(publicSub.program)] ?? 3500,
          hostelBoardingAmount: publicSub.residentialType === 'Full Boarding' ? 3500 : 0,
        });
      }
      setFeedbackBanner({
        type: 'ok',
        text: `Enrolled ${publicSub.studentName} as ${res.studentId}${
          createdInvoices > 0 ? ' (Admission invoice posted to Finance)' : ''
        }.`,
      });
      return;
    }

    const res = enrollInternalApplicant(rec.id, actor);
    if (!res.ok || !res.studentId) {
      setFeedbackBanner({ type: 'err', text: res.error ?? 'Enrollment blocked.' });
      return;
    }

    const alreadyInvoiced = invoices.some((inv) => inv.studentId === res.studentId);
    if (!alreadyInvoiced) {
      const tuition = STREAM_DEFAULT_TUITION[rec.stream] ?? 3500;
      generateMonthlyInvoices({
        students: [
          {
            id: res.studentId,
            name: rec.applicantName,
            nameBengali: rec.applicantBengali,
            nameArabic: rec.applicantName,
            stream: rec.stream,
            classLevel: rec.targetClass,
            section: 'Section A',
            campus: rec.campus,
            guardianName: rec.guardianName,
            guardianPhone: rec.guardianPhone,
            guardianRelation: 'Guardian',
            status: 'Active',
            admissionDate: new Date().toISOString().slice(0, 10),
            dateOfBirth: rec.dateOfBirth,
            bloodGroup: 'B+',
            address: rec.campus,
            rollNo: '01',
            classTeacher: 'Assigned Coordinator',
            attendanceRate: 100,
            feeBalance: 0,
            hostelResident: rec.admissionType === 'Residential Boarding',
            attendanceLogs: [],
            results: [],
            feeHistory: [],
            documents: [],
          },
        ],
        monthLabel: 'Admission Intake 2026',
        dueDate: (() => {
          const d = new Date();
          d.setDate(d.getDate() + 7);
          return d.toISOString().slice(0, 10);
        })(),
        dayScholarAmount: tuition,
        hostelBoardingAmount: rec.admissionType === 'Residential Boarding' ? 3500 : 0,
      });
    }

    setFeedbackBanner({
      type: 'ok',
      text: `Enrolled ${rec.applicantName} into Student 360° registry as ${res.studentId} (Admission invoice generated).`,
    });
  };

  // Status Transition Handler (handles both Portal and Public Web records)
  const handleStatusChange = (
    id: string,
    status: AdmissionApplication['status'],
    notes?: string
  ) => {
    const target = allRecords.find((r) => r.id === id);
    if (!target) return;

    if (target.source === 'Public Web') {
      const mapped =
        status === 'Approved'
          ? 'Approved'
          : status === 'Waitlisted'
            ? 'Waitlisted'
            : 'Pending';
      updatePublicApplicationStatus(id, mapped, target.enrolledStudentId);
      appendAudit('admissions', 'APPROVE', id, mapped, actor, target.status, 'Public Web status updated');
      setFeedbackBanner({ type: 'ok', text: `Updated ${id} to ${mapped}.` });
      return;
    }

    updateAdmissionStatus(id, status, actor, notes);
    setFeedbackBanner({ type: 'ok', text: `Application ${id} updated to ${status}.` });
  };

  // Create New Application Handler
  const handleCreateApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newGuardian.trim() || newPhone.trim().length < 8) {
      setNewFormError('Please provide applicant name, guardian name, and valid mobile number.');
      return;
    }
    if (newCampus.includes('Girls Wing') && newGender === 'Male') {
      setNewFormError('Campus & gender mismatch: Girls Wing — Mirpur admits Female applicants only.');
      return;
    }
    if (liveCreateDuplicates.length > 0 && !ackDuplicateWarning) {
      setNewFormError(
        'Potential duplicate detected above. Review the warning and check "Proceed despite duplicate warning" to continue.'
      );
      return;
    }
    setNewFormError('');
    const nextId = `ADM-2026-${421 + erp.admissions.length}`;
    const created: AdmissionApplication = {
      id: nextId,
      academicYear: newYear,
      applicantName: newName.trim(),
      applicantBengali: newName.trim(),
      gender: newGender,
      dateOfBirth: newDob,
      guardianName: newGuardian.trim(),
      guardianPhone: newPhone.trim(),
      previousInstitution: newPrevInst.trim() || 'First-Time Enrollment',
      stream: newStream,
      targetClass: newClass.trim() || 'Level 1',
      campus: newCampus,
      admissionType: newAdmType,
      scholarshipStatus: newScholarship,
      existingStudentId: newExistingSid.trim() || undefined,
      appliedDate: new Date().toISOString().slice(0, 10),
      assessmentScore: Math.max(0, Math.min(100, Number(newScore) || 0)),
      documentVerified: false,
      source: 'Portal',
      status: 'Pending',
    };
    addAdmission(created, actor);
    setNewModalOpen(false);
    setNewName('');
    setNewGuardian('');
    setNewPhone('');
    setNewPrevInst('');
    setNewExistingSid('');
    setAckDuplicateWarning(false);
    setFeedbackBanner({
      type: 'ok',
      text: `Created admission application ${nextId} for ${created.applicantName}.`,
    });
  };

  // Bulk Execution
  const handleConfirmBulk = () => {
    if (!bulkModalOp) return;
    const ids = Array.from(selectedIds);
    const res = bulkUpdateAdmissions(ids, bulkModalOp, actor, {
      notes: bulkNotes.trim() || undefined,
      score: bulkModalOp === 'ASSIGN_ASSESSMENT' ? Number(bulkAssessScore) || 80 : undefined,
    });
    setBulkModalOp(null);
    setBulkNotes('');
    setSelectedIds(new Set());
    if (res.failed.length === 0) {
      setFeedbackBanner({
        type: 'ok',
        text: `Bulk ${bulkModalOp} completed for ${res.succeeded.length} application(s).`,
      });
    } else {
      setFeedbackBanner({
        type: res.succeeded.length > 0 ? 'ok' : 'err',
        text: `Bulk ${bulkModalOp}: ${res.succeeded.length} succeeded, ${res.failed.length} skipped (${res.failed
          .map((f) => `${f.id}: ${f.reason}`)
          .slice(0, 2)
          .join('; ')}).`,
      });
    }
  };

  // Excel XLSX Download Handler
  const handleExcelExport = async (
    mode: ExportMode,
    extra?: { targetAcademicYear?: string; targetStream?: string }
  ) => {
    if (!canExport) return;
    setExportingMode(mode);
    try {
      const response = await fetch('/api/admissions/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          allRecords,
          seatCapacities: erp.seatCapacities,
          filters,
          selectedIds: Array.from(selectedIds),
          targetAcademicYear: extra?.targetAcademicYear,
          targetStream: extra?.targetStream,
        }),
      });
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Mahadush_Shaikh_Idris_Al_Islami_Admissions_${mode}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      appendAudit(
        'admissions',
        'EXPORT',
        `XLSX-${mode.toUpperCase()}`,
        `Exported XLSX (${mode}) · Matching scope: ${
          mode === 'all' ? allRecords.length : localFiltered.length
        } records`,
        actor
      );
      setFeedbackBanner({
        type: 'ok',
        text: `Excel (.xlsx) export "${mode}" downloaded and logged in Audit Trail.`,
      });
    } catch {
      setFeedbackBanner({ type: 'err', text: 'Could not generate Excel workbook.' });
    } finally {
      setExportingMode(null);
    }
  };

  // Active Filter Chips
  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; onClear: () => void }[] = [];
    if (filters.academicYear !== 'All') {
      chips.push({
        key: 'academicYear',
        label: `Year: ${filters.academicYear}`,
        onClear: () => applyFiltersNow({ ...filters, academicYear: 'All' }),
      });
    }
    if (filters.stream !== 'All') {
      chips.push({
        key: 'stream',
        label: `Stream: ${filters.stream}`,
        onClear: () => applyFiltersNow({ ...filters, stream: 'All' }),
      });
    }
    if (filters.targetClass !== 'All') {
      chips.push({
        key: 'targetClass',
        label: `Class: ${filters.targetClass}`,
        onClear: () => applyFiltersNow({ ...filters, targetClass: 'All' }),
      });
    }
    if (filters.campus !== 'All') {
      chips.push({
        key: 'campus',
        label: `Campus: ${filters.campus}`,
        onClear: () => applyFiltersNow({ ...filters, campus: 'All' }),
      });
    }
    if (filters.gender !== 'All') {
      chips.push({
        key: 'gender',
        label: `Gender: ${filters.gender}`,
        onClear: () => applyFiltersNow({ ...filters, gender: 'All' }),
      });
    }
    if (filters.status !== 'All') {
      chips.push({
        key: 'status',
        label: `Status: ${filters.status}`,
        onClear: () => applyFiltersNow({ ...filters, status: 'All' }),
      });
    }
    if (filters.datePreset !== 'all') {
      chips.push({
        key: 'datePreset',
        label:
          filters.datePreset === 'custom'
            ? `Date: ${filters.dateFrom || '...'} to ${filters.dateTo || '...'}`
            : `Date: ${filters.datePreset}`,
        onClear: () =>
          applyFiltersNow({ ...filters, datePreset: 'all', dateFrom: '', dateTo: '' }),
      });
    }
    if (filters.scoreMin || filters.scoreMax) {
      chips.push({
        key: 'score',
        label: `Score: ${filters.scoreMin || '0'}–${filters.scoreMax || '100'}`,
        onClear: () => applyFiltersNow({ ...filters, scoreMin: '', scoreMax: '' }),
      });
    }
    if (filters.admissionType !== 'All') {
      chips.push({
        key: 'admissionType',
        label: `Type: ${filters.admissionType}`,
        onClear: () => applyFiltersNow({ ...filters, admissionType: 'All' }),
      });
    }
    if (filters.scholarshipStatus !== 'All') {
      chips.push({
        key: 'scholarship',
        label: `Scholarship: ${filters.scholarshipStatus}`,
        onClear: () => applyFiltersNow({ ...filters, scholarshipStatus: 'All' }),
      });
    }
    if (filters.search.trim()) {
      chips.push({
        key: 'search',
        label: `Search: "${filters.search.trim()}"`,
        onClear: () => setSearchInput(''),
      });
    }
    return chips;
  }, [filters, applyFiltersNow]);

  // Admission Audit Logs
  const admissionAuditLogs = useMemo(
    () => erp.auditLogs.filter((l) => l.module === 'admissions'),
    [erp.auditLogs]
  );

  const pageIds = activePaginated.items.map((r) => r.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));

  const toggleSelectPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const kpiCards: {
    label: string;
    value: number;
    tone: string;
    filterStatus: AdmissionWorkflowFilter;
    subtext: string;
  }[] = [
    {
      label: 'Total Applications',
      value: metrics.totalApplications,
      tone: 'text-[#0F172A] border-[#E2E8F0]',
      filterStatus: 'All',
      subtext: 'Matching active filters',
    },
    {
      label: 'New Applications',
      value: metrics.newApplications,
      tone: 'text-[#1E40AF] border-[#BFDBFE]',
      filterStatus: 'New',
      subtext: 'Submitted within 7 days',
    },
    {
      label: 'Pending Verification',
      value: metrics.pendingVerification,
      tone: 'text-[#92400E] border-[#FDE68A]',
      filterStatus: 'Pending',
      subtext: 'Awaiting document check',
    },
    {
      label: 'Verified Applications',
      value: metrics.verifiedApplications,
      tone: 'text-[#1E40AF] border-[#BFDBFE]',
      filterStatus: 'Verified',
      subtext: 'Docs verified / assessed',
    },
    {
      label: 'Approved Applications',
      value: metrics.approvedApplications,
      tone: 'text-[#14532D] border-[#BBF7D0]',
      filterStatus: 'ApprovedOnly',
      subtext: `${metrics.approvedNotEnrolled} awaiting enrollment`,
    },
    {
      label: 'Enrolled Students',
      value: metrics.enrolledStudents,
      tone: 'text-[#14532D] border-[#BBF7D0]',
      filterStatus: 'Enrolled',
      subtext: 'Student ID issued',
    },
    {
      label: 'Waitlisted',
      value: metrics.waitlistedApplications,
      tone: 'text-[#92400E] border-[#FDE68A]',
      filterStatus: 'Waitlisted',
      subtext: 'Seat capacity queue',
    },
    {
      label: 'Rejected',
      value: metrics.rejectedApplications,
      tone: 'text-[#991B1B] border-[#FECACA]',
      filterStatus: 'Rejected',
      subtext: 'Closed applications',
    },
    {
      label: 'Available Seats',
      value: metrics.availableSeats,
      tone: 'text-[#0F172A] border-[#E2E8F0]',
      filterStatus: 'All',
      subtext: 'Open seat capacity',
    },
    {
      label: 'Remaining Seats',
      value: metrics.remainingSeats,
      tone:
        metrics.remainingSeats <= 5
          ? 'text-[#991B1B] border-[#FECACA]'
          : 'text-[#14532D] border-[#BBF7D0]',
      filterStatus: 'All',
      subtext: 'After enrolled students',
    },
  ];

  const dateStatsPills: { preset: DatePresetOption; label: string; count: number }[] = [
    { preset: 'all', label: 'All Dates', count: allRecords.length },
    { preset: 'today', label: 'Today', count: metrics.dateStats.today },
    { preset: 'last7', label: 'Last 7 Days', count: metrics.dateStats.last7Days },
    { preset: 'last30', label: 'Last 30 Days', count: metrics.dateStats.last30Days },
    { preset: 'currentMonth', label: 'Current Month', count: metrics.dateStats.currentMonth },
    { preset: 'custom', label: 'Custom Range', count: metrics.dateStats.customRange },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Action Header + Sub-Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em]">
            Admission Management &amp; Analytics
          </h2>
          <p className="text-[13px] text-[#64748B]">
            Multi-campus intake pipeline · {localFiltered.length} matching records across{' '}
            {filters.academicYear === 'All' ? 'all academic years' : filters.academicYear}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canExport && (
            <>
              <SecondaryButton
                onClick={() => handleExcelExport('filtered')}
                disabled={exportingMode !== null}
                className="inline-flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                <span>
                  {exportingMode === 'filtered' ? 'Exporting...' : 'Export Filtered XLSX'}
                </span>
              </SecondaryButton>
              <SecondaryButton
                onClick={() => setPrintModalState({ open: true, preset: 'complete' })}
                className="inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                <span>Print Report</span>
              </SecondaryButton>
            </>
          )}
          {canCreate && (
            <PrimaryButton
              onClick={() => setNewModalOpen(true)}
              className="inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Application</span>
            </PrimaryButton>
          )}
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <TabBar
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as AdmissionTabId)}
        tabs={[
          { id: 'overview', label: 'Overview & Applications', count: localFiltered.length },
          { id: 'analytics', label: 'Class & Funnel Analytics', count: classRows.length },
          { id: 'seats', label: 'Seat Availability', count: erp.seatCapacities.length },
          { id: 'exports', label: 'Exports & Reports' },
          {
            id: 'audit',
            label: 'Duplicates & Audit Log',
            count: duplicateGroups.length > 0 ? duplicateGroups.length : undefined,
          },
        ]}
      />

      {feedbackBanner && (
        <div
          className={`px-4 py-3 rounded-lg border text-[13px] flex items-center justify-between gap-3 ${
            feedbackBanner.type === 'ok'
              ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          <span>{feedbackBanner.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-[12px] font-medium underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ==================== TAB 1: OVERVIEW & APPLICATIONS ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-4 sm:space-y-6">
          {/* 10 Clickable KPI Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
            {kpiCards.map((card) => {
              const isSelected =
                card.filterStatus !== 'All' && filters.status === card.filterStatus;
              return (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => {
                    if (card.label === 'Available Seats' || card.label === 'Remaining Seats') {
                      setActiveTab('seats');
                    } else {
                      handleKpiClick(card.filterStatus);
                    }
                  }}
                  className={`text-left bg-white border rounded-lg p-3.5 sm:p-4 transition-all hover:border-[#14532D] cursor-pointer ${
                    isSelected ? 'ring-2 ring-[#14532D] border-[#14532D]' : card.tone
                  }`}
                >
                  <div className="text-[11px] sm:text-[11.5px] font-medium text-[#64748B] truncate">
                    {card.label}
                  </div>
                  <div className="mt-2 text-[20px] sm:text-[24px] font-semibold text-[#0F172A] tabular-nums leading-none">
                    {card.value}
                  </div>
                  <div className="mt-1.5 text-[10.5px] sm:text-[11px] text-[#64748B] truncate tabular-nums">
                    {card.subtext}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Date-Based Statistics Bar */}
          <Surface className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#0F172A]">
              <Calendar className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
              <span>Date Intake Overview:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {dateStatsPills.map((d) => {
                const active = filters.datePreset === d.preset;
                return (
                  <button
                    key={d.preset}
                    type="button"
                    onClick={() =>
                      applyFiltersNow({
                        ...filters,
                        datePreset: d.preset,
                      })
                    }
                    className={`px-3 py-1.5 rounded-md text-[12px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#14532D] text-white border-[#14532D] font-medium'
                        : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:border-[#14532D]'
                    }`}
                  >
                    {d.label}: <strong>{d.count}</strong>
                  </button>
                );
              })}
            </div>
          </Surface>

          {/* Advanced 10-Filter Bar + Multi-field Search */}
          <Surface className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:flex-1 sm:min-w-[240px]">
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search applicant name, App ID, Guardian name, Mobile, or Student ID..."
                  className={`${inputClassName} pl-9`}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SecondaryButton
                  onClick={() => setShowAdvancedFilters((v) => !v)}
                  className="inline-flex items-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{showAdvancedFilters ? 'Hide Filters' : 'Show All Filters'}</span>
                </SecondaryButton>

                <PrimaryButton
                  onClick={() => applyFiltersNow(draftFilters)}
                  className="inline-flex items-center gap-1.5"
                >
                  <Filter className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Apply Filters</span>
                </PrimaryButton>

                {activeFilterChips.length > 0 && (
                  <SecondaryButton
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1.5 text-[#991B1B]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear All</span>
                  </SecondaryButton>
                )}
              </div>
            </div>

            {showAdvancedFilters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 pt-3 border-t border-[#E2E8F0]">
                <FormField label="1. Academic Year">
                  <select
                    value={draftFilters.academicYear}
                    onChange={(e) => {
                      const next = { ...draftFilters, academicYear: e.target.value };
                      applyFiltersNow(next);
                    }}
                    className={inputClassName}
                  >
                    <option value="All">All Academic Years</option>
                    {ACADEMIC_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="2. Education Stream">
                  <select
                    value={draftFilters.stream}
                    onChange={(e) => {
                      const next = { ...draftFilters, stream: e.target.value };
                      applyFiltersNow(next);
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
                </FormField>

                <FormField label="3. Class / Marhala">
                  <select
                    value={draftFilters.targetClass}
                    onChange={(e) => {
                      const next = { ...draftFilters, targetClass: e.target.value };
                      applyFiltersNow(next);
                    }}
                    className={inputClassName}
                  >
                    <option value="All">All Classes</option>
                    {classFilterOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="4. Campus / Branch">
                  <select
                    value={draftFilters.campus}
                    onChange={(e) => {
                      const next = { ...draftFilters, campus: e.target.value };
                      applyFiltersNow(next);
                    }}
                    className={inputClassName}
                  >
                    <option value="All">All Campuses</option>
                    {campusFilterOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="5. Gender">
                  <select
                    value={draftFilters.gender}
                    onChange={(e) => {
                      const next = { ...draftFilters, gender: e.target.value };
                      applyFiltersNow(next);
                    }}
                    className={inputClassName}
                  >
                    <option value="All">All Genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </FormField>

                <FormField label="6. Application Status">
                  <select
                    value={draftFilters.status}
                    onChange={(e) => {
                      const next = {
                        ...draftFilters,
                        status: e.target.value as AdmissionWorkflowFilter,
                      };
                      applyFiltersNow(next);
                    }}
                    className={inputClassName}
                  >
                    <option value="All">All Statuses</option>
                    <option value="New">New (7 Days)</option>
                    <option value="Pending">Pending</option>
                    <option value="Verified">Verified</option>
                    <option value="ApprovedOnly">Approved (Not Enrolled)</option>
                    <option value="Approved">Approved (All)</option>
                    <option value="Enrolled">Enrolled Students</option>
                    <option value="Waitlisted">Waitlisted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </FormField>

                <FormField label="7. Date Range (From — To)">
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="date"
                      value={draftFilters.dateFrom}
                      onChange={(e) => {
                        const next = {
                          ...draftFilters,
                          datePreset: 'custom' as const,
                          dateFrom: e.target.value,
                        };
                        setDraftFilters(next);
                      }}
                      className={`${inputClassName} px-2 text-[11.5px]`}
                    />
                    <input
                      type="date"
                      value={draftFilters.dateTo}
                      onChange={(e) => {
                        const next = {
                          ...draftFilters,
                          datePreset: 'custom' as const,
                          dateTo: e.target.value,
                        };
                        setDraftFilters(next);
                      }}
                      className={`${inputClassName} px-2 text-[11.5px]`}
                    />
                  </div>
                </FormField>

                <FormField label="8. Assessment Score (Min–Max)">
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="Min"
                      value={draftFilters.scoreMin}
                      onChange={(e) =>
                        setDraftFilters({ ...draftFilters, scoreMin: e.target.value })
                      }
                      className={inputClassName}
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="Max"
                      value={draftFilters.scoreMax}
                      onChange={(e) =>
                        setDraftFilters({ ...draftFilters, scoreMax: e.target.value })
                      }
                      className={inputClassName}
                    />
                  </div>
                </FormField>

                <FormField label="9. Admission Type">
                  <select
                    value={draftFilters.admissionType}
                    onChange={(e) => {
                      const next = { ...draftFilters, admissionType: e.target.value };
                      applyFiltersNow(next);
                    }}
                    className={inputClassName}
                  >
                    <option value="All">All Types</option>
                    <option value="New Admission">New Admission</option>
                    <option value="Transfer">Transfer</option>
                    <option value="Re-Admission">Re-Admission</option>
                    <option value="Residential Boarding">Residential Boarding</option>
                    <option value="Day Scholar">Day Scholar</option>
                  </select>
                </FormField>

                <FormField label="10. Scholarship / Assistance">
                  <select
                    value={draftFilters.scholarshipStatus}
                    onChange={(e) => {
                      const next = { ...draftFilters, scholarshipStatus: e.target.value };
                      applyFiltersNow(next);
                    }}
                    className={inputClassName}
                  >
                    <option value="All">All Assistance Types</option>
                    <option value="None">None</option>
                    <option value="Applied">Applied</option>
                    <option value="Partial Waiver">Partial Waiver</option>
                    <option value="Full Lillah Scholarship">Full Lillah Scholarship</option>
                  </select>
                </FormField>
              </div>
            )}

            {/* Active Filter Chips + Matching Total */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
              <div className="flex flex-wrap items-center gap-1.5">
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onClear}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-[#F2F7F4] border border-[#D8E6DD] text-[11.5px] font-medium text-[#14532D] hover:bg-[#E2EFE6] cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                ))}
                {activeFilterChips.length === 0 && (
                  <span className="text-[12px] text-[#64748B]">No active filters applied</span>
                )}
              </div>
              <div className="text-[12px] text-[#475569] tabular-nums">
                Showing <strong className="text-[#0F172A]">{activePaginated.total}</strong> matching
                application(s) {serverLoading ? '· Syncing...' : ''}
              </div>
            </div>
          </Surface>

          {/* Bulk Operations Bar */}
          {selectedIds.size > 0 && (
            <div className="sticky top-16 z-20 px-4 py-3 rounded-lg border border-[#14532D] bg-[#F0FDF4] shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="text-[13px] font-semibold text-[#14532D] tabular-nums">
                {selectedIds.size} application(s) selected
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canEdit && (
                  <>
                    <SecondaryButton onClick={() => setBulkModalOp('VERIFY')}>
                      Verify Selected
                    </SecondaryButton>
                    <SecondaryButton onClick={() => setBulkModalOp('ASSIGN_ASSESSMENT')}>
                      Assign Assessment
                    </SecondaryButton>
                  </>
                )}
                {canApprove && (
                  <>
                    <PrimaryButton onClick={() => setBulkModalOp('APPROVE')}>
                      Approve Selected
                    </PrimaryButton>
                    <SecondaryButton onClick={() => setBulkModalOp('WAITLIST')}>
                      Waitlist
                    </SecondaryButton>
                    <button
                      type="button"
                      onClick={() => setBulkModalOp('REJECT')}
                      className="px-3 py-1.5 text-[12px] font-medium text-[#991B1B] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                    >
                      Reject
                    </button>
                  </>
                )}
                {canExport && (
                  <>
                    <SecondaryButton onClick={() => handleExcelExport('selected')}>
                      <Download className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
                      Export Selected
                    </SecondaryButton>
                    <SecondaryButton
                      onClick={() => setPrintModalState({ open: true, preset: 'selected' })}
                    >
                      <Printer className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
                      Print Selected
                    </SecondaryButton>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="text-[12px] text-[#64748B] hover:underline ml-1 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Smart Application Data Table */}
          <div ref={tableRef}>
            <Surface className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="text-[15.5px] font-semibold text-[#0F172A]">
                    Application Records
                  </h3>
                  <p className="text-[12px] text-[#64748B]">
                    Click any row to open full dossier, documents, assessment scores, and timeline
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Column Visibility Control */}
                  <div className="relative" ref={colMenuRef}>
                    <SecondaryButton
                      onClick={() => setColMenuOpen((v) => !v)}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Columns</span>
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </SecondaryButton>
                    {colMenuOpen && (
                      <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-[#E2E8F0] rounded-lg shadow-lg p-2 z-30 space-y-1">
                        {ALL_COLUMNS.map((col) => (
                          <label
                            key={col.key}
                            className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[#F8FAFC] text-[12.5px] text-[#0F172A] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={visibleCols[col.key]}
                              onChange={() =>
                                setVisibleCols((prev) => ({
                                  ...prev,
                                  [col.key]: !prev[col.key],
                                }))
                              }
                            />
                            <span>{col.label}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Page Size Selector */}
                  <select
                    aria-label="Records per page"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value) as 10 | 25 | 50 | 100);
                      setPage(1);
                    }}
                    className={`${inputClassName} w-auto py-1.5 text-[12px]`}
                  >
                    <option value={10}>10 / page</option>
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
                    <option value={100}>100 / page</option>
                  </select>
                </div>
              </div>

              {serverError && (
                <div className="mt-3 text-[11.5px] text-[#64748B]">{serverError}</div>
              )}

              {activePaginated.items.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={Search}
                    title="No matching admission applications"
                    description="Adjust or clear your active search and filter criteria to inspect records."
                    actionLabel="Clear All Filters"
                    onAction={clearAllFilters}
                  />
                </div>
              ) : (
                <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto max-h-[620px]">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-[#F8FAFC] z-10 border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <tr>
                        <th className="py-2.5 px-3 w-9">
                          <input
                            type="checkbox"
                            aria-label="Select all visible rows"
                            checked={allPageSelected}
                            onChange={toggleSelectPage}
                          />
                        </th>
                        {visibleCols.id && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleSort('id')}
                              className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                            >
                              <span>Application ID</span>
                              {renderSortIcon('id')}
                            </button>
                          </th>
                        )}
                        {visibleCols.applicant && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleSort('applicantName')}
                              className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                            >
                              <span>Applicant</span>
                              {renderSortIcon('applicantName')}
                            </button>
                          </th>
                        )}
                        {visibleCols.stream && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">Stream</th>
                        )}
                        {visibleCols.classLevel && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleSort('targetClass')}
                              className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                            >
                              <span>Class / Level</span>
                              {renderSortIcon('targetClass')}
                            </button>
                          </th>
                        )}
                        {visibleCols.campus && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">Campus</th>
                        )}
                        {visibleCols.guardian && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">Guardian</th>
                        )}
                        {visibleCols.mobile && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">Mobile</th>
                        )}
                        {visibleCols.score && (
                          <th className="py-2.5 pr-4 font-medium text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleSort('assessmentScore')}
                              className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                            >
                              <span>Score</span>
                              {renderSortIcon('assessmentScore')}
                            </button>
                          </th>
                        )}
                        {visibleCols.appliedDate && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleSort('appliedDate')}
                              className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                            >
                              <span>Applied Date</span>
                              {renderSortIcon('appliedDate')}
                            </button>
                          </th>
                        )}
                        {visibleCols.status && (
                          <th className="py-2.5 pr-4 font-medium whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleSort('status')}
                              className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
                            >
                              <span>Status</span>
                              {renderSortIcon('status')}
                            </button>
                          </th>
                        )}
                        <th className="py-2.5 pr-2 font-medium text-right whitespace-nowrap">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                      {activePaginated.items.map((rec) => {
                        const checked = selectedIds.has(rec.id);
                        return (
                          <tr
                            key={rec.id}
                            onClick={() => {
                              setDrawerStartEdit(false);
                              setDrawerRecordId(rec.id);
                            }}
                            className={`cursor-pointer transition-colors ${
                              checked ? 'bg-[#F0FDF4]/60' : 'hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <td
                              className="py-3 px-3"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                aria-label={`Select ${rec.id}`}
                                checked={checked}
                                onChange={() => toggleSelectOne(rec.id)}
                              />
                            </td>
                            {visibleCols.id && (
                              <td className="py-3 pr-4 tabular-nums font-semibold text-[#14532D] whitespace-nowrap">
                                {rec.id}
                                <div className="text-[10.5px] font-normal text-[#64748B]">
                                  {rec.source}
                                </div>
                              </td>
                            )}
                            {visibleCols.applicant && (
                              <td className="py-3 pr-4">
                                <div className="font-medium text-[#0F172A]">
                                  {rec.applicantName}
                                </div>
                              </td>
                            )}
                            {visibleCols.stream && (
                              <td className="py-3 pr-4 whitespace-nowrap text-[#334155]">
                                {rec.stream}
                              </td>
                            )}
                            {visibleCols.classLevel && (
                              <td className="py-3 pr-4 whitespace-nowrap text-[#0F172A]">
                                {rec.targetClass}
                              </td>
                            )}
                            {visibleCols.campus && (
                              <td className="py-3 pr-4 whitespace-nowrap text-[#475569]">
                                {rec.campus}
                              </td>
                            )}
                            {visibleCols.guardian && (
                              <td className="py-3 pr-4 whitespace-nowrap text-[#0F172A]">
                                {rec.guardianName}
                              </td>
                            )}
                            {visibleCols.mobile && (
                              <td className="py-3 pr-4 whitespace-nowrap tabular-nums text-[#475569]">
                                {rec.guardianPhone}
                              </td>
                            )}
                            {visibleCols.score && (
                              <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#0F172A]">
                                {rec.assessmentScore}/100
                              </td>
                            )}
                            {visibleCols.appliedDate && (
                              <td className="py-3 pr-4 whitespace-nowrap tabular-nums text-[#475569]">
                                {rec.appliedDate}
                              </td>
                            )}
                            {visibleCols.status && (
                              <td className="py-3 pr-4 whitespace-nowrap">
                                <StatusLabel status={rec.displayStatus} />
                                {rec.enrolledStudentId && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSelectStudent(rec.enrolledStudentId!);
                                    }}
                                    className="block text-[11px] font-medium text-[#14532D] hover:underline tabular-nums mt-0.5 cursor-pointer"
                                  >
                                    {rec.enrolledStudentId}
                                  </button>
                                )}
                              </td>
                            )}
                            <td
                              className="py-3 pr-2 text-right whitespace-nowrap relative"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1.5">
                                {canApprove && rec.status === 'Approved' && !rec.isEnrolled && (
                                  <button
                                    type="button"
                                    onClick={() => handleEnrollRecord(rec)}
                                    className="px-2.5 py-1 text-[11.5px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded cursor-pointer"
                                  >
                                    Enroll
                                  </button>
                                )}
                                <button
                                  type="button"
                                  aria-label={`More actions for ${rec.id}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRowMenuId(openRowMenuId === rec.id ? null : rec.id);
                                  }}
                                  className="p-1.5 text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded hover:bg-white cursor-pointer"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>
                              </div>

                              {openRowMenuId === rec.id && (
                                <div className="absolute right-2 top-full mt-1 w-48 bg-white border border-[#E2E8F0] rounded-lg shadow-lg py-1 z-30 text-left text-[12.5px]">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDrawerStartEdit(false);
                                      setDrawerRecordId(rec.id);
                                      setOpenRowMenuId(null);
                                    }}
                                    className="w-full px-3 py-1.5 hover:bg-[#F8FAFC] flex items-center gap-2 text-[#0F172A] cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>View Details</span>
                                  </button>
                                  {canEdit && rec.source === 'Portal' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setDrawerStartEdit(true);
                                        setDrawerRecordId(rec.id);
                                        setOpenRowMenuId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-[#F8FAFC] text-[#0F172A] cursor-pointer"
                                    >
                                      Edit Application
                                    </button>
                                  )}
                                  {canEdit && rec.source === 'Portal' && rec.status === 'Pending' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleStatusChange(rec.id, 'Verified');
                                        setOpenRowMenuId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-[#F8FAFC] text-[#1E40AF] cursor-pointer"
                                    >
                                      Verify Documents
                                    </button>
                                  )}
                                  {canApprove &&
                                    (rec.status === 'Pending' ||
                                      rec.status === 'Verified' ||
                                      rec.status === 'Waitlisted') && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          handleStatusChange(rec.id, 'Approved');
                                          setOpenRowMenuId(null);
                                        }}
                                        className="w-full px-3 py-1.5 hover:bg-[#F8FAFC] text-[#14532D] font-medium cursor-pointer"
                                      >
                                        Approve
                                      </button>
                                    )}
                                  {canApprove && !rec.isEnrolled && rec.status !== 'Waitlisted' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleStatusChange(rec.id, 'Waitlisted');
                                        setOpenRowMenuId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-[#F8FAFC] text-[#92400E] cursor-pointer"
                                    >
                                      Waitlist
                                    </button>
                                  )}
                                  {canApprove && !rec.isEnrolled && rec.status !== 'Rejected' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleStatusChange(rec.id, 'Rejected');
                                        setOpenRowMenuId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-[#FEF2F2] text-[#991B1B] cursor-pointer"
                                    >
                                      Reject
                                    </button>
                                  )}
                                  {canApprove && rec.status === 'Approved' && !rec.isEnrolled && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleEnrollRecord(rec);
                                        setOpenRowMenuId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-[#F0FDF4] text-[#14532D] font-semibold cursor-pointer"
                                    >
                                      Enroll Student
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPrintModalState({
                                        open: true,
                                        preset: 'individual',
                                        individual: rec,
                                      });
                                      setOpenRowMenuId(null);
                                    }}
                                    className="w-full px-3 py-1.5 hover:bg-[#F8FAFC] text-[#475569] border-t border-[#F1F5F9] cursor-pointer"
                                  >
                                    Print Application
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination Controls */}
              <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#64748B] tabular-nums">
                <div>
                  Page <strong className="text-[#0F172A]">{activePaginated.page}</strong> of{' '}
                  <strong className="text-[#0F172A]">{activePaginated.totalPages}</strong> · Total{' '}
                  <strong className="text-[#0F172A]">{activePaginated.total}</strong> record(s)
                </div>
                <div className="flex items-center gap-2">
                  <SecondaryButton
                    disabled={activePaginated.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </SecondaryButton>
                  <SecondaryButton
                    disabled={activePaginated.page >= activePaginated.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(activePaginated.totalPages, p + 1))
                    }
                  >
                    Next
                  </SecondaryButton>
                </div>
              </div>
            </Surface>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: CLASS & FUNNEL ANALYTICS ==================== */}
      {activeTab === 'analytics' && (
        <AdmissionAnalyticsCharts
          classRows={classRows}
          streamRows={streamRows}
          campusRows={campusRows}
          trendRows={trendRows}
          funnelStages={funnelStages}
          onDrillClass={(className, stream, campus) => {
            applyFiltersNow({
              ...filters,
              targetClass: className,
              stream: stream ?? filters.stream,
              campus: campus ?? filters.campus,
            });
            setActiveTab('overview');
          }}
          onDrillStream={(stream) => {
            applyFiltersNow({ ...filters, stream });
            setActiveTab('overview');
          }}
          onDrillCampus={(campus) => {
            applyFiltersNow({ ...filters, campus });
            setActiveTab('overview');
          }}
          onDrillFunnelStage={(statusFilter) => {
            applyFiltersNow({ ...filters, status: statusFilter });
            setActiveTab('overview');
          }}
        />
      )}

      {/* ==================== TAB 3: SEAT AVAILABILITY ==================== */}
      {activeTab === 'seats' && (
        <SeatAvailabilityPanel
          seatCapacities={erp.seatCapacities}
          allRecords={allRecords}
          academicYear={filters.academicYear}
          canEdit={canEdit}
          canApprove={canApprove}
          onUpdateCapacity={(id, total, reserved) => {
            const res = updateSeatCapacity(id, total, reserved, actor);
            if (!res.ok) {
              setFeedbackBanner({ type: 'err', text: res.error ?? 'Invalid seat update.' });
            } else {
              setFeedbackBanner({ type: 'ok', text: 'Class seat capacity updated and audited.' });
            }
          }}
          onAddCapacity={(rec) => {
            addSeatCapacity(rec, actor);
            setFeedbackBanner({ type: 'ok', text: `Added seat capacity for ${rec.className}.` });
          }}
          onPromoteWaitlisted={(id) => handleStatusChange(id, 'Approved', 'Promoted from waitlist')}
        />
      )}

      {/* ==================== TAB 4: EXPORTS & PRINT REPORTS ==================== */}
      {activeTab === 'exports' && (
        <AdmissionExportCenter
          filters={filters}
          filteredCount={localFiltered.length}
          totalCount={allRecords.length}
          selectedCount={selectedIds.size}
          exportingMode={exportingMode}
          canExport={canExport}
          onTriggerExcelExport={handleExcelExport}
          onTriggerPdfReport={(preset) => setPrintModalState({ open: true, preset })}
        />
      )}

      {/* ==================== TAB 5: DUPLICATES & AUDIT LOG ==================== */}
      {activeTab === 'audit' && (
        <div className="space-y-4 sm:space-y-6">
          <Surface className="p-4 sm:p-6">
            <SectionHeader
              title="Duplicate Application Detection Scanner"
              subtitle="Detects overlapping applicant names, dates of birth, guardian mobiles, and existing Student IDs without auto-deleting records"
            />
            {duplicateGroups.length === 0 ? (
              <p className="mt-4 text-[13px] text-[#64748B]">
                No unresolved duplicate warnings found across applications and registered students.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {duplicateGroups.map((dup, idx) => (
                  <div
                    key={`${dup.recordId}-${dup.matchedWithId}-${idx}`}
                    className="p-4 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="text-[13px]">
                      <div className="font-semibold text-[#92400E] flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                        <span>
                          Application {dup.recordId} ↔ {dup.matchedType} {dup.matchedWithId}
                        </span>
                      </div>
                      <div className="text-[#78350F] mt-0.5">
                        Matched: <strong>{dup.matchedWithName}</strong> · Reasons:{' '}
                        {dup.reasons.join(', ')}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <SecondaryButton
                        onClick={() => {
                          setDrawerStartEdit(false);
                          setDrawerRecordId(dup.recordId);
                        }}
                      >
                        Review Dossier
                      </SecondaryButton>
                      {canApprove && (
                        <PrimaryButton
                          onClick={() => {
                            updateAdmissionRecord(
                              dup.recordId,
                              { duplicateResolved: true },
                              actor,
                              {
                                action: 'EDIT',
                                summary: `Reviewed and cleared duplicate alert against ${dup.matchedWithId}`,
                              }
                            );
                            setFeedbackBanner({
                              type: 'ok',
                              text: `Duplicate alert for ${dup.recordId} marked reviewed.`,
                            });
                          }}
                        >
                          Mark Reviewed
                        </PrimaryButton>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Surface>

          <Surface className="p-4 sm:p-6">
            <SectionHeader
              title="Immutable Admission Audit Trail"
              subtitle="Records application creations, edits, document verifications, assessments, approvals, enrollments, bulk operations, and exports"
            />
            <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2 pr-4 font-medium">Timestamp</th>
                    <th className="py-2 pr-4 font-medium">Admin</th>
                    <th className="py-2 pr-4 font-medium">Action</th>
                    <th className="py-2 pr-4 font-medium">App / Ref ID</th>
                    <th className="py-2 pr-4 font-medium">Previous → Updated</th>
                    <th className="py-2 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {admissionAuditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-[#64748B]">
                        No admission audit entries logged yet in this session.
                      </td>
                    </tr>
                  ) : (
                    admissionAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 pr-4 tabular-nums whitespace-nowrap text-[#475569]">
                          {log.timestamp}
                        </td>
                        <td className="py-2.5 pr-4 whitespace-nowrap">
                          <div className="font-medium text-[#0F172A]">{log.actorName}</div>
                          <div className="text-[11px] text-[#64748B]">{log.actorRole}</div>
                        </td>
                        <td className="py-2.5 pr-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0F172A] font-medium text-[11px]">
                            <History className="w-3 h-3" aria-hidden="true" />
                            {log.action}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 tabular-nums font-semibold text-[#14532D] whitespace-nowrap">
                          {log.recordId}
                        </td>
                        <td className="py-2.5 pr-4 text-[#0F172A]">
                          {log.previousValue ? `${log.previousValue} → ` : ''}
                          <strong>{log.newValue}</strong>
                        </td>
                        <td className="py-2.5 text-[#64748B]">{log.reason || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Surface>
        </div>
      )}

      {/* ==================== APPLICATION DOSSIER DRAWER ==================== */}
      <AdmissionApplicationDrawer
        record={drawerRecord}
        duplicates={drawerDuplicates}
        canEdit={canEdit}
        canApprove={canApprove}
        startInEditMode={drawerStartEdit}
        onClose={() => setDrawerRecordId(null)}
        onSaveEdit={(id, patch, summary) => {
          updateAdmissionRecord(id, patch, actor, { action: 'EDIT', summary });
          setFeedbackBanner({ type: 'ok', text: `Saved updates to ${id}.` });
        }}
        onVerifyDocuments={(id, verified) => {
          const today = new Date().toISOString().slice(0, 10);
          updateAdmissionRecord(
            id,
            {
              documentVerified: verified,
              verifiedAt: verified ? today : undefined,
              status: verified && drawerRecord?.status === 'Pending' ? 'Verified' : drawerRecord?.status,
            },
            actor,
            {
              action: 'VERIFY',
              timelineStage: 'Documents Verified',
              summary: verified ? 'All documents verified.' : 'Document verification reset.',
            }
          );
          setFeedbackBanner({
            type: 'ok',
            text: verified ? `Documents verified for ${id}.` : `Verification cleared for ${id}.`,
          });
        }}
        onRecordAssessment={(id, assessment) => {
          recordAdmissionAssessment(id, assessment, actor);
          setFeedbackBanner({
            type: 'ok',
            text: `Recorded assessment (${assessment.totalScore}/100) for ${id}.`,
          });
        }}
        onChangeStatus={(id, status, notes) => handleStatusChange(id, status, notes)}
        onEnroll={handleEnrollRecord}
        onResolveDuplicate={(id) => {
          updateAdmissionRecord(id, { duplicateResolved: true }, actor, {
            action: 'EDIT',
            summary: 'Duplicate warning reviewed by authorized administrator.',
          });
          setFeedbackBanner({ type: 'ok', text: `Duplicate warning marked reviewed for ${id}.` });
        }}
        onOpenStudent={onSelectStudent}
        onPrintIndividual={(rec) =>
          setPrintModalState({ open: true, preset: 'individual', individual: rec })
        }
      />

      {/* ==================== NEW APPLICATION MODAL ==================== */}
      <Modal
        open={newModalOpen}
        title="New Offline Admission Entry"
        subtitle="Creates an audited applicant record with duplicate screening and academic year binding"
        maxWidth="max-w-2xl"
        onClose={() => setNewModalOpen(false)}
      >
        <form onSubmit={handleCreateApplication} className="space-y-4">
          {liveCreateDuplicates.length > 0 && (
            <div className="p-3.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] space-y-2 text-[12.5px]">
              <div className="font-semibold text-[#92400E] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                <span>Possible Duplicate Detected</span>
              </div>
              <ul className="list-disc pl-5 text-[#78350F] space-y-0.5">
                {liveCreateDuplicates.map((d, idx) => (
                  <li key={idx}>
                    {d.matchedType} {d.matchedWithId} ({d.matchedWithName}) —{' '}
                    {d.reasons.join(', ')}
                  </li>
                ))}
              </ul>
              <label className="flex items-center gap-2 pt-1 text-[#0F172A] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={ackDuplicateWarning}
                  onChange={(e) => setAckDuplicateWarning(e.target.checked)}
                />
                <span>Proceed despite duplicate warning (create separate record)</span>
              </label>
            </div>
          )}

          {newFormError && (
            <div className="px-3 py-2 rounded border border-[#FECACA] bg-[#FEF2F2] text-[12.5px] text-[#991B1B]">
              {newFormError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Academic Year" required>
              <select
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                className={inputClassName}
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Admission Type">
              <select
                value={newAdmType}
                onChange={(e) => setNewAdmType(e.target.value as AdmissionTypeOption)}
                className={inputClassName}
              >
                <option value="New Admission">New Admission</option>
                <option value="Transfer">Transfer</option>
                <option value="Re-Admission">Re-Admission</option>
                <option value="Residential Boarding">Residential Boarding</option>
                <option value="Day Scholar">Day Scholar</option>
              </select>
            </FormField>
            <FormField label="Applicant Name" required>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Gender">
              <select
                value={newGender}
                onChange={(e) => setNewGender(e.target.value as 'Male' | 'Female')}
                className={inputClassName}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </FormField>
            <FormField label="Date of Birth">
              <input
                type="date"
                value={newDob}
                onChange={(e) => setNewDob(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Guardian Name" required>
              <input
                type="text"
                required
                value={newGuardian}
                onChange={(e) => setNewGuardian(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Guardian Mobile" required>
              <input
                type="text"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+880 1700-000000"
                className={inputClassName}
              />
            </FormField>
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
            <FormField label="Target Class / Marhala" required>
              <input
                type="text"
                required
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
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
            <FormField label="Scholarship / Financial Assistance">
              <select
                value={newScholarship}
                onChange={(e) => setNewScholarship(e.target.value as ScholarshipStatusOption)}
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
                value={newPrevInst}
                onChange={(e) => setNewPrevInst(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Existing Student ID (if Re-Admission)">
              <input
                type="text"
                value={newExistingSid}
                onChange={(e) => setNewExistingSid(e.target.value)}
                placeholder="e.g. MS-2026-0101"
                className={inputClassName}
              />
            </FormField>
            <FormField label="Initial Assessment Score (0–100)">
              <input
                type="number"
                min={0}
                max={100}
                value={newScore}
                onChange={(e) => setNewScore(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setNewModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Submit Application</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* ==================== BULK CONFIRMATION MODAL ==================== */}
      <Modal
        open={Boolean(bulkModalOp)}
        title={`Confirm Bulk Action: ${bulkModalOp ?? ''}`}
        subtitle={`This operation will update ${selectedIds.size} selected application(s) and record each change in the Audit Log`}
        onClose={() => setBulkModalOp(null)}
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#0F172A]">
            Selected Applications:{' '}
            <strong className="tabular-nums text-[#14532D]">{selectedIds.size}</strong>
          </div>

          {bulkModalOp === 'ASSIGN_ASSESSMENT' && (
            <FormField label="Assessment Score to Assign (0–100)">
              <input
                type="number"
                min={0}
                max={100}
                value={bulkAssessScore}
                onChange={(e) => setBulkAssessScore(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          )}

          <FormField label="Administrative Notes / Reason">
            <textarea
              rows={2}
              value={bulkNotes}
              onChange={(e) => setBulkNotes(e.target.value)}
              placeholder="Optional note recorded in audit trail and application timeline..."
              className={inputClassName}
            />
          </FormField>

          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setBulkModalOp(null)}>Cancel</SecondaryButton>
            <PrimaryButton onClick={handleConfirmBulk}>
              Confirm &amp; Execute ({selectedIds.size})
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* ==================== PRINTABLE PDF REPORT MODAL ==================== */}
      <AdmissionPrintModal
        open={printModalState.open}
        preset={printModalState.preset}
        records={
          printModalState.preset === 'selected'
            ? allRecords.filter((r) => selectedIds.has(r.id))
            : localSorted
        }
        classRows={classRows}
        campusRows={campusRows}
        metrics={metrics}
        filters={filters}
        individualRecord={printModalState.individual}
        onClose={() => setPrintModalState({ open: false, preset: 'complete', individual: null })}
      />
    </div>
  );
}
