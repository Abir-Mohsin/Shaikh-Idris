'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Bell,
  BookOpen,
  Building2,
  DatabaseBackup,
  ExternalLink,
  FileText,
  FolderDown,
  Globe,
  History,
  Inbox,
  LayoutTemplate,
  Megaphone,
  MessageSquare,
  Plus,
  Users,
} from 'lucide-react';
import { useCmsData } from '@/lib/cms-store';
import {
  AdminRole,
  CmsDownloadItem,
  CmsEvent,
  CmsFacility,
  CmsGalleryItem,
  CmsHeroSlide,
  CmsNotice,
  CmsProgram,
  CmsTeacherProfile,
  PublicAdmissionSubmission,
  PublicContactInquiry,
} from '@/lib/cms-types';
import { PrimaryButton, SectionHeader, Surface, inputClassName } from '@/components/ui/Primitives';
import {
  ConfirmDialog,
  ConfirmDialogState,
  FeedbackBanner,
  FeedbackState,
} from './cms/cms-ui';
import {
  CalendarMilestoneModal,
  CampusItemKind,
  CampusItemModal,
  DownloadModal,
  EditingCampusItem,
  InquiryReviewModal,
  NoticeModal,
  ProgramModal,
  ResultModal,
  SlideModal,
  TeacherModal,
} from './cms/CmsModals';
import {
  DownloadsSection,
  HeroSection,
  NoticesSection,
  ProgramsCalendarSection,
} from './cms/CmsContentSections';
import {
  AdmissionsCircularSection,
  CampusLifeSection,
  FacultySection,
  ResultsSection,
  WebInboxSection,
} from './cms/CmsPeopleInboxSections';
import {
  AuditLogSection,
  BackupResetSection,
  IdentityContactSection,
} from './cms/CmsAdminSections';

type CmsSectionId =
  | 'hero'
  | 'notices'
  | 'downloads'
  | 'programs'
  | 'results'
  | 'faculty'
  | 'campus'
  | 'admissions'
  | 'inbox'
  | 'identity'
  | 'backup'
  | 'audit';

interface NavGroup {
  group: string;
  items: {
    id: CmsSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }[];
}

const ADMIN_ROLES: AdminRole[] = [
  'Principal (Mudir)',
  'Academic Coordinator',
  'Communications & CMS Officer',
];

export function WebsiteCmsView({
  onEnrollOnlineApplicant,
}: {
  onEnrollOnlineApplicant?: (app: PublicAdmissionSubmission) => string;
}) {
  const {
    data,
    setActiveAdminActor,
    updateStatistic,
    updateAdmissionConfig,
    updateSlideStatus,
    updateSlide,
    addSlide,
    deleteSlide,
    addProgram,
    updateProgram,
    deleteProgram,
    addCalendarItem,
    deleteCalendarItem,
    addNotice,
    updateNotice,
    updateNoticeStatus,
    deleteNotice,
    addDownload,
    updateDownload,
    updateDownloadStatus,
    deleteDownload,
    updateLeader,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    addFacility,
    updateFacility,
    updateFacilityStatus,
    deleteFacility,
    addEvent,
    updateEvent,
    updateEventStatus,
    deleteEvent,
    addGalleryItem,
    updateGalleryItem,
    updateGalleryStatus,
    deleteGalleryItem,
    addFaq,
    updateFaq,
    deleteFaq,
    updateResidentialLife,
    addPublicResult,
    togglePublicResultPublish,
    deletePublicResult,
    updatePublicApplicationStatus,
    updateInquiryStatus,
    updateAboutContent,
    updateContactInfo,
    importCmsJson,
    resetCmsDefaults,
  } = useCmsData();

  const [activeSection, setActiveSection] = useState<CmsSectionId>('notices');
  const [inboxSubTab, setInboxSubTab] = useState<'applications' | 'inquiries'>('applications');
  const [inboxNavVersion, setInboxNavVersion] = useState(0);
  const [cmsSyncVersion, setCmsSyncVersion] = useState(0);

  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null);

  // Modal states
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<CmsHeroSlide | null>(null);

  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<CmsNotice | null>(null);

  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [editingDownload, setEditingDownload] = useState<CmsDownloadItem | null>(null);

  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<CmsProgram | null>(null);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<CmsTeacherProfile | null>(null);
  const [campusModalKind, setCampusModalKind] = useState<CampusItemKind | null>(null);
  const [editingCampusItem, setEditingCampusItem] = useState<EditingCampusItem | null>(null);
  const [reviewingInquiry, setReviewingInquiry] = useState<PublicContactInquiry | null>(null);

  // Derived summary metrics
  const publishedNotices = data.notices.filter((n) => n.status === 'Published').length;
  const pendingWebApps = data.publicApplications.filter((a) => a.status === 'Pending').length;
  const newInquiries = data.contactInquiries.filter((i) => i.status === 'New').length;
  const publishedResults = data.publicResults.filter((r) => r.published).length;
  const inboxQueueCount = pendingWebApps + newInquiries;

  const navGroups: NavGroup[] = [
    {
      group: 'Content',
      items: [
        { id: 'hero', label: 'Hero & Stats', icon: LayoutTemplate },
        { id: 'notices', label: 'Notices', icon: FileText },
        { id: 'downloads', label: 'Downloads', icon: FolderDown },
        { id: 'programs', label: 'Programs', icon: BookOpen },
      ],
    },
    {
      group: 'Academics & People',
      items: [
        { id: 'results', label: 'Exam Results', icon: Award },
        { id: 'faculty', label: 'Faculty', icon: Users },
        { id: 'campus', label: 'Campus & FAQ', icon: Building2 },
      ],
    },
    {
      group: 'Public Desk',
      items: [
        { id: 'admissions', label: 'Admissions', icon: Megaphone },
        { id: 'inbox', label: 'Web Inbox', icon: Inbox, badgeCount: inboxQueueCount },
      ],
    },
    {
      group: 'Administration',
      items: [
        { id: 'identity', label: 'Identity & Contact', icon: Globe },
        { id: 'backup', label: 'Backup & Reset', icon: DatabaseBackup },
        { id: 'audit', label: 'Audit Log', icon: History },
      ],
    },
  ];

  const openInbox = (subTab: 'applications' | 'inquiries') => {
    setInboxSubTab(subTab);
    setInboxNavVersion((v) => v + 1);
    setActiveSection('inbox');
  };

  const campusNames = data.contactInfo.campuses.map((c) => c.name);

  return (
    <div className="space-y-4 sm:space-y-6">
      <SectionHeader
        title="Website CMS"
        subtitle="Manage public notices, homepage banners, programs, results, and web submissions."
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Active CMS Actor"
              value={data.activeAdminActor}
              onChange={(e) => setActiveAdminActor(e.target.value as AdminRole)}
              className={`${inputClassName} w-full sm:w-auto py-1.5 text-[12.5px]`}
            >
              {ADMIN_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#0F172A] bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Public Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
            </Link>
            <PrimaryButton
              onClick={() => {
                setEditingNotice(null);
                setNoticeModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 py-1.5 px-3 text-[12.5px]"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New Notice</span>
            </PrimaryButton>
          </div>
        }
      />

      {/* 4 Compact Clickable Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveSection('notices')}
          className={`text-left bg-white border rounded-lg p-4 transition-colors cursor-pointer ${
            activeSection === 'notices'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[#64748B]">Published Notices</span>
            <Bell className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-[22px] font-semibold text-[#0F172A] tabular-nums leading-none">
              {publishedNotices}
            </span>
            <span className="text-[11.5px] text-[#64748B] tabular-nums">
              {data.notices.length} total
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openInbox('applications')}
          className={`text-left bg-white border rounded-lg p-4 transition-colors cursor-pointer ${
            activeSection === 'inbox' && inboxSubTab === 'applications'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[#64748B]">Web Applications</span>
            <Inbox className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-[22px] font-semibold text-[#0F172A] tabular-nums leading-none">
              {data.publicApplications.length}
            </span>
            <span className="text-[11.5px] text-[#64748B] tabular-nums">
              {pendingWebApps} pending
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openInbox('inquiries')}
          className={`text-left bg-white border rounded-lg p-4 transition-colors cursor-pointer ${
            activeSection === 'inbox' && inboxSubTab === 'inquiries'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[#64748B]">Contact Inquiries</span>
            <MessageSquare className="w-4 h-4 text-[#92400E]" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-[22px] font-semibold text-[#0F172A] tabular-nums leading-none">
              {newInquiries}
            </span>
            <span className="text-[11.5px] text-[#64748B] tabular-nums">
              {data.contactInquiries.length} total
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('results')}
          className={`text-left bg-white border rounded-lg p-4 transition-colors cursor-pointer ${
            activeSection === 'results'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[#64748B]">Published Results</span>
            <Award className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-[22px] font-semibold text-[#0F172A] tabular-nums leading-none">
              {publishedResults}
            </span>
            <span className="text-[11.5px] text-[#64748B] tabular-nums">
              {data.publicResults.length} records
            </span>
          </div>
        </button>
      </div>

      {/* Inline Feedback Banner */}
      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Main Grouped Navigation + Content Workspace */}
      <Surface className="overflow-hidden flex flex-col lg:flex-row">
        {/* Grouped Side Navigation */}
        <nav
          aria-label="Website CMS sections"
          className="lg:w-56 shrink-0 border-b lg:border-b-0 lg:border-r border-[#E2E8F0] bg-[#F8FAFC]/70 p-3 space-y-4"
        >
          {navGroups.map((group) => (
            <div key={group.group} className="space-y-1">
              <div className="px-2.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#64748B]">
                {group.group}
              </div>
              <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 text-[13px] rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white border-[#E2E8F0] text-[#14532D] font-medium'
                          : 'bg-transparent border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-white/60'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-[#14532D]' : 'text-[#64748B]'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                        <span className="text-[11px] font-semibold tabular-nums text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] px-1.5 py-0.5 rounded">
                          {item.badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Active CMS Section Panel */}
        <div className="flex-1 min-w-0 p-4 sm:p-6">
          {activeSection === 'hero' && (
            <HeroSection
              slides={data.heroSlides}
              statistics={data.statistics}
              onOpenSlideModal={(slide) => {
                setEditingSlide(slide);
                setSlideModalOpen(true);
              }}
              onChangeSlideStatus={updateSlideStatus}
              onDeleteSlide={deleteSlide}
              onUpdateStatistic={updateStatistic}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'notices' && (
            <NoticesSection
              notices={data.notices}
              onOpenNoticeModal={(notice) => {
                setEditingNotice(notice);
                setNoticeModalOpen(true);
              }}
              onChangeStatus={updateNoticeStatus}
              onDeleteNotice={deleteNotice}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'downloads' && (
            <DownloadsSection
              downloads={data.downloads}
              onOpenDownloadModal={(dl) => {
                setEditingDownload(dl);
                setDownloadModalOpen(true);
              }}
              onChangeStatus={updateDownloadStatus}
              onDeleteDownload={deleteDownload}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'programs' && (
            <ProgramsCalendarSection
              programs={data.programs}
              calendar={data.calendar}
              onOpenProgramModal={(prg) => {
                setEditingProgram(prg);
                setProgramModalOpen(true);
              }}
              onChangeProgramStatus={(id, status) => updateProgram(id, { status })}
              onDeleteProgram={deleteProgram}
              onOpenCalendarModal={() => setCalendarModalOpen(true)}
              onDeleteCalendarItem={deleteCalendarItem}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'results' && (
            <ResultsSection
              results={data.publicResults}
              onOpenResultModal={() => setResultModalOpen(true)}
              onTogglePublish={togglePublicResultPublish}
              onDeleteResult={deletePublicResult}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'faculty' && (
            <FacultySection
              key={`faculty-${cmsSyncVersion}`}
              leadership={data.leadership}
              teachers={data.teachers}
              onUpdateLeader={updateLeader}
              onOpenTeacherModal={(teacher) => {
                setEditingTeacher(teacher);
                setTeacherModalOpen(true);
              }}
              onDeleteTeacher={deleteTeacher}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'campus' && (
            <CampusLifeSection
              key={`campus-${cmsSyncVersion}`}
              data={data}
              onOpenAddModal={(kind) => {
                setEditingCampusItem(null);
                setCampusModalKind(kind);
              }}
              onOpenEditModal={(item) => {
                setCampusModalKind(null);
                setEditingCampusItem(item);
              }}
              onUpdateFacilityStatus={updateFacilityStatus}
              onDeleteFacility={deleteFacility}
              onUpdateEventStatus={updateEventStatus}
              onDeleteEvent={deleteEvent}
              onUpdateGalleryStatus={updateGalleryStatus}
              onDeleteGalleryItem={deleteGalleryItem}
              onDeleteFaq={deleteFaq}
              onUpdateResidentialLife={updateResidentialLife}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'admissions' && (
            <AdmissionsCircularSection
              key={`admissions-${cmsSyncVersion}`}
              config={data.admissionConfig}
              onUpdateConfig={updateAdmissionConfig}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'inbox' && (
            <WebInboxSection
              key={`inbox-${inboxNavVersion}`}
              applications={data.publicApplications}
              inquiries={data.contactInquiries}
              onUpdateApplicationStatus={updatePublicApplicationStatus}
              onEnrollOnlineApplicant={onEnrollOnlineApplicant}
              onOpenInquiry={(inq) => setReviewingInquiry(inq)}
              onNotify={setFeedback}
              initialSubTab={inboxSubTab}
            />
          )}

          {activeSection === 'identity' && (
            <IdentityContactSection
              key={`identity-${cmsSyncVersion}`}
              data={data}
              onSave={(payload) => {
                updateAboutContent(payload.about);
                updateContactInfo(payload.contactInfo);
              }}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'backup' && (
            <BackupResetSection
              data={data}
              onImportJson={(raw) => {
                const ok = importCmsJson(raw);
                if (ok) setCmsSyncVersion((v) => v + 1);
                return ok;
              }}
              onResetDefaults={() => {
                resetCmsDefaults();
                setCmsSyncVersion((v) => v + 1);
              }}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeSection === 'audit' && <AuditLogSection logs={data.auditLog} />}
        </div>
      </Surface>

      {/* Modals */}
      <SlideModal
        open={slideModalOpen}
        slide={editingSlide}
        onClose={() => {
          setSlideModalOpen(false);
          setEditingSlide(null);
        }}
        onSave={(payload, existingId) => {
          if (existingId) {
            updateSlide(existingId, payload);
            setFeedback({ type: 'success', message: 'Hero slide updated.' });
          } else {
            addSlide({ id: `slide-${Date.now()}`, ...payload });
            setFeedback({
              type: 'success',
              message: `Hero slide ${payload.status === 'Published' ? 'published' : 'saved as draft'}.`,
            });
          }
        }}
      />

      <NoticeModal
        open={noticeModalOpen}
        notice={editingNotice}
        onClose={() => {
          setNoticeModalOpen(false);
          setEditingNotice(null);
        }}
        onSave={(payload, existingId) => {
          if (existingId) {
            updateNotice(existingId, payload);
            setFeedback({ type: 'success', message: `Notice ${existingId} updated.` });
          } else {
            const newId = `NTC-2026-${String(data.notices.length + 15).padStart(2, '0')}`;
            addNotice({
              id: newId,
              date: new Date().toISOString().slice(0, 10),
              ...payload,
            });
            setFeedback({
              type: 'success',
              message: `Notice ${newId} ${payload.status === 'Published' ? 'published' : 'saved as draft'}.`,
            });
          }
        }}
      />

      <DownloadModal
        open={downloadModalOpen}
        item={editingDownload}
        programs={data.programs}
        onClose={() => {
          setDownloadModalOpen(false);
          setEditingDownload(null);
        }}
        onSave={(payload, existingId) => {
          if (existingId) {
            updateDownload(existingId, payload);
            setFeedback({ type: 'success', message: `Document "${payload.title}" updated.` });
          } else {
            addDownload({
              id: `dl-${Date.now()}`,
              updatedAt: new Date().toISOString().slice(0, 10),
              ...payload,
            });
            setFeedback({
              type: 'success',
              message: `Document "${payload.title}" ${payload.status === 'Published' ? 'published' : 'saved as draft'}.`,
            });
          }
        }}
      />

      <ProgramModal
        open={programModalOpen}
        program={editingProgram}
        onClose={() => {
          setProgramModalOpen(false);
          setEditingProgram(null);
        }}
        onSave={(payload, existingId) => {
          if (existingId) {
            updateProgram(existingId, payload);
            setFeedback({ type: 'success', message: `Program "${payload.name}" updated.` });
          } else {
            addProgram({ id: `prg-${Date.now()}`, ...payload });
            setFeedback({
              type: 'success',
              message: `Program "${payload.name}" ${payload.status === 'Published' ? 'published' : 'saved as draft'}.`,
            });
          }
        }}
      />

      <CalendarMilestoneModal
        open={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
        onAdd={(item) => {
          addCalendarItem(item);
          setFeedback({ type: 'success', message: `Added "${item.eventTitle}" to calendar.` });
        }}
      />

      <ResultModal
        open={resultModalOpen}
        onClose={() => setResultModalOpen(false)}
        onSave={(res) => {
          addPublicResult(res);
          setFeedback({
            type: 'success',
            message: `Result for ${res.studentId} ${res.published ? 'published' : 'saved as draft'}.`,
          });
        }}
      />

      <TeacherModal
        open={teacherModalOpen}
        teacher={editingTeacher}
        campuses={campusNames}
        onClose={() => {
          setTeacherModalOpen(false);
          setEditingTeacher(null);
        }}
        onSave={(payload, existingId) => {
          if (existingId) {
            updateTeacher(existingId, payload);
            setFeedback({ type: 'success', message: `Updated ${payload.name}'s profile.` });
          } else {
            addTeacher({ id: `tch-${Date.now()}`, ...payload });
            setFeedback({ type: 'success', message: `Added ${payload.name} to faculty directory.` });
          }
        }}
      />

      <CampusItemModal
        kind={campusModalKind}
        editingItem={editingCampusItem}
        onClose={() => {
          setCampusModalKind(null);
          setEditingCampusItem(null);
        }}
        onSave={(payload) => {
          if (payload.kind === 'facility') {
            const category = payload.category as CmsFacility['category'];
            if (payload.existingId) {
              updateFacility(payload.existingId, {
                title: payload.title,
                category,
                description: payload.description || 'Institutional campus facility.',
                capacityNote: payload.subtitle || 'Standard Campus Capacity',
                mediaKey: payload.mediaKey,
                status: payload.status,
              });
            } else {
              addFacility({
                id: `fac-${Date.now()}`,
                title: payload.title,
                category,
                description: payload.description || 'Institutional campus facility.',
                capacityNote: payload.subtitle || 'Standard Campus Capacity',
                mediaKey: payload.mediaKey,
                status: payload.status,
              });
            }
          } else if (payload.kind === 'event') {
            const category = payload.category as CmsEvent['category'];
            if (payload.existingId) {
              updateEvent(payload.existingId, {
                title: payload.title,
                category,
                date: payload.date,
                venue: payload.subtitle || 'Main Campus Auditorium',
                shortDescription:
                  payload.description.slice(0, 140) || 'Upcoming institutional seminar and event.',
                fullDetails:
                  payload.description ||
                  'Full institutional program schedule available at the academic office.',
                mediaKey: payload.mediaKey,
                status: payload.status,
              });
            } else {
              addEvent({
                id: `evt-${Date.now()}`,
                title: payload.title,
                category,
                date: payload.date,
                venue: payload.subtitle || 'Main Campus Auditorium',
                shortDescription:
                  payload.description.slice(0, 140) || 'Upcoming institutional seminar and event.',
                fullDetails:
                  payload.description ||
                  'Full institutional program schedule available at the academic office.',
                mediaKey: payload.mediaKey,
                status: payload.status,
              });
            }
          } else if (payload.kind === 'gallery') {
            const category = payload.category as CmsGalleryItem['category'];
            if (payload.existingId) {
              updateGalleryItem(payload.existingId, {
                title: payload.title,
                category,
                mediaKey: payload.mediaKey,
                date: payload.date,
                status: payload.status,
              });
            } else {
              addGalleryItem({
                id: `gal-${Date.now()}`,
                title: payload.title,
                category,
                type: 'photo',
                mediaKey: payload.mediaKey,
                date: payload.date,
                status: payload.status,
              });
            }
          } else {
            if (payload.existingId) {
              updateFaq(payload.existingId, {
                question: payload.title,
                answer: payload.description || 'Contact the academic office for details.',
                category: payload.category || 'General',
              });
            } else {
              addFaq({
                id: `faq-${Date.now()}`,
                question: payload.title,
                answer: payload.description || 'Contact the academic office for details.',
                category: payload.category || 'General',
              });
            }
          }
          setFeedback({
            type: 'success',
            message: payload.existingId ? 'Campus content item updated.' : 'Campus content item saved.',
          });
        }}
      />

      <InquiryReviewModal
        inquiry={reviewingInquiry}
        onClose={() => setReviewingInquiry(null)}
        onSave={(id, status, note) => {
          updateInquiryStatus(id, status, note);
          setFeedback({ type: 'success', message: `Inquiry ${id} updated to ${status}.` });
        }}
      />

      <ConfirmDialog state={confirmState} onClose={() => setConfirmState(null)} />
    </div>
  );
}
