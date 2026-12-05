export type PortalId = 'admin' | 'teacher' | 'student' | 'guardian';

export type UserRole =
  | 'Super Admin'
  | 'Principal'
  | 'Admin Officer'
  | 'Academic Coordinator'
  | 'Department Head'
  | 'Teacher'
  | 'Accounts Officer'
  | 'HR Officer'
  | 'Hostel Manager'
  | 'Librarian'
  | 'Inventory Officer'
  | 'CMS Officer'
  | 'Student'
  | 'Guardian';

export type PermissionAction =
  | 'VIEW'
  | 'CREATE'
  | 'EDIT'
  | 'DELETE'
  | 'APPROVE'
  | 'POST'
  | 'EXPORT'
  | 'PUBLISH';

export type ModuleId =
  | 'dashboard'
  | 'student-profile'
  | 'students'
  | 'admissions'
  | 'guardians'
  | 'academics'
  | 'lms'
  | 'examinations'
  | 'hifz'
  | 'attendance'
  | 'staff-attendance'
  | 'leaves'
  | 'student-fees'
  | 'finance'
  | 'hr'
  | 'hostel'
  | 'inventory'
  | 'library'
  | 'affairs'
  | 'tasks'
  | 'notices'
  | 'communication'
  | 'website-cms'
  | 'reports'
  | 'settings';

export type EducationStream =
  | 'General Education'
  | 'Deeniyat'
  | 'Hifz'
  | 'Nazera'
  | 'Kitab / Qawmi'
  | 'Arabic Language'
  | 'Other Programs';

export type EnrollmentStatus = 'Active' | 'Pending' | 'Approved' | 'Inactive' | 'Graduated';

export interface StudentAttendanceLog {
  date: string;
  status: 'Present' | 'Absent' | 'Late' | 'Leave' | 'Excused';
  remarks: string;
  recordedBy?: string;
}

export interface StudentResultRecord {
  term: string;
  subject: string;
  subjectArabic?: string;
  writtenMarks?: number;
  oralMarks?: number;
  marksObtained: number;
  totalMarks: number;
  grade: string;
  taqdir?: string;
  approvalStatus?: 'Draft' | 'Submitted' | 'Verified' | 'Approved' | 'Published';
}

export interface StudentFeeRecord {
  invoiceNo: string;
  month: string;
  description: string;
  amount: number;
  paid: number;
  status: 'Paid' | 'Pending' | 'Partial' | 'Overdue';
  date: string;
}

export interface StudentDocument {
  title: string;
  type: string;
  uploadedAt: string;
  verified: boolean;
}

export interface StudentLifecycleEvent {
  id: string;
  date: string;
  type: 'Admission' | 'Enrollment' | 'Promotion' | 'Transfer' | 'Status Change' | 'Hostel';
  title: string;
  detail: string;
  actor: string;
}

export interface Student {
  id: string;
  name: string;
  nameBengali: string;
  nameArabic: string;
  avatarUrl?: string;
  password?: string;
  stream: EducationStream;
  classLevel: string;
  section: string;
  campus: string;
  academicSession?: string;
  guardianId?: string;
  guardianName: string;
  guardianPhone: string;
  guardianRelation: string;
  emergencyPhone?: string;
  status: EnrollmentStatus;
  admissionDate: string;
  dateOfBirth: string;
  bloodGroup: string;
  address: string;
  rollNo: string;
  classTeacher: string;
  hifzParaProgress?: string;
  attendanceRate: number;
  feeBalance: number;
  hostelResident: boolean;
  hostelBlock?: string;
  hostelRoom?: string;
  hostelBed?: string;
  mealPlan?: string;
  wardenName?: string;
  attendanceLogs: StudentAttendanceLog[];
  results: StudentResultRecord[];
  feeHistory: StudentFeeRecord[];
  documents: StudentDocument[];
  history?: StudentLifecycleEvent[];
}

export interface GuardianRecord {
  id: string;
  name: string;
  nameBengali: string;
  relation: string;
  phone: string;
  email: string;
  nidNumber: string;
  occupation: string;
  address: string;
  studentIds: string[];
}

export type AdmissionTypeOption =
  | 'New Admission'
  | 'Transfer'
  | 'Re-Admission'
  | 'Residential Boarding'
  | 'Day Scholar';

export type ScholarshipStatusOption =
  | 'None'
  | 'Applied'
  | 'Partial Waiver'
  | 'Full Lillah Scholarship';

export interface AdmissionDocumentItem {
  id: string;
  title: string;
  type: string;
  uploadedAt: string;
  verified: boolean;
  verifiedBy?: string;
}

export interface AdmissionAssessmentRecord {
  id: string;
  date: string;
  assessor: string;
  oralScore: number;
  writtenScore: number;
  totalScore: number;
  recommendation: 'Highly Recommended' | 'Eligible' | 'Borderline' | 'Not Eligible';
  notes: string;
}

export interface AdmissionTimelineEvent {
  id: string;
  stage:
    | 'Submitted'
    | 'Documents Verified'
    | 'Assessment Completed'
    | 'Approved'
    | 'Waitlisted'
    | 'Rejected'
    | 'Enrolled'
    | 'Updated';
  timestamp: string;
  actorName: string;
  actorRole: string;
  notes?: string;
}

export interface AdmissionApplication {
  id: string;
  academicYear?: string;
  applicantName: string;
  applicantBengali: string;
  gender?: 'Male' | 'Female';
  dateOfBirth?: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  previousInstitution?: string;
  stream: EducationStream;
  targetClass: string;
  campus: string;
  admissionType?: AdmissionTypeOption;
  scholarshipStatus?: ScholarshipStatusOption;
  existingStudentId?: string;
  appliedDate: string;
  assessmentScore: number;
  documentVerified?: boolean;
  interviewNotes?: string;
  enrolledStudentId?: string;
  verifiedAt?: string;
  assessedAt?: string;
  approvedAt?: string;
  enrolledAt?: string;
  source?: 'Portal' | 'Public Web';
  duplicateResolved?: boolean;
  documents?: AdmissionDocumentItem[];
  assessmentRecords?: AdmissionAssessmentRecord[];
  timeline?: AdmissionTimelineEvent[];
  status: 'Pending' | 'Verified' | 'Approved' | 'Waitlisted' | 'Rejected';
}

export interface SeatCapacityRecord {
  id: string;
  academicYear: string;
  stream: EducationStream;
  className: string;
  campus: string;
  genderAllowed: 'Male' | 'Female' | 'Co-Ed';
  totalCapacity: number;
  reservedSeats: number;
}

export interface StreamSummary {
  name: EducationStream;
  arabicTitle: string;
  headOfStream: string;
  totalStudents: number;
  activeClasses: number;
  attendanceRate: number;
}

export interface AcademicProgram {
  id: string;
  name: string;
  stream: EducationStream;
  duration: string;
  medium: string;
  totalEnrolled: number;
  status: EnrollmentStatus;
}

export interface ClassSection {
  id: string;
  className: string;
  section: string;
  stream: EducationStream;
  campus: string;
  classTeacher: string;
  capacity: number;
  enrolled: number;
}

export interface SubjectItem {
  code: string;
  name: string;
  nameLocal: string;
  stream: EducationStream;
  classLevel: string;
  creditsOrPeriods: number;
  assignedTeacher: string;
}

export interface RoutineSlot {
  id: string;
  day: 'Saturday' | 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday';
  time: string;
  classLevel: string;
  section?: string;
  subject: string;
  teacher: string;
  room: string;
}

export type LmsResourceFormat =
  | 'PDF'
  | 'Audio'
  | 'Video'
  | 'Slides'
  | 'Document'
  | 'Reading Note'
  | 'Slide Deck';

export interface LmsMaterial {
  id: string;
  title: string;
  titleLocal?: string;
  titleBengali?: string;
  titleArabic?: string;
  stream: EducationStream;
  subject: string;
  classLevel: string;
  chapter?: string;
  academicYear?: string;
  format: LmsResourceFormat;
  uploadedBy: string;
  updatedAt: string;
  status?: 'Published' | 'Draft' | 'Archived';
  description?: string;
  fileName?: string;
  fileSize?: string;
  fileDataUrl?: string;
  externalUrl?: string;
}

export interface LmsLesson {
  id: string;
  unitNumber: number;
  title: string;
  titleBengali?: string;
  titleArabic?: string;
  stream: EducationStream;
  subject: string;
  classLevel: string;
  chapter?: string;
  instructor?: string;
  academicYear?: string;
  duration: string;
  completionRate: number;
  description?: string;
  objectives?: string[];
  attachmentName?: string;
  attachmentDataUrl?: string;
  updatedAt?: string;
  status: 'Published' | 'Draft' | 'Archived';
}

export interface LmsAssignment {
  id: string;
  title: string;
  stream: EducationStream;
  subject: string;
  classLevel: string;
  chapter?: string;
  instructor?: string;
  academicYear?: string;
  dueDate: string;
  maxMarks?: number;
  instructions?: string;
  submissionRequirements?: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  submittedCount: number;
  totalStudents: number;
  status: 'Active' | 'Closed' | 'Draft';
}

export interface LmsSubmissionHistoryItem {
  timestamp: string;
  action: string;
  actor: string;
  marks?: number;
  note?: string;
}

export interface LmsSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string;
  note: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  marks?: number;
  feedback?: string;
  evaluatedAt?: string;
  evaluatedBy?: string;
  history?: LmsSubmissionHistoryItem[];
  status: 'Submitted' | 'Evaluated';
}

export interface ExamSchedule {
  id: string;
  examName: string;
  examNameBengali: string;
  stream: EducationStream;
  startDate: string;
  endDate: string;
  rooms: string;
  status: 'Scheduled' | 'Ongoing' | 'Completed';
  workflowState?: 'Draft' | 'Submitted' | 'Verified' | 'Approved' | 'Published';
}

export interface GradeRule {
  grade: string;
  taqdir: string;
  minPercent: number;
  maxPercent: number;
  gpa: string;
}

export interface HifzDailyRecord {
  id: string;
  date: string;
  studentId: string;
  studentName: string;
  currentPara: number;
  sabaqLines: string;
  sabqiPages: string;
  manzilPara: string;
  quality: 'Mumtaz' | 'Jayyid Jiddan' | 'Jayyid' | 'Needs Revision';
  ustadhName: string;
  remarks: string;
}

export interface StaffAttendanceRecord {
  id: string;
  date: string;
  staffId: string;
  staffName: string;
  department: string;
  status: 'Present' | 'Absent' | 'Late' | 'Leave';
  checkInTime: string;
}

export interface LeaveRequest {
  id: string;
  applicantType: 'Student' | 'Staff';
  applicantId: string;
  applicantName: string;
  departmentOrClass: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reviewedBy?: string;
}

export type FinanceSectionId =
  | 'overview'
  | 'vouchers'
  | 'fees'
  | 'funds'
  | 'expenses'
  | 'ledger'
  | 'cashbank'
  | 'reports';

export type VoucherType = 'RV' | 'PV' | 'CV' | 'JV' | 'ZV' | 'FR' | 'SV';

export type FundCategory =
  | 'General Fund'
  | 'Zakat Fund'
  | 'Lillah Boarding Fund'
  | 'Sadaqah & Fitrah'
  | 'Waqf / Development';

export type PaymentMode =
  | 'Cash'
  | 'Islami Bank'
  | 'Al-Arafah Bank'
  | 'bKash'
  | 'Nagad'
  | 'Journal Adjustment';

export type VoucherStatus = 'Posted' | 'Pending' | 'Cancelled';

export interface InvoiceRecord {
  invoiceNo: string;
  studentId: string;
  studentName: string;
  stream: EducationStream;
  category: string;
  dueDate: string;
  amount: number;
  paid: number;
  status: 'Paid' | 'Pending' | 'Partial' | 'Overdue';
}

export interface PaymentTransaction {
  receiptNo: string;
  date: string;
  studentId: string;
  studentName: string;
  method: 'Cash' | 'Bank Transfer' | 'bKash' | 'Nagad';
  amount: number;
  collectedBy: string;
  status: 'Approved' | 'Pending';
}

export interface ExpenseRecord {
  voucherNo: string;
  date: string;
  category: string;
  description: string;
  payee: string;
  amount: number;
  account: string;
  status: 'Approved' | 'Pending';
}

export interface ChartOfAccount {
  code: string;
  name: string;
  nameBengali: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Income' | 'Expense';
  parentGroup: string;
  openingBalance: number;
  balance: number;
}

export interface JournalEntry {
  id: string;
  date: string;
  voucherNo: string;
  particulars: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: 'Posted' | 'Pending';
}

export interface AccountingVoucher {
  id: string;
  voucherNo: string;
  voucherType: VoucherType;
  date: string;
  fundCategory: FundCategory;
  partyName: string;
  partyRole?: string;
  referenceId?: string;
  paymentMode: PaymentMode;
  debitAccountCode: string;
  creditAccountCode: string;
  amount: number;
  narrationEn: string;
  narrationBn: string;
  preparedBy: string;
  approvedBy?: string;
  status: VoucherStatus;
  flowDirection?: 'Inflow' | 'Outflow' | 'Transfer' | 'Adjustment';
}

export interface FundSummary {
  fund: FundCategory;
  labelBengali: string;
  restricted: boolean;
  openingBalance: number;
  totalInflow: number;
  totalOutflow: number;
  availableBalance: number;
  governanceNote: string;
}

export interface TrialBalanceRow {
  code: string;
  name: string;
  type: ChartOfAccount['type'];
  parentGroup: string;
  debit: number;
  credit: number;
}

export interface GeneralLedgerRow {
  voucherId: string;
  date: string;
  voucherNo: string;
  voucherType: VoucherType;
  fundCategory: FundCategory;
  particulars: string;
  contraAccount: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export interface StaffMember {
  id: string;
  name: string;
  nameBengali: string;
  designation: string;
  department: string;
  campus: string;
  joinDate: string;
  employmentType?: 'Full-time' | 'Part-time' | 'Visiting';
  phone?: string;
  bankAccount?: string;
  basicSalary: number;
  allowances: number;
  deductions: number;
  status: EnrollmentStatus;
  payrollStatus: 'Paid' | 'Pending';
}

export interface HostelRoom {
  roomNo: string;
  block: string;
  floor: string;
  capacity: number;
  occupied: number;
  monitorName: string;
  status: 'Active' | 'Maintenance';
}

export interface HostelBed {
  id: string;
  roomNo: string;
  block: string;
  bedLabel: string;
  studentId?: string;
  studentName?: string;
  status: 'Occupied' | 'Vacant' | 'Maintenance';
}

export interface HostelComplaint {
  id: string;
  date: string;
  roomNo: string;
  reportedBy: string;
  category: 'Maintenance' | 'Dining' | 'Discipline' | 'Sanitation';
  description: string;
  status: 'Pending' | 'Resolved';
}

export interface InventoryItem {
  sku: string;
  name: string;
  category: 'Kitab & Books' | 'Hostel Kitchen' | 'Classroom Assets' | 'IT & Audio';
  quantity: number;
  unit: string;
  reorderLevel: number;
  unitCost?: number;
  location: string;
  status: 'In Stock' | 'Low Stock';
}

export interface PurchaseRequest {
  id: string;
  date: string;
  itemName: string;
  sku?: string;
  quantity: number;
  estimatedCost: number;
  supplier: string;
  requestedBy: string;
  status: 'Pending' | 'Approved' | 'Received';
}

export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: 'Hadith' | 'Fiqh' | 'Tafsir' | 'Arabic Grammar' | 'General Studies';
  totalCopies: number;
  availableCopies: number;
  shelfCode: string;
}

export interface LibraryIssue {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  fineAmount: number;
  status: 'Issued' | 'Returned' | 'Overdue';
}

export interface LibraryRequest {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  requestType: 'Borrow' | 'Renewal';
  issueId?: string;
  requestedDate: string;
  notes?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  handledBy?: string;
}

export interface StudentAffairRecord {
  id: string;
  date: string;
  studentId: string;
  studentName: string;
  type: 'Award' | 'Counseling' | 'Behavior Report' | 'Disciplinary' | 'Guardian Meeting';
  summary: string;
  recordedBy: string;
  confidential: boolean;
  status: 'Open' | 'Resolved';
}

export interface AdminTask {
  id: string;
  title: string;
  department: string;
  assignedTo: string;
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
  status: 'Pending' | 'In Progress' | 'Completed';
}

export interface MeetingRecord {
  id: string;
  date: string;
  title: string;
  chairperson: string;
  attendees: string;
  decisions: string;
  status: 'Scheduled' | 'Completed';
}

export interface CommunicationMessage {
  id: string;
  date: string;
  channel: 'SMS' | 'WhatsApp' | 'Email' | 'Portal Alert';
  audience: string;
  recipientCount: number;
  subject: string;
  message: string;
  deliveryStatus: 'Delivered' | 'Queued';
  triggeredBy: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  titleEnglish: string;
  date: string;
  audience: 'All' | 'Students & Guardians' | 'Teachers' | 'Hostel Residents';
  description: string;
  publishedBy: string;
  status: 'Active' | 'Archived';
}

export interface ActivityItem {
  id: string;
  category: 'Registration' | 'Fee Payment' | 'Attendance' | 'Examination';
  title: string;
  detail: string;
  timestamp: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId?: string;
  actorName: string;
  actorRole: UserRole;
  module: ModuleId | 'auth' | 'finance';
  action:
    | PermissionAction
    | 'LOGIN'
    | 'LOGOUT'
    | 'VERIFY'
    | 'REJECT'
    | 'WAITLIST'
    | 'ENROLL'
    | 'BULK_UPDATE';
  recordId: string;
  previousValue?: string;
  newValue: string;
  reason?: string;
}
