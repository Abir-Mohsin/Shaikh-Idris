'use client';

import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Plus } from 'lucide-react';
import { CalendarMode, formatPortalDate } from '@/lib/calendar-utils';
import { useErp } from '@/lib/erp-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import { HifzDailyRecord } from '@/lib/types';
import {
  EmptyState,
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatCard,
  StatusLabel,
  Surface,
  inputClassName,
} from '@/components/ui/Primitives';
import { resolveActiveStudent } from '@/components/modules/StudentPortalModules';

export function HifzView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp, addHifzRecord } = useErp();
  const canCreate = hasPermission(currentUser.role, 'hifz', 'CREATE');

  const hifzStudents = useMemo(() => {
    let list = erp.students.filter(
      (s) => s.stream === 'Hifz' || s.stream === 'Nazera' || Boolean(s.hifzParaProgress)
    );
    if (currentUser.portal === 'student') {
      const st = resolveActiveStudent(erp.students, currentUser);
      list = st ? [st] : [];
    } else if (currentUser.portal === 'guardian' && currentUser.linkedGuardianId) {
      const g = erp.guardians.find((grd) => grd.id === currentUser.linkedGuardianId);
      const ids = g?.studentIds ?? [];
      list = erp.students.filter((s) => ids.includes(s.id));
    }
    return list;
  }, [erp.students, erp.guardians, currentUser]);

  const visibleRecords = useMemo(() => {
    const allowedIds = new Set(hifzStudents.map((s) => s.id));
    if (currentUser.portal === 'student' || currentUser.portal === 'guardian') {
      return erp.hifzRecords.filter((r) => allowedIds.has(r.studentId));
    }
    return erp.hifzRecords;
  }, [erp.hifzRecords, hifzStudents, currentUser.portal]);

  const [modalOpen, setModalOpen] = useState(false);
  const [studentId, setStudentId] = useState(hifzStudents[0]?.id ?? erp.students[0]?.id ?? '');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [currentPara, setCurrentPara] = useState('19');
  const [sabaqLines, setSabaqLines] = useState('1.5 Pages (Surah Ash-Shuara)');
  const [sabqiPages, setSabqiPages] = useState('10 Pages');
  const [manzilPara, setManzilPara] = useState('Para 12 (Full)');
  const [quality, setQuality] = useState<HifzDailyRecord['quality']>('Mumtaz');
  const [remarks, setRemarks] = useState('Fluent Tajweed and clear Makharij');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const student = erp.students.find((s) => s.id === studentId);
    if (!student) return;
    addHifzRecord(
      {
        date,
        studentId: student.id,
        studentName: student.name,
        currentPara: Math.min(30, Math.max(1, Number(currentPara) || 1)),
        sabaqLines: sabaqLines.trim(),
        sabqiPages: sabqiPages.trim(),
        manzilPara: manzilPara.trim(),
        quality,
        ustadhName: currentUser.name,
        remarks: remarks.trim(),
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Tracked Hifz & Nazera Students"
          value={hifzStudents.length.toString()}
          trend="Active memorization cohorts"
        />
        <StatCard
          title="Daily Sabaq Logs"
          value={visibleRecords.length.toString()}
          trend="Sabaq · Sabqi · Manzil records"
          tone="success"
        />
        <StatCard
          title="Mumtaz Evaluations"
          value={visibleRecords.filter((r) => r.quality === 'Mumtaz').length.toString()}
          trend="Highest fluency grade"
        />
      </div>

      {/* Para Progress Roster */}
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Hifz-ul-Quran Memorization Progress"
          subtitle="Para / Juz completion tracker synchronized with Student 360° & Guardian Portal"
          action={
            canCreate ? (
              <PrimaryButton onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4 mr-1.5 inline" />
                Log Daily Sabaq
              </PrimaryButton>
            ) : undefined
          }
        />
        <div className="mt-4 sm:mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {hifzStudents.length === 0 ? (
            <div className="md:col-span-2 lg:col-span-3">
              <EmptyState
                icon={BookOpenCheck}
                title="No Hifz progress enrolled"
                description="No active Hifz or Nazera memorization cohort is assigned."
              />
            </div>
          ) : (
            hifzStudents.map((st) => {
              const match =
                st.hifzParaProgress?.match(/(?:para|juz)\s*(\d+)/i) ??
                st.hifzParaProgress?.match(/(\d+)/);
              const paraNum = match ? Math.min(30, Math.max(0, Number(match[1]))) : 0;
              const pct = Math.min(100, Math.round((paraNum / 30) * 100));
              return (
                <div key={st.id} className="p-4 border border-[#E2E8F0] rounded-[8px] bg-[#F8FAFC] min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#0F172A] truncate">
                        {st.name}
                      </div>
                      <div className="text-[11.5px] text-[#64748B] truncate">
                        {st.id} · {st.classLevel}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[12px] font-semibold text-[#14532D] shrink-0 whitespace-nowrap">
                      {paraNum}/30 Para
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#14532D] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px] text-[#64748B]">
                    <span className="truncate">{st.hifzParaProgress || 'Not yet started'}</span>
                    <span className="tabular-nums font-medium text-[#0F172A] shrink-0">{pct}%</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Surface>

      {/* Daily Sabaq, Sabqi, Manzil Table */}
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Daily Sabaq, Sabqi & Manzil Register"
          subtitle="Ustadh oral hearing records with Tajweed fluency ratings"
        />
        <div className="mt-4 sm:mt-5">
          {visibleRecords.length === 0 ? (
            <EmptyState
              icon={BookOpenCheck}
              title="No Hifz entries recorded yet"
              description="Log daily Sabaq, Sabqi, and Manzil milestones to track memorization progress."
            />
          ) : (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 pr-4 font-medium">Student</th>
                    <th className="py-2.5 pr-4 font-medium">Para</th>
                    <th className="py-2.5 pr-4 font-medium">Sabaq (New)</th>
                    <th className="py-2.5 pr-4 font-medium">Sabqi (Recent)</th>
                    <th className="py-2.5 pr-4 font-medium">Manzil (Revision)</th>
                    <th className="py-2.5 pr-4 font-medium">Fluency</th>
                    <th className="py-2.5 font-medium">Ustadh Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {visibleRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 tabular-nums text-[#475569] whitespace-nowrap">
                        {formatPortalDate(rec.date, calendarMode)}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#0F172A]">{rec.studentName}</div>
                        <div className="text-[11.5px] font-mono-tabular text-[#64748B]">
                          {rec.studentId}
                        </div>
                      </td>
                      <td className="py-3 pr-4 tabular-nums font-semibold text-[#14532D]">
                        Para {rec.currentPara}
                      </td>
                      <td className="py-3 pr-4 text-[#0F172A]">{rec.sabaqLines}</td>
                      <td className="py-3 pr-4 text-[#475569]">{rec.sabqiPages}</td>
                      <td className="py-3 pr-4 text-[#475569]">{rec.manzilPara}</td>
                      <td className="py-3 pr-4">
                        <StatusLabel
                          status={rec.quality === 'Needs Revision' ? 'Pending' : 'Approved'}
                          label={rec.quality}
                        />
                      </td>
                      <td className="py-3 text-[#475569] text-[12.5px]">
                        <div>{rec.remarks}</div>
                        <div className="text-[11px] text-[#64748B]">Heard by {rec.ustadhName}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Surface>

      <Modal
        open={modalOpen}
        title="Log Daily Sabaq, Sabqi & Manzil"
        subtitle="Automatically updates the student's Para progress in Student 360°"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Student" required className="sm:col-span-2">
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className={inputClassName}
              >
                {erp.students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.id} — {st.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Date" required>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Current Para (1–30)" required>
              <input
                type="number"
                min={1}
                max={30}
                required
                value={currentPara}
                onChange={(e) => setCurrentPara(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Fluency Rating" required>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value as HifzDailyRecord['quality'])}
                className={inputClassName}
              >
                <option value="Mumtaz">Mumtaz (Excellent)</option>
                <option value="Jayyid Jiddan">Jayyid Jiddan (Very Good)</option>
                <option value="Jayyid">Jayyid (Good)</option>
                <option value="Needs Revision">Needs Revision</option>
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Sabaq (New Lesson)" required>
              <input
                type="text"
                required
                value={sabaqLines}
                onChange={(e) => setSabaqLines(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Sabqi (Recent)" required>
              <input
                type="text"
                required
                value={sabqiPages}
                onChange={(e) => setSabqiPages(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Manzil (Revision)" required>
              <input
                type="text"
                required
                value={manzilPara}
                onChange={(e) => setManzilPara(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Ustadh Remarks">
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Hifz Record</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
