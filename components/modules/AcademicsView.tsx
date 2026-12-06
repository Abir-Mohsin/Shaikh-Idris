'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Plus } from 'lucide-react';
import { ACADEMIC_YEARS, EDUCATION_STREAMS } from '@/lib/data';
import { useErp } from '@/lib/erp-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import { EducationStream, RoutineSlot } from '@/lib/types';
import {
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
import { resolveActiveStudent } from '@/components/modules/StudentPortalModules';

function matchesClassLevel(a: string, b: string) {
  const x = a.trim().toLowerCase();
  const y = b.trim().toLowerCase();
  if (!x || !y) return false;
  return x === y || x.includes(y) || y.includes(x);
}

const ACADEMIC_TABS = [
  { id: 'streams', label: 'Education Streams' },
  { id: 'programs', label: 'Programs' },
  { id: 'classes', label: 'Classes & Sections' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'routine', label: 'Class Routine' },
  { id: 'promotions', label: 'Year & Promotion' },
  { id: 'teachers', label: 'Teacher Assignments' },
];

const DAYS_OF_WEEK: RoutineSlot['day'][] = [
  'Saturday',
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
];

export function AcademicsView({
  academicYear,
  currentUser,
}: {
  academicYear: string;
  currentUser: PortalUserSession;
}) {
  const { state: erp, addSubject, addRoutineSlot, promoteStudent } = useErp();
  const isStudentPortal = currentUser.portal === 'student';
  const activeStudent = isStudentPortal
    ? resolveActiveStudent(erp.students, currentUser)
    : undefined;
  const canEdit = hasPermission(currentUser.role, 'academics', 'CREATE') && !isStudentPortal;
  const canApprove = hasPermission(currentUser.role, 'academics', 'APPROVE') && !isStudentPortal;

  const visibleTabs = useMemo(
    () =>
      isStudentPortal
        ? ACADEMIC_TABS.filter(
            (t) => t.id === 'routine' || t.id === 'subjects' || t.id === 'teachers'
          )
        : ACADEMIC_TABS,
    [isStudentPortal]
  );

  const [activeTab, setActiveTab] = useState(isStudentPortal ? 'routine' : 'streams');
  const effectiveTab = visibleTabs.some((t) => t.id === activeTab)
    ? activeTab
    : visibleTabs[0]?.id ?? 'routine';
  const [streamFilter, setStreamFilter] = useState<string>('All');
  const [dayFilter, setDayFilter] = useState<string>('All');
  const [subjectModal, setSubjectModal] = useState(false);
  const [routineModal, setRoutineModal] = useState(false);

  // Add Subject form
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subLocal, setSubLocal] = useState('');
  const [subStream, setSubStream] = useState<EducationStream>('Kitab / Qawmi');
  const [subClass, setSubClass] = useState('Mishkat');
  const [subPeriods, setSubPeriods] = useState('5');
  const [subTeacher, setSubTeacher] = useState('Maulana Abdur Rahman');

  // Add Routine Slot form (with Conflict Detection)
  const [rtnDay, setRtnDay] = useState<RoutineSlot['day']>('Saturday');
  const [rtnTime, setRtnTime] = useState('08:00 - 08:45');
  const [rtnClass, setRtnClass] = useState('Mishkat');
  const [rtnSection, setRtnSection] = useState('Section A');
  const [rtnSubject, setRtnSubject] = useState('Mishkat al-Masabih');
  const [rtnTeacher, setRtnTeacher] = useState('Maulana Abdur Rahman');
  const [rtnRoom, setRtnRoom] = useState('Hall 201');
  const [routineError, setRoutineError] = useState('');
  const [routineSuccess, setRoutineSuccess] = useState('');

  // Promotion form
  const [promoStudentId, setPromoStudentId] = useState(erp.students[0]?.id ?? '');
  const [promoNextClass, setPromoNextClass] = useState('Dawrah-e-Hadith');
  const [promoNextSession, setPromoNextSession] = useState(ACADEMIC_YEARS[2]);
  const [promoBanner, setPromoBanner] = useState('');

  const streamStats = useMemo(() => {
    return EDUCATION_STREAMS.map((st) => {
      const liveStudents = erp.students.filter((s) => s.stream === st.name);
      const count = liveStudents.length > 0 ? liveStudents.length : st.totalStudents;
      const avgAtt =
        liveStudents.length > 0
          ? Math.round(
              (liveStudents.reduce((sum, s) => sum + s.attendanceRate, 0) / liveStudents.length) *
                10
            ) / 10
          : st.attendanceRate;
      const liveClasses = erp.classes.filter((c) => c.stream === st.name).length;
      return {
        ...st,
        liveRosterCount: liveStudents.length,
        displayTotal: count,
        activeClasses: liveClasses > 0 ? liveClasses : st.activeClasses,
        attendanceRate: avgAtt,
      };
    });
  }, [erp.students, erp.classes]);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subCode.trim() || !subName.trim()) return;
    addSubject(
      {
        code: subCode.trim().toUpperCase(),
        name: subName.trim(),
        nameLocal: subLocal.trim() || subName.trim(),
        stream: subStream,
        classLevel: subClass.trim(),
        creditsOrPeriods: Number(subPeriods) || 5,
        assignedTeacher: subTeacher.trim(),
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setSubjectModal(false);
    setSubCode('');
    setSubName('');
    setSubLocal('');
  };

  const handleAddRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    setRoutineError('');
    setRoutineSuccess('');
    const res = addRoutineSlot(
      {
        day: rtnDay,
        time: rtnTime.trim(),
        classLevel: rtnClass.trim(),
        section: rtnSection.trim(),
        subject: rtnSubject.trim(),
        teacher: rtnTeacher.trim(),
        room: rtnRoom.trim(),
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    if (!res.ok) {
      setRoutineError(res.error ?? 'Schedule conflict detected.');
      return;
    }
    setRoutineSuccess(`Routine slot added: ${rtnDay} · ${rtnTime} (${rtnSubject}).`);
    setRoutineModal(false);
  };

  const handlePromote = (e: React.FormEvent) => {
    e.preventDefault();
    const target = erp.students.find((s) => s.id === promoStudentId);
    if (!target || !promoNextClass.trim()) return;
    promoteStudent(target.id, promoNextClass.trim(), promoNextSession, {
      actorName: currentUser.name,
      actorRole: currentUser.role,
    });
    setPromoBanner(`${target.name} (${target.id}) promoted to ${promoNextClass} for ${promoNextSession}.`);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Surface>
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-1">
          <SectionHeader
            title={
              isStudentPortal && activeStudent
                ? 'My Class Routine, Subjects & Teachers'
                : 'Academic Structure & Curriculum'
            }
            subtitle={
              isStudentPortal && activeStudent
                ? `${activeStudent.stream} · ${activeStudent.classLevel} (${activeStudent.section}) · ${academicYear}`
                : `Configure conventional and Islamic education workflows · ${academicYear}`
            }
            action={
              canEdit ? (
                effectiveTab === 'subjects' ? (
                  <PrimaryButton onClick={() => setSubjectModal(true)}>
                    <Plus className="w-4 h-4 mr-1.5 inline" />
                    Add Subject
                  </PrimaryButton>
                ) : effectiveTab === 'routine' ? (
                  <PrimaryButton
                    onClick={() => {
                      setRoutineError('');
                      setRoutineModal(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-1.5 inline" />
                    Add Routine Slot
                  </PrimaryButton>
                ) : undefined
              ) : undefined
            }
          />
          <div className="mt-2">
            <TabBar tabs={visibleTabs} activeTab={effectiveTab} onChange={setActiveTab} />
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {effectiveTab === 'streams' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Education Stream</th>
                    <th className="py-2.5 pr-4 font-medium">Arabic Nomenclature</th>
                    <th className="py-2.5 pr-4 font-medium">Head of Stream</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Tracked Sections</th>
                    <th className="py-2.5 pr-4 font-medium text-right">ERP Roster</th>
                    <th className="py-2.5 font-medium text-right">Avg Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {streamStats.map((st) => (
                    <tr key={st.name} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-medium text-[#0F172A]">{st.name}</td>
                      <td className="py-3 pr-4 font-arabic text-[13.5px] text-[#475569]">
                        {st.arabicTitle}
                      </td>
                      <td className="py-3 pr-4 text-[#475569]">{st.headOfStream}</td>
                      <td className="py-3 pr-4 text-right tabular-nums text-[#0F172A]">
                        {st.activeClasses}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#14532D]">
                        {st.liveRosterCount} active
                      </td>
                      <td className="py-3 text-right tabular-nums text-[#475569]">
                        {st.attendanceRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {effectiveTab === 'programs' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Code</th>
                    <th className="py-2.5 pr-4 font-medium">Program Title</th>
                    <th className="py-2.5 pr-4 font-medium">Education Stream</th>
                    <th className="py-2.5 pr-4 font-medium">Duration</th>
                    <th className="py-2.5 pr-4 font-medium">Instruction Medium</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Enrolled</th>
                    <th className="py-2.5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {erp.programs.map((prg) => (
                    <tr key={prg.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 tabular-nums font-medium text-[#0F172A]">
                        {prg.id}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#0F172A]">{prg.name}</td>
                      <td className="py-3 pr-4 text-[#475569]">{prg.stream}</td>
                      <td className="py-3 pr-4 text-[#475569]">{prg.duration}</td>
                      <td className="py-3 pr-4 text-[#64748B]">{prg.medium}</td>
                      <td className="py-3 pr-4 text-right tabular-nums font-medium text-[#0F172A]">
                        {prg.totalEnrolled}
                      </td>
                      <td className="py-3 text-right">
                        <StatusLabel status={prg.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {effectiveTab === 'classes' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Class / Level</th>
                    <th className="py-2.5 pr-4 font-medium">Section</th>
                    <th className="py-2.5 pr-4 font-medium">Stream</th>
                    <th className="py-2.5 pr-4 font-medium">Campus</th>
                    <th className="py-2.5 pr-4 font-medium">Class Teacher</th>
                    <th className="py-2.5 font-medium text-right">Enrollment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {erp.classes.map((cls) => (
                    <tr key={cls.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-medium text-[#0F172A]">{cls.className}</td>
                      <td className="py-3 pr-4 text-[#475569]">{cls.section}</td>
                      <td className="py-3 pr-4 text-[#475569]">{cls.stream}</td>
                      <td className="py-3 pr-4 text-[#64748B]">{cls.campus}</td>
                      <td className="py-3 pr-4 text-[#0F172A]">{cls.classTeacher}</td>
                      <td className="py-3 text-right tabular-nums font-medium text-[#14532D]">
                        {cls.enrolled} / {cls.capacity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {effectiveTab === 'subjects' && (
            <div className="space-y-4">
              {!isStudentPortal && (
                <div className="flex items-center gap-3">
                  <select
                    aria-label="Filter subjects by stream"
                    value={streamFilter}
                    onChange={(e) => setStreamFilter(e.target.value)}
                    className={`${inputClassName} w-full sm:max-w-[220px]`}
                  >
                    <option value="All">All Education Streams</option>
                    {EDUCATION_STREAMS.map((st) => (
                      <option key={st.name} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-4 font-medium">Code</th>
                      <th className="py-2.5 pr-4 font-medium">Subject Title</th>
                      <th className="py-2.5 pr-4 font-medium">Arabic Title</th>
                      <th className="py-2.5 pr-4 font-medium">Stream</th>
                      <th className="py-2.5 pr-4 font-medium">Class</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Weekly Periods</th>
                      <th className="py-2.5 font-medium">Assigned Ustadh</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {erp.subjects
                      .filter((s) => {
                        if (isStudentPortal && activeStudent) {
                          if (s.stream !== activeStudent.stream) return false;
                          const hasExactClassMatch = erp.subjects.some(
                            (other) =>
                              other.stream === activeStudent.stream &&
                              matchesClassLevel(other.classLevel, activeStudent.classLevel)
                          );
                          return !hasExactClassMatch || matchesClassLevel(s.classLevel, activeStudent.classLevel);
                        }
                        return streamFilter === 'All' || s.stream === streamFilter;
                      })
                      .map((sub) => (
                        <tr key={sub.code} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 pr-4 tabular-nums font-medium text-[#0F172A]">
                            {sub.code}
                          </td>
                          <td className="py-3 pr-4 font-medium text-[#0F172A]">{sub.name}</td>
                          <td className="py-3 pr-4 text-[#475569] font-arabic">
                            {sub.nameLocal}
                          </td>
                          <td className="py-3 pr-4 text-[#475569]">{sub.stream}</td>
                          <td className="py-3 pr-4 text-[#64748B]">{sub.classLevel}</td>
                          <td className="py-3 pr-4 text-right tabular-nums">
                            {sub.creditsOrPeriods}
                          </td>
                          <td className="py-3 text-[#0F172A]">{sub.assignedTeacher}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {effectiveTab === 'routine' && (
            <div className="space-y-4">
              {routineSuccess && (
                <div className="px-4 py-2.5 bg-[#ECFDF5] border border-[#A7F3D0] rounded-[6px] text-[12.5px] text-[#14532D] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{routineSuccess}</span>
                </div>
              )}
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
                <select
                  aria-label="Filter routine by day"
                  value={dayFilter}
                  onChange={(e) => setDayFilter(e.target.value)}
                  className={`${inputClassName} w-full sm:max-w-[190px]`}
                >
                  <option value="All">All Teaching Days</option>
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                {!isStudentPortal && (
                  <span className="text-[12px] text-[#64748B]">
                    Automatic Teacher &amp; Classroom conflict detection active
                  </span>
                )}
              </div>
              <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-4 font-medium">Day</th>
                      <th className="py-2.5 pr-4 font-medium">Time Slot</th>
                      <th className="py-2.5 pr-4 font-medium">Class / Level</th>
                      <th className="py-2.5 pr-4 font-medium">Subject</th>
                      <th className="py-2.5 pr-4 font-medium">Teacher</th>
                      <th className="py-2.5 font-medium">Room / Hall</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {erp.routines
                      .filter((r) => {
                        if (dayFilter !== 'All' && r.day !== dayFilter) return false;
                        if (isStudentPortal && activeStudent) {
                          return matchesClassLevel(r.classLevel, activeStudent.classLevel);
                        }
                        return true;
                      })
                      .map((slot) => (
                        <tr key={slot.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 pr-4 font-medium text-[#0F172A]">{slot.day}</td>
                          <td className="py-3 pr-4 tabular-nums text-[#475569]">{slot.time}</td>
                          <td className="py-3 pr-4 text-[#475569]">
                            {slot.classLevel} {slot.section ? `· ${slot.section}` : ''}
                          </td>
                          <td className="py-3 pr-4 font-medium text-[#14532D]">{slot.subject}</td>
                          <td className="py-3 pr-4 text-[#0F172A]">{slot.teacher}</td>
                          <td className="py-3 text-[#64748B]">{slot.room}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {effectiveTab === 'promotions' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ACADEMIC_YEARS.map((yr, idx) => (
                  <div
                    key={yr}
                    className={`p-5 border rounded-[6px] ${
                      yr === academicYear
                        ? 'border-[#14532D] bg-[#F2F7F4]'
                        : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#0F172A] tabular-nums">
                        {yr}
                      </span>
                      <StatusLabel status={idx === 0 ? 'Active' : idx === 1 ? 'Completed' : 'Scheduled'} />
                    </div>
                    <p className="text-[12.5px] text-[#64748B] mt-2">
                      {idx === 0
                        ? 'Current operational session · Shawwal 1446 – Shaban 1447'
                        : idx === 1
                        ? 'Archived session · All transcripts finalized'
                        : 'Upcoming intake & annual promotion cycle'}
                    </p>
                  </div>
                ))}
              </div>

              {canApprove && (
                <div className="p-5 border border-[#E2E8F0] rounded-[8px] bg-[#F8FAFC]">
                  <h3 className="text-[14px] font-semibold text-[#0F172A]">
                    Annual Student Promotion Workflow
                  </h3>
                  <p className="text-[12.5px] text-[#64748B] mt-0.5">
                    Promote an eligible student to the next class/Marhala and record the lifecycle event in Student 360° &amp; Audit Trail.
                  </p>
                  {promoBanner && (
                    <div className="mt-3 px-4 py-2.5 bg-[#ECFDF5] border border-[#A7F3D0] rounded-[6px] text-[12.5px] text-[#14532D]">
                      {promoBanner}
                    </div>
                  )}
                  <form onSubmit={handlePromote} className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                    <FormField label="Select Student">
                      <select
                        value={promoStudentId}
                        onChange={(e) => setPromoStudentId(e.target.value)}
                        className={inputClassName}
                      >
                        {erp.students.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.id} — {st.name} ({st.classLevel})
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <FormField label="Promoted Class / Level">
                      <input
                        type="text"
                        required
                        value={promoNextClass}
                        onChange={(e) => setPromoNextClass(e.target.value)}
                        className={inputClassName}
                      />
                    </FormField>
                    <FormField label="Target Academic Session">
                      <select
                        value={promoNextSession}
                        onChange={(e) => setPromoNextSession(e.target.value)}
                        className={inputClassName}
                      >
                        {ACADEMIC_YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <PrimaryButton type="submit">
                      <ArrowUpRight className="w-4 h-4 mr-1 inline" />
                      Execute Promotion
                    </PrimaryButton>
                  </form>
                </div>
              )}
            </div>
          )}

          {effectiveTab === 'teachers' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Teacher / Ustadh</th>
                    <th className="py-2.5 pr-4 font-medium">Assigned Subject</th>
                    <th className="py-2.5 pr-4 font-medium">Stream</th>
                    <th className="py-2.5 pr-4 font-medium">Class Level</th>
                    <th className="py-2.5 font-medium text-right">Weekly Load</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {erp.subjects
                    .filter((sub) => {
                      if (isStudentPortal && activeStudent) {
                        if (sub.stream !== activeStudent.stream) return false;
                        const hasExactClassMatch = erp.subjects.some(
                          (other) =>
                            other.stream === activeStudent.stream &&
                            matchesClassLevel(other.classLevel, activeStudent.classLevel)
                        );
                        return !hasExactClassMatch || matchesClassLevel(sub.classLevel, activeStudent.classLevel);
                      }
                      return true;
                    })
                    .map((sub) => (
                    <tr key={sub.code} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-medium text-[#0F172A]">
                        {sub.assignedTeacher}
                      </td>
                      <td className="py-3 pr-4 text-[#475569]">{sub.name}</td>
                      <td className="py-3 pr-4 text-[#475569]">{sub.stream}</td>
                      <td className="py-3 pr-4 text-[#64748B]">{sub.classLevel}</td>
                      <td className="py-3 text-right tabular-nums font-medium text-[#0F172A]">
                        {sub.creditsOrPeriods} periods/wk
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Surface>

      {/* Add Subject Modal */}
      <Modal
        open={subjectModal}
        title="Add Curriculum Subject"
        subtitle="Register a subject under an Education Stream"
        onClose={() => setSubjectModal(false)}
      >
        <form onSubmit={handleAddSubject} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Subject Code" required>
              <input
                type="text"
                required
                value={subCode}
                onChange={(e) => setSubCode(e.target.value)}
                placeholder="e.g., QWM-405"
                className={inputClassName}
              />
            </FormField>
            <FormField label="Education Stream" required>
              <select
                value={subStream}
                onChange={(e) => setSubStream(e.target.value as EducationStream)}
                className={inputClassName}
              >
                {EDUCATION_STREAMS.map((st) => (
                  <option key={st.name} value={st.name}>
                    {st.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField label="Subject Name (English)" required>
            <input
              type="text"
              required
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="e.g., Tafsir al-Jalalayn"
              className={inputClassName}
            />
          </FormField>
          <FormField label="Arabic Title">
            <input
              type="text"
              value={subLocal}
              onChange={(e) => setSubLocal(e.target.value)}
              placeholder="تفسير الجلالين"
              className={`${inputClassName} font-arabic`}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Class Level" required>
              <input
                type="text"
                required
                value={subClass}
                onChange={(e) => setSubClass(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Weekly Periods" required>
              <input
                type="number"
                min={1}
                max={18}
                required
                value={subPeriods}
                onChange={(e) => setSubPeriods(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Assigned Teacher" required>
              <input
                type="text"
                required
                value={subTeacher}
                onChange={(e) => setSubTeacher(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setSubjectModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Add Subject</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Add Routine Slot Modal (with Conflict Detection) */}
      <Modal
        open={routineModal}
        title="Schedule Class Routine Slot"
        subtitle="Automatically checks for Teacher and Classroom time conflicts"
        onClose={() => setRoutineModal(false)}
      >
        <form onSubmit={handleAddRoutine} className="space-y-4">
          {routineError && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] text-[12.5px] text-[#991B1B] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{routineError}</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Teaching Day" required>
              <select
                value={rtnDay}
                onChange={(e) => setRtnDay(e.target.value as RoutineSlot['day'])}
                className={inputClassName}
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Time Slot" required>
              <input
                type="text"
                required
                value={rtnTime}
                onChange={(e) => setRtnTime(e.target.value)}
                placeholder="08:00 - 08:45"
                className={`${inputClassName} tabular-nums`}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Class Level" required>
              <input
                type="text"
                required
                value={rtnClass}
                onChange={(e) => setRtnClass(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Section">
              <input
                type="text"
                value={rtnSection}
                onChange={(e) => setRtnSection(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Subject" required>
            <input
              type="text"
              required
              value={rtnSubject}
              onChange={(e) => setRtnSubject(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Assigned Teacher" required>
              <input
                type="text"
                required
                value={rtnTeacher}
                onChange={(e) => setRtnTeacher(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Room / Hall" required>
              <input
                type="text"
                required
                value={rtnRoom}
                onChange={(e) => setRtnRoom(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setRoutineModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Validate &amp; Add Slot</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
