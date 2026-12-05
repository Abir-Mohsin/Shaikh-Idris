'use client';

import React, { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import { mapProgramNameToStream } from './admission-engine';
import {
  ACADEMIC_PROGRAMS,
  ACADEMIC_YEARS,
  CLASS_ROUTINE,
  CLASS_SECTIONS,
  INITIAL_ADMISSIONS,
  INITIAL_EXAMS,
  HOSTEL_ROOMS,
  INITIAL_INVENTORY,
  INITIAL_LMS_ASSIGNMENTS,
  INITIAL_LMS_LESSONS,
  INITIAL_LMS_MATERIALS,
  INITIAL_NOTICES,
  INITIAL_SEAT_CAPACITIES,
  INITIAL_STAFF,
  INITIAL_STUDENTS,
  RECENT_ACTIVITIES,
  SUBJECTS_LIST,
} from './data';
import {
  INITIAL_ADMIN_TASKS,
  INITIAL_AUDIT_LOGS,
  INITIAL_COMMUNICATIONS,
  INITIAL_GRADE_RULES,
  INITIAL_GUARDIANS,
  INITIAL_HIFZ_RECORDS,
  INITIAL_HOSTEL_BEDS,
  INITIAL_HOSTEL_COMPLAINTS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_LIBRARY_BOOKS,
  INITIAL_LIBRARY_ISSUES,
  INITIAL_LIBRARY_REQUESTS,
  INITIAL_LMS_SUBMISSIONS,
  INITIAL_MEETINGS,
  INITIAL_PURCHASE_REQUESTS,
  INITIAL_STAFF_ATTENDANCE,
  INITIAL_STUDENT_AFFAIRS,
} from './erp-seed';
import { PublicAdmissionSubmission } from './cms-types';
import {
  AcademicProgram,
  ActivityItem,
  AdminTask,
  AdmissionApplication,
  AdmissionAssessmentRecord,
  AdmissionTimelineEvent,
  AuditLogEntry,
  ClassSection,
  CommunicationMessage,
  EducationStream,
  EnrollmentStatus,
  ExamSchedule,
  GradeRule,
  GuardianRecord,
  HifzDailyRecord,
  HostelBed,
  HostelComplaint,
  HostelRoom,
  InventoryItem,
  LeaveRequest,
  LibraryBook,
  LibraryIssue,
  LibraryRequest,
  LmsAssignment,
  LmsLesson,
  LmsMaterial,
  LmsSubmission,
  MeetingRecord,
  ModuleId,
  NoticeItem,
  PermissionAction,
  PurchaseRequest,
  RoutineSlot,
  SeatCapacityRecord,
  StaffAttendanceRecord,
  StaffMember,
  Student,
  StudentAffairRecord,
  StudentResultRecord,
  SubjectItem,
  UserRole,
} from './types';

const STORAGE_KEY = 'madrasatus_sunnah_erp_v3';
const ERP_EVENT = 'madrasatus-erp-change';

export interface ErpState {
  students: Student[];
  guardians: GuardianRecord[];
  admissions: AdmissionApplication[];
  seatCapacities: SeatCapacityRecord[];
  programs: AcademicProgram[];
  classes: ClassSection[];
  subjects: SubjectItem[];
  routines: RoutineSlot[];
  lmsMaterials: LmsMaterial[];
  lmsLessons: LmsLesson[];
  lmsAssignments: LmsAssignment[];
  lmsSubmissions: LmsSubmission[];
  exams: ExamSchedule[];
  gradeRules: GradeRule[];
  hifzRecords: HifzDailyRecord[];
  staff: StaffMember[];
  staffAttendance: StaffAttendanceRecord[];
  leaveRequests: LeaveRequest[];
  hostelRooms: HostelRoom[];
  hostelBeds: HostelBed[];
  hostelComplaints: HostelComplaint[];
  inventory: InventoryItem[];
  purchaseRequests: PurchaseRequest[];
  libraryBooks: LibraryBook[];
  libraryIssues: LibraryIssue[];
  libraryRequests: LibraryRequest[];
  studentAffairs: StudentAffairRecord[];
  tasks: AdminTask[];
  meetings: MeetingRecord[];
  communications: CommunicationMessage[];
  notices: NoticeItem[];
  activities: ActivityItem[];
  auditLogs: AuditLogEntry[];
  financialPeriodClosed: boolean;
}

const DEFAULT_ERP_STATE: ErpState = {
  students: INITIAL_STUDENTS.map((s, idx) => ({
    ...s,
    academicSession: '2025–2026 (1446–1447 AH)',
    guardianId: `GRD-0${Math.min(6, (idx % 6) + 1)}`,
    history: [
      {
        id: `HIST-${s.id}-1`,
        date: s.admissionDate,
        type: 'Admission',
        title: 'Admitted & Enrolled',
        detail: `Enrolled in ${s.stream} — ${s.classLevel} (${s.section})`,
        actor: 'Admin Office',
      },
    ],
  })),
  guardians: INITIAL_GUARDIANS,
  admissions: INITIAL_ADMISSIONS,
  seatCapacities: INITIAL_SEAT_CAPACITIES,
  programs: ACADEMIC_PROGRAMS,
  classes: CLASS_SECTIONS,
  subjects: SUBJECTS_LIST,
  routines: CLASS_ROUTINE,
  lmsMaterials: INITIAL_LMS_MATERIALS,
  lmsLessons: INITIAL_LMS_LESSONS,
  lmsAssignments: INITIAL_LMS_ASSIGNMENTS,
  lmsSubmissions: INITIAL_LMS_SUBMISSIONS,
  exams: INITIAL_EXAMS.map((e) => ({
    ...e,
    workflowState: e.status === 'Completed' ? 'Published' : 'Draft',
  })),
  gradeRules: INITIAL_GRADE_RULES,
  hifzRecords: INITIAL_HIFZ_RECORDS,
  staff: INITIAL_STAFF,
  staffAttendance: INITIAL_STAFF_ATTENDANCE,
  leaveRequests: INITIAL_LEAVE_REQUESTS,
  hostelRooms: HOSTEL_ROOMS,
  hostelBeds: INITIAL_HOSTEL_BEDS,
  hostelComplaints: INITIAL_HOSTEL_COMPLAINTS,
  inventory: INITIAL_INVENTORY,
  purchaseRequests: INITIAL_PURCHASE_REQUESTS,
  libraryBooks: INITIAL_LIBRARY_BOOKS,
  libraryIssues: INITIAL_LIBRARY_ISSUES,
  libraryRequests: INITIAL_LIBRARY_REQUESTS,
  studentAffairs: INITIAL_STUDENT_AFFAIRS,
  tasks: INITIAL_ADMIN_TASKS,
  meetings: INITIAL_MEETINGS,
  communications: INITIAL_COMMUNICATIONS,
  notices: INITIAL_NOTICES,
  activities: RECENT_ACTIVITIES,
  auditLogs: INITIAL_AUDIT_LOGS,
  financialPeriodClosed: false,
};

let cachedRaw: string | null = null;
let cachedParsed: ErpState = DEFAULT_ERP_STATE;

function getErpSnapshot(): ErpState {
  if (typeof window === 'undefined') return DEFAULT_ERP_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = DEFAULT_ERP_STATE;
      return DEFAULT_ERP_STATE;
    }
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw) as Partial<ErpState>;
    const normalizedMaterials: LmsMaterial[] = Array.isArray(parsed.lmsMaterials)
      ? parsed.lmsMaterials.map((m) => ({
          ...m,
          academicYear: m.academicYear || '2025–2026 (1446–1447 AH)',
          status: m.status || 'Published',
        }))
      : DEFAULT_ERP_STATE.lmsMaterials;
    const normalizedLessons: LmsLesson[] = Array.isArray(parsed.lmsLessons)
      ? parsed.lmsLessons.map((l) => ({
          ...l,
          academicYear: l.academicYear || '2025–2026 (1446–1447 AH)',
          status: l.status || 'Published',
        }))
      : DEFAULT_ERP_STATE.lmsLessons;
    const normalizedAssignments: LmsAssignment[] = Array.isArray(parsed.lmsAssignments)
      ? parsed.lmsAssignments.map((a) => ({
          ...a,
          academicYear: a.academicYear || '2025–2026 (1446–1447 AH)',
          maxMarks: a.maxMarks ?? 100,
        }))
      : DEFAULT_ERP_STATE.lmsAssignments;
    const normalizedSubmissions: LmsSubmission[] = Array.isArray(parsed.lmsSubmissions)
      ? parsed.lmsSubmissions.map((s) => ({
          ...s,
          assignmentId: s.assignmentId === 'ASG-1' ? 'ASG-01' : s.assignmentId,
          history:
            Array.isArray(s.history) && s.history.length > 0
              ? s.history
              : [
                  {
                    timestamp: `${s.submittedAt} 10:00`,
                    action: 'Submitted assignment work',
                    actor: s.studentName,
                  },
                ],
        }))
      : DEFAULT_ERP_STATE.lmsSubmissions;

    const normalized: ErpState = {
      ...DEFAULT_ERP_STATE,
      ...parsed,
      students: Array.isArray(parsed.students) && parsed.students.length > 0 ? parsed.students : DEFAULT_ERP_STATE.students,
      guardians: Array.isArray(parsed.guardians) ? parsed.guardians : DEFAULT_ERP_STATE.guardians,
      programs:
        Array.isArray(parsed.programs) &&
        parsed.programs.length > 0 &&
        !(
          parsed.programs.length === 6 &&
          parsed.programs[0]?.name === 'Dars-e-Nizami (Takmil / Dawra-e-Hadith Track)'
        )
          ? parsed.programs
          : DEFAULT_ERP_STATE.programs,
      seatCapacities:
        Array.isArray(parsed.seatCapacities) && parsed.seatCapacities.length > 0
          ? parsed.seatCapacities
          : DEFAULT_ERP_STATE.seatCapacities,
      lmsMaterials: normalizedMaterials,
      lmsLessons: normalizedLessons,
      lmsAssignments: normalizedAssignments,
      lmsSubmissions: normalizedSubmissions,
      libraryRequests: Array.isArray(parsed.libraryRequests) ? parsed.libraryRequests : DEFAULT_ERP_STATE.libraryRequests,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : DEFAULT_ERP_STATE.auditLogs,
    };
    cachedRaw = raw;
    cachedParsed = normalized;
    return normalized;
  } catch {
    return DEFAULT_ERP_STATE;
  }
}

function getServerSnapshot(): ErpState {
  return DEFAULT_ERP_STATE;
}

function subscribeErp(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  const onCustom = () => callback();
  window.addEventListener('storage', onStorage);
  window.addEventListener(ERP_EVENT, onCustom);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(ERP_EVENT, onCustom);
  };
}

function persistErp(next: ErpState) {
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedParsed = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(ERP_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

function nowStamp() {
  const d = new Date();
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`;
}

function makeAudit(
  actorName: string,
  actorRole: UserRole,
  module: AuditLogEntry['module'],
  action: AuditLogEntry['action'],
  recordId: string,
  newValue: string,
  previousValue?: string,
  reason?: string
): AuditLogEntry {
  return {
    id: `AUD-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`,
    timestamp: nowStamp(),
    actorName,
    actorRole,
    module,
    action,
    recordId,
    previousValue,
    newValue,
    reason,
  };
}

export interface ActorMeta {
  actorName: string;
  actorRole: UserRole;
}

interface ErpContextValue {
  state: ErpState;
  appendAudit: (
    module: AuditLogEntry['module'],
    action: AuditLogEntry['action'],
    recordId: string,
    newValue: string,
    actor: ActorMeta,
    previousValue?: string,
    reason?: string
  ) => void;
  addStudent: (student: Student, actor: ActorMeta) => { ok: boolean; error?: string; student?: Student };
  updateStudentStatus: (id: string, status: EnrollmentStatus, actor: ActorMeta, reason?: string) => void;
  updateStudentAvatar: (studentId: string, avatarUrl: string, actor: ActorMeta) => void;
  promoteStudent: (id: string, nextClass: string, nextSession: string, actor: ActorMeta) => void;
  addGuardian: (guardian: Omit<GuardianRecord, 'id'>, actor: ActorMeta) => GuardianRecord;
  addAdmission: (app: AdmissionApplication, actor: ActorMeta) => void;
  updateAdmissionStatus: (id: string, status: AdmissionApplication['status'], actor: ActorMeta, notes?: string) => void;
  updateAdmissionRecord: (
    id: string,
    patch: Partial<AdmissionApplication>,
    actor: ActorMeta,
    auditMeta?: { action?: AuditLogEntry['action']; timelineStage?: AdmissionTimelineEvent['stage']; summary?: string }
  ) => void;
  recordAdmissionAssessment: (
    id: string,
    assessment: Omit<AdmissionAssessmentRecord, 'id'>,
    actor: ActorMeta
  ) => void;
  bulkUpdateAdmissions: (
    ids: string[],
    operation: 'VERIFY' | 'APPROVE' | 'REJECT' | 'WAITLIST' | 'ASSIGN_ASSESSMENT',
    actor: ActorMeta,
    options?: { notes?: string; score?: number }
  ) => { succeeded: string[]; failed: { id: string; reason: string }[] };
  updateSeatCapacity: (
    id: string,
    totalCapacity: number,
    reservedSeats: number,
    actor: ActorMeta
  ) => { ok: boolean; error?: string };
  addSeatCapacity: (record: Omit<SeatCapacityRecord, 'id'>, actor: ActorMeta) => void;
  enrollOnlineApplicant: (app: PublicAdmissionSubmission, actor: ActorMeta) => { ok: boolean; studentId?: string; error?: string };
  enrollInternalApplicant: (appId: string, actor: ActorMeta) => { ok: boolean; studentId?: string; error?: string };
  addSubject: (subject: SubjectItem, actor: ActorMeta) => void;
  addRoutineSlot: (slot: Omit<RoutineSlot, 'id'>, actor: ActorMeta) => { ok: boolean; error?: string };
  saveStudentAttendanceBatch: (
    date: string,
    entries: { studentId: string; status: 'Present' | 'Absent' | 'Late' | 'Leave' | 'Excused'; remarks?: string }[],
    actor: ActorMeta
  ) => { savedCount: number; updatedCount: number };
  saveStaffAttendance: (
    date: string,
    staffId: string,
    status: StaffAttendanceRecord['status'],
    checkInTime: string,
    actor: ActorMeta
  ) => void;
  submitLeaveRequest: (req: Omit<LeaveRequest, 'id' | 'status'>, actor: ActorMeta) => void;
  decideLeaveRequest: (id: string, decision: 'Approved' | 'Rejected', actor: ActorMeta) => void;
  addHifzRecord: (rec: Omit<HifzDailyRecord, 'id'>, actor: ActorMeta) => void;
  addExamSchedule: (exam: ExamSchedule, actor: ActorMeta) => void;
  advanceExamWorkflow: (examId: string, nextState: NonNullable<ExamSchedule['workflowState']>, actor: ActorMeta) => void;
  enterStudentMark: (
    studentId: string,
    mark: Omit<StudentResultRecord, 'grade' | 'taqdir'>,
    actor: ActorMeta
  ) => void;
  addLmsMaterial: (mat: Omit<LmsMaterial, 'id'>, actor: ActorMeta) => void;
  updateLmsMaterial: (id: string, patch: Partial<LmsMaterial>, actor: ActorMeta) => void;
  deleteLmsMaterial: (id: string, actor: ActorMeta) => void;
  addLmsLesson: (lesson: Omit<LmsLesson, 'id'>, actor: ActorMeta) => void;
  updateLmsLesson: (id: string, patch: Partial<LmsLesson>, actor: ActorMeta) => void;
  deleteLmsLesson: (id: string, actor: ActorMeta) => void;
  addLmsAssignment: (asg: Omit<LmsAssignment, 'id'>, actor: ActorMeta) => void;
  updateLmsAssignment: (id: string, patch: Partial<LmsAssignment>, actor: ActorMeta) => void;
  deleteLmsAssignment: (id: string, actor: ActorMeta) => void;
  submitLmsAssignment: (sub: Omit<LmsSubmission, 'id' | 'status'>, actor: ActorMeta) => void;
  evaluateLmsSubmission: (subId: string, marks: number, feedback: string, actor: ActorMeta) => void;
  toggleStaffPayrollStatus: (id: string, actor: ActorMeta) => void;
  markStaffPaid: (id: string, actor: ActorMeta) => void;
  addStaffMember: (member: Omit<StaffMember, 'id'>, actor: ActorMeta) => void;
  allocateHostelBed: (bedId: string, studentId: string, mealPlan: string, actor: ActorMeta) => { ok: boolean; error?: string };
  vacateHostelBed: (bedId: string, actor: ActorMeta) => void;
  addHostelComplaint: (comp: Omit<HostelComplaint, 'id' | 'status'>, actor: ActorMeta) => void;
  resolveHostelComplaint: (id: string, actor: ActorMeta) => void;
  adjustInventoryQty: (sku: string, delta: number, actor: ActorMeta) => void;
  addPurchaseRequest: (req: Omit<PurchaseRequest, 'id' | 'status'>, actor: ActorMeta) => void;
  advancePurchaseRequest: (id: string, status: PurchaseRequest['status'], actor: ActorMeta) => void;
  issueLibraryBook: (bookId: string, studentId: string, dueDate: string, actor: ActorMeta) => { ok: boolean; error?: string };
  returnLibraryBook: (issueId: string, actor: ActorMeta) => void;
  addLibraryBook: (book: Omit<LibraryBook, 'id'>, actor: ActorMeta) => void;
  requestLibraryAction: (req: Omit<LibraryRequest, 'id' | 'status' | 'requestedDate'>, actor: ActorMeta) => { ok: boolean; error?: string };
  decideLibraryRequest: (requestId: string, decision: 'Approved' | 'Rejected', actor: ActorMeta) => { ok: boolean; error?: string };
  addStudentAffair: (rec: Omit<StudentAffairRecord, 'id'>, actor: ActorMeta) => void;
  resolveStudentAffair: (id: string, actor: ActorMeta) => void;
  addAdminTask: (task: Omit<AdminTask, 'id'>, actor: ActorMeta) => void;
  updateAdminTaskStatus: (id: string, status: AdminTask['status'], actor: ActorMeta) => void;
  addMeetingRecord: (mtg: Omit<MeetingRecord, 'id'>, actor: ActorMeta) => void;
  sendCommunication: (msg: Omit<CommunicationMessage, 'id' | 'deliveryStatus'>, actor: ActorMeta) => void;
  addNotice: (notice: NoticeItem, actor: ActorMeta) => void;
  toggleFinancialPeriodLock: (actor: ActorMeta) => void;
  resetErpDefaults: () => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeErp, getErpSnapshot, getServerSnapshot);

  const commit = useCallback((updater: (prev: ErpState) => ErpState) => {
    const current = getErpSnapshot();
    const next = updater(current);
    persistErp(next);
  }, []);

  const appendAudit = useCallback(
    (
      module: AuditLogEntry['module'],
      action: AuditLogEntry['action'],
      recordId: string,
      newValue: string,
      actor: ActorMeta,
      previousValue?: string,
      reason?: string
    ) => {
      commit((prev) => ({
        ...prev,
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, module, action, recordId, newValue, previousValue, reason),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addStudent = useCallback(
    (student: Student, actor: ActorMeta) => {
      const current = getErpSnapshot();
      const duplicate = current.students.find(
        (s) =>
          s.name.trim().toLowerCase() === student.name.trim().toLowerCase() &&
          s.guardianPhone.replace(/\D/g, '') === student.guardianPhone.replace(/\D/g, '')
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Duplicate student detected: ${duplicate.name} (${duplicate.id}) shares the same guardian contact.`,
        };
      }

      const enriched: Student = {
        ...student,
        academicSession: student.academicSession ?? '2025–2026 (1446–1447 AH)',
        history: student.history ?? [
          {
            id: `HIST-${Date.now()}`,
            date: student.admissionDate,
            type: 'Admission',
            title: 'Student Enrolled',
            detail: `Enrolled in ${student.stream} · ${student.classLevel}`,
            actor: actor.actorName,
          },
        ],
      };

      commit((prev) => {
        const existingGuardian = prev.guardians.find(
          (g) => g.phone.replace(/\D/g, '') === student.guardianPhone.replace(/\D/g, '')
        );
        const nextGuardians = existingGuardian
          ? prev.guardians.map((g) =>
              g.id === existingGuardian.id && !g.studentIds.includes(enriched.id)
                ? { ...g, studentIds: [...g.studentIds, enriched.id] }
                : g
            )
          : [
              {
                id: `GRD-0${prev.guardians.length + 1}`,
                name: enriched.guardianName,
                nameBengali: enriched.guardianName,
                relation: enriched.guardianRelation || 'Guardian',
                phone: enriched.guardianPhone,
                email: 'guardian@mahadushshaikhidris.edu.bd',
                nidNumber: 'Pending Verification',
                occupation: 'Guardian',
                address: enriched.address,
                studentIds: [enriched.id],
              },
              ...prev.guardians,
            ];

        return {
          ...prev,
          students: [enriched, ...prev.students],
          guardians: nextGuardians,
          activities: [
            {
              id: `ACT-${Date.now()}`,
              category: 'Registration' as const,
              title: `New Student Enrolled: ${enriched.name}`,
              detail: `${enriched.id} · ${enriched.stream} (${enriched.classLevel})`,
              timestamp: 'Just now',
            },
            ...prev.activities,
          ].slice(0, 12),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'students',
              'CREATE',
              enriched.id,
              `Enrolled ${enriched.name} in ${enriched.stream}`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
      return { ok: true, student: enriched };
    },
    [commit]
  );

  const updateStudentStatus = useCallback(
    (id: string, status: EnrollmentStatus, actor: ActorMeta, reason?: string) => {
      commit((prev) => {
        const target = prev.students.find((s) => s.id === id);
        if (!target) return prev;
        return {
          ...prev,
          students: prev.students.map((s) =>
            s.id === id
              ? {
                  ...s,
                  status,
                  history: [
                    {
                      id: `HIST-${Date.now()}`,
                      date: new Date().toISOString().slice(0, 10),
                      type: 'Status Change',
                      title: `Status changed to ${status}`,
                      detail: reason || `Updated from ${s.status} to ${status}`,
                      actor: actor.actorName,
                    },
                    ...(s.history ?? []),
                  ],
                }
              : s
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'students',
              'EDIT',
              id,
              status,
              target.status,
              reason
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const updateStudentAvatar = useCallback(
    (studentId: string, avatarUrl: string, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === studentId ? { ...s, avatarUrl } : s)),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'students', 'EDIT', studentId, `Updated student profile photo`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const promoteStudent = useCallback(
    (id: string, nextClass: string, nextSession: string, actor: ActorMeta) => {
      commit((prev) => {
        const target = prev.students.find((s) => s.id === id);
        if (!target) return prev;
        return {
          ...prev,
          students: prev.students.map((s) =>
            s.id === id
              ? {
                  ...s,
                  classLevel: nextClass,
                  academicSession: nextSession,
                  history: [
                    {
                      id: `HIST-${Date.now()}`,
                      date: new Date().toISOString().slice(0, 10),
                      type: 'Promotion',
                      title: `Promoted to ${nextClass}`,
                      detail: `Promoted from ${s.classLevel} (${s.academicSession ?? 'Previous'}) to ${nextClass} (${nextSession})`,
                      actor: actor.actorName,
                    },
                    ...(s.history ?? []),
                  ],
                }
              : s
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'students',
              'EDIT',
              id,
              `${nextClass} (${nextSession})`,
              `${target.classLevel} (${target.academicSession ?? ''})`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const addGuardian = useCallback(
    (guardian: Omit<GuardianRecord, 'id'>, actor: ActorMeta) => {
      const created: GuardianRecord = {
        ...guardian,
        id: `GRD-${String(getErpSnapshot().guardians.length + 1).padStart(2, '0')}`,
      };
      commit((prev) => ({
        ...prev,
        guardians: [created, ...prev.guardians],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'guardians', 'CREATE', created.id, `Added guardian ${created.name}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
      return created;
    },
    [commit]
  );

  const addAdmission = useCallback(
    (app: AdmissionApplication, actor: ActorMeta) => {
      const today = new Date().toISOString().slice(0, 10);
      const enriched: AdmissionApplication = {
        ...app,
        academicYear: app.academicYear ?? ACADEMIC_YEARS[0],
        source: app.source ?? 'Portal',
        timeline: app.timeline ?? [
          {
            id: `TL-${app.id}-${Date.now()}`,
            stage: 'Submitted',
            timestamp: nowStamp(),
            actorName: actor.actorName,
            actorRole: actor.actorRole,
            notes: `Application created for ${app.stream} — ${app.targetClass}`,
          },
        ],
      };
      commit((prev) => ({
        ...prev,
        admissions: [enriched, ...prev.admissions],
        auditLogs: [
          makeAudit(
            actor.actorName,
            actor.actorRole,
            'admissions',
            'CREATE',
            enriched.id,
            `Created application for ${enriched.applicantName} (${enriched.stream} · ${enriched.targetClass})`,
            undefined,
            `Academic Year: ${enriched.academicYear}`
          ),
          ...prev.auditLogs,
        ].slice(0, 400),
      }));
      void today;
    },
    [commit]
  );

  const updateAdmissionStatus = useCallback(
    (id: string, status: AdmissionApplication['status'], actor: ActorMeta, notes?: string) => {
      const today = new Date().toISOString().slice(0, 10);
      commit((prev) => {
        const target = prev.admissions.find((a) => a.id === id);
        if (!target) return prev;
        const stageMap: Record<AdmissionApplication['status'], AdmissionTimelineEvent['stage']> = {
          Pending: 'Submitted',
          Verified: 'Documents Verified',
          Approved: 'Approved',
          Waitlisted: 'Waitlisted',
          Rejected: 'Rejected',
        };
        const actionMap: Record<AdmissionApplication['status'], AuditLogEntry['action']> = {
          Pending: 'EDIT',
          Verified: 'VERIFY',
          Approved: 'APPROVE',
          Waitlisted: 'WAITLIST',
          Rejected: 'REJECT',
        };
        const nextTimeline: AdmissionTimelineEvent = {
          id: `TL-${id}-${Date.now()}`,
          stage: stageMap[status],
          timestamp: nowStamp(),
          actorName: actor.actorName,
          actorRole: actor.actorRole,
          notes: notes || `Status updated from ${target.status} to ${status}`,
        };
        return {
          ...prev,
          admissions: prev.admissions.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status,
                  documentVerified:
                    status === 'Verified' || status === 'Approved' ? true : a.documentVerified,
                  verifiedAt:
                    status === 'Verified' || status === 'Approved'
                      ? (a.verifiedAt ?? today)
                      : a.verifiedAt,
                  approvedAt: status === 'Approved' ? today : a.approvedAt,
                  interviewNotes: notes ?? a.interviewNotes,
                  timeline: [...(a.timeline ?? []), nextTimeline],
                }
              : a
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'admissions',
              actionMap[status],
              id,
              status,
              target.status,
              notes
            ),
            ...prev.auditLogs,
          ].slice(0, 400),
        };
      });
    },
    [commit]
  );

  const updateAdmissionRecord = useCallback(
    (
      id: string,
      patch: Partial<AdmissionApplication>,
      actor: ActorMeta,
      auditMeta?: {
        action?: AuditLogEntry['action'];
        timelineStage?: AdmissionTimelineEvent['stage'];
        summary?: string;
      }
    ) => {
      commit((prev) => {
        const target = prev.admissions.find((a) => a.id === id);
        if (!target) return prev;
        const nextTimeline: AdmissionTimelineEvent = {
          id: `TL-${id}-${Date.now()}`,
          stage: auditMeta?.timelineStage ?? 'Updated',
          timestamp: nowStamp(),
          actorName: actor.actorName,
          actorRole: actor.actorRole,
          notes: auditMeta?.summary ?? 'Application record updated.',
        };
        return {
          ...prev,
          admissions: prev.admissions.map((a) =>
            a.id === id
              ? {
                  ...a,
                  ...patch,
                  timeline: [...(a.timeline ?? []), nextTimeline],
                }
              : a
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'admissions',
              auditMeta?.action ?? 'EDIT',
              id,
              auditMeta?.summary ?? 'Application details updated',
              `${target.applicantName} (${target.status})`
            ),
            ...prev.auditLogs,
          ].slice(0, 400),
        };
      });
    },
    [commit]
  );

  const recordAdmissionAssessment = useCallback(
    (
      id: string,
      assessment: Omit<AdmissionAssessmentRecord, 'id'>,
      actor: ActorMeta
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      commit((prev) => {
        const target = prev.admissions.find((a) => a.id === id);
        if (!target) return prev;
        const created: AdmissionAssessmentRecord = {
          ...assessment,
          id: `ASR-${Date.now().toString().slice(-5)}`,
        };
        const nextTimeline: AdmissionTimelineEvent = {
          id: `TL-${id}-${Date.now()}`,
          stage: 'Assessment Completed',
          timestamp: nowStamp(),
          actorName: actor.actorName,
          actorRole: actor.actorRole,
          notes: `Score: ${assessment.totalScore}/100 (${assessment.recommendation})`,
        };
        return {
          ...prev,
          admissions: prev.admissions.map((a) =>
            a.id === id
              ? {
                  ...a,
                  assessmentScore: assessment.totalScore,
                  assessedAt: assessment.date || today,
                  interviewNotes: assessment.notes || a.interviewNotes,
                  assessmentRecords: [created, ...(a.assessmentRecords ?? [])],
                  timeline: [...(a.timeline ?? []), nextTimeline],
                }
              : a
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'admissions',
              'EDIT',
              id,
              `Assessment ${assessment.totalScore}/100 (${assessment.recommendation})`,
              `${target.assessmentScore}/100`,
              assessment.notes
            ),
            ...prev.auditLogs,
          ].slice(0, 400),
        };
      });
    },
    [commit]
  );

  const bulkUpdateAdmissions = useCallback(
    (
      ids: string[],
      operation: 'VERIFY' | 'APPROVE' | 'REJECT' | 'WAITLIST' | 'ASSIGN_ASSESSMENT',
      actor: ActorMeta,
      options?: { notes?: string; score?: number }
    ) => {
      const current = getErpSnapshot();
      const succeeded: string[] = [];
      const failed: { id: string; reason: string }[] = [];
      const today = new Date().toISOString().slice(0, 10);

      for (const id of ids) {
        const app = current.admissions.find((a) => a.id === id);
        if (!app) {
          failed.push({ id, reason: 'Record resides in Public Web queue or not found.' });
          continue;
        }
        if (app.enrolledStudentId && (operation === 'REJECT' || operation === 'WAITLIST')) {
          failed.push({ id, reason: `Already enrolled (${app.enrolledStudentId}).` });
          continue;
        }
        if (operation === 'VERIFY' && app.status === 'Rejected') {
          failed.push({ id, reason: 'Cannot verify rejected application.' });
          continue;
        }
        if (operation === 'APPROVE' && app.status === 'Rejected') {
          failed.push({ id, reason: 'Cannot approve rejected application directly.' });
          continue;
        }
        succeeded.push(id);
      }

      if (succeeded.length > 0) {
        const idSet = new Set(succeeded);
        commit((prev) => {
          const newAudits: AuditLogEntry[] = [];
          const nextAdmissions = prev.admissions.map((app) => {
            if (!idSet.has(app.id)) return app;
            let nextStatus = app.status;
            let stage: AdmissionTimelineEvent['stage'] = 'Updated';
            let summary = options?.notes ?? '';

            if (operation === 'VERIFY') {
              nextStatus = app.status === 'Pending' ? 'Verified' : app.status;
              stage = 'Documents Verified';
              summary = options?.notes || 'Bulk document verification completed.';
            } else if (operation === 'APPROVE') {
              nextStatus = 'Approved';
              stage = 'Approved';
              summary = options?.notes || 'Bulk approved by Admissions Committee.';
            } else if (operation === 'REJECT') {
              nextStatus = 'Rejected';
              stage = 'Rejected';
              summary = options?.notes || 'Bulk rejected.';
            } else if (operation === 'WAITLIST') {
              nextStatus = 'Waitlisted';
              stage = 'Waitlisted';
              summary = options?.notes || 'Bulk moved to waitlist.';
            } else if (operation === 'ASSIGN_ASSESSMENT') {
              stage = 'Assessment Completed';
              summary = `Bulk assessment assigned (Score: ${options?.score ?? app.assessmentScore}/100)`;
            }

            newAudits.push(
              makeAudit(
                actor.actorName,
                actor.actorRole,
                'admissions',
                'BULK_UPDATE',
                app.id,
                `${operation}: ${nextStatus}`,
                app.status,
                summary
              )
            );

            return {
              ...app,
              status: nextStatus,
              documentVerified:
                operation === 'VERIFY' || operation === 'APPROVE' ? true : app.documentVerified,
              verifiedAt:
                operation === 'VERIFY' || operation === 'APPROVE'
                  ? (app.verifiedAt ?? today)
                  : app.verifiedAt,
              approvedAt: operation === 'APPROVE' ? today : app.approvedAt,
              assessedAt: operation === 'ASSIGN_ASSESSMENT' ? today : app.assessedAt,
              assessmentScore:
                operation === 'ASSIGN_ASSESSMENT' && typeof options?.score === 'number'
                  ? options.score
                  : app.assessmentScore,
              interviewNotes: options?.notes || app.interviewNotes,
              timeline: [
                ...(app.timeline ?? []),
                {
                  id: `TL-${app.id}-${Date.now()}-${Math.floor(Math.random() * 99)}`,
                  stage,
                  timestamp: nowStamp(),
                  actorName: actor.actorName,
                  actorRole: actor.actorRole,
                  notes: summary,
                },
              ],
            };
          });

          return {
            ...prev,
            admissions: nextAdmissions,
            auditLogs: [...newAudits, ...prev.auditLogs].slice(0, 400),
          };
        });
      }

      return { succeeded, failed };
    },
    [commit]
  );

  const updateSeatCapacity = useCallback(
    (id: string, totalCapacity: number, reservedSeats: number, actor: ActorMeta) => {
      if (totalCapacity < 0 || reservedSeats < 0 || reservedSeats > totalCapacity) {
        return { ok: false, error: 'Reserved seats cannot exceed total capacity.' };
      }
      commit((prev) => {
        const target = prev.seatCapacities.find((s) => s.id === id);
        if (!target) return prev;
        return {
          ...prev,
          seatCapacities: prev.seatCapacities.map((s) =>
            s.id === id ? { ...s, totalCapacity, reservedSeats } : s
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'admissions',
              'EDIT',
              id,
              `Capacity ${totalCapacity}, Reserved ${reservedSeats} (${target.className})`,
              `Capacity ${target.totalCapacity}, Reserved ${target.reservedSeats}`
            ),
            ...prev.auditLogs,
          ].slice(0, 400),
        };
      });
      return { ok: true };
    },
    [commit]
  );

  const addSeatCapacity = useCallback(
    (record: Omit<SeatCapacityRecord, 'id'>, actor: ActorMeta) => {
      const created: SeatCapacityRecord = {
        ...record,
        id: `SEAT-${Date.now().toString().slice(-4)}`,
      };
      commit((prev) => ({
        ...prev,
        seatCapacities: [...prev.seatCapacities, created],
        auditLogs: [
          makeAudit(
            actor.actorName,
            actor.actorRole,
            'admissions',
            'CREATE',
            created.id,
            `Configured ${created.className} (${created.campus}) capacity: ${created.totalCapacity}`
          ),
          ...prev.auditLogs,
        ].slice(0, 400),
      }));
    },
    [commit]
  );

  const enrollOnlineApplicant = useCallback(
    (app: PublicAdmissionSubmission, actor: ActorMeta) => {
      const current = getErpSnapshot();
      const mappedStream = mapProgramNameToStream(app.program);
      const seatConfig = current.seatCapacities.find(
        (s) =>
          s.stream === mappedStream &&
          s.campus === app.campus &&
          s.academicYear === ACADEMIC_YEARS[0]
      );
      if (seatConfig) {
        const enrolledInScope = current.admissions.filter(
          (a) =>
            Boolean(a.enrolledStudentId) &&
            a.stream === seatConfig.stream &&
            a.campus === seatConfig.campus &&
            (a.academicYear ?? ACADEMIC_YEARS[0]) === seatConfig.academicYear
        ).length;
        const available = Math.max(0, seatConfig.totalCapacity - seatConfig.reservedSeats);
        if (enrolledInScope >= available) {
          return {
            ok: false,
            error: `Over-enrollment blocked: ${seatConfig.className} (${seatConfig.campus}) has 0 remaining seats (${enrolledInScope}/${available} filled).`,
          };
        }
      }

      const nextNum = 109 + current.students.length;
      const newStudentId = `MS-2026-0${nextNum}`;
      const res = addStudent(
        {
          id: newStudentId,
          name: app.studentName,
          nameBengali: app.studentNameBengali,
          nameArabic: app.studentName,
          stream: mappedStream,
          classLevel: app.program,
          section: 'Section A',
          campus: app.campus,
          guardianName: app.guardianName,
          guardianPhone: app.guardianPhone,
          guardianRelation: 'Guardian',
          status: 'Active',
          admissionDate: new Date().toISOString().slice(0, 10),
          dateOfBirth: app.dateOfBirth,
          bloodGroup: 'O+',
          address: `${app.campus}, Dhaka`,
          rollNo: String(nextNum),
          classTeacher: 'Assigned Coordinator',
          attendanceRate: 100,
          feeBalance: 3500,
          hostelResident: app.residentialType === 'Full Boarding',
          hostelBlock: app.residentialType === 'Full Boarding' ? 'Darul Iqamah — Block A' : undefined,
          attendanceLogs: [],
          results: [],
          feeHistory: [],
          documents: [
            {
              title: app.documentName || 'Online Admission Verification',
              type: 'PDF',
              uploadedAt: app.submittedAt,
              verified: true,
            },
          ],
        },
        actor
      );
      if (!res.ok) return { ok: false, error: res.error };
      return { ok: true, studentId: newStudentId };
    },
    [addStudent]
  );

  const enrollInternalApplicant = useCallback(
    (appId: string, actor: ActorMeta) => {
      const current = getErpSnapshot();
      const app = current.admissions.find((a) => a.id === appId);
      if (!app) return { ok: false, error: 'Application not found.' };
      if (app.enrolledStudentId) {
        return { ok: false, error: `Already enrolled as ${app.enrolledStudentId}.` };
      }
      if (app.status !== 'Approved') {
        return {
          ok: false,
          error: `Enrollment blocked: Application ${app.id} is "${app.status}". Only Approved applications can be enrolled.`,
        };
      }

      const appYear = app.academicYear ?? ACADEMIC_YEARS[0];
      const seatConfig = current.seatCapacities.find(
        (s) => s.className === app.targetClass && s.campus === app.campus && s.academicYear === appYear
      );
      if (seatConfig) {
        const enrolledInScope = current.admissions.filter(
          (a) =>
            Boolean(a.enrolledStudentId) &&
            a.targetClass === seatConfig.className &&
            a.campus === seatConfig.campus &&
            (a.academicYear ?? ACADEMIC_YEARS[0]) === seatConfig.academicYear
        ).length;
        const available = Math.max(0, seatConfig.totalCapacity - seatConfig.reservedSeats);
        if (enrolledInScope >= available) {
          return {
            ok: false,
            error: `Over-enrollment prevented: ${seatConfig.className} (${seatConfig.campus}) has 0 remaining seats (${enrolledInScope}/${available} filled). Adjust capacity or move another applicant.`,
          };
        }
      }

      const today = new Date().toISOString().slice(0, 10);
      const nextNum = 109 + current.students.length;
      const newStudentId = `MS-2026-0${nextNum}`;
      const res = addStudent(
        {
          id: newStudentId,
          name: app.applicantName,
          nameBengali: app.applicantBengali,
          nameArabic: app.applicantName,
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newStudentId}`,
          password: '1234',
          stream: app.stream,
          classLevel: app.targetClass,
          section: 'Section A',
          campus: app.campus,
          academicSession: appYear,
          guardianName: app.guardianName,
          guardianPhone: app.guardianPhone,
          guardianRelation: 'Guardian',
          status: 'Active',
          admissionDate: today,
          dateOfBirth: app.dateOfBirth || '2013-05-10',
          bloodGroup: 'B+',
          address: `${app.campus}, Dhaka`,
          rollNo: String(nextNum),
          classTeacher: 'Assigned Coordinator',
          attendanceRate: 100,
          feeBalance: 3500,
          hostelResident: app.admissionType === 'Residential Boarding',
          attendanceLogs: [],
          results: [],
          feeHistory: [],
          documents: [
            { title: `Admission File (${app.id})`, type: 'PDF', uploadedAt: app.appliedDate, verified: true },
          ],
        },
        actor
      );
      if (!res.ok) return { ok: false, error: res.error };

      const timelineEvent: AdmissionTimelineEvent = {
        id: `TL-${app.id}-${Date.now()}`,
        stage: 'Enrolled',
        timestamp: nowStamp(),
        actorName: actor.actorName,
        actorRole: actor.actorRole,
        notes: `Enrolled into Student Registry as ${newStudentId}`,
      };

      commit((prev) => ({
        ...prev,
        admissions: prev.admissions.map((a) =>
          a.id === appId
            ? {
                ...a,
                status: 'Approved',
                enrolledStudentId: newStudentId,
                enrolledAt: today,
                timeline: [...(a.timeline ?? []), timelineEvent],
              }
            : a
        ),
        auditLogs: [
          makeAudit(
            actor.actorName,
            actor.actorRole,
            'admissions',
            'ENROLL',
            appId,
            `Enrolled as ${newStudentId}`,
            'Approved (Not Enrolled)',
            `${app.targetClass} · ${app.campus}`
          ),
          ...prev.auditLogs,
        ].slice(0, 400),
      }));
      return { ok: true, studentId: newStudentId };
    },
    [addStudent, commit]
  );

  const addSubject = useCallback(
    (subject: SubjectItem, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        subjects: [subject, ...prev.subjects],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'academics', 'CREATE', subject.code, `Added subject ${subject.name}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addRoutineSlot = useCallback(
    (slot: Omit<RoutineSlot, 'id'>, actor: ActorMeta) => {
      const current = getErpSnapshot();
      const teacherConflict = current.routines.find(
        (r) =>
          r.day === slot.day &&
          r.time.trim().toLowerCase() === slot.time.trim().toLowerCase() &&
          r.teacher.trim().toLowerCase() === slot.teacher.trim().toLowerCase()
      );
      if (teacherConflict) {
        return {
          ok: false,
          error: `Schedule Conflict: ${slot.teacher} is already assigned to ${teacherConflict.classLevel} (${teacherConflict.subject}) on ${slot.day} at ${slot.time}.`,
        };
      }
      const roomConflict = current.routines.find(
        (r) =>
          r.day === slot.day &&
          r.time.trim().toLowerCase() === slot.time.trim().toLowerCase() &&
          r.room.trim().toLowerCase() === slot.room.trim().toLowerCase()
      );
      if (roomConflict) {
        return {
          ok: false,
          error: `Room Conflict: ${slot.room} is already occupied by ${roomConflict.classLevel} on ${slot.day} at ${slot.time}.`,
        };
      }

      const created: RoutineSlot = {
        ...slot,
        id: `RTN-${Date.now().toString().slice(-4)}`,
      };
      commit((prev) => ({
        ...prev,
        routines: [...prev.routines, created],
        auditLogs: [
          makeAudit(
            actor.actorName,
            actor.actorRole,
            'academics',
            'CREATE',
            created.id,
            `Routine ${created.day} ${created.time}: ${created.subject} (${created.teacher})`
          ),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
      return { ok: true };
    },
    [commit]
  );

  const saveStudentAttendanceBatch = useCallback(
    (
      date: string,
      entries: { studentId: string; status: 'Present' | 'Absent' | 'Late' | 'Leave' | 'Excused'; remarks?: string }[],
      actor: ActorMeta
    ) => {
      let savedCount = 0;
      let updatedCount = 0;
      const absentNames: string[] = [];

      commit((prev) => {
        const entryMap = new Map(entries.map((e) => [e.studentId, e]));
        const nextStudents = prev.students.map((st) => {
          const rec = entryMap.get(st.id);
          if (!rec) return st;
          if (rec.status === 'Absent') absentNames.push(st.name);

          const existingIdx = st.attendanceLogs.findIndex((l) => l.date === date);
          const nextLog = {
            date,
            status: rec.status,
            remarks: rec.remarks || (existingIdx >= 0 ? 'Updated register entry' : 'Daily register entry'),
            recordedBy: actor.actorName,
          };

          const nextLogs =
            existingIdx >= 0
              ? st.attendanceLogs.map((l, idx) => (idx === existingIdx ? nextLog : l))
              : [nextLog, ...st.attendanceLogs];

          if (existingIdx >= 0) updatedCount++;
          else savedCount++;

          const presentEquivalent = nextLogs.filter((l) => l.status === 'Present' || l.status === 'Late').length;
          const computedRate =
            nextLogs.length > 0 ? Math.round((presentEquivalent / nextLogs.length) * 1000) / 10 : st.attendanceRate;

          return {
            ...st,
            attendanceLogs: nextLogs,
            attendanceRate: computedRate,
          };
        });

        const nextComms =
          absentNames.length > 0
            ? [
                {
                  id: `MSG-${Date.now().toString().slice(-5)}`,
                  date,
                  channel: 'SMS' as const,
                  audience: `Guardians of ${absentNames.length} Absent Student(s)`,
                  recipientCount: absentNames.length,
                  subject: `Absence Alert — ${date}`,
                  message: `Assalamu Alaikum. Attendance recorded for ${date}. Absent notice sent for: ${absentNames.slice(0, 3).join(', ')}.`,
                  deliveryStatus: 'Delivered' as const,
                  triggeredBy: 'Attendance Automation',
                },
                ...prev.communications,
              ]
            : prev.communications;

        return {
          ...prev,
          students: nextStudents,
          communications: nextComms,
          activities: [
            {
              id: `ACT-${Date.now()}`,
              category: 'Attendance' as const,
              title: `Attendance Saved for ${date}`,
              detail: `${entries.length} student records saved (${absentNames.length} absent)`,
              timestamp: 'Just now',
            },
            ...prev.activities,
          ].slice(0, 12),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'attendance',
              updatedCount > 0 ? 'EDIT' : 'CREATE',
              date,
              `Saved ${entries.length} attendance entries (${savedCount} new, ${updatedCount} corrected)`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });

      return { savedCount, updatedCount };
    },
    [commit]
  );

  const saveStaffAttendance = useCallback(
    (
      date: string,
      staffId: string,
      status: StaffAttendanceRecord['status'],
      checkInTime: string,
      actor: ActorMeta
    ) => {
      commit((prev) => {
        const staffMember = prev.staff.find((s) => s.id === staffId);
        if (!staffMember) return prev;
        const existingIdx = prev.staffAttendance.findIndex(
          (r) => r.date === date && r.staffId === staffId
        );
        const rec: StaffAttendanceRecord = {
          id: existingIdx >= 0 ? prev.staffAttendance[existingIdx].id : `SAT-${Date.now()}`,
          date,
          staffId,
          staffName: staffMember.name,
          department: staffMember.department,
          status,
          checkInTime,
        };
        const nextList =
          existingIdx >= 0
            ? prev.staffAttendance.map((r, idx) => (idx === existingIdx ? rec : r))
            : [rec, ...prev.staffAttendance];
        return {
          ...prev,
          staffAttendance: nextList,
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'staff-attendance',
              existingIdx >= 0 ? 'EDIT' : 'CREATE',
              staffId,
              `${staffMember.name} marked ${status} (${date})`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const submitLeaveRequest = useCallback(
    (req: Omit<LeaveRequest, 'id' | 'status'>, actor: ActorMeta) => {
      const created: LeaveRequest = {
        ...req,
        id: `LVR-${Date.now().toString().slice(-4)}`,
        status: 'Pending',
      };
      commit((prev) => ({
        ...prev,
        leaveRequests: [created, ...prev.leaveRequests],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'leaves', 'CREATE', created.id, `Leave request by ${created.applicantName}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const decideLeaveRequest = useCallback(
    (id: string, decision: 'Approved' | 'Rejected', actor: ActorMeta) => {
      commit((prev) => {
        const target = prev.leaveRequests.find((l) => l.id === id);
        if (!target) return prev;
        return {
          ...prev,
          leaveRequests: prev.leaveRequests.map((l) =>
            l.id === id ? { ...l, status: decision, reviewedBy: actor.actorName } : l
          ),
          auditLogs: [
            makeAudit(actor.actorName, actor.actorRole, 'leaves', 'APPROVE', id, decision, target.status),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const addHifzRecord = useCallback(
    (rec: Omit<HifzDailyRecord, 'id'>, actor: ActorMeta) => {
      const created: HifzDailyRecord = {
        ...rec,
        id: `HFZ-${Date.now().toString().slice(-4)}`,
      };
      commit((prev) => ({
        ...prev,
        hifzRecords: [created, ...prev.hifzRecords],
        students: prev.students.map((st) =>
          st.id === rec.studentId
            ? { ...st, hifzParaProgress: `Para ${rec.currentPara} of 30` }
            : st
        ),
        auditLogs: [
          makeAudit(
            actor.actorName,
            actor.actorRole,
            'hifz',
            'CREATE',
            created.id,
            `${rec.studentName}: Para ${rec.currentPara} (${rec.quality})`
          ),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addExamSchedule = useCallback(
    (exam: ExamSchedule, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        exams: [{ ...exam, workflowState: 'Draft' }, ...prev.exams],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'examinations', 'CREATE', exam.id, `Scheduled ${exam.examName}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const advanceExamWorkflow = useCallback(
    (examId: string, nextState: NonNullable<ExamSchedule['workflowState']>, actor: ActorMeta) => {
      commit((prev) => {
        const target = prev.exams.find((e) => e.id === examId);
        if (!target) return prev;
        return {
          ...prev,
          exams: prev.exams.map((e) =>
            e.id === examId
              ? {
                  ...e,
                  workflowState: nextState,
                  status: nextState === 'Published' ? 'Completed' : e.status,
                }
              : e
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'examinations',
              nextState === 'Published' ? 'PUBLISH' : 'APPROVE',
              examId,
              nextState,
              target.workflowState
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const enterStudentMark = useCallback(
    (
      studentId: string,
      mark: Omit<StudentResultRecord, 'grade' | 'taqdir'>,
      actor: ActorMeta
    ) => {
      commit((prev) => {
        const pct = Math.round((mark.marksObtained / Math.max(1, mark.totalMarks)) * 100);
        const matchedRule =
          prev.gradeRules.find((r) => pct >= r.minPercent && pct <= r.maxPercent) ??
          prev.gradeRules[prev.gradeRules.length - 1];

        const finalRecord: StudentResultRecord = {
          ...mark,
          grade: matchedRule?.grade ?? 'B',
          taqdir: matchedRule?.taqdir ?? 'Jayyid',
          approvalStatus: mark.approvalStatus ?? 'Submitted',
        };

        return {
          ...prev,
          students: prev.students.map((st) => {
            if (st.id !== studentId) return st;
            const idx = st.results.findIndex(
              (r) => r.term === mark.term && r.subject === mark.subject
            );
            const nextResults =
              idx >= 0
                ? st.results.map((r, i) => (i === idx ? finalRecord : r))
                : [finalRecord, ...st.results];
            return { ...st, results: nextResults };
          }),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'examinations',
              'EDIT',
              studentId,
              `${mark.subject} (${mark.term}): ${mark.marksObtained}/${mark.totalMarks} (${finalRecord.grade})`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const addLmsMaterial = useCallback(
    (mat: Omit<LmsMaterial, 'id'>, actor: ActorMeta) => {
      const created: LmsMaterial = {
        ...mat,
        id: `MAT-${Date.now().toString().slice(-4)}`,
        status: mat.status || 'Published',
        academicYear: mat.academicYear || '2025–2026 (1446–1447 AH)',
      };
      commit((prev) => ({
        ...prev,
        lmsMaterials: [created, ...prev.lmsMaterials],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'CREATE', created.id, `${created.status} material ${created.title}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const updateLmsMaterial = useCallback(
    (id: string, patch: Partial<LmsMaterial>, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        lmsMaterials: prev.lmsMaterials.map((m) =>
          m.id === id ? { ...m, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : m
        ),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'EDIT', id, `Updated material (${patch.status || 'metadata'})`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const deleteLmsMaterial = useCallback(
    (id: string, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        lmsMaterials: prev.lmsMaterials.filter((m) => m.id !== id),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'DELETE', id, `Removed course material ${id}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addLmsLesson = useCallback(
    (lesson: Omit<LmsLesson, 'id'>, actor: ActorMeta) => {
      const created: LmsLesson = {
        ...lesson,
        id: `LES-${Date.now().toString().slice(-4)}`,
        academicYear: lesson.academicYear || '2025–2026 (1446–1447 AH)',
        updatedAt: lesson.updatedAt || new Date().toISOString().slice(0, 10),
      };
      commit((prev) => ({
        ...prev,
        lmsLessons: [created, ...prev.lmsLessons],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'CREATE', created.id, `Created lesson ${created.title}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const updateLmsLesson = useCallback(
    (id: string, patch: Partial<LmsLesson>, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        lmsLessons: prev.lmsLessons.map((l) =>
          l.id === id ? { ...l, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : l
        ),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'EDIT', id, `Updated lesson (${patch.status || 'details'})`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const deleteLmsLesson = useCallback(
    (id: string, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        lmsLessons: prev.lmsLessons.filter((l) => l.id !== id),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'DELETE', id, `Removed lesson ${id}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addLmsAssignment = useCallback(
    (asg: Omit<LmsAssignment, 'id'>, actor: ActorMeta) => {
      const created: LmsAssignment = {
        ...asg,
        id: `ASG-${Date.now().toString().slice(-4)}`,
        academicYear: asg.academicYear || '2025–2026 (1446–1447 AH)',
        maxMarks: asg.maxMarks ?? 100,
      };
      commit((prev) => ({
        ...prev,
        lmsAssignments: [created, ...prev.lmsAssignments],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'CREATE', created.id, `Created assignment ${created.title}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const updateLmsAssignment = useCallback(
    (id: string, patch: Partial<LmsAssignment>, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        lmsAssignments: prev.lmsAssignments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'EDIT', id, `Updated assignment (${patch.status || 'details'})`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const deleteLmsAssignment = useCallback(
    (id: string, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        lmsAssignments: prev.lmsAssignments.filter((a) => a.id !== id),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'DELETE', id, `Removed assignment ${id}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const submitLmsAssignment = useCallback(
    (sub: Omit<LmsSubmission, 'id' | 'status'>, actor: ActorMeta) => {
      const stamp = nowStamp();
      const created: LmsSubmission = {
        ...sub,
        id: `SUB-${Date.now().toString().slice(-4)}`,
        history: [
          ...(sub.history ?? []),
          {
            timestamp: stamp,
            action: 'Submitted assignment work',
            actor: sub.studentName,
            note: sub.attachmentName ? `Attached ${sub.attachmentName}` : undefined,
          },
        ],
        status: 'Submitted',
      };
      commit((prev) => ({
        ...prev,
        lmsSubmissions: [created, ...prev.lmsSubmissions],
        lmsAssignments: prev.lmsAssignments.map((a) =>
          a.id === sub.assignmentId ? { ...a, submittedCount: a.submittedCount + 1 } : a
        ),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'CREATE', created.id, `Assignment submitted by ${sub.studentName}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const evaluateLmsSubmission = useCallback(
    (subId: string, marks: number, feedback: string, actor: ActorMeta) => {
      const stamp = nowStamp();
      const today = new Date().toISOString().slice(0, 10);
      commit((prev) => ({
        ...prev,
        lmsSubmissions: prev.lmsSubmissions.map((s) => {
          if (s.id !== subId) return s;
          const assignment = prev.lmsAssignments.find((a) => a.id === s.assignmentId);
          const maxMarks = assignment?.maxMarks ?? 100;
          return {
            ...s,
            marks,
            feedback,
            evaluatedAt: today,
            evaluatedBy: actor.actorName,
            history: [
              ...(s.history ?? []),
              {
                timestamp: stamp,
                action: `Graded ${marks}/${maxMarks}`,
                actor: actor.actorName,
                marks,
                note: feedback,
              },
            ],
            status: 'Evaluated',
          };
        }),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'lms', 'EDIT', subId, `Evaluated submission: ${marks}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const toggleStaffPayrollStatus = useCallback(
    (id: string, actor: ActorMeta) => {
      commit((prev) => {
        const target = prev.staff.find((s) => s.id === id);
        if (!target) return prev;
        const nextStatus = target.payrollStatus === 'Pending' ? 'Paid' : 'Pending';
        return {
          ...prev,
          staff: prev.staff.map((s) => (s.id === id ? { ...s, payrollStatus: nextStatus } : s)),
          auditLogs: [
            makeAudit(actor.actorName, actor.actorRole, 'hr', 'EDIT', id, nextStatus, target.payrollStatus),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const markStaffPaid = useCallback(
    (id: string, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, payrollStatus: 'Paid' } : s)),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'hr', 'POST', id, 'Salary Voucher Paid'),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addStaffMember = useCallback(
    (member: Omit<StaffMember, 'id'>, actor: ActorMeta) => {
      const created: StaffMember = {
        ...member,
        id: `STF-${101 + getErpSnapshot().staff.length}`,
      };
      commit((prev) => ({
        ...prev,
        staff: [created, ...prev.staff],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'hr', 'CREATE', created.id, `Added staff ${created.name}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const allocateHostelBed = useCallback(
    (bedId: string, studentId: string, mealPlan: string, actor: ActorMeta) => {
      const current = getErpSnapshot();
      const targetBed = current.hostelBeds.find((b) => b.id === bedId);
      const student = current.students.find((s) => s.id === studentId);
      if (!targetBed || !student) return { ok: false, error: 'Bed or student record not found.' };
      if (targetBed.status === 'Occupied' && targetBed.studentId !== studentId) {
        return {
          ok: false,
          error: `Bed ${targetBed.roomNo} (${targetBed.bedLabel}) is already occupied by ${targetBed.studentName}.`,
        };
      }
      if (targetBed.status === 'Maintenance') {
        return { ok: false, error: 'Cannot allocate a bed under maintenance.' };
      }

      commit((prev) => {
        const nextBeds = prev.hostelBeds.map((b) => {
          if (b.id === bedId) {
            return {
              ...b,
              studentId: student.id,
              studentName: student.name,
              status: 'Occupied' as const,
            };
          }
          if (b.studentId === student.id && b.id !== bedId) {
            return { ...b, studentId: undefined, studentName: undefined, status: 'Vacant' as const };
          }
          return b;
        });

        const nextRooms = prev.hostelRooms.map((r) => {
          const roomOccupied = nextBeds.filter((b) => b.roomNo === r.roomNo && b.status === 'Occupied').length;
          const totalTrackedBeds = nextBeds.filter((b) => b.roomNo === r.roomNo).length;
          return {
            ...r,
            occupied: totalTrackedBeds > 0 ? roomOccupied : r.occupied,
          };
        });

        const nextStudents = prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                hostelResident: true,
                hostelBlock: targetBed.block,
                hostelRoom: targetBed.roomNo,
                hostelBed: targetBed.bedLabel,
                mealPlan,
                wardenName: 'Ustadh Belal Hossain',
                history: [
                  {
                    id: `HIST-${Date.now()}`,
                    date: new Date().toISOString().slice(0, 10),
                    type: 'Hostel' as const,
                    title: `Allocated ${targetBed.roomNo} · ${targetBed.bedLabel}`,
                    detail: `${targetBed.block} (${mealPlan})`,
                    actor: actor.actorName,
                  },
                  ...(s.history ?? []),
                ],
              }
            : s
        );

        return {
          ...prev,
          hostelBeds: nextBeds,
          hostelRooms: nextRooms,
          students: nextStudents,
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'hostel',
              'EDIT',
              bedId,
              `Allocated ${student.name} to ${targetBed.roomNo} ${targetBed.bedLabel}`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });

      return { ok: true };
    },
    [commit]
  );

  const vacateHostelBed = useCallback(
    (bedId: string, actor: ActorMeta) => {
      commit((prev) => {
        const bed = prev.hostelBeds.find((b) => b.id === bedId);
        if (!bed) return prev;
        const nextBeds = prev.hostelBeds.map((b) =>
          b.id === bedId ? { ...b, studentId: undefined, studentName: undefined, status: 'Vacant' as const } : b
        );
        return {
          ...prev,
          hostelBeds: nextBeds,
          students: prev.students.map((s) =>
            s.id === bed.studentId
              ? { ...s, hostelResident: false, hostelBlock: undefined, hostelRoom: undefined, hostelBed: undefined }
              : s
          ),
          auditLogs: [
            makeAudit(actor.actorName, actor.actorRole, 'hostel', 'EDIT', bedId, `Vacated ${bed.roomNo} ${bed.bedLabel}`),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const addHostelComplaint = useCallback(
    (comp: Omit<HostelComplaint, 'id' | 'status'>, actor: ActorMeta) => {
      const created: HostelComplaint = {
        ...comp,
        id: `CMP-${Date.now().toString().slice(-4)}`,
        status: 'Pending',
      };
      commit((prev) => ({
        ...prev,
        hostelComplaints: [created, ...prev.hostelComplaints],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'hostel', 'CREATE', created.id, `Complaint logged for Room ${created.roomNo}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const resolveHostelComplaint = useCallback(
    (id: string, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        hostelComplaints: prev.hostelComplaints.map((c) =>
          c.id === id ? { ...c, status: 'Resolved' } : c
        ),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'hostel', 'EDIT', id, 'Complaint Resolved'),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const adjustInventoryQty = useCallback(
    (sku: string, delta: number, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        inventory: prev.inventory.map((item) => {
          if (item.sku !== sku) return item;
          const nextQty = Math.max(0, item.quantity + delta);
          return {
            ...item,
            quantity: nextQty,
            status: nextQty <= item.reorderLevel ? 'Low Stock' : 'In Stock',
          };
        }),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'inventory', 'EDIT', sku, `Adjusted stock by ${delta > 0 ? `+${delta}` : delta}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addPurchaseRequest = useCallback(
    (req: Omit<PurchaseRequest, 'id' | 'status'>, actor: ActorMeta) => {
      const created: PurchaseRequest = {
        ...req,
        id: `PR-2026-0${getErpSnapshot().purchaseRequests.length + 1}`,
        status: 'Pending',
      };
      commit((prev) => ({
        ...prev,
        purchaseRequests: [created, ...prev.purchaseRequests],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'inventory', 'CREATE', created.id, `Purchase request: ${created.itemName}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const advancePurchaseRequest = useCallback(
    (id: string, status: PurchaseRequest['status'], actor: ActorMeta) => {
      commit((prev) => {
        const req = prev.purchaseRequests.find((p) => p.id === id);
        if (!req) return prev;
        const nextInv =
          status === 'Received' && req.sku
            ? prev.inventory.map((i) =>
                i.sku === req.sku
                  ? {
                      ...i,
                      quantity: i.quantity + req.quantity,
                      status: (i.quantity + req.quantity <= i.reorderLevel ? 'Low Stock' : 'In Stock') as InventoryItem['status'],
                    }
                  : i
              )
            : prev.inventory;
        return {
          ...prev,
          inventory: nextInv,
          purchaseRequests: prev.purchaseRequests.map((p) =>
            p.id === id ? { ...p, status } : p
          ),
          auditLogs: [
            makeAudit(actor.actorName, actor.actorRole, 'inventory', 'APPROVE', id, status, req.status),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const issueLibraryBook = useCallback(
    (bookId: string, studentId: string, dueDate: string, actor: ActorMeta) => {
      const current = getErpSnapshot();
      const book = current.libraryBooks.find((b) => b.id === bookId);
      const student = current.students.find((s) => s.id === studentId);
      if (!book || !student) return { ok: false, error: 'Book or student not found.' };
      if (book.availableCopies <= 0) {
        return { ok: false, error: `No copies of "${book.title}" are currently available on shelf.` };
      }

      const issue: LibraryIssue = {
        id: `ISS-${Date.now().toString().slice(-4)}`,
        bookId: book.id,
        bookTitle: book.title,
        studentId: student.id,
        studentName: student.name,
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate,
        fineAmount: 0,
        status: 'Issued',
      };

      commit((prev) => ({
        ...prev,
        libraryBooks: prev.libraryBooks.map((b) =>
          b.id === bookId ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
        ),
        libraryIssues: [issue, ...prev.libraryIssues],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'library', 'CREATE', issue.id, `Issued "${book.title}" to ${student.name}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
      return { ok: true };
    },
    [commit]
  );

  const returnLibraryBook = useCallback(
    (issueId: string, actor: ActorMeta) => {
      commit((prev) => {
        const issue = prev.libraryIssues.find((i) => i.id === issueId);
        if (!issue || issue.status === 'Returned') return prev;
        return {
          ...prev,
          libraryIssues: prev.libraryIssues.map((i) =>
            i.id === issueId
              ? { ...i, status: 'Returned', returnDate: new Date().toISOString().slice(0, 10) }
              : i
          ),
          libraryBooks: prev.libraryBooks.map((b) =>
            b.id === issue.bookId
              ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) }
              : b
          ),
          auditLogs: [
            makeAudit(actor.actorName, actor.actorRole, 'library', 'EDIT', issueId, `Returned "${issue.bookTitle}"`),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const addLibraryBook = useCallback(
    (book: Omit<LibraryBook, 'id'>, actor: ActorMeta) => {
      const created: LibraryBook = {
        ...book,
        id: `LIB-${101 + getErpSnapshot().libraryBooks.length}`,
      };
      commit((prev) => ({
        ...prev,
        libraryBooks: [created, ...prev.libraryBooks],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'library', 'CREATE', created.id, `Cataloged "${created.title}"`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const requestLibraryAction = useCallback(
    (req: Omit<LibraryRequest, 'id' | 'status' | 'requestedDate'>, actor: ActorMeta) => {
      const current = getErpSnapshot();
      const duplicate = current.libraryRequests.find(
        (r) =>
          r.studentId === req.studentId &&
          r.bookId === req.bookId &&
          r.requestType === req.requestType &&
          r.status === 'Pending'
      );
      if (duplicate) {
        return {
          ok: false,
          error: `A pending ${req.requestType.toLowerCase()} request for "${req.bookTitle}" already exists.`,
        };
      }
      const created: LibraryRequest = {
        ...req,
        id: `LRQ-${Date.now().toString().slice(-4)}`,
        requestedDate: new Date().toISOString().slice(0, 10),
        status: 'Pending',
      };
      commit((prev) => ({
        ...prev,
        libraryRequests: [created, ...prev.libraryRequests],
        auditLogs: [
          makeAudit(
            actor.actorName,
            actor.actorRole,
            'library',
            'CREATE',
            created.id,
            `${created.requestType} request for "${created.bookTitle}" by ${created.studentName}`
          ),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
      return { ok: true };
    },
    [commit]
  );

  const decideLibraryRequest = useCallback(
    (requestId: string, decision: 'Approved' | 'Rejected', actor: ActorMeta) => {
      const current = getErpSnapshot();
      const target = current.libraryRequests.find((r) => r.id === requestId);
      if (!target || target.status !== 'Pending') {
        return { ok: false, error: 'Library request not found or already processed.' };
      }

      if (decision === 'Rejected') {
        commit((prev) => ({
          ...prev,
          libraryRequests: prev.libraryRequests.map((r) =>
            r.id === requestId ? { ...r, status: 'Rejected', handledBy: actor.actorName } : r
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'library',
              'REJECT',
              requestId,
              `Rejected ${target.requestType} request for "${target.bookTitle}"`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        }));
        return { ok: true };
      }

      if (target.requestType === 'Borrow') {
        const book = current.libraryBooks.find((b) => b.id === target.bookId);
        if (!book || book.availableCopies <= 0) {
          return { ok: false, error: `No copies of "${target.bookTitle}" currently available.` };
        }
        const today = new Date();
        const due = new Date(today.getTime() + 14 * 86400000).toISOString().slice(0, 10);
        const issue: LibraryIssue = {
          id: `ISS-${Date.now().toString().slice(-4)}`,
          bookId: book.id,
          bookTitle: book.title,
          studentId: target.studentId,
          studentName: target.studentName,
          issueDate: today.toISOString().slice(0, 10),
          dueDate: due,
          fineAmount: 0,
          status: 'Issued',
        };
        commit((prev) => ({
          ...prev,
          libraryBooks: prev.libraryBooks.map((b) =>
            b.id === book.id ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
          ),
          libraryIssues: [issue, ...prev.libraryIssues],
          libraryRequests: prev.libraryRequests.map((r) =>
            r.id === requestId ? { ...r, status: 'Approved', handledBy: actor.actorName } : r
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'library',
              'APPROVE',
              requestId,
              `Approved borrow & issued "${book.title}" to ${target.studentName}`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        }));
        return { ok: true };
      } else {
        const issue = current.libraryIssues.find(
          (i) =>
            (target.issueId && i.id === target.issueId) ||
            (i.bookId === target.bookId && i.studentId === target.studentId && i.status !== 'Returned')
        );
        const baseDate = issue ? new Date(issue.dueDate) : new Date();
        const nextDue = new Date((Number.isNaN(baseDate.getTime()) ? Date.now() : baseDate.getTime()) + 7 * 86400000)
          .toISOString()
          .slice(0, 10);
        commit((prev) => ({
          ...prev,
          libraryIssues: prev.libraryIssues.map((i) =>
            issue && i.id === issue.id ? { ...i, dueDate: nextDue, status: 'Issued' } : i
          ),
          libraryRequests: prev.libraryRequests.map((r) =>
            r.id === requestId ? { ...r, status: 'Approved', handledBy: actor.actorName } : r
          ),
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'library',
              'APPROVE',
              requestId,
              `Approved 7-day renewal for "${target.bookTitle}" (new due: ${nextDue})`
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        }));
        return { ok: true };
      }
    },
    [commit]
  );

  const addStudentAffair = useCallback(
    (rec: Omit<StudentAffairRecord, 'id'>, actor: ActorMeta) => {
      const created: StudentAffairRecord = {
        ...rec,
        id: `AFR-${Date.now().toString().slice(-4)}`,
      };
      commit((prev) => ({
        ...prev,
        studentAffairs: [created, ...prev.studentAffairs],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'affairs', 'CREATE', created.id, `${rec.type}: ${rec.studentName}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const resolveStudentAffair = useCallback(
    (id: string, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        studentAffairs: prev.studentAffairs.map((a) =>
          a.id === id ? { ...a, status: 'Resolved' } : a
        ),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'affairs', 'EDIT', id, 'Marked Resolved'),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addAdminTask = useCallback(
    (task: Omit<AdminTask, 'id'>, actor: ActorMeta) => {
      const created: AdminTask = { ...task, id: `TSK-${Date.now().toString().slice(-4)}` };
      commit((prev) => ({
        ...prev,
        tasks: [created, ...prev.tasks],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'tasks', 'CREATE', created.id, `Assigned task: ${created.title}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const updateAdminTaskStatus = useCallback(
    (id: string, status: AdminTask['status'], actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'tasks', 'EDIT', id, `Task status: ${status}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addMeetingRecord = useCallback(
    (mtg: Omit<MeetingRecord, 'id'>, actor: ActorMeta) => {
      const created: MeetingRecord = { ...mtg, id: `MTG-${Date.now().toString().slice(-4)}` };
      commit((prev) => ({
        ...prev,
        meetings: [created, ...prev.meetings],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'tasks', 'CREATE', created.id, `Logged meeting: ${created.title}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const sendCommunication = useCallback(
    (msg: Omit<CommunicationMessage, 'id' | 'deliveryStatus'>, actor: ActorMeta) => {
      const created: CommunicationMessage = {
        ...msg,
        id: `MSG-${Date.now().toString().slice(-4)}`,
        deliveryStatus: 'Delivered',
      };
      commit((prev) => ({
        ...prev,
        communications: [created, ...prev.communications],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'communication', 'PUBLISH', created.id, `${created.channel} sent to ${created.audience}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const addNotice = useCallback(
    (notice: NoticeItem, actor: ActorMeta) => {
      commit((prev) => ({
        ...prev,
        notices: [notice, ...prev.notices],
        auditLogs: [
          makeAudit(actor.actorName, actor.actorRole, 'notices', 'PUBLISH', notice.id, `Published notice: ${notice.titleEnglish}`),
          ...prev.auditLogs,
        ].slice(0, 120),
      }));
    },
    [commit]
  );

  const toggleFinancialPeriodLock = useCallback(
    (actor: ActorMeta) => {
      commit((prev) => {
        const nextLock = !prev.financialPeriodClosed;
        return {
          ...prev,
          financialPeriodClosed: nextLock,
          auditLogs: [
            makeAudit(
              actor.actorName,
              actor.actorRole,
              'settings',
              'APPROVE',
              'FIN-PERIOD-2026',
              nextLock ? 'Financial Period Closed & Locked' : 'Financial Period Reopened'
            ),
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const resetErpDefaults = useCallback(() => {
    persistErp(DEFAULT_ERP_STATE);
  }, []);

  const value = useMemo<ErpContextValue>(
    () => ({
      state,
      appendAudit,
      addStudent,
      updateStudentStatus,
      promoteStudent,
      addGuardian,
      addAdmission,
      updateAdmissionStatus,
      updateAdmissionRecord,
      recordAdmissionAssessment,
      bulkUpdateAdmissions,
      updateSeatCapacity,
      addSeatCapacity,
      enrollOnlineApplicant,
      enrollInternalApplicant,
      addSubject,
      addRoutineSlot,
      saveStudentAttendanceBatch,
      saveStaffAttendance,
      submitLeaveRequest,
      decideLeaveRequest,
      addHifzRecord,
      addExamSchedule,
      advanceExamWorkflow,
      enterStudentMark,
      addLmsMaterial,
      updateLmsMaterial,
      deleteLmsMaterial,
      addLmsLesson,
      updateLmsLesson,
      deleteLmsLesson,
      addLmsAssignment,
      updateLmsAssignment,
      deleteLmsAssignment,
      submitLmsAssignment,
      evaluateLmsSubmission,
      toggleStaffPayrollStatus,
      markStaffPaid,
      addStaffMember,
      allocateHostelBed,
      vacateHostelBed,
      addHostelComplaint,
      resolveHostelComplaint,
      adjustInventoryQty,
      addPurchaseRequest,
      advancePurchaseRequest,
      issueLibraryBook,
      returnLibraryBook,
      addLibraryBook,
      requestLibraryAction,
      decideLibraryRequest,
      addStudentAffair,
      resolveStudentAffair,
      addAdminTask,
      updateAdminTaskStatus,
      addMeetingRecord,
      sendCommunication,
      addNotice,
      toggleFinancialPeriodLock,
      updateStudentAvatar,
      resetErpDefaults,
    }),
    [
      state,
      appendAudit,
      addStudent,
      updateStudentStatus,
      promoteStudent,
      addGuardian,
      addAdmission,
      updateAdmissionStatus,
      updateAdmissionRecord,
      recordAdmissionAssessment,
      bulkUpdateAdmissions,
      updateSeatCapacity,
      addSeatCapacity,
      enrollOnlineApplicant,
      enrollInternalApplicant,
      addSubject,
      addRoutineSlot,
      saveStudentAttendanceBatch,
      saveStaffAttendance,
      submitLeaveRequest,
      decideLeaveRequest,
      addHifzRecord,
      addExamSchedule,
      advanceExamWorkflow,
      enterStudentMark,
      addLmsMaterial,
      updateLmsMaterial,
      deleteLmsMaterial,
      addLmsLesson,
      updateLmsLesson,
      deleteLmsLesson,
      addLmsAssignment,
      updateLmsAssignment,
      deleteLmsAssignment,
      submitLmsAssignment,
      evaluateLmsSubmission,
      toggleStaffPayrollStatus,
      markStaffPaid,
      addStaffMember,
      allocateHostelBed,
      vacateHostelBed,
      addHostelComplaint,
      resolveHostelComplaint,
      adjustInventoryQty,
      addPurchaseRequest,
      advancePurchaseRequest,
      issueLibraryBook,
      returnLibraryBook,
      addLibraryBook,
      requestLibraryAction,
      decideLibraryRequest,
      addStudentAffair,
      resolveStudentAffair,
      addAdminTask,
      updateAdminTaskStatus,
      addMeetingRecord,
      sendCommunication,
      addNotice,
      toggleFinancialPeriodLock,
      updateStudentAvatar,
      resetErpDefaults,
    ]
  );

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>;
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}
