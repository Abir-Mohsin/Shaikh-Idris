'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Search,
  User,
} from 'lucide-react';
import { useCmsData } from '@/lib/cms-store';
import { CmsTeacherProfile } from '@/lib/cms-types';
import { PUBLIC_MEDIA } from '@/lib/public-media';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PageHeader } from '@/components/public/PublicShared';
import { Modal, SecondaryButton, inputClassName } from '@/components/ui/Primitives';

function getInitials(name: string): string {
  return name
    .replace(/^(Maulana|Mufti|Qari|Prof\.|Ustadh|Ustadha)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function TeachersPage() {
  const { data } = useCmsData();
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [campusFilter, setCampusFilter] = useState('All');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(data.teachers.map((t) => t.department))),
    [data.teachers]
  );
  const campuses = useMemo(
    () => Array.from(new Set(data.teachers.map((t) => t.campus))),
    [data.teachers]
  );

  const filteredTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.teachers.filter((t) => {
      if (departmentFilter !== 'All' && t.department !== departmentFilter) return false;
      if (campusFilter !== 'All' && t.campus !== campusFilter) return false;
      if (q) {
        const hay = `${t.name} ${t.nameBengali} ${t.designation} ${t.department} ${t.qualification} ${t.specialization ?? ''} ${(t.subjects ?? []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.teachers, searchQuery, departmentFilter, campusFilter]);

  const selectedIndex = filteredTeachers.findIndex((t) => t.id === selectedTeacherId);
  const selectedTeacher: CmsTeacherProfile | null =
    selectedIndex >= 0
      ? filteredTeachers[selectedIndex]
      : data.teachers.find((t) => t.id === selectedTeacherId) ?? null;

  const hasActiveFilters =
    searchQuery.trim().length > 0 || departmentFilter !== 'All' || campusFilter !== 'All';

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <PageHeader
          title="Teachers & Staff"
          subtitle="Scholars, Qaris, and subject educators serving across our departments."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'About', href: '/about' },
            { label: 'Teachers & Staff' },
          ]}
        />

        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          {/* Interactive Search & Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
              <div className="relative flex-1 min-w-[210px] max-w-[300px]">
                <Search
                  aria-hidden="true"
                  className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  aria-label="Search faculty by name, subject, or qualification"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search faculty or subject..."
                  className={`${inputClassName} pl-9`}
                />
              </div>

              <select
                aria-label="Filter teachers by department"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className={`${inputClassName} max-w-[210px]`}
              >
                <option value="All">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter teachers by campus"
                value={campusFilter}
                onChange={(e) => setCampusFilter(e.target.value)}
                className={`${inputClassName} max-w-[220px]`}
              >
                <option value="All">All Campuses</option>
                {campuses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setDepartmentFilter('All');
                    setCampusFilter('All');
                  }}
                  className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer px-1"
                >
                  Clear filters
                </button>
              )}
            </div>

            <div className="text-[12.5px] text-[#6B7280] tabular-nums">
              Showing {filteredTeachers.length} of {data.teachers.length} faculty members
            </div>
          </div>

          {/* Faculty Cards Grid */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeachers.map((teacher) => {
              const media = teacher.mediaKey ? PUBLIC_MEDIA[teacher.mediaKey] : null;
              const portraitSrc = teacher.photoUrl || media?.src || null;
              return (
                <div
                  key={teacher.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedTeacherId(teacher.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedTeacherId(teacher.id);
                    }
                  }}
                  aria-label={`View profile of ${teacher.name}`}
                  className="group bg-white border border-[#E5E7EB] rounded-md overflow-hidden hover:border-[#14532D] hover:shadow-sm transition-all duration-200 flex flex-col cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                >
                  {/* Portrait Photo Frame */}
                  <div className="relative aspect-[4/3] bg-[#F2F7F4] border-b border-[#E5E7EB] overflow-hidden">
                    {portraitSrc ? (
                      <Image
                        src={portraitSrc}
                        alt={teacher.name}
                        fill
                        referrerPolicy="no-referrer"
                        className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#14532D]">
                        <div className="w-14 h-14 rounded-full bg-white border border-[#D1E2D7] flex items-center justify-center text-[18px] font-semibold tracking-tight">
                          {getInitials(teacher.name) || <User className="w-6 h-6" />}
                        </div>
                        <span className="text-[11.5px] font-medium text-[#4B5563]">
                          {teacher.department}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Clean Structured Faculty Details */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#14532D]">
                        {teacher.department}
                      </span>
                      {teacher.experience && (
                        <span className="text-[11.5px] text-[#6B7280] tabular-nums">
                          {teacher.experience}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-1.5 text-[17px] font-semibold text-[#1F2937] group-hover:text-[#14532D] transition-colors leading-snug">
                      {teacher.name}
                    </h2>
                    <div className="text-[12.5px] text-[#6B7280] font-bengali">
                      {teacher.nameBengali}
                    </div>

                    <div className="mt-2 text-[13px] font-medium text-[#374151]">
                      {teacher.designation}
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#E5E7EB] space-y-1.5 text-[12.5px] text-[#4B5563]">
                      <div className="flex items-start gap-2">
                        <GraduationCap
                          className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="line-clamp-1">{teacher.qualification}</span>
                      </div>
                      {teacher.specialization && (
                        <div className="flex items-start gap-2">
                          <BookOpen
                            className="w-3.5 h-3.5 text-[#6B7280] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span className="line-clamp-1">{teacher.specialization}</span>
                        </div>
                      )}
                      <div className="flex items-start gap-2 text-[#6B7280]">
                        <MapPin
                          className="w-3.5 h-3.5 text-[#6B7280] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{teacher.campus}</span>
                      </div>
                    </div>

                    <div className="mt-auto pt-4 flex items-center justify-between gap-2 text-[12.5px]">
                      <span className="text-[#6B7280] truncate">
                        {teacher.subjects && teacher.subjects.length > 0
                          ? `${teacher.subjects.length} subjects taught`
                          : 'Faculty Profile'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#14532D] shrink-0">
                        <span>View Profile</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredTeachers.length === 0 && (
              <div className="col-span-full bg-white border border-[#E5E7EB] rounded-md p-10 text-center">
                <p className="text-[14.5px] font-medium text-[#1F2937]">
                  No faculty members match your selected filters.
                </p>
                <p className="text-[13px] text-[#6B7280] mt-1">
                  Try clearing your search term or switching department and campus filters.
                </p>
                <div className="mt-4">
                  <SecondaryButton
                    onClick={() => {
                      setSearchQuery('');
                      setDepartmentFilter('All');
                      setCampusFilter('All');
                    }}
                  >
                    Reset Filters
                  </SecondaryButton>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Interactive Faculty Detail Modal */}
      <Modal
        open={Boolean(selectedTeacher)}
        title={selectedTeacher?.name ?? 'Faculty Profile'}
        subtitle={
          selectedTeacher
            ? `${selectedTeacher.designation} · ${selectedTeacher.department}`
            : undefined
        }
        onClose={() => setSelectedTeacherId(null)}
        maxWidth="max-w-2xl"
      >
        {selectedTeacher && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <div className="sm:col-span-5">
                <div className="relative aspect-[3/4] rounded-[4px] border border-[#E5E7EB] bg-[#F2F7F4] overflow-hidden">
                  {(selectedTeacher.photoUrl ||
                    (selectedTeacher.mediaKey && PUBLIC_MEDIA[selectedTeacher.mediaKey])) ? (
                    <Image
                      src={
                        selectedTeacher.photoUrl ||
                        PUBLIC_MEDIA[selectedTeacher.mediaKey!].src
                      }
                      alt={selectedTeacher.name}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover object-top"
                      sizes="240px"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#14532D]">
                      <div className="w-16 h-16 rounded-full bg-white border border-[#D1E2D7] flex items-center justify-center text-[20px] font-semibold">
                        {getInitials(selectedTeacher.name) || <User className="w-7 h-7" />}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="sm:col-span-7 space-y-4">
                <div>
                  <div className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#14532D]">
                    {selectedTeacher.department}
                    {selectedTeacher.experience ? ` · ${selectedTeacher.experience}` : ''}
                  </div>
                  <h3 className="mt-1 text-[20px] font-semibold text-[#1F2937]">
                    {selectedTeacher.name}
                  </h3>
                  <div className="text-[13.5px] text-[#6B7280] font-bengali">
                    {selectedTeacher.nameBengali}
                  </div>
                  <div className="mt-1.5 text-[13.5px] font-medium text-[#374151]">
                    {selectedTeacher.designation}
                  </div>
                </div>

                {selectedTeacher.bio && (
                  <p className="text-[13.5px] text-[#4B5563] leading-relaxed border-t border-[#E5E7EB] pt-3">
                    {selectedTeacher.bio}
                  </p>
                )}

                <dl className="space-y-2.5 text-[13px] border-t border-[#E5E7EB] pt-3">
                  <div className="flex items-start gap-2.5">
                    <GraduationCap
                      className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-[11.5px] text-[#6B7280]">Academic Qualifications</dt>
                      <dd className="font-medium text-[#1F2937]">
                        {selectedTeacher.qualification}
                      </dd>
                    </div>
                  </div>

                  {selectedTeacher.specialization && (
                    <div className="flex items-start gap-2.5">
                      <BookOpen
                        className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-[11.5px] text-[#6B7280]">Primary Specialization</dt>
                        <dd className="font-medium text-[#1F2937]">
                          {selectedTeacher.specialization}
                        </dd>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2.5">
                    <MapPin
                      className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-[11.5px] text-[#6B7280]">Campus Assignment</dt>
                      <dd className="text-[#1F2937]">{selectedTeacher.campus}</dd>
                    </div>
                  </div>

                  {selectedTeacher.officeHours && (
                    <div className="flex items-start gap-2.5">
                      <Clock
                        className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-[11.5px] text-[#6B7280]">Guardian &amp; Student Consultation</dt>
                        <dd className="text-[#1F2937] tabular-nums">{selectedTeacher.officeHours}</dd>
                      </div>
                    </div>
                  )}

                  {selectedTeacher.email && (
                    <div className="flex items-start gap-2.5">
                      <Mail
                        className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-[11.5px] text-[#6B7280]">Institutional Contact</dt>
                        <dd>
                          <a
                            href={`mailto:${selectedTeacher.email}`}
                            className="text-[#14532D] hover:underline"
                          >
                            {selectedTeacher.email}
                          </a>
                        </dd>
                      </div>
                    </div>
                  )}
                </dl>

                {selectedTeacher.subjects && selectedTeacher.subjects.length > 0 && (
                  <div className="border-t border-[#E5E7EB] pt-3">
                    <div className="text-[11.5px] text-[#6B7280] mb-2">Subjects &amp; Kitabs</div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTeacher.subjects.map((subj) => (
                        <span
                          key={subj}
                          className="px-2.5 py-1 text-[12px] font-medium text-[#1F2937] bg-[#F8FAF8] border border-[#E5E7EB] rounded-[4px]"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Previous / Next Profile Controls */}
            <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
              {filteredTeachers.length > 1 && selectedIndex >= 0 ? (
                <div className="flex items-center gap-2">
                  <SecondaryButton
                    onClick={() => {
                      const prevIdx =
                        (selectedIndex - 1 + filteredTeachers.length) % filteredTeachers.length;
                      setSelectedTeacherId(filteredTeachers[prevIdx].id);
                    }}
                    className="inline-flex items-center gap-1 py-1.5 px-3 text-[12px]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Previous</span>
                  </SecondaryButton>
                  <SecondaryButton
                    onClick={() => {
                      const nextIdx = (selectedIndex + 1) % filteredTeachers.length;
                      setSelectedTeacherId(filteredTeachers[nextIdx].id);
                    }}
                    className="inline-flex items-center gap-1 py-1.5 px-3 text-[12px]"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </SecondaryButton>
                </div>
              ) : (
                <span />
              )}
              <SecondaryButton onClick={() => setSelectedTeacherId(null)}>Close</SecondaryButton>
            </div>
          </div>
        )}
      </Modal>

      <PublicFooter />
    </div>
  );
}
