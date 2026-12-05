import type { StaticImageData } from 'next/image';
import heroCampusImg from '@/src/assets/images/hero_madrasa_campus_1795570037501.jpg';
import hifzStudyImg from '@/src/assets/images/hifz_courtyard_study_1795570038237.jpg';
import classroomLectureImg from '@/src/assets/images/classroom_ustadh_lecture_1795571661021.jpg';
import seminarEventImg from '@/src/assets/images/seminar_academic_event_1795571661383.jpg';
import libraryHallImg from '@/src/assets/images/library_kitab_hall_1795570038797.jpg';
import principalPortraitImg from '@/src/assets/images/principal_scholar_portrait_1795571662660.jpg';
import computerLabImg from '@/src/assets/images/computer_science_lab_1795571663507.jpg';
import teacherAbdurRahmanImg from '@/src/assets/images/teacher_abdur_rahman_1796387419015.jpg';
import teacherNurulIslamImg from '@/src/assets/images/teacher_nurul_islam_1796387415959.jpg';
import teacherHafizZakariaImg from '@/src/assets/images/teacher_hafiz_zakaria_1796387417071.jpg';
import teacherMahmudulHasanImg from '@/src/assets/images/teacher_mahmudul_hasan_1796387417077.jpg';
import teacherFatemaZahraImg from '@/src/assets/images/teacher_fatema_zahra_1796387417697.jpg';
import teacherAhmadAzhariImg from '@/src/assets/images/teacher_ahmad_azhari_1796387417963.jpg';

export type MediaKey =
  | 'campus'
  | 'hifz'
  | 'classroom'
  | 'seminar'
  | 'library'
  | 'principal'
  | 'lab'
  | 'teacher-abdur-rahman'
  | 'teacher-nurul-islam'
  | 'teacher-hafiz-zakaria'
  | 'teacher-mahmudul-hasan'
  | 'teacher-fatema-zahra'
  | 'teacher-ahmad-azhari';

export const PUBLIC_MEDIA: Record<
  MediaKey,
  { src: StaticImageData; alt: string; caption: string }
> = {
  campus: {
    src: heroCampusImg,
    alt: 'Mahadush Shaikh Idris Al-Islami main campus courtyard in Dhaka',
    caption: 'Main Campus Courtyard · Uttara, Dhaka',
  },
  hifz: {
    src: hifzStudyImg,
    alt: 'Students reciting and memorizing the Noble Quran in the Hifz hall',
    caption: 'Tahfizul Quran & Tajweed Study Hall',
  },
  classroom: {
    src: classroomLectureImg,
    alt: 'Senior scholar instructing students in Arabic grammar and classical texts',
    caption: 'Kitab & Arabic Grammar Dars',
  },
  seminar: {
    src: seminarEventImg,
    alt: 'Institutional academic seminar and faculty workshop in the auditorium',
    caption: 'Academic Seminar & Training Auditorium',
  },
  library: {
    src: libraryHallImg,
    alt: 'Central Kitab and academic library reading room',
    caption: 'Central Kitab & Reference Library',
  },
  principal: {
    src: principalPortraitImg,
    alt: 'Maulana Tariqul Islam, Principal of Mahadush Shaikh Idris Al-Islami',
    caption: 'Maulana Tariqul Islam · Principal (Mudir)',
  },
  lab: {
    src: computerLabImg,
    alt: 'Modern computer and language laboratory for General Education students',
    caption: 'Computer & Language Laboratory',
  },
  'teacher-abdur-rahman': {
    src: teacherAbdurRahmanImg,
    alt: 'Maulana Abdur Rahman, Shaykhul Hadith & Head of Kitab',
    caption: 'Maulana Abdur Rahman · Head of Kitab',
  },
  'teacher-nurul-islam': {
    src: teacherNurulIslamImg,
    alt: 'Mufti Nurul Islam, Senior Mufti & Head of Deeniyat',
    caption: 'Mufti Nurul Islam · Head of Deeniyat',
  },
  'teacher-hafiz-zakaria': {
    src: teacherHafizZakariaImg,
    alt: 'Qari Hafiz Zakaria, Principal Hifz Examiner',
    caption: 'Qari Hafiz Zakaria · Principal Hifz Examiner',
  },
  'teacher-mahmudul-hasan': {
    src: teacherMahmudulHasanImg,
    alt: 'Prof. Mahmudul Hasan, Academic Coordinator — General Education',
    caption: 'Prof. Mahmudul Hasan · Academic Coordinator',
  },
  'teacher-fatema-zahra': {
    src: teacherFatemaZahraImg,
    alt: 'Ustadha Fatema Tuz Zahra, Senior Instructor — Girls Wing',
    caption: 'Ustadha Fatema Tuz Zahra · Senior Instructor',
  },
  'teacher-ahmad-azhari': {
    src: teacherAhmadAzhariImg,
    alt: 'Ustadh Ahmad Al-Azhari, Head of Arabic Language',
    caption: 'Ustadh Ahmad Al-Azhari · Head of Arabic Language',
  },
};
