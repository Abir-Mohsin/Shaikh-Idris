'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Surface({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white border border-[#E2E8F0] rounded-lg ${className}`}>
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3.5 sm:pb-4 border-b border-[#E2E8F0]">
      <div className="min-w-0">
        <h2 className="text-[15.5px] sm:text-[16px] font-semibold text-[#0F172A] tracking-[-0.015em] leading-snug">
          {title}
        </h2>
        {subtitle && (
          <p className="text-[12.5px] sm:text-[13px] text-[#64748B] mt-0.5 leading-snug">
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <div className="flex flex-wrap items-center gap-2 shrink-0 max-w-full">{action}</div>
      )}
    </div>
  );
}

export function StatCard({
  title,
  value,
  trend,
  tone = 'neutral',
}: {
  title: string;
  value: string;
  trend?: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}) {
  const toneBorder =
    tone === 'danger'
      ? 'border-[#FECACA]'
      : tone === 'warning'
        ? 'border-[#FDE68A]'
        : tone === 'success'
          ? 'border-[#BBF7D0]'
          : tone === 'info'
            ? 'border-[#BFDBFE]'
            : 'border-[#E2E8F0]';

  const valueColor =
    tone === 'danger'
      ? 'text-[#991B1B]'
      : tone === 'warning'
        ? 'text-[#92400E]'
        : tone === 'success'
          ? 'text-[#14532D]'
          : tone === 'info'
            ? 'text-[#1E40AF]'
            : 'text-[#0F172A]';

  return (
    <div className={`bg-white border ${toneBorder} rounded-lg p-3.5 sm:p-5 h-full flex flex-col justify-between min-w-0`}>
      <p className="text-[11.5px] sm:text-[12px] font-medium text-[#64748B] tracking-[0.01em] truncate">
        {title}
      </p>
      <p className={`text-[18px] sm:text-[24px] font-semibold ${valueColor} tabular-nums mt-1.5 sm:mt-2 leading-tight break-words`}>
        {value}
      </p>
      {trend && (
        <p className="text-[11px] sm:text-[12px] text-[#64748B] mt-1.5 sm:mt-2.5 tabular-nums line-clamp-2 sm:truncate leading-snug">
          {trend}
        </p>
      )}
    </div>
  );
}

export function StatusLabel({ status, label }: { status: string; label?: string }) {
  const styles: Record<string, string> = {
    Active: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Approved: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Verified: 'text-[#1E40AF] bg-[#EFF6FF] border-[#BFDBFE]',
    Paid: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Posted: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Published: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Present: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Completed: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Evaluated: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Delivered: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Returned: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Received: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Vacant: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Mumtaz: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    'Jayyid Jiddan': 'text-[#1E40AF] bg-[#EFF6FF] border-[#BFDBFE]',
    Jayyid: 'text-[#334155] bg-[#F8FAFC] border-[#CBD5E1]',
    'Needs Revision': 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]',
    'In Stock': 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Resolved: 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]',
    Graduated: 'text-[#1E40AF] bg-[#EFF6FF] border-[#BFDBFE]',
    Submitted: 'text-[#1E40AF] bg-[#EFF6FF] border-[#BFDBFE]',
    Issued: 'text-[#1E40AF] bg-[#EFF6FF] border-[#BFDBFE]',
    'In Progress': 'text-[#1E40AF] bg-[#EFF6FF] border-[#BFDBFE]',
    Occupied: 'text-[#334155] bg-[#F1F5F9] border-[#CBD5E1]',
    Pending: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    Partial: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    Waitlisted: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    Scheduled: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    Late: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    Queued: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    Medium: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    Open: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    New: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    Maintenance: 'text-[#92400E] bg-[#FFFBEB] border-[#FDE68A]',
    'Low Stock': 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]',
    Overdue: 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]',
    Absent: 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]',
    Rejected: 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]',
    Cancelled: 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]',
    High: 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]',
    Reviewed: 'text-[#475569] bg-[#F1F5F9] border-[#CBD5E1]',
    Unpublished: 'text-[#64748B] bg-[#F8FAFC] border-[#E2E8F0]',
    Inactive: 'text-[#64748B] bg-[#F8FAFC] border-[#E2E8F0]',
    Draft: 'text-[#64748B] bg-[#F8FAFC] border-[#E2E8F0]',
    Archived: 'text-[#64748B] bg-[#F8FAFC] border-[#E2E8F0]',
    Closed: 'text-[#64748B] bg-[#F8FAFC] border-[#E2E8F0]',
    Low: 'text-[#64748B] bg-[#F8FAFC] border-[#E2E8F0]',
    Leave: 'text-[#475569] bg-[#F1F5F9] border-[#CBD5E1]',
    Excused: 'text-[#475569] bg-[#F1F5F9] border-[#CBD5E1]',
  };

  const cls = styles[status] ?? 'text-[#475569] bg-[#F8FAFC] border-[#E2E8F0]';

  return (
    <span
      className={`inline-block px-2 py-0.5 text-[11px] font-medium border rounded-[4px] whitespace-nowrap shrink-0 ${cls}`}
    >
      {label ?? status}
    </span>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 text-[13px] font-medium text-white bg-[#14532D] hover:bg-[#114224] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-1 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-3.5 py-2 text-[13px] font-medium text-[#0F172A] bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-1 ${className}`}
    >
      {children}
    </button>
  );
}

export function TabBar({
  tabs,
  activeTab,
  onChange,
}: {
  tabs: { id: string; label: string; count?: number }[];
  activeTab: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto border-b border-[#E2E8F0] -mx-1 px-1">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`px-3 sm:px-3.5 py-2.5 text-[12.5px] sm:text-[13px] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              isActive
                ? 'border-[#14532D] text-[#14532D] font-semibold'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] font-normal'
            }`}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className="ml-1.5 text-[11px] text-[#64748B] tabular-nums">
                ({tab.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-10 px-6 text-center border border-dashed border-[#CBD5E1] rounded-lg bg-[#F8FAFC]">
      {Icon && (
        <div className="mx-auto mb-2.5 w-9 h-9 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#14532D]">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <div className="text-[14px] font-semibold text-[#0F172A]">{title}</div>
      <p className="text-[13px] text-[#64748B] mt-1 max-w-md mx-auto">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <PrimaryButton onClick={onAction}>{actionLabel}</PrimaryButton>
        </div>
      )}
    </div>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} bg-white border border-[#E2E8F0] rounded-lg max-h-[92vh] sm:max-h-[90vh] flex flex-col shadow-xl`}
      >
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E2E8F0]">
          <div className="min-w-0">
            <h3 className="text-[15px] sm:text-[16px] font-semibold text-[#0F172A] leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[12px] sm:text-[13px] text-[#64748B] mt-0.5 leading-snug">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:text-[#0F172A] rounded-md hover:bg-[#F8FAFC] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function FormField({
  label,
  required,
  children,
  className = '',
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[12px] font-medium text-[#0F172A] mb-1.5">
        {label}
        {required && <span className="text-[#991B1B] ml-0.5">*</span>}
      </span>
      {children}
    </label>
  );
}

export const inputClassName =
  'w-full px-3 py-2 text-[13px] text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#14532D] transition-colors';
