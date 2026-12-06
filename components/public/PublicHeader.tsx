'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useCmsData } from '@/lib/cms-store';

interface DropdownLink {
  label: string;
  href: string;
}

interface NavGroup {
  label: string;
  href: string;
  items?: DropdownLink[];
}

const NAV_ITEMS: NavGroup[] = [
  { label: 'Home', href: '/' },
  {
    label: 'About',
    href: '/about',
    items: [
      { label: 'Overview', href: '/about' },
      { label: 'Mission & Vision', href: '/about/mission-vision' },
      { label: 'Leadership', href: '/about/leadership' },
      { label: 'Teachers & Staff', href: '/about/teachers' },
    ],
  },
  {
    label: 'Academics',
    href: '/academics',
    items: [
      { label: 'Education Programs', href: '/academics' },
      { label: 'Academic Calendar', href: '/academics/calendar' },
      { label: 'Examination & Results', href: '/academics/results' },
    ],
  },
  {
    label: 'Campus Life',
    href: '/campus-life',
    items: [
      { label: 'Facilities', href: '/campus-life' },
      { label: 'Residential Life', href: '/campus-life/residential' },
      { label: 'Activities & Events', href: '/campus-life/events' },
      { label: 'Photo Gallery', href: '/campus-life/gallery' },
    ],
  },
  {
    label: 'Resources',
    href: '/resources',
    items: [
      { label: 'Notice Board', href: '/resources' },
      { label: 'Downloads', href: '/resources/downloads' },
      { label: 'FAQ', href: '/resources/faq' },
    ],
  },
  {
    label: 'Contact',
    href: '/contact',
    items: [
      { label: 'Contact Information', href: '/contact' },
      { label: 'Location', href: '/contact/location' },
      { label: 'Contact Form', href: '/contact/form' },
    ],
  },
];

function isSubItemActive(pathname: string, subHref: string): boolean {
  if (subHref === '/academics') {
    return pathname === '/academics' || pathname.startsWith('/academics/programs');
  }
  return pathname === subHref;
}

export function PublicHeader() {
  const pathname = usePathname();
  const { data } = useCmsData();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobile, setExpandedMobile] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleMouseEnter = (label: string) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setOpenDropdown(label);
  };

  const handleMouseLeave = () => {
    closeTimerRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 120);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Area */}
        <Link
          href="/"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-[4px]"
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-[4px] bg-[#14532D] text-white text-[11px] font-semibold flex items-center justify-center tracking-tight shrink-0"
          >
            MSI
          </span>
          <span className="leading-tight min-w-0">
            <span className="block text-[14px] sm:text-[16px] font-semibold text-[#14532D] tracking-[-0.015em] truncate">
              {data.contactInfo.institutionName}
            </span>
            <span className="hidden sm:block text-[11px] text-[#6B7280] font-normal truncate">
              {data.contactInfo.tagline}
            </span>
          </span>
        </Link>

        {/* Desktop 6 Main Navigation Items */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((group) => {
            const isActive =
              group.href === '/'
                ? pathname === '/'
                : pathname.startsWith(group.href);
            const hasDropdown = Boolean(group.items && group.items.length > 0);
            const isOpen = openDropdown === group.label;

            return (
              <div
                key={group.label}
                className="relative"
                onMouseEnter={() => hasDropdown && handleMouseEnter(group.label)}
                onMouseLeave={() => hasDropdown && handleMouseLeave()}
              >
                <div className="flex items-center">
                  <Link
                    href={group.href}
                    className={`px-3 py-2 text-[13.5px] whitespace-nowrap shrink-0 transition-colors rounded-[4px] ${
                      isActive
                        ? 'text-[#14532D] font-semibold'
                        : 'text-[#374151] hover:text-[#14532D] font-medium'
                    }`}
                  >
                    {group.label}
                  </Link>
                  {hasDropdown && (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={`Toggle ${group.label} menu`}
                      onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                      className="p-1 -ml-1.5 text-[#6B7280] hover:text-[#14532D] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-[3px]"
                    >
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {hasDropdown && isOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full mt-1 w-52 bg-white border border-[#E5E7EB] rounded-[5px] py-1.5 z-50"
                  >
                    {group.items!.map((sub) => {
                      const subActive = isSubItemActive(pathname, sub.href);
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          role="menuitem"
                          onClick={() => setOpenDropdown(null)}
                          className={`block px-4 py-2 text-[13px] transition-colors whitespace-nowrap ${
                            subActive
                              ? 'bg-[#F2F7F4] text-[#14532D] font-semibold'
                              : 'text-[#374151] hover:bg-[#F8FAF8] hover:text-[#14532D]'
                          }`}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/admission"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-[13px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-1"
          >
            Apply for Admission
          </Link>
          <Link
            href="/portal"
            className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-[13px] font-medium text-[#14532D] border border-[#14532D] hover:bg-[#F2F7F4] rounded-[5px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-1"
          >
            Portal Login
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 text-[#1F2937] border border-[#E5E7EB] rounded-[5px] hover:bg-[#F8FAF8] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Expandable Accordion Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E5E7EB] max-h-[80vh] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="px-4 py-3 divide-y divide-[#E5E7EB]">
            {NAV_ITEMS.map((group) => {
              const hasDropdown = Boolean(group.items && group.items.length > 0);
              const isExpanded = expandedMobile === group.label;
              return (
                <div key={group.label} className="py-2">
                  <div className="flex items-center justify-between">
                    <Link
                      href={group.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-1.5 text-[14px] font-medium text-[#1F2937]"
                    >
                      {group.label}
                    </Link>
                    {hasDropdown && (
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={`Expand ${group.label}`}
                        onClick={() =>
                          setExpandedMobile(isExpanded ? null : group.label)
                        }
                        className="p-2 text-[#6B7280]"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                  {hasDropdown && isExpanded && (
                    <div className="pl-3 pb-1 space-y-1 border-l border-[#E5E7EB] ml-1">
                      {group.items!.map((sub) => {
                        const subActive = isSubItemActive(pathname, sub.href);
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className={`block py-1.5 text-[13px] ${
                              subActive
                                ? 'text-[#14532D] font-semibold'
                                : 'text-[#4B5563] hover:text-[#14532D]'
                            }`}
                          >
                            {sub.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="pt-4 pb-2 space-y-2">
              <Link
                href="/admission"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2.5 text-[13.5px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px] transition-colors"
              >
                Apply for Admission
              </Link>
              <Link
                href="/portal"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2 text-[13px] font-medium text-[#14532D] border border-[#14532D] hover:bg-[#F2F7F4] rounded-[5px] transition-colors"
              >
                Portal Login
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
