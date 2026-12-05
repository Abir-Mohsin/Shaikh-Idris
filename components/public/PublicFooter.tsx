'use client';

import React from 'react';
import Link from 'next/link';
import { useCmsData } from '@/lib/cms-store';

export function PublicFooter() {
  const { data } = useCmsData();

  return (
    <footer className="bg-white border-t border-[#E5E7EB]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-[4px] bg-[#14532D] text-white text-[10px] font-semibold flex items-center justify-center"
              >
                MSI
              </span>
              <span className="text-[16px] font-semibold text-[#14532D]">
                {data.contactInfo.institutionName}
              </span>
            </div>
            <p className="font-arabic text-[15px] text-[#4B5563]">معهد الشيخ إدريس الإسلامي</p>
            <p className="text-[13px] text-[#6B7280] leading-relaxed max-w-xs">
              {data.contactInfo.tagline}. Structured Islamic and modern academic programs across Dhaka.
            </p>
            <div className="pt-2 flex items-center gap-4 text-[12.5px] font-medium text-[#14532D]">
              <a
                href={data.contactInfo.socialLinks.facebook}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                Facebook
              </a>
              <a
                href={data.contactInfo.socialLinks.youtube}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                YouTube
              </a>
              <a
                href={data.contactInfo.socialLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                LinkedIn
              </a>
            </div>
          </div>

          {/* Institution */}
          <div className="lg:col-span-2">
            <h3 className="text-[13px] font-semibold text-[#1F2937]">Institution</h3>
            <ul className="mt-3 space-y-2 text-[13px] text-[#6B7280]">
              <li>
                <Link href="/about" className="hover:text-[#14532D]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/about/mission-vision" className="hover:text-[#14532D]">
                  Mission &amp; Vision
                </Link>
              </li>
              <li>
                <Link href="/about/leadership" className="hover:text-[#14532D]">
                  Leadership
                </Link>
              </li>
              <li>
                <Link href="/about/teachers" className="hover:text-[#14532D]">
                  Teachers &amp; Staff
                </Link>
              </li>
            </ul>
          </div>

          {/* Academics */}
          <div className="lg:col-span-2">
            <h3 className="text-[13px] font-semibold text-[#1F2937]">Academics</h3>
            <ul className="mt-3 space-y-2 text-[13px] text-[#6B7280]">
              <li>
                <Link href="/academics" className="hover:text-[#14532D]">
                  Education Programs
                </Link>
              </li>
              <li>
                <Link href="/academics/calendar" className="hover:text-[#14532D]">
                  Academic Calendar
                </Link>
              </li>
              <li>
                <Link href="/academics/results" className="hover:text-[#14532D]">
                  Examination &amp; Results
                </Link>
              </li>
              <li>
                <Link href="/admission" className="hover:text-[#14532D]">
                  Admission Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="lg:col-span-2">
            <h3 className="text-[13px] font-semibold text-[#1F2937]">Resources</h3>
            <ul className="mt-3 space-y-2 text-[13px] text-[#6B7280]">
              <li>
                <Link href="/resources" className="hover:text-[#14532D]">
                  Notice Board
                </Link>
              </li>
              <li>
                <Link href="/resources/downloads" className="hover:text-[#14532D]">
                  Downloads
                </Link>
              </li>
              <li>
                <Link href="/resources/faq" className="hover:text-[#14532D]">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h3 className="text-[13px] font-semibold text-[#1F2937]">Contact</h3>
            <ul className="mt-3 space-y-2 text-[13px] text-[#6B7280]">
              <li>{data.contactInfo.mainAddress}</li>
              <li className="tabular-nums text-[#1F2937]">{data.contactInfo.phone}</li>
              <li>
                <a
                  href={`mailto:${data.contactInfo.email}`}
                  className="hover:text-[#14532D] break-all"
                >
                  {data.contactInfo.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#6B7280]">
          <div>
            © {new Date().getFullYear()} {data.contactInfo.institutionName}. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-[#1F2937]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#1F2937]">
              Terms &amp; Conditions
            </Link>
            <Link
              href="/portal"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-[5px] transition-colors"
            >
              Portal Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
