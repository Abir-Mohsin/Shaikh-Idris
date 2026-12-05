import { EducationStream } from './types';

export type UiLanguage = 'en' | 'bn' | 'ar';
export type CalendarMode = 'gregorian' | 'hijri' | 'bengali';

export function formatPortalDate(
  isoDate: string,
  calendarMode: CalendarMode,
  lang: UiLanguage = 'en'
): string {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  if (calendarMode === 'hijri') {
    try {
      const locale = lang === 'ar' ? 'ar-SA-u-ca-islamic-umalqura' : 'en-GB-u-ca-islamic-umalqura';
      return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(parsed);
    } catch {
      return isoDate;
    }
  }

  if (calendarMode === 'bengali') {
    try {
      return new Intl.DateTimeFormat('bn-BD', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(parsed);
    } catch {
      return isoDate;
    }
  }

  try {
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

export const PORTAL_TRANSLATIONS: Record<
  UiLanguage,
  {
    brandSub: string;
    publicSiteLink: string;
    searchPlaceholder: string;
    signOut: string;
    switchPortal: string;
    academicSession: string;
    notifications: string;
    markAllRead: string;
    groups: {
      overview: string;
      studentMgmt: string;
      academicMgmt: string;
      attendance: string;
      finance: string;
      administration: string;
      communicationCms: string;
      reportsAnalytics: string;
      settings: string;
    };
  }
> = {
  en: {
    brandSub: 'Integrated Madrasa ERP & LMS',
    publicSiteLink: 'Public Website',
    searchPlaceholder: 'Search students, guardians, modules, books...',
    signOut: 'Sign Out',
    switchPortal: 'Switch Portal / Role',
    academicSession: 'Academic Session',
    notifications: 'Institutional Alerts',
    markAllRead: 'Mark all read',
    groups: {
      overview: 'Overview',
      studentMgmt: 'Student Management',
      academicMgmt: 'Academic Management',
      attendance: 'Attendance',
      finance: 'Finance & Accounts',
      administration: 'Administration',
      communicationCms: 'Communication & CMS',
      reportsAnalytics: 'Reports & Analytics',
      settings: 'Settings',
    },
  },
  bn: {
    brandSub: 'সমন্বিত মাদরাসা ইআরপি ও এলএমএস',
    publicSiteLink: 'পাবলিক ওয়েবসাইট',
    searchPlaceholder: 'শিক্ষার্থী, অভিভাবক, মডিউল বা বই খুঁজুন...',
    signOut: 'সাইন আউট',
    switchPortal: 'পোর্টাল / রোল পরিবর্তন',
    academicSession: 'শিক্ষাবর্ষ',
    notifications: 'প্রাতিষ্ঠানিক বিজ্ঞপ্তি',
    markAllRead: 'সব পঠিত চিহ্নিত করুন',
    groups: {
      overview: 'সারসংক্ষেপ',
      studentMgmt: 'শিক্ষার্থী ব্যবস্থাপনা',
      academicMgmt: 'একাডেমিক ব্যবস্থাপনা',
      attendance: 'উপস্থিতি',
      finance: 'অর্থ ও হিসাব',
      administration: 'প্রশাসন',
      communicationCms: 'যোগাযোগ ও সিএমএস',
      reportsAnalytics: 'রিপোর্ট ও বিশ্লেষণ',
      settings: 'সেটিংস',
    },
  },
  ar: {
    brandSub: 'نظام إدارة المدرسة المتكامل',
    publicSiteLink: 'الموقع العام',
    searchPlaceholder: 'ابحث عن الطلاب أو أولياء الأمور أو الوحدات...',
    signOut: 'تسجيل الخروج',
    switchPortal: 'تبديل البوابة / الدور',
    academicSession: 'العام الدراسي',
    notifications: 'التنبيهات المؤسسية',
    markAllRead: 'تحديد الكل كمقروء',
    groups: {
      overview: 'نظرة عامة',
      studentMgmt: 'إدارة الطلاب',
      academicMgmt: 'الإدارة الأكاديمية',
      attendance: 'الحضور والغياب',
      finance: 'المالية والحسابات',
      administration: 'الشؤون الإدارية',
      communicationCms: 'التواصل والمحتوى',
      reportsAnalytics: 'التقارير والتحليلات',
      settings: 'الإعدادات',
    },
  },
};

export const STREAM_DEFAULT_TUITION: Record<EducationStream, number> = {
  'General Education': 3500,
  Deeniyat: 2500,
  Hifz: 4000,
  Nazera: 2800,
  'Kitab / Qawmi': 3000,
  'Arabic Language': 3200,
  'Other Programs': 3000,
};
