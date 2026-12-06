'use client';

import React, { useMemo, useState } from 'react';
import { Award, Plus, Printer } from 'lucide-react';
import { EDUCATION_STREAMS } from '@/lib/data';
import { CalendarMode, formatPortalDate } from '@/lib/calendar-utils';
import { useCmsData } from '@/lib/cms-store';
import { useErp } from '@/lib/erp-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import { EducationStream, ExamSchedule, Student } from '@/lib/types';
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

const WORKFLOW_NEXT: Record<
  NonNullable<ExamSchedule['workflowState']>,
  NonNullable<ExamSchedule['workflowState']> | null
> = {
  Draft: 'Submitted',
  Submitted: 'Verified',
  Verified: 'Approved',
  Approved: 'Published',
  Published: null,
};

export function ExaminationsView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp, addExamSchedule, advanceExamWorkflow, enterStudentMark } = useErp();
  const { data: cmsData, addPublicResult, togglePublicResultPublish } = useCmsData();

  const canCreate = hasPermission(currentUser.role, 'examinations', 'CREATE');
  const canEditMarks = hasPermission(currentUser.role, 'examinations', 'EDIT');
  const canApprove = hasPermission(currentUser.role, 'examinations', 'APPROVE');
  const canPublish = hasPermission(currentUser.role, 'examinations', 'PUBLISH');
  const canVerify =
    currentUser.role === 'Academic Coordinator' ||
    currentUser.role === 'Department Head' ||
    canApprove ||
    canPublish;
  const showWorkflowCol = canEditMarks || canApprove || canPublish;

  const [activeTab, setActiveTab] = useState('schedules');
  const [modalOpen, setModalOpen] = useState(false);
  const [marksModalOpen, setMarksModalOpen] = useState(false);
  const [marksheetStudent, setMarksheetStudent] = useState<Student | null>(null);

  // Schedule exam form
  const [examName, setExamName] = useState('');
  const [stream, setStream] = useState<EducationStream>('Kitab / Qawmi');
  const [startDate, setStartDate] = useState('2026-12-15');
  const [endDate, setEndDate] = useState('2026-12-24');
  const [rooms, setRooms] = useState('Main Campus Examination Halls');

  // Marks entry form
  const [markStudentId, setMarkStudentId] = useState(erp.students[0]?.id ?? '');
  const [markTerm, setMarkTerm] = useState('First Term 2026');
  const [markSubject, setMarkSubject] = useState('Mishkat al-Masabih');
  const [writtenMarks, setWrittenMarks] = useState('72');
  const [oralMarks, setOralMarks] = useState('18');
  const [totalMarks, setTotalMarks] = useState('100');

  const isStudentPortal = currentUser.portal === 'student';
  const isGuardianPortal = currentUser.portal === 'guardian';
  const activeStudent = isStudentPortal
    ? resolveActiveStudent(erp.students, currentUser)
    : undefined;

  const visibleStudents = useMemo(() => {
    if (isStudentPortal) {
      return activeStudent ? [activeStudent] : [];
    }
    if (isGuardianPortal && currentUser.linkedGuardianId) {
      const g = erp.guardians.find((grd) => grd.id === currentUser.linkedGuardianId);
      const ids = g?.studentIds ?? [];
      return erp.students.filter((s) => ids.includes(s.id));
    }
    return erp.students;
  }, [erp.students, erp.guardians, currentUser, isStudentPortal, isGuardianPortal, activeStudent]);

  const visibleExams = useMemo(() => {
    if (isStudentPortal && activeStudent) {
      return erp.exams.filter(
        (exam) =>
          exam.stream === activeStudent.stream &&
          (exam.status === 'Scheduled' ||
            exam.status === 'Ongoing' ||
            exam.workflowState === 'Published')
      );
    }
    return erp.exams;
  }, [erp.exams, isStudentPortal, activeStudent]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examName.trim()) return;
    addExamSchedule(
      {
        id: `EXM-2026-0${erp.exams.length + 1}`,
        examName: examName.trim(),
        examNameBengali: examName.trim(),
        stream,
        startDate,
        endDate,
        rooms: rooms.trim(),
        status: 'Scheduled',
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setModalOpen(false);
    setExamName('');
  };

  const handleSaveMark = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(writtenMarks) || 0;
    const o = Number(oralMarks) || 0;
    const tot = Math.max(1, Number(totalMarks) || 100);
    enterStudentMark(
      markStudentId,
      {
        term: markTerm,
        subject: markSubject.trim(),
        writtenMarks: w,
        oralMarks: o,
        marksObtained: w + o,
        totalMarks: tot,
        approvalStatus: 'Submitted',
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setMarksModalOpen(false);
  };

  const tabs = [
    { id: 'schedules', label: 'Examinations' },
    { id: 'results', label: 'Results & Mark Sheets' },
    { id: 'grading', label: 'Grading & Taqdir Rules' },
    ...(canPublish
      ? [
          {
            id: 'public-portal',
            label: 'Public Results Portal',
            count: cmsData.publicResults.filter((r) => r.published).length,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <Surface>
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-1">
          <SectionHeader
            title="Examinations, Marks & Results"
            subtitle={
              isStudentPortal
                ? 'Your stream examination schedule, published results, and grading scale'
                : 'Multi-stage result governance: Draft → Submitted → Verified → Approved → Published'
            }
            action={
              <div className="flex flex-wrap items-center gap-2">
                {canEditMarks && (
                  <SecondaryButton onClick={() => setMarksModalOpen(true)}>
                    <Award className="w-4 h-4 mr-1.5 inline" />
                    Enter Subject Marks
                  </SecondaryButton>
                )}
                {canCreate && (
                  <PrimaryButton onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5 inline" />
                    Schedule Examination
                  </PrimaryButton>
                )}
              </div>
            }
          />
          <div className="mt-2">
            <TabBar tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === 'schedules' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Exam ID</th>
                    <th className="py-2.5 pr-4 font-medium">Examination Title</th>
                    <th className="py-2.5 pr-4 font-medium">Stream</th>
                    <th className="py-2.5 pr-4 font-medium">Schedule Dates</th>
                    {!isStudentPortal && <th className="py-2.5 pr-4 font-medium">Approval Stage</th>}
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    {showWorkflowCol && (
                      <th className="py-2.5 font-medium text-right">Workflow Action</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {visibleExams.map((exam) => {
                    const wf = exam.workflowState ?? 'Draft';
                    const nextStage = WORKFLOW_NEXT[wf];
                    const canAdvanceThisStage =
                      (nextStage === 'Submitted' && canEditMarks) ||
                      (nextStage === 'Verified' && canVerify) ||
                      (nextStage === 'Approved' && canApprove) ||
                      (nextStage === 'Published' && canPublish);
                    const waitingLabel =
                      wf === 'Submitted'
                        ? 'Submitted for Verification'
                        : wf === 'Verified'
                        ? 'Awaiting Principal Approval'
                        : wf === 'Approved'
                        ? 'Awaiting Publication'
                        : 'Published';
                    return (
                      <tr key={exam.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                          {exam.id}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-[#0F172A]">{exam.examName}</div>
                        </td>
                        <td className="py-3 pr-4 text-[#475569]">{exam.stream}</td>
                        <td className="py-3 pr-4 tabular-nums text-[#475569] whitespace-nowrap">
                          {formatPortalDate(exam.startDate, calendarMode)} →{' '}
                          {formatPortalDate(exam.endDate, calendarMode)}
                        </td>
                        {!isStudentPortal && (
                          <td className="py-3 pr-4">
                            <StatusLabel status={wf} />
                          </td>
                        )}
                        <td className="py-3 pr-4">
                          <StatusLabel status={exam.status} />
                        </td>
                        {showWorkflowCol && (
                          <td className="py-3 text-right">
                            {nextStage && canAdvanceThisStage ? (
                              <button
                                type="button"
                                onClick={() =>
                                  advanceExamWorkflow(exam.id, nextStage, {
                                    actorName: currentUser.name,
                                    actorRole: currentUser.role,
                                  })
                                }
                                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                              >
                                Advance to {nextStage}
                              </button>
                            ) : (
                              <span className="text-[12px] text-[#64748B]">{waitingLabel}</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'results' && (
            <div className="space-y-4">
              <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-4 font-medium">Student ID</th>
                      <th className="py-2.5 pr-4 font-medium">Student Name</th>
                      <th className="py-2.5 pr-4 font-medium">Subject</th>
                      <th className="py-2.5 pr-4 font-medium">Term</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Marks</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Grade</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Taqdir</th>
                      <th className="py-2.5 font-medium text-right">Marksheet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {visibleStudents.flatMap((st) =>
                      st.results
                        .filter(
                          (res) =>
                            (!isStudentPortal && !isGuardianPortal) ||
                            !res.approvalStatus ||
                            res.approvalStatus === 'Approved' ||
                            res.approvalStatus === 'Published'
                        )
                        .map((res, idx) => (
                        <tr key={`${st.id}-${idx}`} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                            {st.id}
                          </td>
                          <td className="py-3 pr-4 font-medium text-[#0F172A]">{st.name}</td>
                          <td className="py-3 pr-4">
                            <span>{res.subject}</span>
                            {res.subjectArabic && (
                              <span className="ml-2 font-arabic text-[12px] text-[#64748B]">
                                {res.subjectArabic}
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-[#64748B]">{res.term}</td>
                          <td className="py-3 pr-4 text-right tabular-nums font-medium text-[#0F172A]">
                            {res.marksObtained} / {res.totalMarks}
                          </td>
                          <td className="py-3 pr-4 text-right font-semibold text-[#14532D]">
                            {res.grade}
                          </td>
                          <td className="py-3 pr-4 text-right text-[#475569]">
                            {res.taqdir ?? '—'}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setMarksheetStudent(st)}
                              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Marksheet
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'grading' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse max-w-2xl">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Letter Grade</th>
                    <th className="py-2.5 pr-4 font-medium">Islamic Taqdir</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Percentage Band</th>
                    <th className="py-2.5 font-medium text-right">GPA Scale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {erp.gradeRules.map((rule) => (
                    <tr key={rule.grade} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-semibold text-[#14532D]">{rule.grade}</td>
                      <td className="py-3 pr-4 font-medium text-[#0F172A]">{rule.taqdir}</td>
                      <td className="py-3 pr-4 text-right tabular-nums text-[#475569]">
                        {rule.minPercent}% – {rule.maxPercent}%
                      </td>
                      <td className="py-3 text-right tabular-nums font-medium text-[#0F172A]">
                        {rule.gpa}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'public-portal' && canPublish && (
            <div className="space-y-6">
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] text-[13px] text-[#475569]">
                Approved results published here become searchable on the public website under{' '}
                <strong className="text-[#14532D]">/academics/results</strong> using only the authorized Student ID (private student contact and financial details remain hidden).
              </div>

              <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-4 font-medium">Student ID</th>
                      <th className="py-2.5 pr-4 font-medium">Exam Session</th>
                      <th className="py-2.5 pr-4 font-medium">Program &amp; Level</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Marks / Grade</th>
                      <th className="py-2.5 pr-4 font-medium">Public Status</th>
                      <th className="py-2.5 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {cmsData.publicResults.map((res) => (
                      <tr key={`${res.studentId}-${res.examSession}`} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                          {res.studentId}
                        </td>
                        <td className="py-3 pr-4 text-[#0F172A]">{res.examSession}</td>
                        <td className="py-3 pr-4 text-[#475569]">
                          {res.program} · {res.classLevel}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums">
                          {res.totalMarks}/{res.maxMarks} ({res.grade} · {res.taqdir})
                        </td>
                        <td className="py-3 pr-4">
                          <StatusLabel status={res.published ? 'Published' : 'Unpublished'} />
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              togglePublicResultPublish(res.studentId, res.examSession)
                            }
                            className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            {res.published ? 'Unpublish' : 'Publish'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0]">
                <h4 className="text-[13.5px] font-semibold text-[#0F172A] mb-3">
                  Push Student Term Totals from ERP Roster
                </h4>
                <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-[6px]">
                  {erp.students
                    .filter((st) => st.results.length > 0)
                    .map((st) => {
                      const totalObtained = st.results.reduce((s, r) => s + r.marksObtained, 0);
                      const totalMax = st.results.reduce((s, r) => s + r.totalMarks, 0);
                      const session = st.results[0]?.term ?? 'First Term 2026';
                      const alreadyPublished = cmsData.publicResults.some(
                        (r) => r.studentId === st.id && r.examSession === session
                      );
                      return (
                        <div
                          key={st.id}
                          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px]"
                        >
                          <div>
                            <span className="font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                              {st.id}
                            </span>
                            <span className="mx-2 text-[#64748B]">·</span>
                            <span className="font-medium text-[#0F172A]">{st.name}</span>
                            <span className="ml-2 text-[12px] text-[#64748B]">
                              ({st.stream} · {session} · {totalObtained}/{totalMax})
                            </span>
                          </div>
                          <SecondaryButton
                            disabled={alreadyPublished}
                            onClick={() =>
                              addPublicResult({
                                studentId: st.id,
                                examSession: session,
                                program: st.stream,
                                classLevel: st.classLevel,
                                totalMarks: totalObtained,
                                maxMarks: totalMax,
                                grade: st.results[0]?.grade ?? 'A+',
                                taqdir: st.results[0]?.taqdir ?? 'Mumtaz',
                                resultStatus:
                                  totalObtained / Math.max(1, totalMax) >= 0.8
                                    ? 'Distinction'
                                    : 'Passed',
                                published: true,
                              })
                            }
                            className="py-1 px-3 text-[12px]"
                          >
                            {alreadyPublished ? 'Synced to Public Portal' : 'Publish to Public Portal'}
                          </SecondaryButton>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      </Surface>

      {/* Schedule Exam Modal */}
      <Modal
        open={modalOpen}
        title="Schedule New Examination"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Examination Name" required>
            <input
              type="text"
              required
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Education Stream">
              <select
                value={stream}
                onChange={(e) => setStream(e.target.value as EducationStream)}
                className={inputClassName}
              >
                {EDUCATION_STREAMS.map((st) => (
                  <option key={st.name} value={st.name}>
                    {st.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Start Date">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="End Date">
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Examination Venues / Rooms">
            <input
              type="text"
              value={rooms}
              onChange={(e) => setRooms(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Schedule</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Enter Subject Marks Modal */}
      <Modal
        open={marksModalOpen}
        title="Enter Subject Marks"
        subtitle="Automatically computes Letter Grade & Islamic Taqdir from Grading Rules"
        onClose={() => setMarksModalOpen(false)}
      >
        <form onSubmit={handleSaveMark} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Student" required>
              <select
                value={markStudentId}
                onChange={(e) => setMarkStudentId(e.target.value)}
                className={inputClassName}
              >
                {erp.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Exam Term" required>
              <input
                type="text"
                required
                value={markTerm}
                onChange={(e) => setMarkTerm(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Subject" required>
            <input
              type="text"
              required
              value={markSubject}
              onChange={(e) => setMarkSubject(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Written Marks" required>
              <input
                type="number"
                min={0}
                required
                value={writtenMarks}
                onChange={(e) => setWrittenMarks(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Oral / Viva Marks" required>
              <input
                type="number"
                min={0}
                required
                value={oralMarks}
                onChange={(e) => setOralMarks(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Full Marks" required>
              <input
                type="number"
                min={1}
                required
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setMarksModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Marks</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Printable Marksheet Modal */}
      <Modal
        open={Boolean(marksheetStudent)}
        title="Official Academic Marksheet"
        subtitle={
          marksheetStudent
            ? `${marksheetStudent.name} (${marksheetStudent.id}) · ${marksheetStudent.stream}`
            : ''
        }
        onClose={() => setMarksheetStudent(null)}
        maxWidth="max-w-2xl"
      >
        {marksheetStudent && (
          <div className="space-y-4">
            <div className="p-4 border border-[#E2E8F0] rounded-[6px] bg-[#F8FAFC] flex flex-wrap justify-between gap-4 text-[13px]">
              <div>
                <div className="font-bold text-[#14532D] text-[15px]">Mahadush Shaikh Idris Al-Islami</div>
                <div className="text-[#475569]">
                  Student: <strong className="text-[#0F172A]">{marksheetStudent.name}</strong> (
                  {marksheetStudent.id})
                </div>
                <div className="text-[#64748B]">
                  {marksheetStudent.stream} · {marksheetStudent.classLevel} · Roll{' '}
                  {marksheetStudent.rollNo}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[#64748B]">Session</div>
                <div className="font-medium text-[#0F172A]">
                  {marksheetStudent.academicSession || '2025–2026'}
                </div>
              </div>
            </div>

            <div className="-mx-2 px-2 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full min-w-[460px] text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2 pr-3 font-medium">Subject</th>
                  <th className="py-2 pr-3 font-medium">Term</th>
                  <th className="py-2 pr-3 font-medium text-right">Obtained</th>
                  <th className="py-2 pr-3 font-medium text-right">Total</th>
                  <th className="py-2 pr-3 font-medium text-right">Grade</th>
                  <th className="py-2 font-medium text-right">Taqdir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {marksheetStudent.results
                  .filter(
                    (r) =>
                      (!isStudentPortal && !isGuardianPortal) ||
                      !r.approvalStatus ||
                      r.approvalStatus === 'Approved' ||
                      r.approvalStatus === 'Published'
                  )
                  .map((r, i) => (
                  <tr key={i}>
                    <td className="py-2.5 pr-3 font-medium text-[#0F172A]">{r.subject}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{r.term}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{r.marksObtained}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{r.totalMarks}</td>
                    <td className="py-2.5 pr-3 text-right font-semibold text-[#14532D]">
                      {r.grade}
                    </td>
                    <td className="py-2.5 text-right text-[#475569]">{r.taqdir ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
              <SecondaryButton onClick={() => setMarksheetStudent(null)}>Close</SecondaryButton>
              <PrimaryButton onClick={() => window.print()}>
                <Printer className="w-4 h-4 mr-1.5 inline" />
                Print Transcript
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
