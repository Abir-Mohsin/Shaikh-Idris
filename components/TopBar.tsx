'use client';

import React, { useMemo, useRef, useState, useEffect } from 'react';
import { ArrowLeftRight, Bell, ChevronDown, LogOut, Menu, Search, User } from 'lucide-react';
import { ACADEMIC_YEARS, FINANCE_SECTIONS } from '@/lib/data';
import { PORTAL_TRANSLATIONS, UiLanguage } from '@/lib/calendar-utils';
import { useAccounting } from '@/lib/accounting-store';
import { useCmsData } from '@/lib/cms-store';
import { useErp } from '@/lib/erp-store';
import { canAccessModule, getModuleTitle, hasPermission, NAVIGATION_GROUPS, PortalUserSession } from '@/lib/rbac';
import { FinanceSectionId, ModuleId } from '@/lib/types';
import { resolveActiveStudent } from '@/components/modules/StudentPortalModules';

export function TopBar({
  activeModule,
  activeFinanceSection,
  academicYear,
  onAcademicYearChange,
  onOpenMobileMenu,
  currentUser,
  hiddenModules = [],
  onOpenPortalSwitcher,
  onSignOut,
  onNavigate,
  onSelectFinanceSection,
  onSelectStudent,
}: {
  activeModule: ModuleId;
  activeFinanceSection: FinanceSectionId;
  academicYear: string;
  onAcademicYearChange: (year: string) => void;
  onOpenMobileMenu: () => void;
  currentUser: PortalUserSession;
  hiddenModules?: ModuleId[];
  onOpenPortalSwitcher: () => void;
  onSignOut: () => void;
  onNavigate: (id: ModuleId) => void;
  onSelectFinanceSection: (section: FinanceSectionId) => void;
  onSelectStudent: (studentId: string) => void;
}) {
  const language: UiLanguage = 'en';
  const { data: cmsData } = useCmsData();
  const { invoices, vouchers } = useAccounting();
  const { state: erp } = useErp();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [dismissedUsers, setDismissedUsers] = useState<string[]>([]);
  const t = PORTAL_TRANSLATIONS[language];

  const alertsDismissed = dismissedUsers.includes(currentUser.userId);
  const isStudentPortal = currentUser.portal === 'student';
  const isGuardianPortal = currentUser.portal === 'guardian';
  const activeStudent = isStudentPortal
    ? resolveActiveStudent(erp.students, currentUser)
    : undefined;

  // Student-scoped alerts
  const studentDueInvoices = useMemo(
    () =>
      activeStudent
        ? invoices.filter((inv) => inv.studentId === activeStudent.id && inv.amount > inv.paid)
        : [],
    [activeStudent, invoices]
  );
  const studentPendingLmsCount = useMemo(() => {
    if (!activeStudent) return 0;
    const submittedIds = new Set(
      erp.lmsSubmissions
        .filter((s) => s.studentId === activeStudent.id)
        .map((s) => s.assignmentId)
    );
    return erp.lmsAssignments.filter(
      (a) =>
        a.status === 'Active' &&
        a.stream === activeStudent.stream &&
        !submittedIds.has(a.id)
    ).length;
  }, [activeStudent, erp.lmsAssignments, erp.lmsSubmissions]);
  const studentOverdueBooks = useMemo(
    () =>
      activeStudent
        ? erp.libraryIssues.filter(
            (i) => i.studentId === activeStudent.id && i.status === 'Overdue'
          ).length
        : 0,
    [activeStudent, erp.libraryIssues]
  );
  const studentPendingLeaves = useMemo(
    () =>
      activeStudent
        ? erp.leaveRequests.filter(
            (l) =>
              l.applicantType === 'Student' &&
              l.applicantId === activeStudent.id &&
              l.status === 'Pending'
          ).length
        : 0,
    [activeStudent, erp.leaveRequests]
  );
  const studentVisibleNotices = useMemo(() => {
    if (!activeStudent) return [];
    return erp.notices.filter(
      (n) =>
        n.status === 'Active' &&
        (n.audience === 'All' ||
          n.audience === 'Students & Guardians' ||
          (activeStudent.hostelResident && n.audience === 'Hostel Residents'))
    );
  }, [activeStudent, erp.notices]);

  // Admin / staff scoped alerts
  const pendingVoucherApprovals =
    !isStudentPortal &&
    canAccessModule(currentUser.role, 'finance') &&
    (currentUser.role === 'Principal' || currentUser.role === 'Super Admin' || currentUser.role === 'Accounts Officer')
      ? vouchers.filter((v) => v.status === 'Pending').length
      : 0;
  const examsAwaitingApproval =
    !isStudentPortal &&
    canAccessModule(currentUser.role, 'examinations') &&
    (currentUser.role === 'Principal' || currentUser.role === 'Super Admin')
      ? erp.exams.filter((e) => e.workflowState === 'Verified').length
      : 0;
  const pendingPurchaseApprovals =
    !isStudentPortal &&
    canAccessModule(currentUser.role, 'inventory') &&
    (currentUser.role === 'Principal' || currentUser.role === 'Super Admin')
      ? erp.purchaseRequests.filter((p) => p.status === 'Pending').length
      : 0;
  const pendingWebApps =
    !isStudentPortal && canAccessModule(currentUser.role, 'admissions')
      ? cmsData.publicApplications.filter((a) => a.status === 'Pending').length
      : 0;
  const newWebInquiries =
    !isStudentPortal &&
    canAccessModule(currentUser.role, 'website-cms') &&
    currentUser.role !== 'Principal'
      ? cmsData.contactInquiries.filter((i) => i.status === 'New').length
      : 0;
  const examsAwaitingVerification =
    !isStudentPortal &&
    canAccessModule(currentUser.role, 'examinations') &&
    (currentUser.role === 'Academic Coordinator' || currentUser.role === 'Department Head')
      ? erp.exams.filter((e) => (e.workflowState ?? 'Draft') === 'Draft' || e.workflowState === 'Submitted').length
      : 0;
  const pendingLmsGrading =
    !isStudentPortal &&
    canAccessModule(currentUser.role, 'lms') &&
    (currentUser.role === 'Academic Coordinator' ||
      currentUser.role === 'Department Head' ||
      currentUser.role === 'Teacher')
      ? erp.lmsSubmissions.filter((s) => s.status === 'Submitted').length
      : 0;
  const pendingLeaves =
    !isStudentPortal && canAccessModule(currentUser.role, 'leaves')
      ? currentUser.portal === 'guardian' ||
        currentUser.role === 'Academic Coordinator' ||
        currentUser.role === 'Hostel Manager'
        ? erp.leaveRequests.filter((l) => l.applicantType === 'Student' && l.status === 'Pending').length
        : erp.leaveRequests.filter((l) => l.status === 'Pending').length
      : 0;
  const overdueBooks =
    !isStudentPortal &&
    canAccessModule(currentUser.role, 'library') &&
    hasPermission(currentUser.role, 'library', 'CREATE')
      ? erp.libraryIssues.filter((i) => i.status === 'Overdue').length
      : 0;
  const lowStockCount =
    !isStudentPortal &&
    canAccessModule(currentUser.role, 'inventory') &&
    currentUser.role !== 'Principal'
      ? erp.inventory.filter((i) => i.quantity <= i.reorderLevel).length
      : 0;

  const studentAlertCount =
    (studentDueInvoices.length > 0 ? 1 : 0) +
    (studentPendingLmsCount > 0 ? 1 : 0) +
    (studentOverdueBooks > 0 ? 1 : 0) +
    (studentPendingLeaves > 0 ? 1 : 0) +
    (studentVisibleNotices.length > 0 ? 1 : 0);

  const staffAlertCount =
    pendingVoucherApprovals +
    examsAwaitingApproval +
    examsAwaitingVerification +
    pendingLmsGrading +
    pendingPurchaseApprovals +
    pendingWebApps +
    newWebInquiries +
    pendingLeaves +
    overdueBooks +
    lowStockCount;

  const totalAlerts = isStudentPortal ? studentAlertCount : staffAlertCount;
  const unreadCount = alertsDismissed ? 0 : totalAlerts;

  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target as Node)) {
        setMobileSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentTitle = getModuleTitle(activeModule, language);
  const currentFinanceSubTitle =
    FINANCE_SECTIONS.find((s) => s.id === activeFinanceSection)?.label ?? 'Financial Overview';

  const allAllowedModules = useMemo(
    () =>
      NAVIGATION_GROUPS.flatMap((g) => g.items).filter(
        (item) => canAccessModule(currentUser.role, item.id) && !hiddenModules.includes(item.id)
      ),
    [currentUser.role, hiddenModules]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        students: [],
        guardians: [],
        modules: [],
        financeSections: [],
        libraryBooks: [],
        notices: [],
      };
    }
    const visibleNoticesPool = isStudentPortal ? studentVisibleNotices : erp.notices;
    return {
      students: canAccessModule(currentUser.role, 'students')
        ? erp.students
            .filter(
              (s) =>
                s.name.toLowerCase().includes(q) ||
                s.id.toLowerCase().includes(q) ||
                s.stream.toLowerCase().includes(q) ||
                s.guardianPhone.toLowerCase().includes(q) ||
                s.nameBengali.includes(searchQuery.trim())
            )
            .slice(0, 4)
        : [],
      guardians: canAccessModule(currentUser.role, 'guardians')
        ? erp.guardians
            .filter(
              (g) =>
                g.name.toLowerCase().includes(q) ||
                g.phone.toLowerCase().includes(q) ||
                g.id.toLowerCase().includes(q)
            )
            .slice(0, 3)
        : [],
      modules: allAllowedModules
        .filter((m) => m.label[language].toLowerCase().includes(q) || m.label.en.toLowerCase().includes(q))
        .slice(0, 4),
      financeSections: canAccessModule(currentUser.role, 'finance')
        ? FINANCE_SECTIONS.filter(
            (s) => s.label.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
          ).slice(0, 4)
        : [],
      libraryBooks: canAccessModule(currentUser.role, 'library')
        ? erp.libraryBooks
            .filter(
              (b) =>
                b.title.toLowerCase().includes(q) ||
                b.author.toLowerCase().includes(q) ||
                b.category.toLowerCase().includes(q)
            )
            .slice(0, 3)
        : [],
      notices: visibleNoticesPool
        .filter(
          (n) =>
            n.title.includes(searchQuery.trim()) || n.titleEnglish.toLowerCase().includes(q)
        )
        .slice(0, 2),
    };
  }, [
    searchQuery,
    erp.students,
    erp.guardians,
    erp.notices,
    erp.libraryBooks,
    currentUser.role,
    allAllowedModules,
    language,
    isStudentPortal,
    studentVisibleNotices,
  ]);

  const hasResults =
    searchResults.students.length > 0 ||
    searchResults.guardians.length > 0 ||
    searchResults.modules.length > 0 ||
    searchResults.financeSections.length > 0 ||
    searchResults.libraryBooks.length > 0 ||
    searchResults.notices.length > 0;

  const initials = currentUser.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const renderSearchResults = (closeAction: () => void) => (
    <div className="mt-1.5 bg-white border border-[#E2E8F0] rounded-lg py-2 shadow-sm">
      {!hasResults ? (
        <div className="px-4 py-3 text-[12px] text-[#64748B]">
          No records matching &ldquo;{searchQuery}&rdquo;
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0]">
          {searchResults.students.length > 0 && (
            <div className="py-1">
              <div className="px-3 py-1 text-[11px] font-semibold text-[#64748B]">Students</div>
              {searchResults.students.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSelectStudent(s.id);
                    closeAction();
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#0F172A] truncate">{s.name}</div>
                    <div className="text-[11px] text-[#64748B] tabular-nums truncate">
                      {s.id} · {s.stream}
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-[#14532D] shrink-0">360° Profile</span>
                </button>
              ))}
            </div>
          )}

          {searchResults.guardians.length > 0 && (
            <div className="py-1">
              <div className="px-3 py-1 text-[11px] font-semibold text-[#64748B]">Guardians</div>
              {searchResults.guardians.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    onNavigate('guardians');
                    closeAction();
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <div className="text-[13px] font-medium text-[#0F172A]">{g.name}</div>
                  <div className="text-[11px] text-[#64748B] tabular-nums">{g.phone}</div>
                </button>
              ))}
            </div>
          )}

          {searchResults.modules.length > 0 && (
            <div className="py-1">
              <div className="px-3 py-1 text-[11px] font-semibold text-[#64748B]">Modules</div>
              {searchResults.modules.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onNavigate(m.id);
                    closeAction();
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-3 py-1.5 text-[13px] text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  {m.label[language]}
                </button>
              ))}
            </div>
          )}

          {searchResults.libraryBooks.length > 0 && (
            <div className="py-1">
              <div className="px-3 py-1 text-[11px] font-semibold text-[#64748B]">Library Catalog</div>
              {searchResults.libraryBooks.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    onNavigate('library');
                    closeAction();
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <div className="text-[13px] font-medium text-[#0F172A] truncate">{b.title}</div>
                  <div className="text-[11px] text-[#64748B] truncate">
                    {b.author} · {b.availableCopies} available
                  </div>
                </button>
              ))}
            </div>
          )}

          {searchResults.notices.length > 0 && (
            <div className="py-1">
              <div className="px-3 py-1 text-[11px] font-semibold text-[#64748B]">Notices</div>
              {searchResults.notices.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    onNavigate('notices');
                    closeAction();
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <div className="text-[13px] font-medium text-[#0F172A] truncate">{n.titleEnglish}</div>
                  <div className="text-[11px] text-[#64748B]">{n.audience}</div>
                </button>
              ))}
            </div>
          )}

          {searchResults.financeSections.length > 0 && (
            <div className="py-1">
              <div className="px-3 py-1 text-[11px] font-semibold text-[#64748B]">
                Finance &amp; Accounts
              </div>
              {searchResults.financeSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    onSelectFinanceSection(sec.id);
                    closeAction();
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <div className="text-[13px] font-medium text-[#14532D]">{sec.label}</div>
                  <div className="text-[11px] text-[#64748B] truncate">{sec.description}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <header className="no-print sticky top-0 z-20 h-14 sm:h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Mobile Drawer + Breadcrumbs */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden w-9 h-9 -ml-1.5 flex items-center justify-center text-[#334155] hover:text-[#0F172A] rounded-md hover:bg-[#F8FAFC] shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-[13px] min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="hidden sm:inline text-[#64748B] hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mahadush Shaikh Idris Al-Islami
          </button>
          <span aria-hidden="true" className="hidden sm:inline text-[#CBD5E1]">
            /
          </span>
          {activeModule === 'finance' ? (
            <>
              <button
                type="button"
                onClick={() => onSelectFinanceSection('overview')}
                className="hidden md:inline text-[#64748B] hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {currentTitle}
              </button>
              <span aria-hidden="true" className="hidden md:inline text-[#CBD5E1]">
                /
              </span>
              <div className="min-w-0">
                <h1 className="text-[14.5px] sm:text-[15px] font-semibold text-[#0F172A] truncate leading-tight">
                  {currentFinanceSubTitle}
                </h1>
                <div className="sm:hidden text-[10.5px] text-[#64748B] truncate leading-tight">
                  {currentUser.role}
                </div>
              </div>
            </>
          ) : (
            <div className="min-w-0">
              <h1 className="text-[14.5px] sm:text-[15px] font-semibold text-[#0F172A] truncate leading-tight">
                {currentTitle}
              </h1>
              <div className="sm:hidden text-[10.5px] text-[#64748B] truncate leading-tight">
                {currentUser.role}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Search, Session, Alerts, Account Menu */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Compact Search Trigger (< xl) */}
        <div ref={mobileSearchRef} className="relative xl:hidden">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Search portal"
            className="w-9 h-9 flex items-center justify-center text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded-md bg-white hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          {mobileSearchOpen && (
            <div className="fixed inset-x-3 top-[60px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-1.5 sm:w-80 bg-white border border-[#E2E8F0] rounded-lg p-3 z-40 shadow-lg">
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isStudentPortal
                      ? 'Search modules, library books, notices...'
                      : currentUser.role === 'Accounts Officer'
                      ? 'Search students, vouchers, ledger sections...'
                      : currentUser.role === 'Academic Coordinator'
                      ? 'Search students, classes, LMS, exams...'
                      : t.searchPlaceholder
                  }
                  aria-label="Search portal"
                  className="w-full pl-8 pr-3 py-2 text-[13px] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#14532D]"
                />
              </div>
              {searchQuery.trim().length > 0 &&
                renderSearchResults(() => setMobileSearchOpen(false))}
            </div>
          )}
        </div>

        {/* Inline Global Search (xl+) */}
        <div ref={searchRef} className="relative hidden xl:block w-60">
          <Search
            aria-hidden="true"
            className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder={
              isStudentPortal
                ? 'Search modules, library books, notices...'
                : currentUser.role === 'Accounts Officer'
                ? 'Search students, ledger, finance...'
                : currentUser.role === 'Academic Coordinator'
                ? 'Search students, classes, LMS, exams...'
                : t.searchPlaceholder
            }
            aria-label="Global search"
            className="w-full pl-8 pr-3 py-1.5 text-[12.5px] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#14532D]"
          />

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 w-80 z-40">
              {renderSearchResults(() => setSearchOpen(false))}
            </div>
          )}
        </div>

        {/* Academic Session */}
        {isStudentPortal || isGuardianPortal ? (
          <span className="hidden md:inline text-[12px] font-medium text-[#64748B] px-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md tabular-nums whitespace-nowrap">
            {academicYear}
          </span>
        ) : (
          <select
            aria-label={t.academicSession}
            value={academicYear}
            onChange={(e) => onAcademicYearChange(e.target.value)}
            className="hidden sm:block px-2.5 py-1.5 text-[12px] font-medium text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#14532D] cursor-pointer"
          >
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        )}

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((prev) => !prev)}
            aria-label={t.notifications}
            className="relative w-9 h-9 flex items-center justify-center text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded-md bg-white hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-[#14532D] text-white text-[10px] font-semibold rounded flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="fixed inset-x-3 top-[60px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-1.5 sm:w-80 bg-white border border-[#E2E8F0] rounded-lg z-40 shadow-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E2E8F0] flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#0F172A]">
                  {t.notifications}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDismissedUsers((prev) =>
                        prev.includes(currentUser.userId) ? prev : [...prev, currentUser.userId]
                      )
                    }
                    className="text-[11px] text-[#14532D] hover:underline cursor-pointer"
                  >
                    {t.markAllRead}
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#E2E8F0] max-h-72 overflow-y-auto">
                {isStudentPortal ? (
                  <>
                    {studentDueInvoices.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('student-fees');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#92400E]">
                          {studentDueInvoices.length} unpaid fee invoice(s) on your account
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Open My Fees &amp; Receipts
                        </div>
                      </button>
                    )}
                    {studentPendingLmsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('lms');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#14532D]">
                          {studentPendingLmsCount} open assignment(s) in {activeStudent?.stream}
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Submit coursework in LMS
                        </div>
                      </button>
                    )}
                    {studentOverdueBooks > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('library');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#991B1B]">
                          {studentOverdueBooks} overdue library book(s) under your ID
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Return or request renewal in Library
                        </div>
                      </button>
                    )}
                    {studentPendingLeaves > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('leaves');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#0F172A]">
                          {studentPendingLeaves} pending leave application(s)
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          View Leave Management
                        </div>
                      </button>
                    )}
                    {studentVisibleNotices.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('notices');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#0F172A]">
                          {studentVisibleNotices.length} active notice(s) on your board
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5 truncate">
                          Latest: {studentVisibleNotices[0]?.titleEnglish}
                        </div>
                      </button>
                    )}
                    {studentAlertCount === 0 && (
                      <div className="px-4 py-6 text-center text-[12px] text-[#64748B]">
                        You have no pending student notifications.
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {pendingVoucherApprovals > 0 && canAccessModule(currentUser.role, 'finance') && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectFinanceSection('vouchers');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#92400E]">
                          {pendingVoucherApprovals} accounting voucher(s) awaiting approval
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Review &amp; Approve in Finance Vouchers
                        </div>
                      </button>
                    )}
                    {examsAwaitingApproval > 0 && canAccessModule(currentUser.role, 'examinations') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('examinations');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#14532D]">
                          {examsAwaitingApproval} examination(s) verified &amp; awaiting approval
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Approve &amp; Publish in Examinations
                        </div>
                      </button>
                    )}
                    {examsAwaitingVerification > 0 && canAccessModule(currentUser.role, 'examinations') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('examinations');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#14532D]">
                          {examsAwaitingVerification} examination(s) awaiting academic verification
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Verify Schedules &amp; Marks in Examinations
                        </div>
                      </button>
                    )}
                    {pendingLmsGrading > 0 && canAccessModule(currentUser.role, 'lms') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('lms');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#92400E]">
                          {pendingLmsGrading} LMS submission(s) awaiting grading
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Review &amp; Evaluate in LMS
                        </div>
                      </button>
                    )}
                    {pendingPurchaseApprovals > 0 && canAccessModule(currentUser.role, 'inventory') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('inventory');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#92400E]">
                          {pendingPurchaseApprovals} purchase request(s) awaiting approval
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Review Procurement Queue
                        </div>
                      </button>
                    )}
                    {pendingWebApps > 0 && canAccessModule(currentUser.role, 'admissions') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('admissions');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#14532D]">
                          {pendingWebApps} online admission application(s) pending
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Review &amp; verify intake records
                        </div>
                      </button>
                    )}
                    {pendingLeaves > 0 && canAccessModule(currentUser.role, 'leaves') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('leaves');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#92400E]">
                          {pendingLeaves} leave request(s) awaiting approval
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Leave Management Queue
                        </div>
                      </button>
                    )}
                    {overdueBooks > 0 && canAccessModule(currentUser.role, 'library') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('library');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#991B1B]">
                          {overdueBooks} overdue library book(s)
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Library Return &amp; Fine Counter
                        </div>
                      </button>
                    )}
                    {lowStockCount > 0 && canAccessModule(currentUser.role, 'inventory') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('inventory');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#0F172A]">
                          {lowStockCount} inventory SKU(s) at low stock
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Inventory &amp; Procurement
                        </div>
                      </button>
                    )}
                    {newWebInquiries > 0 && canAccessModule(currentUser.role, 'website-cms') && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('website-cms');
                          setNotificationsOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#0F172A]">
                          {newWebInquiries} unread contact inquiry(s)
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          Website CMS Web Inbox
                        </div>
                      </button>
                    )}
                    {staffAlertCount === 0 && (
                      <div className="px-4 py-6 text-center text-[12px] text-[#64748B]">
                        All queues are up to date.
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Account Menu */}
        <div ref={accountRef} className="relative pl-1.5 sm:pl-2 border-l border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setAccountOpen((prev) => !prev)}
            aria-expanded={accountOpen}
            aria-label="Account menu"
            className="flex items-center gap-2 sm:gap-2.5 text-left hover:bg-[#F8FAFC] p-1 sm:px-2 sm:py-1 rounded-md transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-md bg-[#14532D] text-white text-[11.5px] font-semibold flex items-center justify-center shrink-0 overflow-hidden">
              {isStudentPortal && activeStudent?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeStudent.avatarUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                initials
              )}
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="text-[12.5px] font-semibold text-[#0F172A] whitespace-nowrap">
                {currentUser.name}
              </div>
              <div className="text-[11px] text-[#64748B] whitespace-nowrap">
                {currentUser.role}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B] hidden sm:block shrink-0" />
          </button>

          {accountOpen && (
            <div className="fixed right-3 top-[60px] w-[min(17rem,calc(100vw-1.5rem))] sm:absolute sm:right-0 sm:top-full sm:mt-1.5 sm:w-64 bg-white border border-[#E2E8F0] rounded-lg z-40 shadow-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center gap-3">
                {isStudentPortal && activeStudent?.avatarUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeStudent.avatarUrl}
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#14532D] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-[#0F172A] truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                    {currentUser.role}
                    {currentUser.department ? ` · ${currentUser.department}` : ''}
                  </div>
                  <div className="text-[11px] text-[#94A3B8] truncate mt-0.5">
                    {currentUser.email}
                  </div>
                </div>
              </div>

              <div className="py-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate(isStudentPortal ? 'student-profile' : 'dashboard');
                    setAccountOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-[12.5px] text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2.5 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>{isStudentPortal ? 'My Profile & ID' : 'My Workspace'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onOpenPortalSwitcher();
                  }}
                  className="w-full text-left px-4 py-2 text-[12.5px] text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2.5 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Switch Account / Role</span>
                </button>
              </div>

              <div className="py-1.5 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onSignOut();
                  }}
                  className="w-full text-left px-4 py-2 text-[12.5px] font-medium text-[#991B1B] hover:bg-[#FEF2F2] flex items-center gap-2.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.signOut}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
