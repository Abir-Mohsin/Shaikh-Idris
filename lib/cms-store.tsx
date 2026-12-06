'use client';

import React, { createContext, useCallback, useContext, useSyncExternalStore } from 'react';
import {
  AdminRole,
  CmsAuditEntry,
  CmsCalendarItem,
  CmsDownloadItem,
  CmsEvent,
  CmsFacility,
  CmsFaqItem,
  CmsGalleryItem,
  CmsHeroSlide,
  CmsLeader,
  CmsNotice,
  CmsProgram,
  CmsResidentialConfig,
  CmsSiteData,
  CmsStatistic,
  CmsTeacherProfile,
  ContentStatus,
  PublicAdmissionSubmission,
  PublicContactInquiry,
  PublicExamResult,
} from './cms-types';

const STORAGE_KEY = 'madrasatus_sunnah_cms_v1';

export const DEFAULT_CMS_DATA: CmsSiteData = {
  cmsVersion: 2,
  activeAdminActor: 'Principal (Mudir)',
  heroSlides: [
    {
      id: 'slide-1',
      theme: 'Institutional Identity — Madrasa Campus',
      headline: 'Knowledge, Character & Excellence',
      description:
        'Building a generation grounded in Islamic values, knowledge, and responsible leadership.',
      primaryCtaLabel: 'Explore Our Programs',
      primaryCtaHref: '/academics',
      secondaryCtaLabel: 'About Mahadush Shaikh Idris Al-Islami',
      secondaryCtaHref: '/about',
      mediaKey: 'campus',
      status: 'Published',
    },
    {
      id: 'slide-2',
      theme: 'Islamic Education — Students Learning',
      headline: 'Preserving Revelation with Discipline',
      description:
        'Structured Tahfizul Quran and Nazera instruction led by certified Qaris with daily Sabaq and Manzil evaluation.',
      primaryCtaLabel: 'View Hifz & Nazera',
      primaryCtaHref: '/academics',
      secondaryCtaLabel: 'Apply for Admission',
      secondaryCtaHref: '/admission',
      mediaKey: 'hifz',
      status: 'Published',
    },
    {
      id: 'slide-3',
      theme: 'Academic Excellence — Classroom & Teachers',
      headline: 'Classical Scholarship & Modern Rigor',
      description:
        'Integrated Dars-e-Nizami (Kitab), Arabic Language, and National Curriculum studies under experienced scholars.',
      primaryCtaLabel: 'Explore Our Programs',
      primaryCtaHref: '/academics',
      secondaryCtaLabel: 'Meet Our Faculty',
      secondaryCtaHref: '/about/teachers',
      mediaKey: 'classroom',
      status: 'Published',
    },
    {
      id: 'slide-4',
      theme: 'Student Development — Educational Activities',
      headline: 'Seminars, Training & Scholarly Dialogue',
      description:
        'Regular Seerah symposiums, teacher workshops, and academic competitions nurturing articulate ethical leaders.',
      primaryCtaLabel: 'Campus Activities',
      primaryCtaHref: '/campus-life/events',
      secondaryCtaLabel: 'Notice Board',
      secondaryCtaHref: '/resources',
      mediaKey: 'seminar',
      status: 'Published',
    },
    {
      id: 'slide-5',
      theme: 'Campus Environment — Library & Facilities',
      headline: 'A Calm Sanctuary for Serious Study',
      description:
        'Dedicated Kitab libraries, supervised Darul Iqamah boarding, and quiet study halls across three Dhaka campuses.',
      primaryCtaLabel: 'Explore Campus Life',
      primaryCtaHref: '/campus-life',
      secondaryCtaLabel: 'Contact Us',
      secondaryCtaHref: '/contact',
      mediaKey: 'library',
      status: 'Published',
    },
  ],
  statistics: [
    { id: 'stat-1', label: 'Total Students', value: '1,480', note: 'Verified current session enrollment' },
    { id: 'stat-2', label: 'Qualified Teachers', value: '64', note: 'Muhaddithin, Qaris & general faculty' },
    { id: 'stat-3', label: 'Education Programs', value: '9', note: 'Nurani, Nazera, Hifz & Madani Nesab' },
    { id: 'stat-4', label: 'Academic Departments', value: '9', note: 'Across 3 Dhaka campuses' },
    { id: 'stat-5', label: 'Years of Educational Service', value: '14', note: 'Established 2012 CE / 1433 AH' },
  ],
  about: {
    overview:
      'Mahadush Shaikh Idris Al-Islami is an established Islamic educational institution dedicated to harmonizing authentic classical Islamic sciences with structured modern education. Operating across three campuses in Dhaka, the institution serves both residential (Darul Iqamah) and day-scholar students through disciplined academic governance and moral tarbiyah.',
    philosophy:
      'True education pairs intellectual mastery (Ilm) with upright character (Adab). Rather than separating religious literacy from contemporary academic competence, our curriculum builds fluency in the Noble Quran, Hadith, Fiqh, and Arabic alongside Mathematics, Sciences, English, and Bengali.',
    mission:
      'To nurture grounded scholars, Huffaz, and conscientious professionals through authentic Islamic pedagogy, attentive mentorship, and accountable institutional administration.',
    vision:
      'To serve as a model Islamic educational center recognized for scholarly depth, ethical integrity, transparent governance, and community service.',
    history:
      'Founded in 2012 in Uttara, Dhaka with an initial cohort of forty Nurani and Hifz students, Mahadush Shaikh Idris Al-Islami expanded systematically into a multi-campus institution encompassing Nurani, Nazera, tiered Tahfizul Quran (Hifz), and the structured Madani Nesab curriculum.',
    whyChoose: [
      {
        id: 'wc-1',
        title: 'Integrated Islamic & General Education',
        description:
          'Coordinated timetables uniting Quran, Hadith, Fiqh, and Arabic with Mathematics, Science, English, and Bengali.',
      },
      {
        id: 'wc-2',
        title: 'Qualified and Experienced Teachers',
        description:
          'Classes led by Takmil/Dawra-e-Hadith scholars, Ijazah-holding Qaris, and postgraduate subject instructors.',
      },
      {
        id: 'wc-3',
        title: 'Structured Academic Curriculum',
        description:
          'Documented syllabi, weekly lesson plans, continuous oral evaluations, and transparent term examinations.',
      },
      {
        id: 'wc-4',
        title: 'Student-Centered Learning',
        description:
          'Controlled class sizes allowing individualized Tajweed correction, Takrar review, and academic guidance.',
      },
      {
        id: 'wc-5',
        title: 'Character Development (Tarbiyah)',
        description:
          'Daily congregational Salah, Sunnah etiquette, supervised study hours, and mentor-guided personal conduct.',
      },
      {
        id: 'wc-6',
        title: 'Residential & Non-Residential Facilities',
        description:
          'Safe Darul Iqamah boarding with full dining and wardens alongside organized day-scholar morning and afternoon shifts.',
      },
    ],
  },
  leadership: [
    {
      id: 'lead-1',
      name: 'Maulana Tariqul Islam',
      nameBengali: 'মাওলানা তারিকুল ইসলাম',
      designation: 'Principal (Mudir)',
      qualifications: 'Takmil (Dawra-e-Hadith), M.A. in Islamic Studies',
      shortMessage:
        'At Mahadush Shaikh Idris Al-Islami, education is a sacred trust (Amanah). We strive to cultivate students who carry the light of the Quran and Sunnah with intellectual clarity, humility, and readiness to serve society.',
      fullMessage:
        'Bismillahir Rahmanir Rahim. At Mahadush Shaikh Idris Al-Islami, education is a sacred trust (Amanah) entrusted to us by parents and the wider community. Our commitment extends beyond rote instruction: we aim to cultivate students who carry the light of the Noble Quran and Prophetic Sunnah with intellectual rigor, moral humility, and readiness to contribute responsibly to society.\n\nThrough structured academic departments, transparent evaluation, and attentive faculty mentorship, we guide every learner—from young Nurani and Nazera beginners to senior Hifz and Madani Nesab scholars—toward steady growth in both Deen and academic excellence.',
      mediaKey: 'principal',
    },
  ],
  teachers: [
    {
      id: 'tch-1',
      name: 'Maulana Abdur Rahman',
      nameBengali: 'মাওলানা আব্দুর রহমান',
      designation: 'Shaykhul Hadith & Head of Kitab',
      department: 'Kitab / Qawmi',
      campus: 'Main Campus — Uttara',
      qualification: 'Dawra-e-Hadith, Takhasus fil-Hadith',
      mediaKey: 'teacher-abdur-rahman',
      experience: '22 Years Teaching',
      specialization: 'Sahih al-Bukhari, Mishkat & Usool al-Hadith',
      subjects: ['Mishkat al-Masabih', 'Sahih al-Bukhari', 'Usool al-Hadith'],
      bio: 'Senior Muhaddith guiding Fazilat and Dawra-e-Hadith scholars in classical Hadith commentary, sanad methodology, and research writing.',
      officeHours: 'Sat – Thu · 11:00 AM – 12:30 PM',
      email: 'abdur.rahman@mahadushshaikhidris.edu.bd',
    },
    {
      id: 'tch-2',
      name: 'Mufti Nurul Islam',
      nameBengali: 'মুফতি নুরুল ইসলাম',
      designation: 'Senior Mufti & Head of Deeniyat',
      department: 'Deeniyat',
      campus: 'Main Campus — Uttara',
      qualification: 'Dawra-e-Hadith, Ifta (Fiqh Specialization)',
      mediaKey: 'teacher-nurul-islam',
      experience: '17 Years Teaching',
      specialization: 'Hanafi Fiqh, Islamic Jurisprudence & Contemporary Fatawa',
      subjects: ['Hidayah Awwalain', 'Usool al-Fiqh', 'Deeniyat Curriculum'],
      bio: 'Heads the Darul Ifta research desk and oversees structured Deeniyat instruction across primary and intermediate levels.',
      officeHours: 'Sun – Thu · 10:30 AM – 01:00 PM',
      email: 'nurul.islam@mahadushshaikhidris.edu.bd',
    },
    {
      id: 'tch-3',
      name: 'Qari Hafiz Zakaria',
      nameBengali: 'ক্বারী হাফেজ যাকারিয়া',
      designation: 'Principal Hifz Examiner',
      department: 'Hifz',
      campus: 'Main Campus — Uttara',
      qualification: 'Hifzul Quran, Sanad in Qira’at Sab’ah',
      mediaKey: 'teacher-hafiz-zakaria',
      experience: '14 Years Teaching',
      specialization: 'Hifz Revision Methodology, Sabaq-Sabqi-Manzil & Tajweed',
      subjects: ['Hifzul Quran', 'Ilm al-Tajweed', 'Qira’at Sab’ah'],
      bio: 'Leads daily Hifz Sabaq evaluations, Manzil revision audits, and prepares students for national and international Quran competitions.',
      officeHours: 'Sat – Thu · 08:30 AM – 11:30 AM',
      email: 'hafiz.zakaria@mahadushshaikhidris.edu.bd',
    },
    {
      id: 'tch-4',
      name: 'Prof. Mahmudul Hasan',
      nameBengali: 'অধ্যাপক মাহমুদুল হাসান',
      designation: 'Academic Coordinator — General Education',
      department: 'General Education',
      campus: 'Main Campus — Uttara',
      qualification: 'M.Sc. in Mathematics, B.Ed.',
      mediaKey: 'teacher-mahmudul-hasan',
      experience: '16 Years Teaching',
      specialization: 'Secondary Mathematics, Curriculum Alignment & Assessment',
      subjects: ['Higher Mathematics', 'General Science', 'Academic Planning'],
      bio: 'Coordinates academic routines, LMS coursework integration, and national board alignment across our General Education and integrated tracks.',
      officeHours: 'Sat – Wed · 12:00 PM – 02:00 PM',
      email: 'mahmudul.hasan@mahadushshaikhidris.edu.bd',
    },
    {
      id: 'tch-5',
      name: 'Ustadha Fatema Tuz Zahra',
      nameBengali: 'উস্তাযা ফাতেমা তুয যাহরা',
      designation: 'Senior Instructor — Girls Wing',
      department: 'General Education',
      campus: 'Girls Wing — Mirpur',
      qualification: 'Kamil (Hadith), M.A. in English',
      mediaKey: 'teacher-fatema-zahra',
      experience: '11 Years Teaching',
      specialization: 'English Literature, Women’s Islamic Studies & Mentorship',
      subjects: ['English Composition', 'Tafsir Studies', 'Moral Education'],
      bio: 'Supervises academic instruction and student mentorship at the Girls Wing in Mirpur, blending strong English fluency with classical Islamic sciences.',
      officeHours: 'Sat – Thu · 09:30 AM – 12:00 PM',
      email: 'fatema.zahra@mahadushshaikhidris.edu.bd',
    },
    {
      id: 'tch-6',
      name: 'Ustadh Ahmad Al-Azhari',
      nameBengali: 'উস্তায আহমাদ আল-আযহারী',
      designation: 'Head of Arabic Language',
      department: 'Arabic Language',
      campus: 'Banani Branch',
      qualification: 'B.A. & M.A. in Arabic Literature (Al-Azhar)',
      mediaKey: 'teacher-ahmad-azhari',
      experience: '12 Years Teaching',
      specialization: 'Classical & Modern Arabic Rhetoric, Nahw & Balaghah',
      subjects: ['Nahw & Sarf', 'Al-Balaghah', 'Spoken Arabic Fluency'],
      bio: 'Al-Azhar alumnus leading the Arabic immersion curriculum, guiding students from foundational grammar to fluent classical text reading and speech.',
      officeHours: 'Sun – Thu · 11:00 AM – 01:30 PM',
      email: 'ahmad.azhari@mahadushshaikhidris.edu.bd',
    },
  ],
  programs: [
    {
      id: 'prg-nurani',
      slug: 'nurani',
      name: 'Nurani',
      arabicTitle: 'القسم النوراني التأسيسي',
      shortDescription:
        'Foundational Noorani Qaida, Arabic letter articulation, Masnoon Duas, and early Bengali, English, and arithmetic literacy.',
      fullDescription:
        'Our Nurani division introduces young learners to accurate Arabic letter recognition, Makharij al-Huruf, essential Masnoon Duas, practical Salah basics, and structured primary numeracy and language readiness through joyful, disciplined daily practice.',
      duration: '1 – 2 Years',
      medium: 'Arabic, Bengali & Basic English',
      eligibility: 'Age 4.5 – 8 · Beginners welcome with no prior reading required',
      schedule: 'Saturday – Thursday · Morning Shift (08:00 AM – 12:30 PM)',
      mediaKey: 'classroom',
      status: 'Published',
    },
    {
      id: 'prg-nazera',
      slug: 'nazera',
      name: 'Nazera',
      arabicTitle: 'قسم الناظرة والتجويد',
      shortDescription:
        'Fluent sight-reading of the complete 30-Juz Mushaf with precise Makharij, Sifat, and applied Tajweed mastery.',
      fullDescription:
        'Building directly on Nurani foundations, the Nazera division trains learners to recite the entire Noble Quran fluently from the Mushaf with strict adherence to Tajweed rules, daily teacher listening (Mashq), and weekly oral evaluations prior to entering Hifz.',
      duration: '1 – 1.5 Years',
      medium: 'Arabic Tajweed & Bengali Guidance',
      eligibility: 'Completion of Nurani Qaida or equivalent basic Arabic reading',
      schedule: 'Saturday – Thursday · Morning & Day Cohorts',
      mediaKey: 'hifz',
      status: 'Published',
    },
    {
      id: 'prg-hifz-08',
      slug: 'hifz-08para',
      name: 'Hifz-08para',
      arabicTitle: 'قسم حفظ القرآن (٨ أجزاء)',
      shortDescription:
        'Initial Tahfizul Quran milestone focusing on memorizing the first 8 Juz with disciplined Sabaq, Sabqi, and Tajweed retention.',
      fullDescription:
        'The Hifz-08para track guides new Hifz entrants through the foundational 8 Juz—starting with Juz 30 and progressing systematically with daily Sabaq targets, strong Sabqi reinforcement, and core general literacy classes.',
      duration: '1 Year',
      medium: 'Arabic Tajweed & Bengali',
      eligibility: 'Fluent Nazera recitation · Oral Tajweed & memory screening',
      schedule: 'Full-Time Residential & Day Track · Starts after Fajr',
      mediaKey: 'hifz',
      status: 'Published',
    },
    {
      id: 'prg-hifz-18',
      slug: 'hifz-18para',
      name: 'Hifz-18para',
      arabicTitle: 'قسم حفظ القرآن (١٨ جزءاً)',
      shortDescription:
        'Intermediate Tahfizul Quran division covering Juz 9 to 18 alongside structured daily Amukhta (Manzil) revision cycles.',
      fullDescription:
        'Designed for students advancing beyond 8 Juz, the Hifz-18para division balances steady new memorization with rigorous multi-Juz daily Amukhta audits and mutashabihat clarity under senior Huffaz examiners.',
      duration: '1 Year',
      medium: 'Arabic Tajweed & Bengali',
      eligibility: 'Verified mastery of 8 Juz (Hifz-08para or equivalent assessment)',
      schedule: 'Full-Time Residential & Day Track · Starts after Fajr',
      mediaKey: 'hifz',
      status: 'Published',
    },
    {
      id: 'prg-hifz-30',
      slug: 'hifz-30para',
      name: 'Hifz-30para',
      arabicTitle: 'قسم حفظ القرآن الكامل (٣٠ جزءاً)',
      shortDescription:
        'Final memorization stage completing all 30 Juz of the Noble Quran with accuracy, fluency, and formal Khatam evaluation.',
      fullDescription:
        'In Hifz-30para, learners complete the remaining Juz of the Noble Quran while maintaining continuous revision of all previously memorized portions, culminating in complete Khatam-ul-Quran oral verification before entering full Dour/Revision.',
      duration: '1 Year',
      medium: 'Arabic Tajweed & Bengali',
      eligibility: 'Verified mastery of 18 Juz (Hifz-18para or equivalent assessment)',
      schedule: 'Full-Time Residential & Day Track · Starts after Fajr',
      mediaKey: 'hifz',
      status: 'Published',
    },
    {
      id: 'prg-hifz-rev',
      slug: 'hifz-revision',
      name: 'Hifz-Revision',
      arabicTitle: 'قسم المراجعة والتثبيت للقرآن',
      shortDescription:
        'Intensive Dour and Sabina consolidation program strengthening 30-Juz retention, speed, mutashabihat, and Qira’at accuracy.',
      fullDescription:
        'For students who have completed 30 Juz, the Hifz-Revision (Dour) division provides structured high-volume Manzil recitations, paired Takrar, Sabina sessions, and Husnul Qira’at board examinations to ensure lifelong Quranic mastery.',
      duration: '6 Months – 1 Year',
      medium: 'Arabic Tajweed & Qira’at',
      eligibility: 'Completion of full 30 Juz Hifzul Quran',
      schedule: 'Saturday – Thursday · Full-Time Revision Schedule',
      mediaKey: 'hifz',
      status: 'Published',
    },
    {
      id: 'prg-madani-1',
      slug: 'madani-nesab-1st',
      name: 'Madani Nesab 1st',
      arabicTitle: 'النصاب المدني — السنة الأولى',
      shortDescription:
        'First-year Madani Nesab classical curriculum introducing foundational Arabic grammar (Sarf & Nahw), vocabulary, and basic Fiqh.',
      fullDescription:
        'Madani Nesab 1st Year establishes core mastery of Arabic morphology (Sarf), introductory syntax (Nahw), spoken and written Arabic immersion, essential Hanafi Fiqh, Seerah, and integrated general academic subjects.',
      duration: '1 Academic Year',
      medium: 'Arabic & Bengali',
      eligibility: 'Completion of Nazera / Hifz & primary literacy assessment',
      schedule: 'Saturday – Thursday · 08:00 AM – 04:00 PM + Evening Takrar',
      mediaKey: 'library',
      status: 'Published',
    },
    {
      id: 'prg-madani-2',
      slug: 'madani-nesab-2nd',
      name: 'Madani Nesab 2nd',
      arabicTitle: 'النصاب المدني — السنة الثانية',
      shortDescription:
        'Second-year Madani Nesab advancing classical Arabic syntax, direct text comprehension, Usul, Hadith primers, and Fiqh.',
      fullDescription:
        'Madani Nesab 2nd Year deepens classical text proficiency through intermediate Nahw and Sarf, Qasasun Nabiyyin and Arabic literature, structured Fiqh texts, Tajweed application, and guided peer Takrar.',
      duration: '1 Academic Year',
      medium: 'Arabic & Bengali',
      eligibility: 'Successful completion of Madani Nesab 1st or placement exam',
      schedule: 'Saturday – Thursday · 08:00 AM – 04:00 PM + Evening Takrar',
      mediaKey: 'library',
      status: 'Published',
    },
    {
      id: 'prg-madani-3',
      slug: 'madani-nesab-3rd',
      name: 'Madani Nesab 3rd',
      arabicTitle: 'النصاب المدني — السنة الثالثة',
      shortDescription:
        'Third-year Madani Nesab specializing in higher Arabic rhetoric (Balaghah), Tafsir studies, Hadith commentary, and advanced Fiqh.',
      fullDescription:
        'Madani Nesab 3rd Year transitions scholars into independent reading of primary Islamic sources—covering Kafiyah/Hidayatun Nahw, Balaghah, Nurul Anwar/Usool, Mukhtasar al-Quduri, Tafsir selections, and Mishkat preparation.',
      duration: '1 Academic Year',
      medium: 'Arabic & Bengali',
      eligibility: 'Successful completion of Madani Nesab 2nd or placement exam',
      schedule: 'Saturday – Thursday · 08:00 AM – 04:00 PM + Evening Takrar',
      mediaKey: 'campus',
      status: 'Published',
    },
  ],
  calendar: [
    {
      id: 'cal-1',
      dateRange: '05 Dec – 09 Dec 2026',
      hijriReference: '24 – 28 Jumada al-Akhirah 1448 AH',
      eventTitle: 'Quarterly Hifz & Tajweed Oral Board Examination',
      eventTitleBengali: 'ত্রৈমাসিক হিফজ ও তাজবীদ মৌখিক পরীক্ষা',
      category: 'Examination',
    },
    {
      id: 'cal-2',
      dateRange: '15 Dec – 26 Dec 2026',
      hijriReference: '05 – 16 Rajab 1448 AH',
      eventTitle: 'Annual Examination 2026 (All Streams)',
      eventTitleBengali: 'বার্ষিক পরীক্ষা ২০২৬ (সকল বিভাগ)',
      category: 'Examination',
    },
    {
      id: 'cal-3',
      dateRange: '02 Jan 2027',
      hijriReference: '23 Rajab 1448 AH',
      eventTitle: 'Annual Result Publication & Parent-Teacher Conference',
      eventTitleBengali: 'বার্ষিক ফলাফল প্রকাশ ও অভিভাবক সম্মেলন',
      category: 'Term',
    },
    {
      id: 'cal-4',
      dateRange: '05 Jan – 25 Jan 2027',
      hijriReference: '26 Rajab – 16 Shaban 1448 AH',
      eventTitle: 'New Academic Session Admission & Placement Tests',
      eventTitleBengali: 'নতুন শিক্ষাবর্ষের ভর্তি ও মূল্যায়ন কার্যক্রম',
      category: 'Admission',
    },
  ],
  notices: [
    {
      id: 'NTC-2026-14',
      title: 'আগামী ১৫ ডিসেম্বর থেকে বার্ষিক পরীক্ষা শুরু হবে।',
      titleEnglish: 'Annual Examination 2026 Schedule Announcement',
      date: '2026-11-24',
      category: 'Important',
      audience: 'All Students & Guardians',
      description:
        'আগামী ১৫ ডিসেম্বর থেকে বার্ষিক পরীক্ষা শুরু হবে। সকল শিক্ষার্থীকে নির্ধারিত সময়ে উপস্থিত থাকার নির্দেশ দেওয়া হলো। প্রবেশপত্র আগামী ১০ ডিসেম্বর থেকে নিজ নিজ ক্যাম্পাস অফিস হতে সংগ্রহ করা যাবে।',
      pdfAttachment: 'Annual_Exam_Routine_2026.pdf',
      status: 'Published',
    },
    {
      id: 'NTC-2026-13',
      title: 'নতুন শিক্ষাবর্ষ ২০২৬-২০২৭ এর ভর্তি আবেদন ও সাক্ষাৎকার সূচি',
      titleEnglish: 'New Session 2026–2027 Admission Circular',
      date: '2026-11-20',
      category: 'Admission',
      audience: 'Prospective Students & Guardians',
      description:
        'মাহাদুশ শায়খ ইদ্রিস আল-ইসলামীর নূরানী, নাজেরা, হিফজ ও মাদানী নেসাব বিভাগে নতুন শিক্ষাবর্ষের ভর্তি ফরম বিতরণ ও অনলাইন আবেদন শুরু হয়েছে। প্রতি শনিবার ও মঙ্গলবার সকাল ৯টায় মৌখিক ও লিখিত মূল্যায়ন অনুষ্ঠিত হবে।',
      pdfAttachment: 'Admission_Circular_2026_2027.pdf',
      status: 'Published',
    },
    {
      id: 'NTC-2026-12',
      title: 'অভিভাবক সম্মেলন ও মাসিক হিফজ মূল্যায়ন প্রতিবেদন প্রদান',
      titleEnglish: 'Guardian Conference & Monthly Hifz Assessment Report',
      date: '2026-11-15',
      category: 'Academic',
      audience: 'Guardians',
      description:
        'হিফজ ও নাজেরা বিভাগের অভিভাবকবৃন্দকে আগামী শনিবার সকাল ১০:০০ ঘটিকায় উত্তরা মূল ক্যাম্পাসে উপস্থিত হয়ে শিক্ষার্থীর মাসিক সবক ও আমুখতা প্রতিবেদন সংগ্রহের অনুরোধ করা হলো।',
      status: 'Published',
    },
    {
      id: 'NTC-2026-11',
      title: 'শীতকালীন দারুল ইকামা ও জামাত সময়সূচি হালনাগাদ',
      titleEnglish: 'Winter Residential & Congregation Schedule Update',
      date: '2026-11-10',
      category: 'General',
      audience: 'Residential Students',
      description:
        'শীতকালীন মৌসুম উপলক্ষে আগামী সপ্তাহ থেকে ফজরের জামাত সকাল ০৫:৩০ মিনিটে এবং রাতের তাকরার রাত ০৯:৪৫ মিনিটে সমাপ্ত হবে।',
      status: 'Published',
    },
  ],
  facilities: [
    {
      id: 'fac-1',
      title: 'Structured Classrooms',
      category: 'Classrooms',
      description:
        'Well-lit, ventilated classrooms arranged for focused Kitab lectures, Arabic grammar instruction, and general studies.',
      capacityNote: '32 classrooms across 3 campuses',
      mediaKey: 'classroom',
      status: 'Published',
    },
    {
      id: 'fac-2',
      title: 'Central Kitab & Reference Library',
      category: 'Library',
      description:
        'Curated collection of Tafsir, Hadith, Fiqh encyclopedias, Arabic lexicons, and national reference textbooks.',
      capacityNote: '4,200+ indexed volumes',
      mediaKey: 'library',
      status: 'Published',
    },
    {
      id: 'fac-3',
      title: 'Computer & Language Lab',
      category: 'Computer Lab',
      description:
        'Supervised workstations supporting ICT coursework, digital Arabic audio exercises, and General Education assignments.',
      capacityNote: '28 student workstations',
      mediaKey: 'lab',
      status: 'Published',
    },
    {
      id: 'fac-4',
      title: 'Darul Iqamah (Student Accommodation)',
      category: 'Student Accommodation',
      description:
        'Clean residential rooms under 24-hour Nigran and warden supervision with structured study and rest schedules.',
      capacityNote: 'Block A & Hifz Bhaban Block B',
      mediaKey: 'campus',
      status: 'Published',
    },
    {
      id: 'fac-5',
      title: 'Institutional Dining Facilities',
      category: 'Dining Facilities',
      description:
        'Hygienic institutional kitchen serving three balanced daily meals prepared under committee quality oversight.',
      capacityNote: 'Full-boarding meal plan',
      mediaKey: 'campus',
      status: 'Published',
    },
    {
      id: 'fac-6',
      title: 'Masjid & Prayer Hall',
      category: 'Prayer Facilities',
      description:
        'Spacious prayer and Hifz hall dedicated to five daily congregational prayers, Jumu’ah khutbah, and quiet Quran study.',
      capacityNote: 'Dedicated Wudu & congregation area',
      mediaKey: 'hifz',
      status: 'Published',
    },
  ],
  events: [
    {
      id: 'evt-1',
      title: 'Annual Seerah Seminar & Ethical Leadership Symposium',
      category: 'Seminars',
      date: '2026-12-03',
      venue: 'Main Campus Auditorium — Uttara',
      shortDescription:
        'Scholars and senior educators discuss Prophetic pedagogy and character formation in contemporary education.',
      fullDetails:
        'Open to senior Kitab students, General Education upper classes, and guardians. Includes keynote lectures, student paper presentations, and Q&A.',
      mediaKey: 'seminar',
      status: 'Published',
    },
    {
      id: 'evt-2',
      title: 'Faculty Tajweed & Pedagogical Refinement Workshop',
      category: 'Teacher Training',
      date: '2026-11-28',
      venue: 'Conference Hall — Uttara',
      shortDescription:
        'Structured training session on uniform Makharij assessment rubrics and classroom lesson pacing.',
      fullDetails:
        'Mandatory professional development workshop for all Hifz, Nazera, and Deeniyat instructors across the three campuses.',
      mediaKey: 'classroom',
      status: 'Published',
    },
    {
      id: 'evt-3',
      title: 'Inter-Campus Husnul Qira’at & Arabic Debate Competition',
      category: 'Academic Competitions',
      date: '2026-11-18',
      venue: 'Hifz Hall & Auditorium',
      shortDescription:
        'Students from Uttara, Banani, and Mirpur competed in Quranic recitation, Arabic speech, and Fiqh quiz rounds.',
      fullDetails:
        'Evaluated by a three-member panel of senior Qaris and Arabic instructors, recognizing top performers across five age groups.',
      mediaKey: 'hifz',
      status: 'Published',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'Main Campus Courtyard Morning Assembly',
      category: 'Campus',
      type: 'photo',
      mediaKey: 'campus',
      date: '2026-11-12',
      status: 'Published',
    },
    {
      id: 'gal-2',
      title: 'Tahfizul Quran Sabaq & Manzil Session',
      category: 'Students',
      type: 'photo',
      mediaKey: 'hifz',
      date: '2026-11-10',
      status: 'Published',
    },
    {
      id: 'gal-3',
      title: 'Arabic Grammar Dars with Senior Ustadh',
      category: 'Academic Activities',
      type: 'photo',
      mediaKey: 'classroom',
      date: '2026-11-08',
      status: 'Published',
    },
    {
      id: 'gal-4',
      title: 'Institutional Seminar & Scholarly Address',
      category: 'Events',
      type: 'video',
      mediaKey: 'seminar',
      duration: '04:18',
      date: '2026-11-04',
      status: 'Published',
    },
    {
      id: 'gal-5',
      title: 'Central Kitab Library Study Hours',
      category: 'Campus',
      type: 'photo',
      mediaKey: 'library',
      date: '2026-10-29',
      status: 'Published',
    },
    {
      id: 'gal-6',
      title: 'Computer & Language Lab Workshop',
      category: 'Training & Workshops',
      type: 'photo',
      mediaKey: 'lab',
      date: '2026-10-22',
      status: 'Published',
    },
  ],
  downloads: [
    {
      id: 'dl-1',
      title: 'Mahadush Shaikh Idris Al-Islami Institutional Prospectus (2026–2027)',
      category: 'Prospectus',
      fileName: 'Mahadush_Shaikh_Idris_Al_Islami_Prospectus_2026_2027.txt',
      fileSize: '1.8 MB (PDF Summary)',
      updatedAt: '2026-11-18',
      summary:
        'Complete overview of academic streams, residential facilities, daily schedule, and fee structure.',
      status: 'Published',
    },
    {
      id: 'dl-2',
      title: 'Official Admission Application Form (Printable)',
      category: 'Admission Forms',
      fileName: 'Mahadush_Shaikh_Idris_Al_Islami_Admission_Form.txt',
      fileSize: '420 KB',
      updatedAt: '2026-11-15',
      summary:
        'Printable admission form for guardians applying offline at Uttara, Banani, or Mirpur campuses.',
      status: 'Published',
    },
    {
      id: 'dl-3',
      title: 'Academic Calendar 2026–2027 (Hijri & Gregorian)',
      category: 'Academic Calendar',
      fileName: 'Academic_Calendar_2026_2027.txt',
      fileSize: '310 KB',
      updatedAt: '2026-11-10',
      summary:
        'Approved term dates, examination windows, Ramadan break, and parent-teacher conference dates.',
      status: 'Published',
    },
    {
      id: 'dl-4',
      title: 'Annual Examination 2026 Schedule & Guidelines',
      category: 'Public Notices',
      fileName: 'Annual_Exam_Routine_2026.txt',
      fileSize: '280 KB',
      updatedAt: '2026-11-24',
      summary:
        'Detailed date-sheet and examination hall rules for Kitab, Hifz, Nazera, Deeniyat, and General divisions.',
      status: 'Published',
    },
    {
      id: 'dl-syl-nurani',
      title: 'Nurani Division Academic Syllabus',
      category: 'Syllabus',
      programSlug: 'nurani',
      fileName: 'Nurani_Syllabus_2026_2027.pdf',
      fileSize: '420 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'Foundational Noorani Qaida, Arabic phonetics, Masnoon Duas, and primary Bengali, English, and numeracy syllabus.',
      syllabusTopics: [
        'Noorani Qaida Makharij, Harakat & Huruf Recognition',
        'Essential Kalimah, Masnoon Duas & Practical Salah Basics',
        'Foundational Bengali, English & Primary Arithmetic',
      ],
      status: 'Published',
    },
    {
      id: 'dl-syl-nazera',
      title: 'Nazera & Tajweed Complete Syllabus',
      category: 'Syllabus',
      programSlug: 'nazera',
      fileName: 'Nazera_Tajweed_Syllabus_2026_2027.pdf',
      fileSize: '430 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'Step-by-step Makharij, Sifat, Noorani Qaida, and complete 30-Juz Mushaf fluent reading syllabus.',
      syllabusTopics: [
        'Stage 1: Makharij al-Huruf & Tajweed Rules (Noon/Meem Sakinah, Madd)',
        'Stage 2: Guided Recitation of Juz 30 & Selected Surahs',
        'Stage 3: Complete 30-Juz Fluent Mushaf Recitation & Oral Evaluation',
      ],
      status: 'Published',
    },
    {
      id: 'dl-syl-hifz-08',
      title: 'Hifz-08para Memorization Syllabus',
      category: 'Syllabus',
      programSlug: 'hifz-08para',
      fileName: 'Hifz_08para_Syllabus_2026_2027.pdf',
      fileSize: '460 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'First 8 Juz memorization milestones with Sabaq, Sabqi, Tajweed precision, and daily evaluation targets.',
      syllabusTopics: [
        'Juz 30, Juz 29 & Sequential 8 Juz Memorization Plan',
        'Daily Sabaq, Sabqi & Introductory Amukhta Routine',
        'Core Literacy & Quarterly Oral Hifz Board Evaluation',
      ],
      status: 'Published',
    },
    {
      id: 'dl-syl-hifz-18',
      title: 'Hifz-18para Intermediate Syllabus',
      category: 'Syllabus',
      programSlug: 'hifz-18para',
      fileName: 'Hifz_18para_Syllabus_2026_2027.pdf',
      fileSize: '480 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'Intermediate Tahfizul Quran syllabus advancing from Juz 9 to 18 with multi-Juz Manzil audits.',
      syllabusTopics: [
        'Juz 9 – Juz 18 Structured Daily Sabaq Targets',
        'Daily 2-Juz Amukhta & Mutashabihat Differentiation',
        'Quarterly Oral Board & Tajweed Refinement Checks',
      ],
      status: 'Published',
    },
    {
      id: 'dl-syl-hifz-30',
      title: 'Hifz-30para Complete Khatam Syllabus',
      category: 'Syllabus',
      programSlug: 'hifz-30para',
      fileName: 'Hifz_30para_Syllabus_2026_2027.pdf',
      fileSize: '510 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'Final memorization stage completing all 30 Juz of the Noble Quran and formal Khatam assessment.',
      syllabusTopics: [
        'Juz 19 – Juz 30 Completion & Full Mushaf Integration',
        'High-Precision Mutashabihat & Waqf/Ibtida Application',
        'Complete 30-Juz Khatam Oral Certification Board',
      ],
      status: 'Published',
    },
    {
      id: 'dl-syl-hifz-rev',
      title: 'Hifz-Revision (Dour & Consolidation) Syllabus',
      category: 'Syllabus',
      programSlug: 'hifz-revision',
      fileName: 'Hifz_Revision_Syllabus_2026_2027.pdf',
      fileSize: '450 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'Structured Dour and Sabina consolidation plan for Huffaz strengthening full 30-Juz retention.',
      syllabusTopics: [
        'Daily 5–10 Juz Dour Cycle & Paired Takrar',
        'Sabina & Taraweeh Preparation Standards',
        'National Hifz & Qira’at Competition Readiness',
      ],
      status: 'Published',
    },
    {
      id: 'dl-syl-madani-1',
      title: 'Madani Nesab 1st Year Syllabus',
      category: 'Syllabus',
      programSlug: 'madani-nesab-1st',
      fileName: 'Madani_Nesab_1st_Syllabus_2026_2027.pdf',
      fileSize: '580 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'First-year Madani Nesab classical Arabic grammar, direct Arabic reading, foundational Fiqh, and general subjects.',
      syllabusTopics: [
        'Al-Sarf & Al-Nahw Foundations (Mizanus Sarf, Nahw Mir)',
        'Direct Arabic Vocabulary & Spoken Immersion (Al-Tariqah Al-Asriyah)',
        'Foundational Hanafi Fiqh, Seerah & Integrated General Studies',
      ],
      status: 'Published',
    },
    {
      id: 'dl-syl-madani-2',
      title: 'Madani Nesab 2nd Year Syllabus',
      category: 'Syllabus',
      programSlug: 'madani-nesab-2nd',
      fileName: 'Madani_Nesab_2nd_Syllabus_2026_2027.pdf',
      fileSize: '610 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'Second-year Madani Nesab covering intermediate Arabic syntax, Qasasun Nabiyyin, Fiqh, and Hadith primers.',
      syllabusTopics: [
        'Intermediate Nahw & Sarf Application (Hidayatun Nahw, Ilmus Sighah)',
        'Qasasun Nabiyyin & Classical Arabic Literature Comprehension',
        'Nurul Idah / Quduri & Selected Hadith Studies',
      ],
      status: 'Published',
    },
    {
      id: 'dl-syl-madani-3',
      title: 'Madani Nesab 3rd Year Syllabus',
      category: 'Syllabus',
      programSlug: 'madani-nesab-3rd',
      fileName: 'Madani_Nesab_3rd_Syllabus_2026_2027.pdf',
      fileSize: '640 KB (PDF)',
      updatedAt: '2026-11-22',
      summary:
        'Third-year Madani Nesab covering Arabic rhetoric (Balaghah), Usool al-Fiqh, Tafsir, and senior Hadith preparation.',
      syllabusTopics: [
        'Higher Arabic Syntax & Balaghah (Kafiyah, Durusul Balaghah)',
        'Usool al-Fiqh, Mukhtasar al-Quduri & Tafsir Al-Jalalayn Selections',
        'Hadith Commentary Preparation & Written Research Seminars',
      ],
      status: 'Published',
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      category: 'Admissions',
      question: 'When are admissions open for Hifz, Nazera, and General Education?',
      answer:
        'Hifz and Nazera accept rolling assessments throughout the year subject to seat availability. Kitab and General Education intake opens annually ahead of the new session.',
    },
    {
      id: 'faq-2',
      category: 'Residential Life',
      question: 'Is residential (Darul Iqamah) boarding mandatory for Hifz students?',
      answer:
        'No. We offer both Full Boarding residential rooms and structured Day-Scholar shifts, though residential boarding is recommended for full-time Hifz consistency.',
    },
    {
      id: 'faq-3',
      category: 'Curriculum',
      question: 'Do Hifz and Kitab students also study English and Mathematics?',
      answer:
        'Yes. Core literacy, Bengali, English, and Mathematics are integrated into our daily timetable so students maintain strong foundational skills.',
    },
    {
      id: 'faq-4',
      category: 'Results & Fees',
      question: 'How can guardians verify published examination results?',
      answer:
        'Approved term results can be searched publicly on our Academics page under Examination & Results using the authorized Student ID and examination session.',
    },
  ],
  residentialLife: {
    routine: [
      { id: 'res-1', time: '04:45 AM – 05:30 AM', activity: 'Tahajjud, Fajr Congregation & Morning Adhkar' },
      { id: 'res-2', time: '05:45 AM – 07:30 AM', activity: 'Morning Quran Sabaq / Kitab Mutala’ah' },
      { id: 'res-3', time: '08:00 AM – 01:15 PM', activity: 'Structured Classroom Instruction & General Studies' },
      { id: 'res-4', time: '01:30 PM – 03:00 PM', activity: 'Zuhr Prayer, Balanced Lunch & Midday Rest (Qaylulah)' },
      { id: 'res-5', time: '04:00 PM – 05:30 PM', activity: 'Asr Prayer, Outdoor Recreation & Sabqi Revision' },
      { id: 'res-6', time: '06:00 PM – 09:30 PM', activity: 'Maghrib, Supervised Takrar Study Hall, Isha & Dinner' },
    ],
    supervisionParagraph1:
      'Each residential room is overseen by a resident Nigran and senior warden responsible for attendance at congregational prayers, evening Takrar discipline, cleanliness, and guardian communication.',
    supervisionParagraph2:
      'Balanced daily meals, filtered drinking water, and scheduled weekly guardian visiting hours are strictly maintained.',
  },
  admissionConfig: {
    isOpen: true,
    sessionLabel: 'Academic Session 2026–2027 (1447–1448 AH)',
    deadline: '25 January 2027',
    circularTitle: 'Admissions Open for Session 2026–2027',
    circularTitleBengali: 'শিক্ষাবর্ষ ২০২৬-২০২৭ এর ভর্তি কার্যক্রম চলছে',
    eligibilityNote:
      'Applicants are placed according to age, prior Quran recitation fluency, and basic literacy assessment.',
    requirements: [
      'Copy of Birth Registration Certificate',
      'Two recent passport-size photographs of the student',
      'Copy of Father / Legal Guardian National ID (NID)',
      'Transfer Certificate (TC) or recent progress report (for transferring students)',
    ],
    printableFormFileName: 'Mahadush_Shaikh_Idris_Admission_Form_2026.pdf',
    printableFormFileSize: '420 KB (Official PDF)',
    printableFormUpdatedAt: '2026-11-20',
  },
  contactInfo: {
    institutionName: 'Mahadush Shaikh Idris Al-Islami',
    tagline: 'Islamic Scholarship & Modern Education',
    mainAddress: 'Plot 14, Road 09, Sector 11, Uttara, Dhaka 1230, Bangladesh',
    phone: '+880 2-8931420',
    email: 'office@mahadushshaikhidris.edu.bd',
    officeHours: 'Saturday – Thursday · 08:00 AM – 04:30 PM',
    campuses: [
      {
        name: 'Main Campus — Uttara',
        address: 'Plot 14, Road 09, Sector 11, Uttara, Dhaka 1230',
        phone: '+880 2-8931420',
        hours: 'Saturday – Thursday · 07:30 AM – 04:30 PM',
        streams: 'Kitab / Qawmi, Hifz, Deeniyat, Darul Iqamah (Residential)',
        mapQuery: 'Sector 11, Uttara, Dhaka 1230',
      },
      {
        name: 'Banani Branch',
        address: 'House 42, Road 11, Block F, Banani, Dhaka 1213',
        phone: '+880 1711-482910',
        hours: 'Saturday – Thursday · 08:00 AM – 05:00 PM',
        streams: 'Nazera, Arabic Language, Deeniyat Evening Track',
        mapQuery: 'Road 11, Banani, Dhaka 1213',
      },
      {
        name: 'Girls Wing — Mirpur',
        address: 'Avenue 03, Mirpur DOHS, Dhaka 1216',
        phone: '+880 1912-774512',
        hours: 'Saturday – Thursday · 07:45 AM – 02:30 PM',
        streams: 'General Education (Classes 1–10), Deeniyat, Nazera',
        mapQuery: 'Mirpur DOHS, Dhaka 1216',
      },
    ],
    socialLinks: {
      facebook: 'https://facebook.com',
      youtube: 'https://youtube.com',
      linkedin: 'https://linkedin.com',
    },
  },
  publicResults: [
    {
      studentId: 'MS-2026-0101',
      examSession: 'First Term 2026',
      program: 'Kitab / Qawmi',
      classLevel: 'Mishkat (Fazilat 1st Year)',
      totalMarks: 264,
      maxMarks: 300,
      grade: 'A+',
      taqdir: 'Mumtaz',
      resultStatus: 'Distinction',
      published: true,
    },
    {
      studentId: 'MS-2026-0102',
      examSession: 'Monthly Hifz Evaluation — Nov',
      program: 'Hifz',
      classLevel: 'Hifz Takmil (Para 24)',
      totalMarks: 186,
      maxMarks: 200,
      grade: 'A+',
      taqdir: 'Mumtaz',
      resultStatus: 'Distinction',
      published: true,
    },
    {
      studentId: 'MS-2026-0103',
      examSession: 'Mid-Term 2026',
      program: 'General Education',
      classLevel: 'Class 8 (Alim Prep)',
      totalMarks: 271,
      maxMarks: 300,
      grade: 'A+',
      taqdir: 'First Division',
      resultStatus: 'Distinction',
      published: true,
    },
    {
      studentId: 'MS-2026-0104',
      examSession: 'First Term 2026',
      program: 'Nazera',
      classLevel: 'Nazera Level 2',
      totalMarks: 89,
      maxMarks: 100,
      grade: 'A+',
      taqdir: 'Mumtaz',
      resultStatus: 'Passed',
      published: true,
    },
  ],
  publicApplications: [],
  contactInquiries: [
    {
      id: 'INQ-2026-01',
      submittedAt: '2026-11-23',
      name: 'Haji Abdus Sattar',
      email: 'sattar.guardian@example.com',
      phone: '+880 1715-882410',
      subject: 'Admissions & Assessment',
      message:
        'Assalamu Alaikum. I would like to inquire about residential Hifz seat availability for my 10-year-old son at the Uttara Main Campus for the January intake.',
      status: 'New',
    },
    {
      id: 'INQ-2026-02',
      submittedAt: '2026-11-21',
      name: 'Mrs. Nasreen Akter',
      email: 'nasreen.akter@example.com',
      phone: '+880 1819-443012',
      subject: 'Academic Programs',
      message:
        'Could you confirm whether the Girls Wing in Mirpur offers afternoon Deeniyat classes for Class 6 school students?',
      status: 'Reviewed',
      adminNote: 'Confirmed afternoon shift (03:30–05:30 PM) via telephone.',
    },
  ],
  auditLog: [
    {
      id: 'aud-1',
      actor: 'Maulana Tariqul Islam (Principal)',
      action: 'Published Annual Examination 2026 notice (NTC-2026-14)',
      section: 'Notice Board',
      timestamp: '2026-11-24 10:15',
    },
    {
      id: 'aud-2',
      actor: 'Academic Coordinator',
      action: 'Published approved First Term & Hifz Evaluation results',
      section: 'Examination & Results',
      timestamp: '2026-11-22 15:40',
    },
  ],
};

interface CmsContextValue {
  data: CmsSiteData;
  setActiveAdminActor: (actor: AdminRole) => void;
  updateStatistics: (id: string, value: string) => void;
  updateStatistic: (id: string, patch: Partial<CmsStatistic>) => void;
  updateAdmissionConfig: (patch: Partial<CmsSiteData['admissionConfig']>) => void;
  updateSlideStatus: (id: string, status: ContentStatus) => void;
  updateSlide: (id: string, patch: Partial<CmsHeroSlide>) => void;
  addSlide: (slide: CmsHeroSlide) => void;
  deleteSlide: (id: string) => void;
  addProgram: (program: CmsProgram) => void;
  updateProgram: (id: string, patch: Partial<CmsProgram>) => void;
  deleteProgram: (id: string) => void;
  addCalendarItem: (item: CmsCalendarItem) => void;
  deleteCalendarItem: (id: string) => void;
  addNotice: (notice: CmsNotice) => void;
  updateNotice: (id: string, patch: Partial<CmsNotice>) => void;
  updateNoticeStatus: (id: string, status: ContentStatus) => void;
  deleteNotice: (id: string) => void;
  addDownload: (item: CmsDownloadItem) => void;
  updateDownload: (id: string, patch: Partial<CmsDownloadItem>) => void;
  updateDownloadStatus: (id: string, status: ContentStatus) => void;
  deleteDownload: (id: string) => void;
  updateLeader: (id: string, patch: Partial<CmsLeader>) => void;
  addTeacher: (teacher: CmsTeacherProfile) => void;
  updateTeacher: (id: string, patch: Partial<CmsTeacherProfile>) => void;
  deleteTeacher: (id: string) => void;
  addFacility: (facility: CmsFacility) => void;
  updateFacility: (id: string, patch: Partial<CmsFacility>) => void;
  updateFacilityStatus: (id: string, status: ContentStatus) => void;
  deleteFacility: (id: string) => void;
  addEvent: (event: CmsEvent) => void;
  updateEvent: (id: string, patch: Partial<CmsEvent>) => void;
  updateEventStatus: (id: string, status: ContentStatus) => void;
  deleteEvent: (id: string) => void;
  addGalleryItem: (item: CmsGalleryItem) => void;
  updateGalleryItem: (id: string, patch: Partial<CmsGalleryItem>) => void;
  updateGalleryStatus: (id: string, status: ContentStatus) => void;
  deleteGalleryItem: (id: string) => void;
  addFaq: (faq: CmsFaqItem) => void;
  updateFaq: (id: string, patch: Partial<CmsFaqItem>) => void;
  deleteFaq: (id: string) => void;
  updateResidentialLife: (patch: Partial<CmsResidentialConfig>) => void;
  addPublicResult: (result: PublicExamResult) => void;
  togglePublicResultPublish: (studentId: string, examSession: string) => void;
  deletePublicResult: (studentId: string, examSession: string) => void;
  submitPublicApplication: (submission: PublicAdmissionSubmission) => void;
  updatePublicApplicationStatus: (
    referenceNo: string,
    status: PublicAdmissionSubmission['status'],
    enrolledStudentId?: string
  ) => void;
  submitContactInquiry: (inquiry: PublicContactInquiry) => void;
  updateInquiryStatus: (
    id: string,
    status: PublicContactInquiry['status'],
    adminNote?: string
  ) => void;
  updateAboutMission: (mission: string, vision: string) => void;
  updateAboutContent: (patch: Partial<CmsSiteData['about']>) => void;
  updateContactInfo: (patch: Partial<CmsSiteData['contactInfo']>) => void;
  importCmsJson: (rawJson: string) => boolean;
  resetCmsDefaults: () => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

const CMS_CHANGE_EVENT = 'madrasatus-cms-change';
let cachedRaw: string | null = null;
let cachedParsed: CmsSiteData = DEFAULT_CMS_DATA;

function subscribeCms(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  const onCustom = () => callback();
  window.addEventListener('storage', onStorage);
  window.addEventListener(CMS_CHANGE_EVENT, onCustom);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CMS_CHANGE_EVENT, onCustom);
  };
}

function getCmsSnapshot(): CmsSiteData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = DEFAULT_CMS_DATA;
      return cachedParsed;
    }
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      const parsed = JSON.parse(raw) as Partial<CmsSiteData>;
      const needsV2Migration = (parsed.cmsVersion ?? 1) < 2;

      const replaceLegacyBrand = (txt?: string): string =>
        (txt ?? '')
          .replace(/Madrasatus Sunnah/g, 'Mahadush Shaikh Idris Al-Islami')
          .replace(/madrasatussunnah\.edu\.bd/g, 'mahadushshaikhidris.edu.bd')
          .replace(/Madrasatus_Sunnah/g, 'Mahadush_Shaikh_Idris_Al_Islami')
          .replace(/মাদ্রাসাতুস সুন্নাহর/g, 'মাহাদুশ শায়খ ইদ্রিস আল-ইসলামীর');

      const mergedAbout = { ...DEFAULT_CMS_DATA.about, ...(parsed.about ?? {}) };
      const mergedContact = { ...DEFAULT_CMS_DATA.contactInfo, ...(parsed.contactInfo ?? {}) };

      const migratedPrograms: CmsProgram[] = (() => {
        const existing = parsed.programs ?? DEFAULT_CMS_DATA.programs;
        if (!needsV2Migration) return existing;
        const legacyIds = new Set([
          'prg-general',
          'prg-deeniyat',
          'prg-hifz',
          'prg-nazera',
          'prg-kitab',
          'prg-arabic',
          'prg-other',
        ]);
        const isUneditedLegacySet =
          existing.length === 7 && existing.every((p) => legacyIds.has(p.id));
        return isUneditedLegacySet ? DEFAULT_CMS_DATA.programs : existing;
      })();

      const migratedStatistics: CmsStatistic[] = (
        parsed.statistics ?? DEFAULT_CMS_DATA.statistics
      ).map((st) =>
        needsV2Migration && st.id === 'stat-3' && st.value === '7'
          ? { ...st, value: String(migratedPrograms.length), note: 'Nurani, Nazera, Hifz & Madani Nesab' }
          : st
      );

      cachedParsed = {
        ...DEFAULT_CMS_DATA,
        ...parsed,
        cmsVersion: 2,
        heroSlides: (parsed.heroSlides ?? DEFAULT_CMS_DATA.heroSlides).map((s) =>
          needsV2Migration
            ? {
                ...s,
                secondaryCtaLabel: replaceLegacyBrand(s.secondaryCtaLabel),
                description: replaceLegacyBrand(s.description),
              }
            : s
        ),
        statistics: migratedStatistics,
        about: needsV2Migration
          ? {
              ...mergedAbout,
              overview: replaceLegacyBrand(mergedAbout.overview),
              history: replaceLegacyBrand(mergedAbout.history),
            }
          : mergedAbout,
        leadership: (parsed.leadership ?? DEFAULT_CMS_DATA.leadership).map((l) =>
          needsV2Migration
            ? {
                ...l,
                shortMessage: replaceLegacyBrand(l.shortMessage),
                fullMessage: replaceLegacyBrand(l.fullMessage),
              }
            : l
        ),
        contactInfo: needsV2Migration
          ? {
              ...mergedContact,
              institutionName:
                mergedContact.institutionName === 'Madrasatus Sunnah'
                  ? DEFAULT_CMS_DATA.contactInfo.institutionName
                  : replaceLegacyBrand(mergedContact.institutionName),
              email: replaceLegacyBrand(mergedContact.email),
            }
          : mergedContact,
        programs: migratedPrograms,
        notices: (parsed.notices ?? DEFAULT_CMS_DATA.notices).map((n) =>
          needsV2Migration
            ? { ...n, description: replaceLegacyBrand(n.description) }
            : n
        ),
        contactInquiries: parsed.contactInquiries ?? DEFAULT_CMS_DATA.contactInquiries,
        publicApplications: parsed.publicApplications ?? DEFAULT_CMS_DATA.publicApplications,
        publicResults: parsed.publicResults ?? DEFAULT_CMS_DATA.publicResults,
        teachers: (parsed.teachers ?? DEFAULT_CMS_DATA.teachers).map((t) => {
          const def = DEFAULT_CMS_DATA.teachers.find((d) => d.id === t.id);
          if (!def) return t;
          const isLegacySnapshot =
            t.mediaKey === undefined &&
            t.photoUrl === undefined &&
            t.bio === undefined &&
            t.experience === undefined &&
            t.email === undefined;
          return {
            ...def,
            ...t,
            email: needsV2Migration && t.email ? replaceLegacyBrand(t.email) : t.email ?? def.email,
            mediaKey: isLegacySnapshot ? def.mediaKey : t.mediaKey,
          };
        }),
        downloads: (() => {
          const existing = parsed.downloads ?? DEFAULT_CMS_DATA.downloads;
          if (needsV2Migration) {
            const nonLegacySyllabus = existing.filter((d) => !d.id.startsWith('dl-syl-'));
            return [
              ...nonLegacySyllabus.map((d) => ({
                ...d,
                title: replaceLegacyBrand(d.title),
                fileName: replaceLegacyBrand(d.fileName),
              })),
              ...DEFAULT_CMS_DATA.downloads.filter((d) => d.category === 'Syllabus'),
            ];
          }
          const hasSyllabus = existing.some((d) => d.category === 'Syllabus');
          if (hasSyllabus) return existing;
          return [
            ...existing,
            ...DEFAULT_CMS_DATA.downloads.filter((d) => d.category === 'Syllabus'),
          ];
        })(),
      };
    }
    return cachedParsed;
  } catch {
    return DEFAULT_CMS_DATA;
  }
}

function getCmsServerSnapshot(): CmsSiteData {
  return DEFAULT_CMS_DATA;
}

function persistCms(nextData: CmsSiteData) {
  try {
    const raw = JSON.stringify(nextData);
    cachedRaw = raw;
    cachedParsed = nextData;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
  } catch {
    // Ignore storage write issues
  }
}

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const data = useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot);

  const appendAudit = useCallback(
    (prev: CmsSiteData, action: string, section: string): CmsAuditEntry[] => [
      {
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        actor: prev.activeAdminActor || 'Principal (Mudir)',
        action,
        section,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      },
      ...prev.auditLog.slice(0, 49),
    ],
    []
  );

  const updateData = useCallback((updater: (prev: CmsSiteData) => CmsSiteData) => {
    const current = getCmsSnapshot();
    persistCms(updater(current));
  }, []);

  const setActiveAdminActor = (actor: AdminRole) => {
    updateData((prev) => ({
      ...prev,
      activeAdminActor: actor,
      auditLog: appendAudit(
        { ...prev, activeAdminActor: actor },
        `Switched active CMS administration role to ${actor}`,
        'Access Control'
      ),
    }));
  };

  const updateStatistics = (id: string, value: string) => {
    updateData((prev) => ({
      ...prev,
      statistics: prev.statistics.map((s) => (s.id === id ? { ...s, value } : s)),
      auditLog: appendAudit(prev, `Updated statistic value to ${value}`, 'Homepage Statistics'),
    }));
  };

  const updateStatistic = (id: string, patch: Partial<CmsStatistic>) => {
    updateData((prev) => ({
      ...prev,
      statistics: prev.statistics.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      auditLog: appendAudit(prev, `Updated homepage statistic (${id})`, 'Homepage Statistics'),
    }));
  };

  const updateAdmissionConfig = (patch: Partial<CmsSiteData['admissionConfig']>) => {
    updateData((prev) => ({
      ...prev,
      admissionConfig: { ...prev.admissionConfig, ...patch },
      auditLog: appendAudit(prev, 'Updated public admission circular settings', 'Admissions'),
    }));
  };

  const todayDate = () => new Date().toISOString().slice(0, 10);

  const updateSlideStatus = (id: string, status: ContentStatus) => {
    updateData((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s) =>
        s.id === id ? { ...s, status, updatedAt: todayDate() } : s
      ),
      auditLog: appendAudit(prev, `Changed hero slide status to ${status}`, 'Hero Slider'),
    }));
  };

  const updateSlide = (id: string, patch: Partial<CmsHeroSlide>) => {
    updateData((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s) =>
        s.id === id ? { ...s, ...patch, updatedAt: todayDate() } : s
      ),
      auditLog: appendAudit(prev, `Edited hero slide content (${id})`, 'Hero Slider'),
    }));
  };

  const addSlide = (slide: CmsHeroSlide) => {
    updateData((prev) => ({
      ...prev,
      heroSlides: [...prev.heroSlides, { ...slide, updatedAt: todayDate() }],
      auditLog: appendAudit(prev, `Added hero slide "${slide.headline}"`, 'Hero Slider'),
    }));
  };

  const deleteSlide = (id: string) => {
    updateData((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((s) => s.id !== id),
      auditLog: appendAudit(prev, `Removed hero slide (${id})`, 'Hero Slider'),
    }));
  };

  const addProgram = (program: CmsProgram) => {
    updateData((prev) => ({
      ...prev,
      programs: [...prev.programs, { ...program, updatedAt: todayDate() }],
      auditLog: appendAudit(prev, `Added academic program "${program.name}"`, 'Academic Programs'),
    }));
  };

  const updateProgram = (id: string, patch: Partial<CmsProgram>) => {
    updateData((prev) => ({
      ...prev,
      programs: prev.programs.map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: todayDate() } : p
      ),
      auditLog: appendAudit(
        prev,
        `Updated academic program (${patch.name ?? id})`,
        'Academic Programs'
      ),
    }));
  };

  const deleteProgram = (id: string) => {
    updateData((prev) => ({
      ...prev,
      programs: prev.programs.filter((p) => p.id !== id),
      auditLog: appendAudit(prev, `Removed academic program (${id})`, 'Academic Programs'),
    }));
  };

  const addCalendarItem = (item: CmsCalendarItem) => {
    updateData((prev) => ({
      ...prev,
      calendar: [...prev.calendar, item],
      auditLog: appendAudit(prev, `Added academic calendar milestone "${item.eventTitle}"`, 'Academic Calendar'),
    }));
  };

  const deleteCalendarItem = (id: string) => {
    updateData((prev) => ({
      ...prev,
      calendar: prev.calendar.filter((c) => c.id !== id),
      auditLog: appendAudit(prev, `Removed academic calendar milestone (${id})`, 'Academic Calendar'),
    }));
  };

  const addNotice = (notice: CmsNotice) => {
    updateData((prev) => ({
      ...prev,
      notices: [{ ...notice, updatedAt: notice.updatedAt ?? todayDate() }, ...prev.notices],
      auditLog: appendAudit(
        prev,
        `Created notice "${notice.titleEnglish}" (${notice.status})`,
        'Notice Board'
      ),
    }));
  };

  const updateNotice = (id: string, patch: Partial<CmsNotice>) => {
    updateData((prev) => ({
      ...prev,
      notices: prev.notices.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: todayDate() } : n
      ),
      auditLog: appendAudit(prev, `Updated notice ${id}`, 'Notice Board'),
    }));
  };

  const updateNoticeStatus = (id: string, status: ContentStatus) => {
    updateData((prev) => ({
      ...prev,
      notices: prev.notices.map((n) =>
        n.id === id ? { ...n, status, updatedAt: todayDate() } : n
      ),
      auditLog: appendAudit(prev, `Updated notice ${id} status to ${status}`, 'Notice Board'),
    }));
  };

  const deleteNotice = (id: string) => {
    updateData((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== id),
      auditLog: appendAudit(prev, `Deleted notice ${id}`, 'Notice Board'),
    }));
  };

  const addDownload = (item: CmsDownloadItem) => {
    updateData((prev) => ({
      ...prev,
      downloads: [item, ...prev.downloads],
      auditLog: appendAudit(prev, `Added document "${item.title}"`, 'Download Center'),
    }));
  };

  const updateDownload = (id: string, patch: Partial<CmsDownloadItem>) => {
    updateData((prev) => ({
      ...prev,
      downloads: prev.downloads.map((d) =>
        d.id === id ? { ...d, ...patch, updatedAt: todayDate() } : d
      ),
      auditLog: appendAudit(prev, `Updated document ${id}`, 'Download Center'),
    }));
  };

  const updateDownloadStatus = (id: string, status: ContentStatus) => {
    updateData((prev) => ({
      ...prev,
      downloads: prev.downloads.map((d) =>
        d.id === id ? { ...d, status, updatedAt: todayDate() } : d
      ),
      auditLog: appendAudit(prev, `Updated download ${id} status to ${status}`, 'Download Center'),
    }));
  };

  const deleteDownload = (id: string) => {
    updateData((prev) => ({
      ...prev,
      downloads: prev.downloads.filter((d) => d.id !== id),
      auditLog: appendAudit(prev, `Removed download item (${id})`, 'Download Center'),
    }));
  };

  const updateLeader = (id: string, patch: Partial<CmsLeader>) => {
    updateData((prev) => ({
      ...prev,
      leadership: prev.leadership.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      auditLog: appendAudit(prev, `Updated leadership profile & message`, 'Leadership'),
    }));
  };

  const addTeacher = (teacher: CmsTeacherProfile) => {
    updateData((prev) => ({
      ...prev,
      teachers: [...prev.teachers, teacher],
      auditLog: appendAudit(prev, `Added faculty member "${teacher.name}"`, 'Faculty Directory'),
    }));
  };

  const updateTeacher = (id: string, patch: Partial<CmsTeacherProfile>) => {
    updateData((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      auditLog: appendAudit(prev, `Updated faculty profile (${patch.name ?? id})`, 'Faculty Directory'),
    }));
  };

  const deleteTeacher = (id: string) => {
    updateData((prev) => ({
      ...prev,
      teachers: prev.teachers.filter((t) => t.id !== id),
      auditLog: appendAudit(prev, `Removed faculty directory entry (${id})`, 'Faculty Directory'),
    }));
  };

  const addFacility = (facility: CmsFacility) => {
    updateData((prev) => ({
      ...prev,
      facilities: [...prev.facilities, { ...facility, updatedAt: todayDate() }],
      auditLog: appendAudit(prev, `Added campus facility "${facility.title}"`, 'Campus Facilities'),
    }));
  };

  const updateFacility = (id: string, patch: Partial<CmsFacility>) => {
    updateData((prev) => ({
      ...prev,
      facilities: prev.facilities.map((f) =>
        f.id === id ? { ...f, ...patch, updatedAt: todayDate() } : f
      ),
      auditLog: appendAudit(prev, `Updated campus facility (${patch.title ?? id})`, 'Campus Facilities'),
    }));
  };

  const updateFacilityStatus = (id: string, status: ContentStatus) => {
    updateData((prev) => ({
      ...prev,
      facilities: prev.facilities.map((f) =>
        f.id === id ? { ...f, status, updatedAt: todayDate() } : f
      ),
      auditLog: appendAudit(prev, `Updated facility ${id} status to ${status}`, 'Campus Facilities'),
    }));
  };

  const deleteFacility = (id: string) => {
    updateData((prev) => ({
      ...prev,
      facilities: prev.facilities.filter((f) => f.id !== id),
      auditLog: appendAudit(prev, `Removed campus facility (${id})`, 'Campus Facilities'),
    }));
  };

  const addEvent = (event: CmsEvent) => {
    updateData((prev) => ({
      ...prev,
      events: [{ ...event, updatedAt: todayDate() }, ...prev.events],
      auditLog: appendAudit(prev, `Added event "${event.title}"`, 'Campus Events'),
    }));
  };

  const updateEvent = (id: string, patch: Partial<CmsEvent>) => {
    updateData((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === id ? { ...e, ...patch, updatedAt: todayDate() } : e
      ),
      auditLog: appendAudit(prev, `Updated event (${patch.title ?? id})`, 'Campus Events'),
    }));
  };

  const updateEventStatus = (id: string, status: ContentStatus) => {
    updateData((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === id ? { ...e, status, updatedAt: todayDate() } : e
      ),
      auditLog: appendAudit(prev, `Updated event ${id} status to ${status}`, 'Campus Events'),
    }));
  };

  const deleteEvent = (id: string) => {
    updateData((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
      auditLog: appendAudit(prev, `Removed campus event (${id})`, 'Campus Events'),
    }));
  };

  const addGalleryItem = (item: CmsGalleryItem) => {
    updateData((prev) => ({
      ...prev,
      gallery: [{ ...item, updatedAt: todayDate() }, ...prev.gallery],
      auditLog: appendAudit(prev, `Added gallery item "${item.title}"`, 'Media Gallery'),
    }));
  };

  const updateGalleryItem = (id: string, patch: Partial<CmsGalleryItem>) => {
    updateData((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) =>
        g.id === id ? { ...g, ...patch, updatedAt: todayDate() } : g
      ),
      auditLog: appendAudit(prev, `Updated gallery item (${patch.title ?? id})`, 'Media Gallery'),
    }));
  };

  const updateGalleryStatus = (id: string, status: ContentStatus) => {
    updateData((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) =>
        g.id === id ? { ...g, status, updatedAt: todayDate() } : g
      ),
      auditLog: appendAudit(prev, `Updated gallery item ${id} status to ${status}`, 'Media Gallery'),
    }));
  };

  const deleteGalleryItem = (id: string) => {
    updateData((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id),
      auditLog: appendAudit(prev, `Removed gallery item (${id})`, 'Media Gallery'),
    }));
  };

  const addFaq = (faq: CmsFaqItem) => {
    updateData((prev) => ({
      ...prev,
      faqs: [...prev.faqs, faq],
      auditLog: appendAudit(prev, `Added FAQ "${faq.question}"`, 'FAQ'),
    }));
  };

  const updateFaq = (id: string, patch: Partial<CmsFaqItem>) => {
    updateData((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      auditLog: appendAudit(prev, `Updated FAQ (${id})`, 'FAQ'),
    }));
  };

  const deleteFaq = (id: string) => {
    updateData((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
      auditLog: appendAudit(prev, `Removed FAQ (${id})`, 'FAQ'),
    }));
  };

  const updateResidentialLife = (patch: Partial<CmsResidentialConfig>) => {
    updateData((prev) => ({
      ...prev,
      residentialLife: { ...prev.residentialLife, ...patch },
      auditLog: appendAudit(prev, 'Updated Residential Life schedule and welfare standards', 'Residential Life'),
    }));
  };

  const addPublicResult = (result: PublicExamResult) => {
    updateData((prev) => {
      const exists = prev.publicResults.some(
        (r) => r.studentId === result.studentId && r.examSession === result.examSession
      );
      const nextResults = exists
        ? prev.publicResults.map((r) =>
            r.studentId === result.studentId && r.examSession === result.examSession ? result : r
          )
        : [result, ...prev.publicResults];
      return {
        ...prev,
        publicResults: nextResults,
        auditLog: appendAudit(
          prev,
          `Published result for ${result.studentId} (${result.examSession})`,
          'Public Results Portal'
        ),
      };
    });
  };

  const togglePublicResultPublish = (studentId: string, examSession: string) => {
    updateData((prev) => ({
      ...prev,
      publicResults: prev.publicResults.map((r) =>
        r.studentId === studentId && r.examSession === examSession
          ? { ...r, published: !r.published }
          : r
      ),
      auditLog: appendAudit(
        prev,
        `Toggled public result visibility for ${studentId} (${examSession})`,
        'Public Results Portal'
      ),
    }));
  };

  const deletePublicResult = (studentId: string, examSession: string) => {
    updateData((prev) => ({
      ...prev,
      publicResults: prev.publicResults.filter(
        (r) => !(r.studentId === studentId && r.examSession === examSession)
      ),
      auditLog: appendAudit(
        prev,
        `Removed public result entry ${studentId} (${examSession})`,
        'Public Results Portal'
      ),
    }));
  };

  const submitPublicApplication = (submission: PublicAdmissionSubmission) => {
    updateData((prev) => ({
      ...prev,
      publicApplications: [submission, ...prev.publicApplications],
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          actor: 'Public Website (/admission)',
          action: `Received online admission application ${submission.referenceNo} (${submission.studentName})`,
          section: 'Online Admissions',
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.auditLog.slice(0, 49),
      ],
    }));
  };

  const updatePublicApplicationStatus = (
    referenceNo: string,
    status: PublicAdmissionSubmission['status'],
    enrolledStudentId?: string
  ) => {
    updateData((prev) => ({
      ...prev,
      publicApplications: prev.publicApplications.map((a) =>
        a.referenceNo === referenceNo
          ? { ...a, status, enrolledStudentId: enrolledStudentId ?? a.enrolledStudentId }
          : a
      ),
      auditLog: appendAudit(
        prev,
        enrolledStudentId
          ? `Approved & enrolled ${referenceNo} as Student ${enrolledStudentId}`
          : `Updated online admission ${referenceNo} status to ${status}`,
        'Online Admissions'
      ),
    }));
  };

  const submitContactInquiry = (inquiry: PublicContactInquiry) => {
    updateData((prev) => ({
      ...prev,
      contactInquiries: [inquiry, ...prev.contactInquiries],
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          actor: 'Public Website (/contact)',
          action: `Received inquiry ${inquiry.id} from ${inquiry.name} (${inquiry.subject})`,
          section: 'Contact Inquiries',
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.auditLog.slice(0, 49),
      ],
    }));
  };

  const updateInquiryStatus = (
    id: string,
    status: PublicContactInquiry['status'],
    adminNote?: string
  ) => {
    updateData((prev) => ({
      ...prev,
      contactInquiries: prev.contactInquiries.map((inq) =>
        inq.id === id
          ? { ...inq, status, adminNote: adminNote !== undefined ? adminNote : inq.adminNote }
          : inq
      ),
      auditLog: appendAudit(prev, `Marked inquiry ${id} as ${status}`, 'Contact Inquiries'),
    }));
  };

  const updateAboutMission = (mission: string, vision: string) => {
    updateData((prev) => ({
      ...prev,
      about: { ...prev.about, mission, vision },
      auditLog: appendAudit(prev, 'Updated Mission & Vision statements', 'About Section'),
    }));
  };

  const updateAboutContent = (patch: Partial<CmsSiteData['about']>) => {
    updateData((prev) => ({
      ...prev,
      about: { ...prev.about, ...patch },
      auditLog: appendAudit(prev, 'Updated institutional overview, mission & vision', 'About Section'),
    }));
  };

  const updateContactInfo = (patch: Partial<CmsSiteData['contactInfo']>) => {
    updateData((prev) => ({
      ...prev,
      contactInfo: { ...prev.contactInfo, ...patch },
      auditLog: appendAudit(prev, 'Updated institutional identity & contact information', 'Contact'),
    }));
  };

  const importCmsJson = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<CmsSiteData>;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.programs)) {
        return false;
      }
      const next: CmsSiteData = {
        ...DEFAULT_CMS_DATA,
        ...parsed,
        auditLog: appendAudit(getCmsSnapshot(), 'Restored CMS data from JSON backup', 'CMS Backup'),
      };
      persistCms(next);
      return true;
    } catch {
      return false;
    }
  };

  const resetCmsDefaults = () => {
    try {
      cachedRaw = null;
      cachedParsed = DEFAULT_CMS_DATA;
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
    } catch {
      // ignore
    }
  };

  return (
    <CmsContext.Provider
      value={{
        data,
        setActiveAdminActor,
        updateStatistics,
        updateStatistic,
        updateAdmissionConfig,
        updateSlideStatus,
        updateSlide,
        addSlide,
        deleteSlide,
        addProgram,
        updateProgram,
        deleteProgram,
        addCalendarItem,
        deleteCalendarItem,
        addNotice,
        updateNotice,
        updateNoticeStatus,
        deleteNotice,
        addDownload,
        updateDownload,
        updateDownloadStatus,
        deleteDownload,
        updateLeader,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addFacility,
        updateFacility,
        updateFacilityStatus,
        deleteFacility,
        addEvent,
        updateEvent,
        updateEventStatus,
        deleteEvent,
        addGalleryItem,
        updateGalleryItem,
        updateGalleryStatus,
        deleteGalleryItem,
        addFaq,
        updateFaq,
        deleteFaq,
        updateResidentialLife,
        addPublicResult,
        togglePublicResultPublish,
        deletePublicResult,
        submitPublicApplication,
        updatePublicApplicationStatus,
        submitContactInquiry,
        updateInquiryStatus,
        updateAboutMission,
        updateAboutContent,
        updateContactInfo,
        importCmsJson,
        resetCmsDefaults,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCmsData() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCmsData must be used inside SiteDataProvider');
  }
  return ctx;
}
