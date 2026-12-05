'use client';

import React, { useState } from 'react';
import { useCmsData } from '@/lib/cms-store';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader, SectionHeading, downloadTextSummary } from '@/components/public/PublicShared';
import {
  FormField,
  PrimaryButton,
  SecondaryButton,
  inputClassName,
} from '@/components/ui/Primitives';

export default function AdmissionPage() {
  const { data, submitPublicApplication } = useCmsData();
  const publishedPrograms = data.programs.filter((p) => p.status === 'Published');

  const [studentName, setStudentName] = useState('');
  const [studentNameBengali, setStudentNameBengali] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [program, setProgram] = useState<string>(() => publishedPrograms[0]?.name ?? 'Nurani');
  const selectedProgram = publishedPrograms.some((p) => p.name === program)
    ? program
    : (publishedPrograms[0]?.name ?? program);
  const [campus, setCampus] = useState(data.contactInfo.campuses[0]?.name ?? 'Main Campus — Uttara');
  const [residentialType, setResidentialType] = useState<'Day Scholar' | 'Full Boarding'>('Day Scholar');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [previousInstitution, setPreviousInstitution] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmationRef, setConfirmationRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !dateOfBirth || !guardianName.trim() || guardianPhone.trim().length < 8) {
      setFormError('Please complete all required student, date of birth, and guardian fields.');
      return;
    }
    setFormError('');
    const refNo = `ADM-WEB-${Math.floor(10000 + Math.random() * 90000)}`;
    submitPublicApplication({
      referenceNo: refNo,
      submittedAt: new Date().toISOString().slice(0, 10),
      studentName: studentName.trim(),
      studentNameBengali: studentNameBengali.trim() || studentName.trim(),
      dateOfBirth,
      program: selectedProgram,
      campus,
      residentialType,
      guardianName: guardianName.trim(),
      guardianPhone: guardianPhone.trim(),
      guardianEmail: guardianEmail.trim(),
      previousInstitution: previousInstitution.trim() || 'First-Time Enrollment',
      documentName: documentName || 'Pending Campus Verification',
      status: 'Pending',
    });
    setConfirmationRef(refNo);
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Admissions"
          subtitle="Review admission circulars, program eligibility, required documents, and submit an online application."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Admissions' }]}
        />

        {/* Circular & Eligibility */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#E5E7EB] rounded-md p-6 space-y-3">
                <div className="text-[12px] font-medium text-[#14532D]">
                  {data.admissionConfig.sessionLabel}
                </div>
                <h2 className="text-[20px] font-semibold text-[#1F2937]">
                  {data.admissionConfig.isOpen
                    ? data.admissionConfig.circularTitle
                    : 'Admission Circular Updates'}
                </h2>
                <p className="text-[13.5px] font-bengali text-[#4B5563]">
                  {data.admissionConfig.circularTitleBengali}
                </p>
                {data.admissionConfig.isOpen && (
                  <div className="pt-2 text-[13px] text-[#1F2937]">
                    Application Deadline:{' '}
                    <strong className="tabular-nums">{data.admissionConfig.deadline}</strong>
                  </div>
                )}
                <p className="text-[13.5px] text-[#4B5563] leading-relaxed pt-2 border-t border-[#E5E7EB]">
                  {data.admissionConfig.eligibilityNote}
                </p>
                <div className="pt-2">
                  <SecondaryButton
                    onClick={() =>
                      downloadTextSummary(
                        'Mahadush_Shaikh_Idris_Al_Islami_Admission_Form.txt',
                        'Official Admission Guidelines & Printable Form',
                        `${data.admissionConfig.circularTitle}\nSession: ${data.admissionConfig.sessionLabel}\n\nRequired Documents:\n${data.admissionConfig.requirements.join('\n')}`
                      )
                    }
                  >
                    Download Printable Form
                  </SecondaryButton>
                </div>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-md p-6">
                <h3 className="text-[15px] font-semibold text-[#1F2937] pb-3 border-b border-[#E5E7EB]">
                  Admission Requirements
                </h3>
                <ul className="mt-3 space-y-2.5 text-[13.5px] text-[#4B5563]">
                  {data.admissionConfig.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-[12px] font-semibold text-[#B89B5E] tabular-nums mt-0.5">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-md p-6">
                <h3 className="text-[15px] font-semibold text-[#1F2937] pb-3 border-b border-[#E5E7EB]">
                  Program Eligibility Summary
                </h3>
                <div className="mt-3 divide-y divide-[#E5E7EB] text-[12.5px]">
                  {publishedPrograms.map((p) => (
                    <div key={p.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="font-medium text-[#1F2937]">{p.name}</div>
                      <div className="text-[#6B7280] mt-0.5">{p.eligibility}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Online Admission Application Form */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-[#E5E7EB] rounded-md p-6 sm:p-8">
                <SectionHeading
                  kicker="Online Submission"
                  title="Admission Application Form"
                  subtitle="Submitted applications receive an official reference number and sync directly with our Admissions Office."
                />

                {!data.admissionConfig.isOpen ? (
                  <div className="mt-6 p-6 bg-[#F8FAF8] border border-[#E5E7EB] rounded-md space-y-2">
                    <div className="text-[14px] font-semibold text-[#1F2937]">
                      Online Intake Currently Closed
                    </div>
                    <p className="text-[13.5px] text-[#4B5563] leading-relaxed">
                      Applications for {data.admissionConfig.sessionLabel} are not accepting new online submissions at this moment. Please review the official Notice Board or contact the Uttara Central Office at{' '}
                      <span className="tabular-nums font-medium text-[#14532D]">{data.contactInfo.phone}</span> for exceptional placement inquiries.
                    </p>
                  </div>
                ) : confirmationRef ? (
                  <div className="mt-6 space-y-5">
                    <div className="p-6 bg-[#F2F7F4] border border-[#D1E2D7] rounded-md space-y-2">
                      <div className="text-[13px] font-semibold text-[#14532D]">
                        Application Submitted Successfully
                      </div>
                      <div className="text-[22px] font-semibold text-[#1F2937] tabular-nums">
                        Reference No: {confirmationRef}
                      </div>
                      <p className="text-[13.5px] text-[#374151] leading-relaxed">
                        Thank you, <strong>{guardianName}</strong>. Your application for{' '}
                        <strong>{studentName}</strong> ({selectedProgram} · {campus}) has been registered.
                        Our admissions desk will contact you on{' '}
                        <span className="tabular-nums font-medium">{guardianPhone}</span> to
                        confirm your assessment date.
                      </p>
                    </div>
                    <SecondaryButton
                      onClick={() => {
                        setConfirmationRef(null);
                        setStudentName('');
                        setStudentNameBengali('');
                        setGuardianName('');
                        setGuardianPhone('');
                        setGuardianEmail('');
                        setPreviousInstitution('');
                        setDocumentName('');
                      }}
                    >
                      Submit Another Application
                    </SecondaryButton>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label="Applicant Full Name (English)" required>
                        <input
                          type="text"
                          required
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="e.g., Abdullah Al Mamun"
                          className={inputClassName}
                        />
                      </FormField>
                      <FormField label="Applicant Name (Bengali)">
                        <input
                          type="text"
                          value={studentNameBengali}
                          onChange={(e) => setStudentNameBengali(e.target.value)}
                          placeholder="যেমন: আব্দুল্লাহ আল মামুন"
                          className={`${inputClassName} font-bengali`}
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <FormField label="Date of Birth" required>
                        <input
                          type="date"
                          required
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          className={`${inputClassName} tabular-nums`}
                        />
                      </FormField>
                      <FormField label="Education Program" required>
                        <select
                          value={selectedProgram}
                          onChange={(e) => setProgram(e.target.value)}
                          className={inputClassName}
                        >
                          {publishedPrograms.map((p) => (
                            <option key={p.id} value={p.name}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </FormField>
                      <FormField label="Residential Preference" required>
                        <select
                          value={residentialType}
                          onChange={(e) =>
                            setResidentialType(
                              e.target.value as 'Day Scholar' | 'Full Boarding'
                            )
                          }
                          className={inputClassName}
                        >
                          <option value="Day Scholar">Day Scholar</option>
                          <option value="Full Boarding">Darul Iqamah (Residential)</option>
                        </select>
                      </FormField>
                    </div>

                    <FormField label="Preferred Campus" required>
                      <select
                        value={campus}
                        onChange={(e) => setCampus(e.target.value)}
                        className={inputClassName}
                      >
                        {data.contactInfo.campuses.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <div className="pt-3 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label="Guardian Full Name" required>
                        <input
                          type="text"
                          required
                          value={guardianName}
                          onChange={(e) => setGuardianName(e.target.value)}
                          placeholder="Father / Legal Guardian"
                          className={inputClassName}
                        />
                      </FormField>
                      <FormField label="Guardian Phone Number" required>
                        <input
                          type="tel"
                          required
                          value={guardianPhone}
                          onChange={(e) => setGuardianPhone(e.target.value)}
                          placeholder="+880 17XX-XXXXXX"
                          className={`${inputClassName} tabular-nums`}
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label="Guardian Email">
                        <input
                          type="email"
                          value={guardianEmail}
                          onChange={(e) => setGuardianEmail(e.target.value)}
                          placeholder="guardian@example.com"
                          className={inputClassName}
                        />
                      </FormField>
                      <FormField label="Previous Institution (if applicable)">
                        <input
                          type="text"
                          value={previousInstitution}
                          onChange={(e) => setPreviousInstitution(e.target.value)}
                          placeholder="Previous Madrasa or School"
                          className={inputClassName}
                        />
                      </FormField>
                    </div>

                    <FormField label="Supporting Document (Birth Certificate / Transfer Certificate)">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          setDocumentName(f ? f.name : '');
                        }}
                        className="block w-full text-[13px] text-[#4B5563] file:mr-4 file:py-2 file:px-3.5 file:rounded-[4px] file:border file:border-[#E5E7EB] file:text-[12.5px] file:font-medium file:bg-[#F8FAF8] file:text-[#1F2937] hover:file:bg-white cursor-pointer"
                      />
                    </FormField>

                    {formError && (
                      <p className="text-[12.5px] text-[#991B1B]">{formError}</p>
                    )}

                    <div className="pt-3 border-t border-[#E5E7EB] flex justify-end">
                      <PrimaryButton type="submit">
                        Submit Admission Application
                      </PrimaryButton>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
