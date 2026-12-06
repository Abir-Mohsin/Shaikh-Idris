'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  BookOpen,
  Building2,
  CalendarCheck,
  ChevronDown,
  ClipboardList,
  FileBarChart2,
  Globe,
  GraduationCap,
  HeartHandshake,
  IdCard,
  LayoutDashboard,
  Megaphone,
  Package,
  Receipt,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { FINANCE_SECTIONS } from '@/lib/data';
import { PORTAL_TRANSLATIONS, UiLanguage } from '@/lib/calendar-utils';
import { canAccessModule, NAVIGATION_GROUPS } from '@/lib/rbac';
import { FinanceSectionId, ModuleId, PortalId, UserRole } from '@/lib/types';

function moduleIcon(id: ModuleId) {
  const cls = 'w-4 h-4 shrink-0';
  switch (id) {
    case 'dashboard':
      return <LayoutDashboard className={cls} />;
    case 'student-profile':
      return <IdCard className={cls} />;
    case 'students':
    case 'admissions':
    case 'guardians':
      return <Users className={cls} />;
    case 'academics':
    case 'lms':
    case 'examinations':
    case 'hifz':
      return <GraduationCap className={cls} />;
    case 'attendance':
    case 'staff-attendance':
    case 'leaves':
      return <CalendarCheck className={cls} />;
    case 'student-fees':
      return <Receipt className={cls} />;
    case 'finance':
      return <Wallet className={cls} />;
    case 'hr':
      return <Users className={cls} />;
    case 'hostel':
      return <Building2 className={cls} />;
    case 'inventory':
      return <Package className={cls} />;
    case 'library':
      return <BookOpen className={cls} />;
    case 'affairs':
      return <HeartHandshake className={cls} />;
    case 'tasks':
      return <ClipboardList className={cls} />;
    case 'notices':
    case 'communication':
      return <Megaphone className={cls} />;
    case 'website-cms':
      return <Globe className={cls} />;
    case 'reports':
      return <FileBarChart2 className={cls} />;
    case 'settings':
      return <Settings className={cls} />;
    default:
      return <LayoutDashboard className={cls} />;
  }
}

const PORTAL_TITLES: Record<PortalId, string> = {
  admin: 'Admin Portal',
  teacher: 'Teacher Portal',
  student: 'Student Portal',
  guardian: 'Guardian Portal',
};

export function Sidebar({
  activeModule,
  activeFinanceSection,
  activePortal,
  activeRole,
  language,
  hiddenModules = [],
  onSelectModule,
  onSelectFinanceSection,
  onOpenPortalSwitcher,
  mobileOpen,
  onCloseMobile,
}: {
  activeModule: ModuleId;
  activeFinanceSection: FinanceSectionId;
  activePortal: PortalId;
  activeRole: UserRole;
  language: UiLanguage;
  hiddenModules?: ModuleId[];
  onSelectModule: (id: ModuleId) => void;
  onSelectFinanceSection: (section: FinanceSectionId) => void;
  onOpenPortalSwitcher?: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const [manualFinanceToggle, setManualFinanceToggle] = useState<boolean | null>(null);
  const financeExpanded = manualFinanceToggle ?? (activeModule === 'finance');
  const t = PORTAL_TRANSLATIONS[language];

  const workspaceSubtitle =
    activeRole === 'Principal'
      ? 'Principal (Mudir) Office'
      : activeRole === 'Academic Coordinator'
      ? 'Academic Affairs Office'
      : activeRole === 'Accounts Officer'
      ? 'Accounts & Treasury'
      : PORTAL_TITLES[activePortal];

  const visibleGroups = NAVIGATION_GROUPS.map((grp) => ({
    ...grp,
    items: grp.items.filter(
      (item) => canAccessModule(activeRole, item.id) && !hiddenModules.includes(item.id)
    ),
  })).filter((grp) => grp.items.length > 0);

  const navContent = (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="flex flex-col h-full bg-white border-r border-[#E2E8F0]"
    >
      {/* Institutional Brand & Active Workspace */}
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => {
              setManualFinanceToggle(null);
              onSelectModule('dashboard');
              onCloseMobile();
            }}
            className="text-left block w-full cursor-pointer"
          >
            <div className="text-[14px] font-bold text-[#14532D] tracking-[-0.02em] truncate">
              Mahadush Shaikh Idris Al-Islami
            </div>
          </button>
          <div className="text-[11.5px] text-[#64748B] mt-0.5 truncate">
            {workspaceSubtitle}
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden w-8 h-8 flex items-center justify-center rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Role-filtered Categorized Navigation */}
      <nav aria-label="Main Menu" className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {visibleGroups.map((group) => (
          <div key={group.id} className="space-y-0.5">
            <div className="px-3 py-1 text-[11px] font-semibold text-[#64748B] tracking-[0.02em]">
              {t.groups[group.groupKey]}
            </div>

            {group.items.map((item) => {
              const isActive = item.id === activeModule;
              const label = item.label[language];

              if (item.id === 'finance') {
                return (
                  <div key={item.id} className="space-y-0.5">
                    <button
                      type="button"
                      aria-expanded={financeExpanded}
                      onClick={() => {
                        if (activeModule !== 'finance') {
                          setManualFinanceToggle(true);
                          onSelectModule('finance');
                        } else {
                          setManualFinanceToggle(!financeExpanded);
                        }
                      }}
                      className={`w-full text-left px-3 py-2.5 lg:py-2 text-[13.5px] lg:text-[13px] rounded-md transition-colors cursor-pointer whitespace-nowrap flex items-center justify-between gap-2 ${
                        isActive
                          ? 'bg-[#F0FDF4] text-[#14532D] font-semibold'
                          : 'text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC] font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {moduleIcon(item.id)}
                        <span className="truncate">{label}</span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                          financeExpanded ? 'rotate-0 text-[#14532D]' : '-rotate-90 text-[#94A3B8]'
                        }`}
                      />
                    </button>

                    {financeExpanded && (
                      <div
                        role="group"
                        aria-label="Finance & Accounts Subcategories"
                        className="ml-4 pl-3 border-l border-[#E2E8F0] space-y-0.5 py-1"
                      >
                        {FINANCE_SECTIONS.map((sub) => {
                          const isSubActive =
                            activeModule === 'finance' && activeFinanceSection === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                setManualFinanceToggle(null);
                                onSelectFinanceSection(sub.id);
                                onCloseMobile();
                              }}
                              className={`w-full text-left px-2.5 py-2 lg:py-1.5 text-[12.5px] lg:text-[12px] rounded-md transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                isSubActive
                                  ? 'bg-[#F0FDF4] text-[#14532D] font-semibold'
                                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] font-normal'
                              }`}
                            >
                              <span className="truncate">{sub.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setManualFinanceToggle(null);
                    onSelectModule(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-3 py-2.5 lg:py-2 text-[13.5px] lg:text-[13px] rounded-md transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2.5 ${
                    isActive
                      ? 'bg-[#F0FDF4] text-[#14532D] font-semibold'
                      : 'text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC] font-medium'
                  }`}
                >
                  {moduleIcon(item.id)}
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Institutional Footer */}
      <div className="px-4 sm:px-5 py-3.5 border-t border-[#E2E8F0] text-[11.5px] text-[#64748B] space-y-2">
        {onOpenPortalSwitcher && (
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenPortalSwitcher();
            }}
            className="lg:hidden w-full flex items-center justify-center gap-2 px-3 py-2 text-[12.5px] font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#14532D]" />
            <span>Switch Portal / Role</span>
          </button>
        )}
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="text-[12.5px] font-semibold text-[#14532D] hover:underline">
            {t.publicSiteLink}
          </Link>
        </div>
        <div>Uttara · Banani · Mirpur · Dhaka</div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-10 shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
