'use client';

import React, { useState } from 'react';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';
import {
  FormField,
  PrimaryButton,
  StatusLabel,
  inputClassName,
} from '@/components/ui/Primitives';

export default function ExamResultsPage() {
  const { data } = useCmsData();
  const [searchStudentId, setSearchStudentId] = useState('');
  const [searchExam, setSearchExam] = useState('All');
  const [resultSubmitted, setResultSubmitted] = useState(false);

  const publishedResults = data.publicResults.filter((r) => r.published);
  const examSessions = Array.from(new Set(publishedResults.map((r) => r.examSession)));

  const matchedResults = resultSubmitted
    ? publishedResults.filter((r) => {
        const idMatch = r.studentId.toLowerCase() === searchStudentId.trim().toLowerCase();
        const examMatch = searchExam === 'All' || r.examSession === searchExam;
        return idMatch && examMatch;
      })
    : [];

  const handleResultSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchStudentId.trim()) return;
    setResultSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Examination & Results"
          subtitle="Search approved and published examination results using an authorized Student ID."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Academics', href: '/academics' },
            { label: 'Examination & Results' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="bg-white border border-[#E5E7EB] rounded-md p-6">
            <form onSubmit={handleResultSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5">
                <FormField label="Authorized Student ID" required>
                  <input
                    type="text"
                    required
                    value={searchStudentId}
                    onChange={(e) => {
                      setSearchStudentId(e.target.value);
                      setResultSubmitted(false);
                    }}
                    placeholder="e.g., MS-2026-0101"
                    className={`${inputClassName} tabular-nums`}
                  />
                </FormField>
              </div>
              <div className="md:col-span-4">
                <FormField label="Examination Session">
                  <select
                    value={searchExam}
                    onChange={(e) => setSearchExam(e.target.value)}
                    className={inputClassName}
                  >
                    <option value="All">All Published Sessions</option>
                    {examSessions.map((ses) => (
                      <option key={ses} value={ses}>
                        {ses}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
              <div className="md:col-span-3">
                <PrimaryButton type="submit" className="w-full">
                  Search Published Result
                </PrimaryButton>
              </div>
            </form>

            <div className="mt-3 text-[12px] text-[#6B7280]">
              Sample authorized IDs for verification:{' '}
              <span className="tabular-nums font-medium text-[#1F2937]">MS-2026-0101</span>,{' '}
              <span className="tabular-nums font-medium text-[#1F2937]">MS-2026-0102</span>,{' '}
              <span className="tabular-nums font-medium text-[#1F2937]">MS-2026-0103</span>
            </div>

            {resultSubmitted && (
              <div className="mt-6 pt-6 border-t border-[#E5E7EB]">
                {matchedResults.length === 0 ? (
                  <p className="text-[13.5px] text-[#6B7280]">
                    No published examination result was found for Student ID{' '}
                    <strong className="text-[#1F2937]">{searchStudentId}</strong>. Please verify the ID with your campus examination office.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] text-[12px] text-[#6B7280]">
                          <th className="py-2.5 pr-4 font-medium">Student ID</th>
                          <th className="py-2.5 pr-4 font-medium">Examination Session</th>
                          <th className="py-2.5 pr-4 font-medium">Stream &amp; Level</th>
                          <th className="py-2.5 pr-4 font-medium text-right">Marks</th>
                          <th className="py-2.5 pr-4 font-medium text-right">Grade</th>
                          <th className="py-2.5 pr-4 font-medium">Taqdir</th>
                          <th className="py-2.5 font-medium text-right">Outcome</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB] text-[13.5px]">
                        {matchedResults.map((res) => (
                          <tr key={`${res.studentId}-${res.examSession}`}>
                            <td className="py-3 pr-4 tabular-nums font-medium text-[#1F2937]">
                              {res.studentId}
                            </td>
                            <td className="py-3 pr-4 text-[#1F2937]">{res.examSession}</td>
                            <td className="py-3 pr-4 text-[#4B5563]">
                              {res.program} · {res.classLevel}
                            </td>
                            <td className="py-3 pr-4 text-right tabular-nums font-medium">
                              {res.totalMarks} / {res.maxMarks}
                            </td>
                            <td className="py-3 pr-4 text-right font-semibold text-[#14532D]">
                              {res.grade}
                            </td>
                            <td className="py-3 pr-4 text-[#4B5563]">{res.taqdir}</td>
                            <td className="py-3 text-right">
                              <StatusLabel status="Approved" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
