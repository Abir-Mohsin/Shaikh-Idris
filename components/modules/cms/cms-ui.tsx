'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MoreHorizontal,
  Search,
  X,
} from 'lucide-react';
import { ContentStatus } from '@/lib/cms-types';
import { Modal, SecondaryButton, inputClassName } from '@/components/ui/Primitives';

export interface FeedbackState {
  type: 'success' | 'error';
  message: string;
}

export function FeedbackBanner({
  feedback,
  onDismiss,
}: {
  feedback: FeedbackState | null;
  onDismiss: () => void;
}) {
  if (!feedback) return null;
  const isError = feedback.type === 'error';
  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-md border text-[13px] ${
        isError
          ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
        <span className="font-medium truncate">{feedback.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export interface ActionMenuItem {
  label: string;
  onClick: () => void;
  tone?: 'default' | 'danger';
  disabled?: boolean;
}

export function ActionMenu({
  items,
  label = 'More actions',
}: {
  items: ActionMenuItem[];
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; right: number }>({ top: 0, right: 0 });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        btnRef.current &&
        !btnRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleScroll = () => setOpen(false);
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [open]);

  const toggleMenu = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + 4,
        right: Math.max(12, window.innerWidth - rect.right),
      });
    }
    setOpen((prev) => !prev);
  };

  return (
    <div className="inline-block text-left">
      <button
        ref={btnRef}
        type="button"
        onClick={toggleMenu}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: `${coords.top}px`, right: `${coords.right}px` }}
          className="fixed z-50 min-w-[164px] bg-white border border-[#E2E8F0] rounded-md py-1 shadow-sm"
        >
          {items.map((item, idx) => (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
              className={`w-full text-left px-3 py-1.5 text-[12.5px] transition-colors cursor-pointer disabled:opacity-40 ${
                item.tone === 'danger'
                  ? 'text-[#991B1B] hover:bg-[#FEF2F2]'
                  : 'text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export interface ConfirmDialogState {
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

export function ConfirmDialog({
  state,
  onClose,
}: {
  state: ConfirmDialogState | null;
  onClose: () => void;
}) {
  return (
    <Modal open={Boolean(state)} title={state?.title ?? ''} onClose={onClose} maxWidth="max-w-md">
      {state && (
        <div className="space-y-5">
          <p className="text-[13.5px] text-[#475569] leading-relaxed">{state.description}</p>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
            <button
              type="button"
              onClick={() => {
                state.onConfirm();
                onClose();
              }}
              className="px-4 py-2 text-[13px] font-medium text-white bg-[#991B1B] hover:bg-[#7F1D1D] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {state.confirmLabel ?? 'Delete'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

const STATUS_FILTER_OPTIONS: ('All' | ContentStatus)[] = [
  'All',
  'Published',
  'Draft',
  'Scheduled',
  'Archived',
];

export function FilterToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  statusFilter,
  onStatusFilterChange,
  extraControl,
}: {
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  statusFilter?: 'All' | ContentStatus;
  onStatusFilterChange?: (val: 'All' | ContentStatus) => void;
  extraControl?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {onStatusFilterChange && statusFilter ? (
        <div
          role="group"
          aria-label="Filter by workflow status"
          className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md"
        >
          {STATUS_FILTER_OPTIONS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => onStatusFilterChange(st)}
                className={`px-2.5 py-1 text-[12px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#0F172A]'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      ) : (
        <div />
      )}

      <div className="flex flex-wrap items-center gap-2">
        {extraControl}
        {onSearchChange && searchValue !== undefined && (
          <div className="relative w-56 sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className={`${inputClassName} pl-8 py-1.5 text-[12.5px]`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
