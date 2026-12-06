'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { ACADEMIC_YEARS } from '@/lib/data';
import { AccountingProvider } from '@/lib/accounting-store';
import { CalendarMode, UiLanguage } from '@/lib/calendar-utils';
import { ErpProvider, useErp } from '@/lib/erp-store';
import { canAccessModule, PORTAL_DEMO_USERS, PortalUserSession } from '@/lib/rbac';
import { FinanceSectionId, ModuleId } from '@/lib/types';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { DashboardView } from '@/components/modules/DashboardView';
import { StudentsView } from '@/components/modules/StudentsView';
import { GuardiansView } from '@/components/modules/GuardiansView';
import { AdmissionsView } from '@/components/modules/AdmissionsView';
import { AcademicsView } from '@/components/modules/AcademicsView';
import { LmsView } from '@/components/modules/LmsView';
import {
  AttendanceView,
  LeaveManagementView,
  StaffAttendanceView,
} from '@/components/modules/AttendanceView';
import { HifzView } from '@/components/modules/HifzView';
import { ExaminationsView } from '@/components/modules/ExaminationsView';
import { FinanceView } from '@/components/modules/FinanceView';
import { FeeCollectionPrefill } from '@/components/modules/finance/AccountsOfficerDashboard';
import {
  CommunicationCenterView,
  LibraryView,
  StudentAffairsView,
  TasksMeetingsView,
} from '@/components/modules/InstitutionalModulesView';
import {
  HostelView,
  HrPayrollView,
  InventoryView,
  NoticesView,
  ReportsView,
  SettingsView,
} from '@/components/modules/OperationsViews';
import { WebsiteCmsView } from '@/components/modules/WebsiteCmsView';
import {
  PortalAuthScreen,
  PortalSwitcherModal,
} from '@/components/modules/PortalRoleViews';
import {
  resolveActiveStudent,
  StudentFeesView,
  StudentProfileView,
} from '@/components/modules/StudentPortalModules';

/* ============================================================================
   PERSISTED PORTAL SESSION STORE (sessionStorage via useSyncExternalStore)
   ============================================================================ */
interface PersistedPortalSession {
  userId: string;
  signedOut: boolean;
  activeModule: ModuleId;
  activeFinanceSection: FinanceSectionId;
}

const SESSION_STORAGE_KEY = 'madrasatus_portal_session_v1';
const SESSION_EVENT = 'madrasatus_portal_session_change';

const DEFAULT_SESSION: PersistedPortalSession = {
  userId: PORTAL_DEMO_USERS[0].userId,
  signedOut: false,
  activeModule: 'dashboard',
  activeFinanceSection: 'overview',
};

let cachedSessionRaw: string | null = null;
let cachedSessionParsed: PersistedPortalSession = DEFAULT_SESSION;

function getSessionSnapshot(): PersistedPortalSession {
  if (typeof window === 'undefined') return DEFAULT_SESSION;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      cachedSessionRaw = null;
      cachedSessionParsed = DEFAULT_SESSION;
      return DEFAULT_SESSION;
    }
    if (raw === cachedSessionRaw) return cachedSessionParsed;
    const parsed = JSON.parse(raw) as Partial<PersistedPortalSession>;
    const validUser = PORTAL_DEMO_USERS.some((u) => u.userId === parsed.userId);
    const next: PersistedPortalSession = {
      userId: validUser && parsed.userId ? parsed.userId : DEFAULT_SESSION.userId,
      signedOut: Boolean(parsed.signedOut),
      activeModule: parsed.activeModule ?? 'dashboard',
      activeFinanceSection: parsed.activeFinanceSection ?? 'overview',
    };
    cachedSessionRaw = raw;
    cachedSessionParsed = next;
    return next;
  } catch {
    return DEFAULT_SESSION;
  }
}

function getServerSessionSnapshot(): PersistedPortalSession {
  return DEFAULT_SESSION;
}

function subscribeSession(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(SESSION_EVENT, handler);
  return () => window.removeEventListener(SESSION_EVENT, handler);
}

function writeSession(next: PersistedPortalSession) {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(next);
    cachedSessionRaw = serialized;
    cachedSessionParsed = next;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(SESSION_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

function MadrasaAppShell() {
  const { state: erp, markStaffPaid, enrollOnlineApplicant, appendAudit } = useErp();

  const session = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getServerSessionSnapshot
  );

  const currentUser =
    PORTAL_DEMO_USERS.find((u) => u.userId === session.userId) ?? PORTAL_DEMO_USERS[0];
  const { signedOut, activeModule, activeFinanceSection } = session;

  const [portalSwitcherOpen, setPortalSwitcherOpen] = useState(false);
  const [academicYear, setAcademicYear] = useState<string>(ACADEMIC_YEARS[0]);
  const language: UiLanguage = 'en';
  const calendarMode: CalendarMode = 'gregorian';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [feePrefill, setFeePrefill] = useState<FeeCollectionPrefill | null>(null);

  const activeStudent =
    currentUser.portal === 'student'
      ? resolveActiveStudent(erp.students, currentUser)
      : undefined;

  const hiddenStudentModules: ModuleId[] = [];
  if (currentUser.portal === 'student' && activeStudent) {
    if (
      activeStudent.stream !== 'Hifz' &&
      activeStudent.stream !== 'Nazera' &&
      !activeStudent.hifzParaProgress
    ) {
      hiddenStudentModules.push('hifz');
    }
    if (!activeStudent.hostelResident) {
      hiddenStudentModules.push('hostel');
    }
  }

  const effectiveModule: ModuleId =
    canAccessModule(currentUser.role, activeModule) &&
    !hiddenStudentModules.includes(activeModule)
      ? activeModule
      : 'dashboard';

  const handleNavigate = (moduleId: ModuleId) => {
    const allowed =
      canAccessModule(currentUser.role, moduleId) &&
      !hiddenStudentModules.includes(moduleId);
    writeSession({
      ...session,
      activeModule: allowed ? moduleId : 'dashboard',
    });
    if (moduleId !== 'students') {
      setSelectedStudentId(null);
    }
    if (moduleId !== 'finance') {
      setFeePrefill(null);
    }
  };

  const handleSelectFinanceSection = (section: FinanceSectionId) => {
    if (!canAccessModule(currentUser.role, 'finance')) return;
    writeSession({
      ...session,
      activeModule: 'finance',
      activeFinanceSection: section,
    });
    setSelectedStudentId(null);
    if (section !== 'fees') {
      setFeePrefill(null);
    }
  };

  const handleStartFeeCollection = (prefill: FeeCollectionPrefill) => {
    if (!canAccessModule(currentUser.role, 'finance')) return;
    setFeePrefill(prefill);
    setSelectedStudentId(null);
    writeSession({
      ...session,
      activeModule: 'finance',
      activeFinanceSection: 'fees',
    });
  };

  const handleSelectStudentFromAnywhere = (studentId: string) => {
    if (!canAccessModule(currentUser.role, 'students')) return;
    setSelectedStudentId(studentId);
    writeSession({
      ...session,
      activeModule: 'students',
    });
  };

  const handleSwitchUser = (user: PortalUserSession) => {
    setSelectedStudentId(null);
    setFeePrefill(null);
    writeSession({
      userId: user.userId,
      signedOut: false,
      activeModule: 'dashboard',
      activeFinanceSection: 'overview',
    });
    appendAudit(
      'auth',
      'LOGIN',
      user.userId,
      `Switched active session to ${user.name} (${user.role} · ${user.portal})`,
      { actorName: user.name, actorRole: user.role }
    );
  };

  const handleSignOut = () => {
    appendAudit(
      'auth',
      'LOGOUT',
      currentUser.userId,
      `Signed out from ${currentUser.portal} portal`,
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    writeSession({
      ...session,
      signedOut: true,
    });
  };

  if (signedOut) {
    return <PortalAuthScreen onSelectUser={handleSwitchUser} />;
  }

  return (
    <div dir="ltr" className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex overflow-x-clip">
      <Sidebar
        activeModule={effectiveModule}
        activeFinanceSection={activeFinanceSection}
        activePortal={currentUser.portal}
        activeRole={currentUser.role}
        language={language}
        hiddenModules={hiddenStudentModules}
        onSelectModule={handleNavigate}
        onSelectFinanceSection={handleSelectFinanceSection}
        onOpenPortalSwitcher={() => setPortalSwitcherOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <TopBar
          activeModule={effectiveModule}
          activeFinanceSection={activeFinanceSection}
          academicYear={academicYear}
          onAcademicYearChange={setAcademicYear}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          currentUser={currentUser}
          hiddenModules={hiddenStudentModules}
          onOpenPortalSwitcher={() => setPortalSwitcherOpen(true)}
          onSignOut={handleSignOut}
          onNavigate={handleNavigate}
          onSelectFinanceSection={handleSelectFinanceSection}
          onSelectStudent={handleSelectStudentFromAnywhere}
        />

        <main className="flex-1 px-3.5 py-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto min-w-0">
          {effectiveModule === 'dashboard' && (
            <DashboardView
              academicYear={academicYear}
              currentUser={currentUser}
              calendarMode={calendarMode}
              language={language}
              onNavigate={handleNavigate}
              onSelectFinanceSection={handleSelectFinanceSection}
              onSelectStudent={handleSelectStudentFromAnywhere}
              onStartFeeCollection={handleStartFeeCollection}
            />
          )}

          {effectiveModule === 'student-profile' && (
            <StudentProfileView
              currentUser={currentUser}
              calendarMode={calendarMode}
              onNavigate={handleNavigate}
            />
          )}

          {effectiveModule === 'student-fees' && (
            <StudentFeesView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'students' && (
            <StudentsView
              selectedStudentId={selectedStudentId}
              onSelectStudent={setSelectedStudentId}
              currentUser={currentUser}
            />
          )}

          {effectiveModule === 'guardians' && (
            <GuardiansView
              currentUser={currentUser}
              onSelectStudent={handleSelectStudentFromAnywhere}
            />
          )}

          {effectiveModule === 'admissions' && (
            <AdmissionsView
              key={academicYear}
              currentUser={currentUser}
              onSelectStudent={handleSelectStudentFromAnywhere}
              academicYear={academicYear}
            />
          )}

          {effectiveModule === 'academics' && (
            <AcademicsView academicYear={academicYear} currentUser={currentUser} />
          )}

          {effectiveModule === 'lms' && <LmsView currentUser={currentUser} />}

          {effectiveModule === 'examinations' && (
            <ExaminationsView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'hifz' && (
            <HifzView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'attendance' && (
            <AttendanceView
              currentUser={currentUser}
              calendarMode={calendarMode}
              onNavigate={handleNavigate}
            />
          )}

          {effectiveModule === 'staff-attendance' && (
            <StaffAttendanceView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'leaves' && (
            <LeaveManagementView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'finance' && (
            <FinanceView
              activeSection={activeFinanceSection}
              onSelectSection={handleSelectFinanceSection}
              students={erp.students}
              staff={erp.staff}
              currentUser={currentUser}
              isPeriodLocked={erp.financialPeriodClosed}
              feePrefill={feePrefill}
              onClearFeePrefill={() => setFeePrefill(null)}
              onMarkStaffPaid={(id) =>
                markStaffPaid(id, { actorName: currentUser.name, actorRole: currentUser.role })
              }
            />
          )}

          {effectiveModule === 'hr' && <HrPayrollView currentUser={currentUser} />}

          {effectiveModule === 'hostel' && (
            <HostelView
              currentUser={currentUser}
              calendarMode={calendarMode}
              onNavigate={handleNavigate}
            />
          )}

          {effectiveModule === 'inventory' && <InventoryView currentUser={currentUser} />}

          {effectiveModule === 'library' && (
            <LibraryView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'affairs' && (
            <StudentAffairsView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'tasks' && (
            <TasksMeetingsView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'notices' && (
            <NoticesView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'communication' && (
            <CommunicationCenterView currentUser={currentUser} calendarMode={calendarMode} />
          )}

          {effectiveModule === 'website-cms' && (
            <WebsiteCmsView
              onEnrollOnlineApplicant={(app) =>
                enrollOnlineApplicant(app, {
                  actorName: currentUser.name,
                  actorRole: currentUser.role,
                }).studentId ?? ''
              }
            />
          )}

          {effectiveModule === 'reports' && <ReportsView currentUser={currentUser} />}

          {effectiveModule === 'settings' && (
            <SettingsView
              academicYear={academicYear}
              currentUser={currentUser}
              onSwitchUser={handleSwitchUser}
            />
          )}
        </main>
      </div>

      <PortalSwitcherModal
        open={portalSwitcherOpen}
        currentUser={currentUser}
        onClose={() => setPortalSwitcherOpen(false)}
        onSelectUser={handleSwitchUser}
      />
    </div>
  );
}

export function MadrasaApp() {
  return (
    <AccountingProvider>
      <ErpProvider>
        <MadrasaAppShell />
      </ErpProvider>
    </AccountingProvider>
  );
}
