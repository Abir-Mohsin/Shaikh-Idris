import { ACADEMIC_YEARS, EDUCATION_STREAMS } from './data';
import { PublicAdmissionSubmission } from './cms-types';
import {
  AdmissionApplication,
  AdmissionAssessmentRecord,
  AdmissionDocumentItem,
  AdmissionTimelineEvent,
  AdmissionTypeOption,
  EducationStream,
  ScholarshipStatusOption,
  SeatCapacityRecord,
  Student,
} from './types';

export type AdmissionWorkflowFilter =
  | 'All'
  | 'New'
  | 'Pending'
  | 'Verified'
  | 'ApprovedOnly'
  | 'Approved'
  | 'Enrolled'
  | 'Waitlisted'
  | 'Rejected';

export type DatePresetOption =
  | 'all'
  | 'today'
  | 'last7'
  | 'last30'
  | 'currentMonth'
  | 'custom';

export type AdmissionSortField =
  | 'appliedDate'
  | 'applicantName'
  | 'assessmentScore'
  | 'targetClass'
  | 'status'
  | 'id';

export type SortDirection = 'asc' | 'desc';

export interface AdmissionFilterState {
  academicYear: string;
  stream: string;
  targetClass: string;
  campus: string;
  gender: string;
  status: AdmissionWorkflowFilter;
  datePreset: DatePresetOption;
  dateFrom: string;
  dateTo: string;
  scoreMin: string;
  scoreMax: string;
  admissionType: string;
  scholarshipStatus: string;
  search: string;
}

export const DEFAULT_ADMISSION_FILTERS: AdmissionFilterState = {
  academicYear: ACADEMIC_YEARS[0],
  stream: 'All',
  targetClass: 'All',
  campus: 'All',
  gender: 'All',
  status: 'All',
  datePreset: 'all',
  dateFrom: '',
  dateTo: '',
  scoreMin: '',
  scoreMax: '',
  admissionType: 'All',
  scholarshipStatus: 'All',
  search: '',
};

export interface UnifiedAdmissionRecord {
  id: string;
  source: 'Portal' | 'Public Web';
  academicYear: string;
  applicantName: string;
  applicantBengali: string;
  gender: 'Male' | 'Female';
  dateOfBirth: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  previousInstitution: string;
  stream: EducationStream;
  targetClass: string;
  campus: string;
  admissionType: AdmissionTypeOption;
  scholarshipStatus: ScholarshipStatusOption;
  existingStudentId?: string;
  appliedDate: string;
  assessmentScore: number;
  documentVerified: boolean;
  interviewNotes: string;
  enrolledStudentId?: string;
  verifiedAt?: string;
  assessedAt?: string;
  approvedAt?: string;
  enrolledAt?: string;
  duplicateResolved?: boolean;
  status: AdmissionApplication['status'];
  isEnrolled: boolean;
  displayStatus: 'Pending' | 'Verified' | 'Approved' | 'Enrolled' | 'Waitlisted' | 'Rejected';
  documents: AdmissionDocumentItem[];
  assessmentRecords: AdmissionAssessmentRecord[];
  timeline: AdmissionTimelineEvent[];
}

export interface DuplicateMatch {
  recordId: string;
  matchedWithId: string;
  matchedWithName: string;
  matchedType: 'Application' | 'Existing Student';
  reasons: string[];
  severity: 'High' | 'Medium';
}

export interface ClassAnalyticsRow {
  key: string;
  academicYear: string;
  stream: EducationStream;
  className: string;
  campus: string;
  totalApplications: number;
  pendingCount: number;
  verifiedCount: number;
  approvedNotEnrolledCount: number;
  approvedTotalCount: number;
  enrolledCount: number;
  waitlistedCount: number;
  rejectedCount: number;
  totalCapacity: number;
  reservedSeats: number;
  availableSeats: number;
  remainingSeats: number;
  occupancyRate: number;
  conversionRate: number;
  overCapacity: boolean;
}

export interface FunnelStageMetric {
  stageId: 'submitted' | 'verified' | 'assessed' | 'approved' | 'enrolled';
  label: string;
  count: number;
  pendingAtStage: number;
  conversionFromPrev: number;
  dropOffFromPrev: number;
  avgProcessingDays: number;
  filterValue: AdmissionWorkflowFilter;
}

export interface DashboardAdmissionMetrics {
  totalApplications: number;
  newApplications: number;
  pendingVerification: number;
  verifiedApplications: number;
  approvedNotEnrolled: number;
  approvedApplications: number;
  enrolledStudents: number;
  waitlistedApplications: number;
  rejectedApplications: number;
  availableSeats: number;
  remainingSeats: number;
  dateStats: {
    today: number;
    last7Days: number;
    last30Days: number;
    currentMonth: number;
    customRange: number;
  };
}

function inferGender(campus: string, explicit?: 'Male' | 'Female', name?: string): 'Male' | 'Female' {
  if (explicit) return explicit;
  if (campus.toLowerCase().includes('girls')) return 'Female';
  const lower = (name ?? '').toLowerCase();
  if (
    lower.includes('khadija') ||
    lower.includes('nusrat') ||
    lower.includes('sumaiya') ||
    lower.includes('fatema') ||
    lower.includes('mariam') ||
    lower.includes('amatullah')
  ) {
    return 'Female';
  }
  return 'Male';
}

export function mapProgramNameToStream(programName: string): EducationStream {
  const trimmed = (programName ?? '').trim();
  const known = new Set<string>([
    'General Education',
    'Deeniyat',
    'Hifz',
    'Nazera',
    'Kitab / Qawmi',
    'Arabic Language',
    'Other Programs',
  ]);
  if (known.has(trimmed)) return trimmed as EducationStream;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('hifz')) return 'Hifz';
  if (lower.includes('nurani') || lower.includes('nazera')) return 'Nazera';
  if (lower.includes('madani') || lower.includes('nesab') || lower.includes('kitab') || lower.includes('qawmi')) {
    return 'Kitab / Qawmi';
  }
  if (lower.includes('arabic')) return 'Arabic Language';
  if (lower.includes('deeniyat')) return 'Deeniyat';
  if (lower.includes('general')) return 'General Education';
  return 'Other Programs';
}

function buildDefaultTimeline(app: AdmissionApplication): AdmissionTimelineEvent[] {
  if (app.timeline && app.timeline.length > 0) return app.timeline;
  const events: AdmissionTimelineEvent[] = [
    {
      id: `TL-${app.id}-1`,
      stage: 'Submitted',
      timestamp: `${app.appliedDate} 09:30`,
      actorName: app.source === 'Public Web' ? 'Online Portal Applicant' : 'Admissions Desk',
      actorRole: app.source === 'Public Web' ? 'Applicant' : 'Admin Officer',
      notes: `Submitted for ${app.stream} — ${app.targetClass}`,
    },
  ];
  if (app.documentVerified || app.verifiedAt) {
    events.push({
      id: `TL-${app.id}-2`,
      stage: 'Documents Verified',
      timestamp: `${app.verifiedAt ?? app.appliedDate} 11:15`,
      actorName: 'Admin Officer',
      actorRole: 'Admin Officer',
      notes: 'Birth certificate & academic transcripts verified.',
    });
  }
  if (app.assessedAt || (app.assessmentScore > 0 && app.status !== 'Pending')) {
    events.push({
      id: `TL-${app.id}-3`,
      stage: 'Assessment Completed',
      timestamp: `${app.assessedAt ?? app.appliedDate} 14:20`,
      actorName: 'Qari Hafiz Zakaria',
      actorRole: 'Department Head',
      notes: `Score recorded: ${app.assessmentScore}/100${app.interviewNotes ? ` — ${app.interviewNotes}` : ''}`,
    });
  }
  if (app.status === 'Approved' || app.approvedAt) {
    events.push({
      id: `TL-${app.id}-4`,
      stage: 'Approved',
      timestamp: `${app.approvedAt ?? app.appliedDate} 16:00`,
      actorName: 'Maulana Tariqul Islam',
      actorRole: 'Principal',
      notes: 'Approved by Admissions Committee.',
    });
  } else if (app.status === 'Waitlisted') {
    events.push({
      id: `TL-${app.id}-4`,
      stage: 'Waitlisted',
      timestamp: `${app.appliedDate} 16:10`,
      actorName: 'Maulana Tariqul Islam',
      actorRole: 'Principal',
      notes: app.interviewNotes || 'Placed on class waitlist.',
    });
  } else if (app.status === 'Rejected') {
    events.push({
      id: `TL-${app.id}-4`,
      stage: 'Rejected',
      timestamp: `${app.appliedDate} 16:15`,
      actorName: 'Maulana Tariqul Islam',
      actorRole: 'Principal',
      notes: app.interviewNotes || 'Did not meet admission threshold.',
    });
  }
  if (app.enrolledStudentId) {
    events.push({
      id: `TL-${app.id}-5`,
      stage: 'Enrolled',
      timestamp: `${app.enrolledAt ?? app.appliedDate} 17:00`,
      actorName: 'Mufti Abdur Rahman',
      actorRole: 'Super Admin',
      notes: `Enrolled into Student Registry as ${app.enrolledStudentId}.`,
    });
  }
  return events;
}

export function normalizeAdmissionRecords(
  erpAdmissions: AdmissionApplication[],
  publicApplications: PublicAdmissionSubmission[]
): UnifiedAdmissionRecord[] {
  const internalList: UnifiedAdmissionRecord[] = erpAdmissions.map((app) => {
    const isEnrolled = Boolean(app.enrolledStudentId);
    const displayStatus: UnifiedAdmissionRecord['displayStatus'] = isEnrolled
      ? 'Enrolled'
      : app.status;
    const documents: AdmissionDocumentItem[] =
      app.documents && app.documents.length > 0
        ? app.documents
        : [
            {
              id: `DOC-${app.id}-1`,
              title: 'Birth Registration Certificate',
              type: 'PDF',
              uploadedAt: app.appliedDate,
              verified: Boolean(app.documentVerified),
              verifiedBy: app.documentVerified ? 'Admin Officer' : undefined,
            },
            {
              id: `DOC-${app.id}-2`,
              title: 'Previous Academic Transcript / Character Certificate',
              type: 'PDF',
              uploadedAt: app.appliedDate,
              verified: Boolean(app.documentVerified),
              verifiedBy: app.documentVerified ? 'Admin Officer' : undefined,
            },
          ];

    const assessmentRecords: AdmissionAssessmentRecord[] =
      app.assessmentRecords && app.assessmentRecords.length > 0
        ? app.assessmentRecords
        : app.assessedAt || app.status !== 'Pending'
          ? [
              {
                id: `ASR-${app.id}-1`,
                date: app.assessedAt ?? app.appliedDate,
                assessor: 'Admissions Assessment Panel',
                oralScore: Math.min(50, Math.round(app.assessmentScore * 0.5)),
                writtenScore: Math.max(0, app.assessmentScore - Math.round(app.assessmentScore * 0.5)),
                totalScore: app.assessmentScore,
                recommendation:
                  app.assessmentScore >= 85
                    ? 'Highly Recommended'
                    : app.assessmentScore >= 70
                      ? 'Eligible'
                      : app.assessmentScore >= 60
                        ? 'Borderline'
                        : 'Not Eligible',
                notes: app.interviewNotes || 'Standard entry evaluation completed.',
              },
            ]
          : [];

    return {
      id: app.id,
      source: app.source ?? 'Portal',
      academicYear: app.academicYear ?? ACADEMIC_YEARS[0],
      applicantName: app.applicantName,
      applicantBengali: app.applicantBengali || app.applicantName,
      gender: inferGender(app.campus, app.gender, app.applicantName),
      dateOfBirth: app.dateOfBirth ?? '2014-01-01',
      guardianName: app.guardianName,
      guardianPhone: app.guardianPhone,
      guardianEmail: app.guardianEmail ?? '',
      previousInstitution: app.previousInstitution ?? 'Not Specified',
      stream: app.stream,
      targetClass: app.targetClass,
      campus: app.campus,
      admissionType: app.admissionType ?? 'New Admission',
      scholarshipStatus: app.scholarshipStatus ?? 'None',
      existingStudentId: app.existingStudentId,
      appliedDate: app.appliedDate,
      assessmentScore: app.assessmentScore,
      documentVerified: Boolean(app.documentVerified),
      interviewNotes: app.interviewNotes ?? '',
      enrolledStudentId: app.enrolledStudentId,
      verifiedAt: app.verifiedAt,
      assessedAt: app.assessedAt,
      approvedAt: app.approvedAt,
      enrolledAt: app.enrolledAt,
      duplicateResolved: app.duplicateResolved,
      status: app.status,
      isEnrolled,
      displayStatus,
      documents,
      assessmentRecords,
      timeline: buildDefaultTimeline(app),
    };
  });

  const existingIds = new Set(internalList.map((r) => r.id));

  const publicList: UnifiedAdmissionRecord[] = publicApplications
    .filter((p) => !existingIds.has(p.referenceNo))
    .map((p) => {
      const isEnrolled = Boolean(p.enrolledStudentId);
      const displayStatus: UnifiedAdmissionRecord['displayStatus'] = isEnrolled
        ? 'Enrolled'
        : p.status;
      return {
        id: p.referenceNo,
        source: 'Public Web',
        academicYear: ACADEMIC_YEARS[0],
        applicantName: p.studentName,
        applicantBengali: p.studentNameBengali || p.studentName,
        gender: inferGender(p.campus, undefined, p.studentName),
        dateOfBirth: p.dateOfBirth,
        guardianName: p.guardianName,
        guardianPhone: p.guardianPhone,
        guardianEmail: p.guardianEmail,
        previousInstitution: p.previousInstitution || 'First-Time Enrollment',
        stream: mapProgramNameToStream(p.program),
        targetClass: p.program,
        campus: p.campus,
        admissionType:
          p.residentialType === 'Full Boarding' ? 'Residential Boarding' : 'Day Scholar',
        scholarshipStatus: 'None',
        appliedDate: p.submittedAt,
        assessmentScore: 0,
        documentVerified: p.status === 'Approved',
        interviewNotes: 'Submitted via /admission online form.',
        enrolledStudentId: p.enrolledStudentId,
        approvedAt: p.status === 'Approved' ? p.submittedAt : undefined,
        enrolledAt: p.enrolledStudentId ? p.submittedAt : undefined,
        status: p.status,
        isEnrolled,
        displayStatus,
        documents: [
          {
            id: `DOC-${p.referenceNo}-1`,
            title: p.documentName || 'Online Application Supporting Document',
            type: 'PDF',
            uploadedAt: p.submittedAt,
            verified: p.status === 'Approved',
          },
        ],
        assessmentRecords: [],
        timeline: [
          {
            id: `TL-${p.referenceNo}-1`,
            stage: 'Submitted',
            timestamp: `${p.submittedAt} 10:00`,
            actorName: p.guardianName,
            actorRole: 'Guardian (Public Website)',
            notes: `Online submission (${p.residentialType})`,
          },
          ...(p.enrolledStudentId
            ? [
                {
                  id: `TL-${p.referenceNo}-2`,
                  stage: 'Enrolled' as const,
                  timestamp: `${p.submittedAt} 15:00`,
                  actorName: 'Admissions Desk',
                  actorRole: 'Admin',
                  notes: `Enrolled as ${p.enrolledStudentId}`,
                },
              ]
            : []),
        ],
      };
    });

  return [...publicList, ...internalList];
}

export function resolveDateRange(
  preset: DatePresetOption,
  customFrom: string,
  customTo: string,
  referenceDateStr?: string
): { from: string; to: string } | null {
  if (preset === 'all') return null;
  const ref = referenceDateStr ? new Date(`${referenceDateStr}T00:00:00`) : new Date();
  const toStr = ref.toISOString().slice(0, 10);

  if (preset === 'today') {
    return { from: toStr, to: toStr };
  }
  if (preset === 'last7') {
    const start = new Date(ref);
    start.setDate(start.getDate() - 6);
    return { from: start.toISOString().slice(0, 10), to: toStr };
  }
  if (preset === 'last30') {
    const start = new Date(ref);
    start.setDate(start.getDate() - 29);
    return { from: start.toISOString().slice(0, 10), to: toStr };
  }
  if (preset === 'currentMonth') {
    const start = new Date(ref.getFullYear(), ref.getMonth(), 1);
    return { from: start.toISOString().slice(0, 10), to: toStr };
  }
  if (preset === 'custom') {
    if (!customFrom && !customTo) return null;
    return { from: customFrom || '1900-01-01', to: customTo || '2999-12-31' };
  }
  return null;
}

export function isNewWithinDays(appliedDate: string, days = 7, referenceDateStr?: string): boolean {
  const ref = referenceDateStr ? new Date(`${referenceDateStr}T00:00:00`) : new Date();
  const d = new Date(`${appliedDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  const diff = (ref.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
  return diff >= -1 && diff <= days;
}

export function getReferenceDateForDataset(records: UnifiedAdmissionRecord[]): string {
  const today = new Date().toISOString().slice(0, 10);
  if (records.length === 0) return today;
  const latest = records.reduce(
    (max, r) => (r.appliedDate > max ? r.appliedDate : max),
    records[0].appliedDate
  );
  // Use today's real clock when real records exist for today, otherwise anchor date presets cleanly to latest intake date if today has none
  const hasRecentReal = records.some((r) => isNewWithinDays(r.appliedDate, 30, today));
  return hasRecentReal ? today : latest;
}

export function filterAdmissions(
  records: UnifiedAdmissionRecord[],
  filters: AdmissionFilterState,
  referenceDateStr?: string
): UnifiedAdmissionRecord[] {
  const refDate = referenceDateStr ?? getReferenceDateForDataset(records);
  const range = resolveDateRange(filters.datePreset, filters.dateFrom, filters.dateTo, refDate);
  const q = filters.search.trim().toLowerCase();
  const minScore = filters.scoreMin !== '' ? Number(filters.scoreMin) : null;
  const maxScore = filters.scoreMax !== '' ? Number(filters.scoreMax) : null;

  return records.filter((rec) => {
    if (filters.academicYear !== 'All' && rec.academicYear !== filters.academicYear) return false;
    if (filters.stream !== 'All' && rec.stream !== filters.stream) return false;
    if (filters.targetClass !== 'All' && rec.targetClass !== filters.targetClass) return false;
    if (filters.campus !== 'All' && rec.campus !== filters.campus) return false;
    if (filters.gender !== 'All' && rec.gender !== filters.gender) return false;
    if (filters.admissionType !== 'All' && rec.admissionType !== filters.admissionType) return false;
    if (
      filters.scholarshipStatus !== 'All' &&
      rec.scholarshipStatus !== filters.scholarshipStatus
    ) {
      return false;
    }

    if (filters.status !== 'All') {
      if (filters.status === 'New') {
        if (!isNewWithinDays(rec.appliedDate, 7, refDate)) return false;
      } else if (filters.status === 'Pending') {
        if (rec.status !== 'Pending') return false;
      } else if (filters.status === 'Verified') {
        if (rec.status !== 'Verified') return false;
      } else if (filters.status === 'ApprovedOnly') {
        if (rec.status !== 'Approved' || rec.isEnrolled) return false;
      } else if (filters.status === 'Approved') {
        if (rec.status !== 'Approved') return false;
      } else if (filters.status === 'Enrolled') {
        if (!rec.isEnrolled) return false;
      } else if (filters.status === 'Waitlisted') {
        if (rec.status !== 'Waitlisted') return false;
      } else if (filters.status === 'Rejected') {
        if (rec.status !== 'Rejected') return false;
      }
    }

    if (range) {
      if (rec.appliedDate < range.from || rec.appliedDate > range.to) return false;
    }

    if (minScore !== null && !Number.isNaN(minScore) && rec.assessmentScore < minScore) {
      return false;
    }
    if (maxScore !== null && !Number.isNaN(maxScore) && rec.assessmentScore > maxScore) {
      return false;
    }

    if (q) {
      const hay = [
        rec.id,
        rec.applicantName,
        rec.applicantBengali,
        rec.guardianName,
        rec.guardianPhone,
        rec.enrolledStudentId ?? '',
        rec.existingStudentId ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export function sortAdmissions(
  records: UnifiedAdmissionRecord[],
  sortBy: AdmissionSortField,
  sortDir: SortDirection
): UnifiedAdmissionRecord[] {
  const mult = sortDir === 'asc' ? 1 : -1;
  return [...records].sort((a, b) => {
    switch (sortBy) {
      case 'appliedDate':
        return a.appliedDate.localeCompare(b.appliedDate) * mult || a.id.localeCompare(b.id) * mult;
      case 'applicantName':
        return a.applicantName.localeCompare(b.applicantName) * mult;
      case 'assessmentScore':
        return (a.assessmentScore - b.assessmentScore) * mult;
      case 'targetClass':
        return a.targetClass.localeCompare(b.targetClass) * mult;
      case 'status':
        return a.displayStatus.localeCompare(b.displayStatus) * mult;
      case 'id':
        return a.id.localeCompare(b.id) * mult;
      default:
        return 0;
    }
  });
}

export function paginateAdmissions<T>(
  records: T[],
  page: number,
  pageSize: number
): {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
} {
  const total = records.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: records.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export function computeDashboardMetrics(
  filteredRecords: UnifiedAdmissionRecord[],
  allRecords: UnifiedAdmissionRecord[],
  seatCapacities: SeatCapacityRecord[],
  filters: AdmissionFilterState,
  referenceDateStr?: string
): DashboardAdmissionMetrics {
  const refDate = referenceDateStr ?? getReferenceDateForDataset(allRecords);

  const matchingSeats = seatCapacities.filter((sc) => {
    if (filters.academicYear !== 'All' && sc.academicYear !== filters.academicYear) return false;
    if (filters.stream !== 'All' && sc.stream !== filters.stream) return false;
    if (filters.targetClass !== 'All' && sc.className !== filters.targetClass) return false;
    if (filters.campus !== 'All' && sc.campus !== filters.campus) return false;
    if (filters.gender !== 'All' && sc.genderAllowed !== 'Co-Ed' && sc.genderAllowed !== filters.gender) {
      return false;
    }
    return true;
  });

  const availableSeats = matchingSeats.reduce(
    (sum, s) => sum + Math.max(0, s.totalCapacity - s.reservedSeats),
    0
  );

  // Count actual enrolled students within matching seat scopes from allRecords (without status filter distorting seat occupancy)
  const scopeEnrolled = allRecords.filter((rec) => {
    if (!rec.isEnrolled) return false;
    if (filters.academicYear !== 'All' && rec.academicYear !== filters.academicYear) return false;
    if (filters.stream !== 'All' && rec.stream !== filters.stream) return false;
    if (filters.targetClass !== 'All' && rec.targetClass !== filters.targetClass) return false;
    if (filters.campus !== 'All' && rec.campus !== filters.campus) return false;
    if (filters.gender !== 'All' && rec.gender !== filters.gender) return false;
    return true;
  }).length;

  const remainingSeats = Math.max(0, availableSeats - scopeEnrolled);

  const todayRange = resolveDateRange('today', '', '', refDate)!;
  const last7Range = resolveDateRange('last7', '', '', refDate)!;
  const last30Range = resolveDateRange('last30', '', '', refDate)!;
  const monthRange = resolveDateRange('currentMonth', '', '', refDate)!;
  const customRange =
    filters.datePreset === 'custom'
      ? resolveDateRange('custom', filters.dateFrom, filters.dateTo, refDate)
      : null;

  return {
    totalApplications: filteredRecords.length,
    newApplications: filteredRecords.filter((r) => isNewWithinDays(r.appliedDate, 7, refDate)).length,
    pendingVerification: filteredRecords.filter((r) => r.status === 'Pending' && !r.documentVerified)
      .length,
    verifiedApplications: filteredRecords.filter((r) => r.status === 'Verified').length,
    approvedNotEnrolled: filteredRecords.filter((r) => r.status === 'Approved' && !r.isEnrolled)
      .length,
    approvedApplications: filteredRecords.filter((r) => r.status === 'Approved').length,
    enrolledStudents: filteredRecords.filter((r) => r.isEnrolled).length,
    waitlistedApplications: filteredRecords.filter((r) => r.status === 'Waitlisted').length,
    rejectedApplications: filteredRecords.filter((r) => r.status === 'Rejected').length,
    availableSeats,
    remainingSeats,
    dateStats: {
      today: filteredRecords.filter(
        (r) => r.appliedDate >= todayRange.from && r.appliedDate <= todayRange.to
      ).length,
      last7Days: filteredRecords.filter(
        (r) => r.appliedDate >= last7Range.from && r.appliedDate <= last7Range.to
      ).length,
      last30Days: filteredRecords.filter(
        (r) => r.appliedDate >= last30Range.from && r.appliedDate <= last30Range.to
      ).length,
      currentMonth: filteredRecords.filter(
        (r) => r.appliedDate >= monthRange.from && r.appliedDate <= monthRange.to
      ).length,
      customRange: customRange
        ? filteredRecords.filter(
            (r) => r.appliedDate >= customRange.from && r.appliedDate <= customRange.to
          ).length
        : filteredRecords.length,
    },
  };
}

export function computeClassWiseAnalytics(
  filteredRecords: UnifiedAdmissionRecord[],
  allRecords: UnifiedAdmissionRecord[],
  seatCapacities: SeatCapacityRecord[],
  academicYearFilter: string
): ClassAnalyticsRow[] {
  const map = new Map<
    string,
    {
      academicYear: string;
      stream: EducationStream;
      className: string;
      campus: string;
      records: UnifiedAdmissionRecord[];
      seat?: SeatCapacityRecord;
    }
  >();

  for (const sc of seatCapacities) {
    if (academicYearFilter !== 'All' && sc.academicYear !== academicYearFilter) continue;
    const key = `${sc.academicYear}::${sc.stream}::${sc.className}::${sc.campus}`;
    map.set(key, {
      academicYear: sc.academicYear,
      stream: sc.stream,
      className: sc.className,
      campus: sc.campus,
      records: [],
      seat: sc,
    });
  }

  for (const rec of filteredRecords) {
    const key = `${rec.academicYear}::${rec.stream}::${rec.targetClass}::${rec.campus}`;
    const existing = map.get(key);
    if (existing) {
      existing.records.push(rec);
    } else {
      const seat = seatCapacities.find(
        (s) =>
          s.className === rec.targetClass &&
          s.campus === rec.campus &&
          (academicYearFilter === 'All' || s.academicYear === rec.academicYear)
      );
      map.set(key, {
        academicYear: rec.academicYear,
        stream: rec.stream,
        className: rec.targetClass,
        campus: rec.campus,
        records: [rec],
        seat,
      });
    }
  }

  const rows: ClassAnalyticsRow[] = [];
  for (const [key, entry] of map.entries()) {
    // Skip empty seat rows if they don't match anything when filtering narrowly
    const recs = entry.records;
    const totalApplications = recs.length;
    const pendingCount = recs.filter((r) => r.status === 'Pending').length;
    const verifiedCount = recs.filter((r) => r.status === 'Verified').length;
    const approvedNotEnrolledCount = recs.filter((r) => r.status === 'Approved' && !r.isEnrolled).length;
    const approvedTotalCount = recs.filter((r) => r.status === 'Approved').length;
    const enrolledFromFiltered = recs.filter((r) => r.isEnrolled).length;
    const waitlistedCount = recs.filter((r) => r.status === 'Waitlisted').length;
    const rejectedCount = recs.filter((r) => r.status === 'Rejected').length;

    const totalScopeEnrolled = allRecords.filter(
      (r) =>
        r.isEnrolled &&
        r.targetClass === entry.className &&
        r.campus === entry.campus &&
        r.academicYear === entry.academicYear
    ).length;

    const totalCapacity = entry.seat?.totalCapacity ?? Math.max(25, totalApplications + 5);
    const reservedSeats = entry.seat?.reservedSeats ?? 0;
    const availableSeats = Math.max(0, totalCapacity - reservedSeats);
    const remainingSeats = Math.max(0, availableSeats - totalScopeEnrolled);
    const occupancyRate =
      availableSeats > 0 ? Math.min(100, Math.round((totalScopeEnrolled / availableSeats) * 100)) : 0;
    const conversionRate =
      totalApplications > 0 ? Math.round((enrolledFromFiltered / totalApplications) * 100) : 0;

    rows.push({
      key,
      academicYear: entry.academicYear,
      stream: entry.stream,
      className: entry.className,
      campus: entry.campus,
      totalApplications,
      pendingCount,
      verifiedCount,
      approvedNotEnrolledCount,
      approvedTotalCount,
      enrolledCount: enrolledFromFiltered,
      waitlistedCount,
      rejectedCount,
      totalCapacity,
      reservedSeats,
      availableSeats,
      remainingSeats,
      occupancyRate,
      conversionRate,
      overCapacity: totalApplications > availableSeats && availableSeats > 0,
    });
  }

  return rows.sort((a, b) => b.totalApplications - a.totalApplications || a.className.localeCompare(b.className));
}

export function computeStreamAnalytics(records: UnifiedAdmissionRecord[]) {
  const counts = new Map<EducationStream, number>();
  for (const s of EDUCATION_STREAMS) {
    counts.set(s.name, 0);
  }
  for (const r of records) {
    counts.set(r.stream, (counts.get(r.stream) ?? 0) + 1);
  }
  const total = records.length || 1;
  return Array.from(counts.entries())
    .map(([stream, count]) => ({
      stream,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
}

export function computeCampusAnalytics(records: UnifiedAdmissionRecord[]) {
  const map = new Map<
    string,
    { campus: string; total: number; approved: number; enrolled: number; pending: number }
  >();
  for (const r of records) {
    const curr = map.get(r.campus) ?? {
      campus: r.campus,
      total: 0,
      approved: 0,
      enrolled: 0,
      pending: 0,
    };
    curr.total += 1;
    if (r.status === 'Approved') curr.approved += 1;
    if (r.isEnrolled) curr.enrolled += 1;
    if (r.status === 'Pending' || r.status === 'Verified') curr.pending += 1;
    map.set(r.campus, curr);
  }
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export function computeTrendAnalytics(records: UnifiedAdmissionRecord[]) {
  const byDate = new Map<string, number>();
  for (const r of records) {
    byDate.set(r.appliedDate, (byDate.get(r.appliedDate) ?? 0) + 1);
  }
  return Array.from(byDate.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function diffDaysSafe(start?: string, end?: string): number | null {
  if (!start || !end) return null;
  const s = new Date(`${start}T00:00:00`);
  const e = new Date(`${end}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return null;
  return Math.max(0, Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)));
}

export function computeFunnelAnalytics(records: UnifiedAdmissionRecord[]): FunnelStageMetric[] {
  const submitted = records.length;
  const verifiedList = records.filter(
    (r) =>
      r.documentVerified ||
      r.verifiedAt ||
      r.status === 'Verified' ||
      r.status === 'Approved' ||
      r.isEnrolled
  );
  const assessedList = records.filter(
    (r) => Boolean(r.assessedAt) || r.assessmentRecords.length > 0 || (r.assessmentScore > 0 && r.status !== 'Pending')
  );
  const approvedList = records.filter((r) => r.status === 'Approved' || Boolean(r.approvedAt) || r.isEnrolled);
  const enrolledList = records.filter((r) => r.isEnrolled);

  const avgDays = (list: UnifiedAdmissionRecord[], getEnd: (r: UnifiedAdmissionRecord) => string | undefined, fallback: number) => {
    const diffs = list
      .map((r) => diffDaysSafe(r.appliedDate, getEnd(r)))
      .filter((n): n is number => n !== null);
    if (diffs.length === 0) return fallback;
    return Math.round((diffs.reduce((s, n) => s + n, 0) / diffs.length) * 10) / 10;
  };

  const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

  const stages: FunnelStageMetric[] = [
    {
      stageId: 'submitted',
      label: 'Application Submitted',
      count: submitted,
      pendingAtStage: records.filter((r) => r.status === 'Pending' && !r.documentVerified).length,
      conversionFromPrev: 100,
      dropOffFromPrev: 0,
      avgProcessingDays: 0,
      filterValue: 'All',
    },
    {
      stageId: 'verified',
      label: 'Document Verification',
      count: verifiedList.length,
      pendingAtStage: records.filter((r) => r.status === 'Pending').length,
      conversionFromPrev: pct(verifiedList.length, submitted),
      dropOffFromPrev: Math.max(0, 100 - pct(verifiedList.length, submitted)),
      avgProcessingDays: avgDays(verifiedList, (r) => r.verifiedAt, 1.2),
      filterValue: 'Verified',
    },
    {
      stageId: 'assessed',
      label: 'Assessment Completed',
      count: assessedList.length,
      pendingAtStage: records.filter((r) => r.status === 'Verified' && !r.assessedAt).length,
      conversionFromPrev: pct(assessedList.length, verifiedList.length),
      dropOffFromPrev: Math.max(0, 100 - pct(assessedList.length, verifiedList.length)),
      avgProcessingDays: avgDays(assessedList, (r) => r.assessedAt, 1.8),
      filterValue: 'Verified',
    },
    {
      stageId: 'approved',
      label: 'Application Approval',
      count: approvedList.length,
      pendingAtStage: records.filter((r) => r.status === 'Verified').length,
      conversionFromPrev: pct(approvedList.length, assessedList.length),
      dropOffFromPrev: Math.max(0, 100 - pct(approvedList.length, assessedList.length)),
      avgProcessingDays: avgDays(approvedList, (r) => r.approvedAt, 2.4),
      filterValue: 'ApprovedOnly',
    },
    {
      stageId: 'enrolled',
      label: 'Student Enrollment',
      count: enrolledList.length,
      pendingAtStage: records.filter((r) => r.status === 'Approved' && !r.isEnrolled).length,
      conversionFromPrev: pct(enrolledList.length, approvedList.length),
      dropOffFromPrev: Math.max(0, 100 - pct(enrolledList.length, approvedList.length)),
      avgProcessingDays: avgDays(enrolledList, (r) => r.enrolledAt, 3.1),
      filterValue: 'Enrolled',
    },
  ];

  return stages;
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10);
}

export function detectDuplicateForCandidate(
  candidate: {
    id?: string;
    applicantName: string;
    dateOfBirth?: string;
    guardianPhone: string;
    existingStudentId?: string;
  },
  existingApplications: UnifiedAdmissionRecord[],
  existingStudents: Student[]
): DuplicateMatch[] {
  const matches: DuplicateMatch[] = [];
  const candName = candidate.applicantName.trim().toLowerCase();
  const candPhone = normalizePhone(candidate.guardianPhone);
  const candDob = (candidate.dateOfBirth ?? '').trim();
  const candSid = (candidate.existingStudentId ?? '').trim().toLowerCase();

  for (const app of existingApplications) {
    if (candidate.id && app.id === candidate.id) continue;
    if (app.duplicateResolved) continue;
    const reasons: string[] = [];
    if (candName && app.applicantName.trim().toLowerCase() === candName) {
      reasons.push('Identical applicant name');
    }
    if (candDob && app.dateOfBirth && candDob === app.dateOfBirth) {
      reasons.push('Matching date of birth');
    }
    if (candPhone.length >= 8 && normalizePhone(app.guardianPhone) === candPhone) {
      reasons.push('Matching guardian mobile');
    }
    if (candSid && app.existingStudentId?.toLowerCase() === candSid) {
      reasons.push('Matching existing Student ID');
    }

    if (reasons.length >= 2 || (reasons.length === 1 && candSid && reasons[0].includes('Student ID'))) {
      matches.push({
        recordId: candidate.id ?? 'NEW',
        matchedWithId: app.id,
        matchedWithName: `${app.applicantName} (${app.displayStatus})`,
        matchedType: 'Application',
        reasons,
        severity: reasons.length >= 2 ? 'High' : 'Medium',
      });
    }
  }

  for (const st of existingStudents) {
    const reasons: string[] = [];
    if (candName && st.name.trim().toLowerCase() === candName) {
      reasons.push('Matches enrolled student name');
    }
    if (candDob && st.dateOfBirth && candDob === st.dateOfBirth) {
      reasons.push('Matches enrolled student DOB');
    }
    if (candPhone.length >= 8 && normalizePhone(st.guardianPhone) === candPhone) {
      reasons.push('Matches guardian mobile on file');
    }
    if (candSid && st.id.toLowerCase() === candSid) {
      reasons.push('Existing Student ID already registered');
    }
    if (reasons.length >= 2 || (candSid && reasons.some((r) => r.includes('Student ID')))) {
      matches.push({
        recordId: candidate.id ?? 'NEW',
        matchedWithId: st.id,
        matchedWithName: `${st.name} (${st.classLevel})`,
        matchedType: 'Existing Student',
        reasons,
        severity: 'High',
      });
    }
  }

  return matches;
}

export function scanAllDuplicateGroups(
  records: UnifiedAdmissionRecord[],
  students: Student[]
): DuplicateMatch[] {
  const seenPairs = new Set<string>();
  const results: DuplicateMatch[] = [];

  for (const rec of records) {
    if (rec.duplicateResolved) continue;
    const matches = detectDuplicateForCandidate(
      {
        id: rec.id,
        applicantName: rec.applicantName,
        dateOfBirth: rec.dateOfBirth,
        guardianPhone: rec.guardianPhone,
        existingStudentId: rec.existingStudentId,
      },
      records,
      students
    );
    for (const m of matches) {
      const pairKey =
        m.matchedType === 'Application'
          ? [rec.id, m.matchedWithId].sort().join('::')
          : `${rec.id}::${m.matchedWithId}`;
      if (!seenPairs.has(pairKey)) {
        seenPairs.add(pairKey);
        results.push(m);
      }
    }
  }

  return results;
}
