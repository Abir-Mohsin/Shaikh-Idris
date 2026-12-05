import { UiLanguage } from './calendar-utils';
import { ModuleId, PermissionAction, PortalId, UserRole } from './types';

export interface PortalUserSession {
  userId: string;
  name: string;
  nameBengali: string;
  email: string;
  role: UserRole;
  portal: PortalId;
  department?: string;
  linkedStudentId?: string;
  linkedGuardianId?: string;
  linkedStaffId?: string;
}

export const PORTAL_DEMO_USERS: PortalUserSession[] = [
  {
    userId: 'USR-001',
    name: 'Maulana Tariqul Islam',
    nameBengali: 'মাওলানা তারিকুল ইসলাম',
    email: 'principal@mahadushshaikhidris.edu.bd',
    role: 'Principal',
    portal: 'admin',
    department: 'Institutional Leadership',
  },
  {
    userId: 'USR-002',
    name: 'Mufti Abdur Rahman',
    nameBengali: 'মুফতি আব্দুর রহমান',
    email: 'admin@mahadushshaikhidris.edu.bd',
    role: 'Super Admin',
    portal: 'admin',
    department: 'Central Administration',
  },
  {
    userId: 'USR-003',
    name: 'Muhammad Habibur Rahman',
    nameBengali: 'মুহাম্মদ হাবিবুর রহমান',
    email: 'accounts@mahadushshaikhidris.edu.bd',
    role: 'Accounts Officer',
    portal: 'admin',
    department: 'Finance & Accounts',
  },
  {
    userId: 'USR-004',
    name: 'Prof. Mahmudul Hasan',
    nameBengali: 'অধ্যাপক মাহমুদুল হাসান',
    email: 'academic@mahadushshaikhidris.edu.bd',
    role: 'Academic Coordinator',
    portal: 'admin',
    department: 'Academic Affairs',
  },
  {
    userId: 'USR-005',
    name: 'Ustadh Belal Hossain',
    nameBengali: 'উস্তাদ বেলাল হোসাইন',
    email: 'hostel@mahadushshaikhidris.edu.bd',
    role: 'Hostel Manager',
    portal: 'admin',
    department: 'Darul Iqamah',
  },
  {
    userId: 'USR-006',
    name: 'Qari Hafiz Zakaria',
    nameBengali: 'ক্বারী হাফেজ জাকারিয়া',
    email: 'zakaria.teacher@mahadushshaikhidris.edu.bd',
    role: 'Teacher',
    portal: 'teacher',
    department: 'Hifz & Kitab',
    linkedStaffId: 'STF-102',
  },
  {
    userId: 'USR-007',
    name: 'Abdullah Al Mamun',
    nameBengali: 'আব্দুল্লাহ আল মামুন',
    email: 'ms20260101@student.mahadushshaikhidris.edu.bd',
    role: 'Student',
    portal: 'student',
    department: 'Kitab / Qawmi · Mishkat',
    linkedStudentId: 'MS-2026-0101',
  },
  {
    userId: 'USR-009',
    name: 'Zayd Ibn Tariq',
    nameBengali: 'জায়েদ ইবনে তারিক',
    email: 'ms20260102@student.mahadushshaikhidris.edu.bd',
    role: 'Student',
    portal: 'student',
    department: 'Hifz · Takmil (Para 24)',
    linkedStudentId: 'MS-2026-0102',
  },
  {
    userId: 'USR-010',
    name: 'Sumaiya Akter Mim',
    nameBengali: 'সুমাইয়া আক্তার মিম',
    email: 'ms20260103@student.mahadushshaikhidris.edu.bd',
    role: 'Student',
    portal: 'student',
    department: 'General Education · Class 8',
    linkedStudentId: 'MS-2026-0103',
  },
  {
    userId: 'USR-008',
    name: 'Haji Md. Kamrul Islam',
    nameBengali: 'হাজী মো. কামরুল ইসলাম',
    email: 'kamrul.guardian@gmail.com',
    role: 'Guardian',
    portal: 'guardian',
    linkedGuardianId: 'GRD-01',
  },
];

export interface NavModuleMeta {
  id: ModuleId;
  label: Record<UiLanguage, string>;
}

export interface NavGroupConfig {
  id: string;
  groupKey: 'overview' | 'studentMgmt' | 'academicMgmt' | 'attendance' | 'finance' | 'administration' | 'communicationCms' | 'reportsAnalytics' | 'settings';
  items: NavModuleMeta[];
}

export const NAVIGATION_GROUPS: NavGroupConfig[] = [
  {
    id: 'overview',
    groupKey: 'overview',
    items: [
      { id: 'dashboard', label: { en: 'Dashboard', bn: 'ড্যাশবোর্ড', ar: 'لوحة التحكم' } },
      { id: 'student-profile', label: { en: 'My Profile & ID', bn: 'আমার প্রোফাইল ও আইডি', ar: 'ملفي الشخصي والبطاقة' } },
    ],
  },
  {
    id: 'student-management',
    groupKey: 'studentMgmt',
    items: [
      { id: 'students', label: { en: 'Students', bn: 'শিক্ষার্থী তালিকা', ar: 'الطلاب' } },
      { id: 'admissions', label: { en: 'Admissions', bn: 'ভর্তি ব্যবস্থাপনা', ar: 'القبول' } },
      { id: 'guardians', label: { en: 'Guardians', bn: 'অভিভাবকবৃন্দ', ar: 'أولياء الأمور' } },
    ],
  },
  {
    id: 'academic-management',
    groupKey: 'academicMgmt',
    items: [
      { id: 'academics', label: { en: 'Academics', bn: 'একাডেমিক', ar: 'الشؤون الأكاديمية' } },
      { id: 'lms', label: { en: 'LMS', bn: 'এলএমএস', ar: 'نظام التعلم' } },
      { id: 'examinations', label: { en: 'Examinations', bn: 'পরীক্ষা ও ফলাফল', ar: 'الاختبارات' } },
      { id: 'hifz', label: { en: 'Hifz Management', bn: 'হিফজ ব্যবস্থাপনা', ar: 'إدارة التحفيظ' } },
    ],
  },
  {
    id: 'attendance',
    groupKey: 'attendance',
    items: [
      { id: 'attendance', label: { en: 'Student Attendance', bn: 'শিক্ষার্থী উপস্থিতি', ar: 'حضور الطلاب' } },
      { id: 'staff-attendance', label: { en: 'Staff Attendance', bn: 'শিক্ষক-স্টাফ উপস্থিতি', ar: 'حضور الموظفين' } },
      { id: 'leaves', label: { en: 'Leave Management', bn: 'ছুটি ব্যবস্থাপনা', ar: 'إدارة الإجازات' } },
    ],
  },
  {
    id: 'finance',
    groupKey: 'finance',
    items: [
      { id: 'student-fees', label: { en: 'My Fees & Receipts', bn: 'আমার ফি ও রসিদ', ar: 'الرسوم والإيصالات' } },
      { id: 'finance', label: { en: 'Finance & Accounts', bn: 'অর্থ ও হিসাব', ar: 'المالية والحسابات' } },
    ],
  },
  {
    id: 'administration',
    groupKey: 'administration',
    items: [
      { id: 'hr', label: { en: 'HR & Payroll', bn: 'এইচআর ও বেতন', ar: 'الموارد البشرية' } },
      { id: 'hostel', label: { en: 'Hostel', bn: 'আবাসিক (দারুল ইকামা)', ar: 'السكن الداخلي' } },
      { id: 'inventory', label: { en: 'Inventory', bn: 'ইনভেন্টরি ও ক্রয়', ar: 'المخزون' } },
      { id: 'library', label: { en: 'Library', bn: 'কুতুবখানা (লাইব্রেরি)', ar: 'المكتبة' } },
      { id: 'affairs', label: { en: 'Student Affairs', bn: 'ছাত্র কল্যাণ ও শৃঙ্খলা', ar: 'شؤون الطلاب' } },
      { id: 'tasks', label: { en: 'Task Management', bn: 'টাস্ক ও মিটিং', ar: 'المهام والاجتماعات' } },
    ],
  },
  {
    id: 'communication-cms',
    groupKey: 'communicationCms',
    items: [
      { id: 'notices', label: { en: 'Notices', bn: 'নোটিশ বোর্ড', ar: 'الإعلانات' } },
      { id: 'communication', label: { en: 'Communication Center', bn: 'যোগাযোগ কেন্দ্র', ar: 'مركز التواصل' } },
      { id: 'website-cms', label: { en: 'Website CMS', bn: 'ওয়েবসাইট সিএমএস', ar: 'إدارة الموقع' } },
    ],
  },
  {
    id: 'reports-analytics',
    groupKey: 'reportsAnalytics',
    items: [
      { id: 'reports', label: { en: 'Institutional Reports', bn: 'প্রাতিষ্ঠানিক রিপোর্ট', ar: 'التقارير المؤسسية' } },
    ],
  },
  {
    id: 'settings',
    groupKey: 'settings',
    items: [
      { id: 'settings', label: { en: 'Settings & Audit', bn: 'সেটিংস ও অডিট', ar: 'الإعدادات والتدقيق' } },
    ],
  },
];

const STUDENT_ONLY_MODULES: ModuleId[] = ['student-profile', 'student-fees'];
const ALL_MODULES: ModuleId[] = NAVIGATION_GROUPS.flatMap((g) => g.items.map((i) => i.id)).filter(
  (id) => !STUDENT_ONLY_MODULES.includes(id)
);

const PRINCIPAL_MODULES: ModuleId[] = [
  'dashboard',
  'admissions',
  'students',
  'academics',
  'examinations',
  'hifz',
  'affairs',
  'leaves',
  'finance',
  'hr',
  'inventory',
  'tasks',
  'notices',
  'website-cms',
  'reports',
  'settings',
];

const ROLE_MODULES: Record<UserRole, ModuleId[]> = {
  'Super Admin': ALL_MODULES,
  Principal: PRINCIPAL_MODULES,
  'Admin Officer': [
    'dashboard',
    'students',
    'admissions',
    'guardians',
    'attendance',
    'leaves',
    'hostel',
    'affairs',
    'tasks',
    'notices',
    'communication',
    'reports',
    'settings',
  ],
  'Academic Coordinator': [
    'dashboard',
    'students',
    'academics',
    'lms',
    'examinations',
    'hifz',
    'attendance',
    'leaves',
    'library',
    'notices',
    'reports',
  ],
  'Department Head': [
    'dashboard',
    'students',
    'academics',
    'lms',
    'examinations',
    'hifz',
    'attendance',
    'leaves',
    'affairs',
    'notices',
    'reports',
  ],
  Teacher: ['dashboard', 'academics', 'lms', 'examinations', 'hifz', 'attendance', 'leaves', 'notices'],
  'Accounts Officer': ['dashboard', 'students', 'admissions', 'finance', 'hr', 'inventory', 'reports'],
  'HR Officer': ['dashboard', 'hr', 'staff-attendance', 'leaves', 'tasks', 'notices', 'reports'],
  'Hostel Manager': ['dashboard', 'students', 'hostel', 'leaves', 'affairs', 'notices', 'reports'],
  Librarian: ['dashboard', 'students', 'library', 'notices', 'reports'],
  'Inventory Officer': ['dashboard', 'inventory', 'tasks', 'notices', 'reports'],
  'CMS Officer': ['dashboard', 'notices', 'communication', 'website-cms'],
  Student: [
    'dashboard',
    'student-profile',
    'academics',
    'lms',
    'examinations',
    'hifz',
    'attendance',
    'leaves',
    'student-fees',
    'hostel',
    'library',
    'notices',
  ],
  Guardian: ['dashboard', 'attendance', 'examinations', 'hifz', 'leaves', 'communication', 'notices'],
};

export const ROLE_PERMISSION_SUMMARY: {
  role: UserRole;
  portal: PortalId;
  permissions: PermissionAction[];
  scopeNote: string;
}[] = [
  {
    role: 'Super Admin',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'APPROVE', 'POST', 'EXPORT', 'PUBLISH'],
    scopeNote: 'Full institutional authority across all modules & system security',
  },
  {
    role: 'Principal',
    portal: 'admin',
    permissions: ['VIEW', 'APPROVE', 'EXPORT', 'PUBLISH'],
    scopeNote: 'Executive oversight, voucher/result/admission/leave approvals & read-only finance audit (Maker-Checker)',
  },
  {
    role: 'Admin Officer',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'EDIT', 'EXPORT'],
    scopeNote: 'Admissions intake, student lifecycle, hostel & front-office operations',
  },
  {
    role: 'Academic Coordinator',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'EDIT', 'APPROVE', 'EXPORT'],
    scopeNote: 'Curriculum, routines, LMS, Hifz, student attendance/leaves & exam verification (pre-Principal approval)',
  },
  {
    role: 'Accounts Officer',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'POST', 'EXPORT'],
    scopeNote: 'Vouchers, fee collection, Shariah funds, ledgers & payroll disbursement',
  },
  {
    role: 'HR Officer',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'EDIT', 'APPROVE', 'EXPORT'],
    scopeNote: 'Faculty & staff records, staff attendance, leave & payroll prep',
  },
  {
    role: 'Hostel Manager',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'EDIT', 'EXPORT'],
    scopeNote: 'Darul Iqamah rooms, bed allocation, meals & resident maintenance',
  },
  {
    role: 'Librarian',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'EDIT', 'EXPORT'],
    scopeNote: 'Kitab catalog, book issues, returns & overdue fines',
  },
  {
    role: 'Inventory Officer',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'EDIT', 'EXPORT'],
    scopeNote: 'Stock control, suppliers & purchase requests',
  },
  {
    role: 'CMS Officer',
    portal: 'admin',
    permissions: ['VIEW', 'CREATE', 'EDIT', 'PUBLISH'],
    scopeNote: 'Public website CMS, notices, downloads & web inbox',
  },
  {
    role: 'Teacher',
    portal: 'teacher',
    permissions: ['VIEW', 'CREATE', 'EDIT'],
    scopeNote: 'Assigned classes, attendance, marks submission, LMS & daily Hifz log',
  },
  {
    role: 'Student',
    portal: 'student',
    permissions: ['VIEW', 'CREATE'],
    scopeNote: 'Own profile, attendance, results, LMS submissions, fees & Hifz progress',
  },
  {
    role: 'Guardian',
    portal: 'guardian',
    permissions: ['VIEW', 'CREATE'],
    scopeNote: 'Linked children progress, attendance, fees, leave requests & messaging',
  },
];

export function canAccessModule(role: UserRole, moduleId: ModuleId): boolean {
  const allowed = ROLE_MODULES[role] ?? [];
  return allowed.includes(moduleId);
}

export function hasPermission(
  role: UserRole,
  moduleId: ModuleId,
  action: PermissionAction
): boolean {
  if (!canAccessModule(role, moduleId)) return false;
  if (role === 'Super Admin') return true;
  if (role === 'Principal') {
    // Finance Maker-Checker: Principal oversees, approves pending vouchers, voids errors, and exports statements—never creates/collects/disburses directly.
    if (moduleId === 'finance') {
      return action === 'VIEW' || action === 'APPROVE' || action === 'EXPORT';
    }
    if (moduleId === 'examinations') {
      return action === 'VIEW' || action === 'APPROVE' || action === 'PUBLISH' || action === 'EXPORT';
    }
    if (
      moduleId === 'admissions' ||
      moduleId === 'academics' ||
      moduleId === 'inventory' ||
      moduleId === 'hr'
    ) {
      return action === 'VIEW' || action === 'APPROVE' || action === 'EXPORT';
    }
    if (moduleId === 'hifz') {
      return action === 'VIEW' || action === 'EXPORT';
    }
    if (moduleId === 'students') {
      return action === 'VIEW' || action === 'EDIT' || action === 'APPROVE' || action === 'EXPORT';
    }
    return action !== 'DELETE';
  }
  if (role === 'Academic Coordinator') {
    // Student directory & library Kitab catalog are reference/export only; front-desk enrollment & counter circulation stay with Admissions/Librarian.
    if (moduleId === 'students' || moduleId === 'library') {
      return action === 'VIEW' || action === 'EXPORT';
    }
    // Examinations: schedules, marks entry & academic verification (Draft -> Submitted -> Verified); Principal approves & publishes.
    if (moduleId === 'examinations') {
      return action === 'VIEW' || action === 'CREATE' || action === 'EDIT' || action === 'EXPORT';
    }
    if (moduleId === 'reports') {
      return action === 'VIEW' || action === 'EXPORT';
    }
    return (
      action === 'VIEW' ||
      action === 'CREATE' ||
      action === 'EDIT' ||
      action === 'APPROVE' ||
      action === 'EXPORT'
    );
  }
  if (role === 'Student') {
    return (
      action === 'VIEW' ||
      (action === 'CREATE' &&
        (moduleId === 'lms' ||
          moduleId === 'leaves' ||
          moduleId === 'hostel' ||
          moduleId === 'library'))
    );
  }
  if (role === 'Guardian') {
    return (
      action === 'VIEW' ||
      (action === 'CREATE' &&
        (moduleId === 'lms' || moduleId === 'leaves' || moduleId === 'communication'))
    );
  }
  if (role === 'Teacher') {
    return action === 'VIEW' || action === 'CREATE' || action === 'EDIT';
  }
  const summary = ROLE_PERMISSION_SUMMARY.find((r) => r.role === role);
  return summary ? summary.permissions.includes(action) : action === 'VIEW';
}

export function getDefaultPortalForRole(role: UserRole): PortalId {
  if (role === 'Teacher') return 'teacher';
  if (role === 'Student') return 'student';
  if (role === 'Guardian') return 'guardian';
  return 'admin';
}

export function getModuleTitle(moduleId: ModuleId, lang: UiLanguage = 'en'): string {
  for (const grp of NAVIGATION_GROUPS) {
    const found = grp.items.find((i) => i.id === moduleId);
    if (found) return found.label[lang];
  }
  return 'Dashboard';
}
