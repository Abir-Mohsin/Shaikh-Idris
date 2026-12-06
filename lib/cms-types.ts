import { MediaKey } from './public-media';
import { EducationStream } from './types';

export type ContentStatus = 'Draft' | 'Published' | 'Scheduled' | 'Archived';

export interface CmsHeroSlide {
  id: string;
  theme: string;
  headline: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  mediaKey: MediaKey;
  status: ContentStatus;
  updatedAt?: string;
}

export interface CmsStatistic {
  id: string;
  label: string;
  value: string;
  note: string;
}

export interface CmsProgram {
  id: string;
  slug: string;
  name: string;
  arabicTitle: string;
  shortDescription: string;
  fullDescription: string;
  duration: string;
  medium: string;
  eligibility: string;
  schedule: string;
  mediaKey: MediaKey;
  status: ContentStatus;
  updatedAt?: string;
}

export interface CmsLeader {
  id: string;
  name: string;
  nameBengali: string;
  designation: string;
  qualifications: string;
  shortMessage: string;
  fullMessage: string;
  mediaKey: MediaKey;
  photoUrl?: string;
}

export interface CmsTeacherProfile {
  id: string;
  name: string;
  nameBengali: string;
  designation: string;
  department: EducationStream | 'Administration';
  campus: string;
  qualification: string;
  mediaKey?: MediaKey;
  photoUrl?: string;
  experience?: string;
  specialization?: string;
  subjects?: string[];
  bio?: string;
  officeHours?: string;
  email?: string;
}

export interface CmsNotice {
  id: string;
  title: string;
  titleEnglish: string;
  date: string;
  category: 'Important' | 'Academic' | 'Admission' | 'General';
  audience: string;
  description: string;
  pdfAttachment?: string;
  status: ContentStatus;
  updatedAt?: string;
}

export interface CmsFacility {
  id: string;
  title: string;
  category:
    | 'Classrooms'
    | 'Library'
    | 'Computer Lab'
    | 'Student Accommodation'
    | 'Dining Facilities'
    | 'Prayer Facilities';
  description: string;
  capacityNote: string;
  mediaKey: MediaKey;
  status: ContentStatus;
  updatedAt?: string;
}

export interface CmsEvent {
  id: string;
  title: string;
  category:
    | 'Seminars'
    | 'Workshops'
    | 'Teacher Training'
    | 'Student Activities'
    | 'Academic Competitions'
    | 'Institutional Events';
  date: string;
  venue: string;
  shortDescription: string;
  fullDetails: string;
  mediaKey: MediaKey;
  status: ContentStatus;
  updatedAt?: string;
}

export interface CmsGalleryItem {
  id: string;
  title: string;
  category:
    | 'Campus'
    | 'Academic Activities'
    | 'Events'
    | 'Students'
    | 'Training & Workshops';
  type: 'photo' | 'video';
  mediaKey: MediaKey;
  duration?: string;
  date: string;
  status: ContentStatus;
  updatedAt?: string;
}

export interface CmsDownloadItem {
  id: string;
  title: string;
  category:
    | 'Prospectus'
    | 'Admission Forms'
    | 'Academic Calendar'
    | 'Public Notices'
    | 'Syllabus'
    | 'Approved Documents';
  programSlug?: string;
  fileName: string;
  fileSize: string;
  updatedAt: string;
  summary: string;
  pdfDataUrl?: string;
  syllabusTopics?: string[];
  status: ContentStatus;
}

export interface CmsCalendarItem {
  id: string;
  dateRange: string;
  hijriReference: string;
  eventTitle: string;
  eventTitleBengali: string;
  category: 'Term' | 'Examination' | 'Admission' | 'Holiday';
}

export interface CmsFaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface PublicExamResult {
  studentId: string;
  examSession: string;
  program: string;
  classLevel: string;
  totalMarks: number;
  maxMarks: number;
  grade: string;
  taqdir: string;
  resultStatus: 'Passed' | 'Distinction';
  published: boolean;
}

export type AdminRole =
  | 'Principal (Mudir)'
  | 'Academic Coordinator'
  | 'Communications & CMS Officer';

export interface PublicContactInquiry {
  id: string;
  submittedAt: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Resolved';
  adminNote?: string;
}

export interface CmsAuditEntry {
  id: string;
  actor: string;
  action: string;
  section: string;
  timestamp: string;
}

export interface PublicAdmissionSubmission {
  referenceNo: string;
  submittedAt: string;
  studentName: string;
  studentNameBengali: string;
  dateOfBirth: string;
  program: string;
  campus: string;
  residentialType: 'Day Scholar' | 'Full Boarding';
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  previousInstitution: string;
  documentName: string;
  status: 'Pending' | 'Approved' | 'Waitlisted';
  enrolledStudentId?: string;
}

export interface CmsResidentialRoutineSlot {
  id: string;
  time: string;
  activity: string;
}

export interface CmsResidentialConfig {
  routine: CmsResidentialRoutineSlot[];
  supervisionParagraph1: string;
  supervisionParagraph2: string;
}

export interface CmsSiteData {
  cmsVersion?: number;
  activeAdminActor: AdminRole;
  heroSlides: CmsHeroSlide[];
  statistics: CmsStatistic[];
  about: {
    overview: string;
    philosophy: string;
    mission: string;
    vision: string;
    history: string;
    whyChoose: { id: string; title: string; description: string }[];
  };
  leadership: CmsLeader[];
  teachers: CmsTeacherProfile[];
  programs: CmsProgram[];
  calendar: CmsCalendarItem[];
  notices: CmsNotice[];
  facilities: CmsFacility[];
  events: CmsEvent[];
  gallery: CmsGalleryItem[];
  downloads: CmsDownloadItem[];
  faqs: CmsFaqItem[];
  residentialLife: CmsResidentialConfig;
  admissionConfig: {
    isOpen: boolean;
    sessionLabel: string;
    deadline: string;
    circularTitle: string;
    circularTitleBengali: string;
    eligibilityNote: string;
    requirements: string[];
    printableFormPdfUrl?: string;
    printableFormFileName?: string;
    printableFormFileSize?: string;
    printableFormUpdatedAt?: string;
  };
  contactInfo: {
    institutionName: string;
    tagline: string;
    mainAddress: string;
    phone: string;
    email: string;
    officeHours: string;
    campuses: {
      name: string;
      address: string;
      phone: string;
      hours: string;
      streams: string;
      mapQuery: string;
    }[];
    socialLinks: {
      facebook: string;
      youtube: string;
      linkedin: string;
    };
  };
  publicResults: PublicExamResult[];
  publicApplications: PublicAdmissionSubmission[];
  contactInquiries: PublicContactInquiry[];
  auditLog: CmsAuditEntry[];
}
