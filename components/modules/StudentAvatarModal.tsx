'use client';

import React, { useRef, useState } from 'react';
import { Camera, Check, RotateCcw, Upload, Image as ImageIcon } from 'lucide-react';
import { Modal, PrimaryButton, SecondaryButton } from '@/components/ui/Primitives';
import { Student } from '@/lib/types';
import { ActorMeta } from '@/lib/erp-store';

interface StudentAvatarModalProps {
  open: boolean;
  student: Student;
  actor: ActorMeta;
  onClose: () => void;
  onSaveAvatar: (studentId: string, avatarUrl: string, actor: ActorMeta) => void;
}

export function StudentAvatarModal({
  open,
  student,
  actor,
  onClose,
  onSaveAvatar,
}: StudentAvatarModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(student.avatarUrl || '');
  const [customInputUrl, setCustomInputUrl] = useState<string>('');
  const [successToast, setSuccessToast] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    // Limit to reasonable size (~3MB) for base64 local storage
    if (file.size > 3 * 1024 * 1024) {
      alert('File size exceeds 3MB. Please select a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setPreviewUrl(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    onSaveAvatar(student.id, previewUrl, actor);
    setSuccessToast(true);
    setTimeout(() => {
      setSuccessToast(false);
      onClose();
    }, 400);
  };

  const handleResetToDefault = () => {
    setPreviewUrl('');
  };

  const initials = student.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <Modal
      open={open}
      title="Student Profile Photo / প্রোফাইল ছবি"
      subtitle={`${student.name} (${student.id}) · ${student.stream} · ${student.classLevel}`}
      onClose={onClose}
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        {/* Hidden native file input */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* Current Active Preview */}
        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
          <div className="relative shrink-0">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt={student.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md bg-white ring-2 ring-[#14532D]"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-[#F0FDF4] ring-2 ring-[#14532D] flex items-center justify-center text-[#14532D] font-bold text-2xl">
                {initials}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 p-2 rounded-full bg-[#14532D] text-white hover:bg-[#114224] shadow border-2 border-white cursor-pointer"
              title="Upload new image / ছবি আপলোড করুন"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <div className="min-w-0 text-center sm:text-left space-y-1.5 flex-1">
            <div className="font-semibold text-[15px] text-[#0F172A]">{student.name}</div>
            <div className="text-[12.5px] text-[#14532D] font-mono-tabular font-medium">
              ID: {student.id} · Roll: {student.rollNo}
            </div>
            <div className="text-[12px] text-[#64748B]">
              This photo will be displayed across student portal, admit card, ID card, and administration records.
            </div>
            <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white bg-[#14532D] hover:bg-[#114224] rounded-md transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Photo / ছবি আপলোড
              </button>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0] rounded-md transition-colors cursor-pointer bg-white"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>
        </div>


        {/* Or Paste Direct Image URL */}
        <div>
          <label className="block text-[13px] font-semibold text-[#0F172A] mb-1.5">
            Or Use Image Web URL (অথবা সরাসরি ছবির লিঙ্ক দিন)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://example.com/student-photo.jpg"
              value={customInputUrl}
              onChange={(e) => setCustomInputUrl(e.target.value)}
              className="flex-1 px-3 py-2 text-[13px] bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] focus:outline-none focus:border-[#14532D]"
            />
            <button
              type="button"
              onClick={() => {
                if (customInputUrl.trim()) {
                  setPreviewUrl(customInputUrl.trim());
                }
              }}
              className="px-3 py-2 text-[12.5px] font-medium text-[#14532D] border border-[#14532D] hover:bg-[#F0FDF4] rounded-md transition-colors cursor-pointer"
            >
              Apply Link
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
          <div className="text-[12px] text-[#64748B]">
            {successToast && (
              <span className="text-[#15803D] font-medium inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Profile photo updated successfully!
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
            <PrimaryButton onClick={handleSave}>
              Save Photo (ছবি সংরক্ষণ)
            </PrimaryButton>
          </div>
        </div>
      </div>
    </Modal>
  );
}
