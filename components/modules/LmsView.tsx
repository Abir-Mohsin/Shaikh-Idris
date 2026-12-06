'use client';

import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Layers,
  Plus,
} from 'lucide-react';
import { useErp } from '@/lib/erp-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import { LmsAssignment, LmsLesson, LmsMaterial, LmsSubmission } from '@/lib/types';
import { PrimaryButton, SecondaryButton, SectionHeader, Surface } from '@/components/ui/Primitives';
import {
  ConfirmDialog,
  ConfirmDialogState,
  FeedbackBanner,
  FeedbackState,
} from '@/components/modules/cms/cms-ui';
import { resolveActiveStudent } from '@/components/modules/StudentPortalModules';
import {
  AssignmentModal,
  GradingModal,
  LessonDetailModal,
  LessonModal,
  MaterialModal,
  MaterialPreviewModal,
  SubmissionModal,
} from './lms/LmsModals';
import {
  AssignmentsSection,
  LessonsSection,
  LmsAnalyticsPanel,
  LmsHierarchyBar,
  LmsHierarchyFilter,
  MaterialsSection,
  SubmissionsSection,
} from './lms/LmsSections';

type LmsModuleTab = 'materials' | 'lessons' | 'assignments' | 'submissions';

export function LmsView({ currentUser }: { currentUser: PortalUserSession }) {
  const {
    state: erp,
    addLmsMaterial,
    updateLmsMaterial,
    deleteLmsMaterial,
    addLmsLesson,
    updateLmsLesson,
    deleteLmsLesson,
    addLmsAssignment,
    updateLmsAssignment,
    deleteLmsAssignment,
    submitLmsAssignment,
    evaluateLmsSubmission,
  } = useErp();

  const canEditContent = hasPermission(currentUser.role, 'lms', 'EDIT');
  const canDeleteContent = hasPermission(currentUser.role, 'lms', 'DELETE');
  const canSubmitWork = hasPermission(currentUser.role, 'lms', 'CREATE');
  const isStudentPortal = currentUser.portal === 'student';
  const activeStudent = isStudentPortal
    ? resolveActiveStudent(erp.students, currentUser)
    : undefined;
  const actor = { actorName: currentUser.name, actorRole: currentUser.role };

  const visibleMaterials = useMemo(
    () =>
      isStudentPortal
        ? erp.lmsMaterials.filter(
            (m) =>
              (m.status ?? 'Published') === 'Published' &&
              (!activeStudent || m.stream === activeStudent.stream)
          )
        : erp.lmsMaterials,
    [erp.lmsMaterials, isStudentPortal, activeStudent]
  );

  const visibleLessons = useMemo(
    () =>
      isStudentPortal
        ? erp.lmsLessons.filter(
            (l) =>
              l.status === 'Published' &&
              (!activeStudent || l.stream === activeStudent.stream)
          )
        : erp.lmsLessons,
    [erp.lmsLessons, isStudentPortal, activeStudent]
  );

  const visibleAssignments = useMemo(
    () =>
      isStudentPortal
        ? erp.lmsAssignments.filter(
            (a) =>
              a.status !== 'Draft' &&
              (!activeStudent || a.stream === activeStudent.stream)
          )
        : erp.lmsAssignments,
    [erp.lmsAssignments, isStudentPortal, activeStudent]
  );

  const visibleSubmissions = useMemo(
    () =>
      isStudentPortal
        ? erp.lmsSubmissions.filter(
            (s) =>
              (activeStudent && s.studentId === activeStudent.id) ||
              s.studentId === currentUser.linkedStudentId ||
              s.studentName === currentUser.name
          )
        : erp.lmsSubmissions,
    [erp.lmsSubmissions, isStudentPortal, activeStudent, currentUser.linkedStudentId, currentUser.name]
  );

  const studentSubmissionsMap = useMemo(() => {
    const map = new Map<string, LmsSubmission>();
    if (!isStudentPortal) return map;
    visibleSubmissions.forEach((s) => map.set(s.assignmentId, s));
    return map;
  }, [isStudentPortal, visibleSubmissions]);

  const [activeTab, setActiveTab] = useState<LmsModuleTab>('materials');
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [hierarchy, setHierarchy] = useState<LmsHierarchyFilter>({
    academicYear: 'All',
    stream: 'All',
    classLevel: 'All',
    subject: 'All',
    chapter: 'All',
  });
  const [submissionAsgFilter, setSubmissionAsgFilter] = useState('All');

  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null);

  // Modal states
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<LmsMaterial | null>(null);
  const [previewMaterial, setPreviewMaterial] = useState<LmsMaterial | null>(null);

  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<LmsLesson | null>(null);
  const [viewingLesson, setViewingLesson] = useState<LmsLesson | null>(null);

  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<LmsAssignment | null>(null);

  const [submittingAssignment, setSubmittingAssignment] = useState<LmsAssignment | null>(null);
  const [gradingSubmission, setGradingSubmission] = useState<LmsSubmission | null>(null);

  // Derived analytics
  const totalResources = visibleMaterials.length;
  const publishedLessons = visibleLessons.filter((l) => l.status === 'Published').length;
  const activeAssignments = visibleAssignments.filter((a) => a.status === 'Active').length;
  const pendingSubmissions = visibleSubmissions.filter((s) => s.status === 'Submitted').length;
  const gradedSubmissions = visibleSubmissions.filter((s) => s.status === 'Evaluated').length;

  // Dynamic hierarchy & suggestion lists sourced from live ERP records
  const activeStreamScope = isStudentPortal && activeStudent ? activeStudent.stream : hierarchy.stream;

  const classOptions = useMemo(() => {
    const set = new Set<string>();
    erp.classes.forEach((c) => {
      if (activeStreamScope === 'All' || c.stream === activeStreamScope) set.add(c.className);
    });
    visibleMaterials.forEach((m) => {
      if (activeStreamScope === 'All' || m.stream === activeStreamScope) set.add(m.classLevel);
    });
    visibleLessons.forEach((l) => {
      if (activeStreamScope === 'All' || l.stream === activeStreamScope) set.add(l.classLevel);
    });
    visibleAssignments.forEach((a) => {
      if (activeStreamScope === 'All' || a.stream === activeStreamScope) set.add(a.classLevel);
    });
    return Array.from(set).sort();
  }, [erp.classes, visibleMaterials, visibleLessons, visibleAssignments, activeStreamScope]);

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    erp.subjects.forEach((s) => {
      if (activeStreamScope === 'All' || s.stream === activeStreamScope) set.add(s.name);
    });
    visibleMaterials.forEach((m) => {
      if (
        (activeStreamScope === 'All' || m.stream === activeStreamScope) &&
        (hierarchy.classLevel === 'All' || m.classLevel === hierarchy.classLevel)
      ) {
        set.add(m.subject);
      }
    });
    visibleLessons.forEach((l) => {
      if (
        (activeStreamScope === 'All' || l.stream === activeStreamScope) &&
        (hierarchy.classLevel === 'All' || l.classLevel === hierarchy.classLevel)
      ) {
        set.add(l.subject);
      }
    });
    visibleAssignments.forEach((a) => {
      if (
        (activeStreamScope === 'All' || a.stream === activeStreamScope) &&
        (hierarchy.classLevel === 'All' || a.classLevel === hierarchy.classLevel)
      ) {
        set.add(a.subject);
      }
    });
    return Array.from(set).sort();
  }, [erp.subjects, visibleMaterials, visibleLessons, visibleAssignments, activeStreamScope, hierarchy.classLevel]);

  const chapterOptions = useMemo(() => {
    const set = new Set<string>();
    const collect = (item: { stream: string; classLevel: string; subject: string; chapter?: string }) => {
      if (!item.chapter) return;
      if (activeStreamScope !== 'All' && item.stream !== activeStreamScope) return;
      if (hierarchy.classLevel !== 'All' && item.classLevel !== hierarchy.classLevel) return;
      if (hierarchy.subject !== 'All' && item.subject !== hierarchy.subject) return;
      set.add(item.chapter);
    };
    visibleMaterials.forEach(collect);
    visibleLessons.forEach(collect);
    visibleAssignments.forEach(collect);
    return Array.from(set).sort();
  }, [visibleMaterials, visibleLessons, visibleAssignments, activeStreamScope, hierarchy.classLevel, hierarchy.subject]);

  const instructorOptions = useMemo(() => {
    const set = new Set<string>();
    erp.staff.forEach((s) => {
      if (s.department !== 'Administration' && s.department !== 'Accounts & Office') {
        set.add(s.name);
      }
    });
    erp.lmsMaterials.forEach((m) => set.add(m.uploadedBy));
    erp.lmsLessons.forEach((l) => {
      if (l.instructor) set.add(l.instructor);
    });
    return Array.from(set).sort();
  }, [erp.staff, erp.lmsMaterials, erp.lmsLessons]);

  const moduleTabs: {
    id: LmsModuleTab;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'materials', label: 'Course Materials', count: visibleMaterials.length, icon: BookOpen },
    { id: 'lessons', label: 'Lessons', count: visibleLessons.length, icon: Layers },
    { id: 'assignments', label: 'Assignments', count: visibleAssignments.length, icon: ClipboardList },
    {
      id: 'submissions',
      label: isStudentPortal ? 'My Submissions & Grades' : 'Submissions & Grading',
      count: visibleSubmissions.length,
      icon: CheckCircle2,
    },
  ];

  const renderPrimaryAction = () => {
    if (!canEditContent) return null;
    if (activeTab === 'materials') {
      return (
        <PrimaryButton
          onClick={() => {
            setEditingMaterial(null);
            setMaterialModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 py-1.5 px-3 text-[12.5px]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Upload Material</span>
        </PrimaryButton>
      );
    }
    if (activeTab === 'lessons') {
      return (
        <PrimaryButton
          onClick={() => {
            setEditingLesson(null);
            setLessonModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 py-1.5 px-3 text-[12.5px]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Lesson</span>
        </PrimaryButton>
      );
    }
    if (activeTab === 'assignments') {
      return (
        <PrimaryButton
          onClick={() => {
            setEditingAssignment(null);
            setAssignmentModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 py-1.5 px-3 text-[12.5px]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Assignment</span>
        </PrimaryButton>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Learning Management System"
        subtitle={
          isStudentPortal && activeStudent
            ? `${activeStudent.stream} · Course materials, lessons, assignments, and your evaluated submissions.`
            : 'Manage course materials, structured lessons, assignments, and student grading.'
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            {!isStudentPortal && (
              <SecondaryButton
                onClick={() => setShowBreakdown((prev) => !prev)}
                className="inline-flex items-center gap-1.5 py-1.5 px-3 text-[12.5px]"
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                <span>{showBreakdown ? 'Hide Analytics' : 'Stream & Class Stats'}</span>
              </SecondaryButton>
            )}
            {renderPrimaryAction()}
          </div>
        }
      />

      {/* 5 Compact Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('materials')}
          className={`text-left bg-white border rounded-lg p-3.5 sm:p-4 transition-colors cursor-pointer ${
            activeTab === 'materials'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12px] font-medium text-[#64748B] truncate">
              Learning Resources
            </span>
            <BookOpen className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-[19px] sm:text-[22px] font-semibold text-[#0F172A] tabular-nums leading-none">
            {totalResources}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('lessons')}
          className={`text-left bg-white border rounded-lg p-3.5 sm:p-4 transition-colors cursor-pointer ${
            activeTab === 'lessons'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12px] font-medium text-[#64748B] truncate">
              Published Lessons
            </span>
            <Layers className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-[19px] sm:text-[22px] font-semibold text-[#0F172A] tabular-nums leading-none">
            {publishedLessons}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('assignments')}
          className={`text-left bg-white border rounded-lg p-3.5 sm:p-4 transition-colors cursor-pointer ${
            activeTab === 'assignments'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12px] font-medium text-[#64748B] truncate">
              Active Assignments
            </span>
            <ClipboardList className="w-4 h-4 text-[#1E40AF] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-[19px] sm:text-[22px] font-semibold text-[#0F172A] tabular-nums leading-none">
            {activeAssignments}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('submissions')}
          className={`text-left bg-white border rounded-lg p-3.5 sm:p-4 transition-colors cursor-pointer ${
            activeTab === 'submissions'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12px] font-medium text-[#64748B] truncate">
              {isStudentPortal ? 'Pending Review' : 'Pending Submissions'}
            </span>
            <Clock className="w-4 h-4 text-[#92400E] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-[19px] sm:text-[22px] font-semibold text-[#92400E] tabular-nums leading-none">
            {pendingSubmissions}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('submissions')}
          className={`col-span-2 sm:col-span-1 text-left bg-white border rounded-lg p-3.5 sm:p-4 transition-colors cursor-pointer ${
            activeTab === 'submissions'
              ? 'border-[#14532D] bg-[#F8FAFC]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12px] font-medium text-[#64748B] truncate">
              {isStudentPortal ? 'Evaluated Work' : 'Graded Submissions'}
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-[19px] sm:text-[22px] font-semibold text-[#14532D] tabular-nums leading-none">
            {gradedSubmissions}
          </div>
        </button>
      </div>

      {/* Optional Stream-wise & Class-wise Resource Statistics */}
      {showBreakdown && (
        <LmsAnalyticsPanel
          materials={visibleMaterials}
          lessons={visibleLessons}
          assignments={visibleAssignments}
          onSelectStream={(stream) => {
            setHierarchy({
              academicYear: 'All',
              stream,
              classLevel: 'All',
              subject: 'All',
              chapter: 'All',
            });
            setShowBreakdown(false);
          }}
          onSelectClass={(stream, classLevel) => {
            setHierarchy({
              academicYear: 'All',
              stream,
              classLevel,
              subject: 'All',
              chapter: 'All',
            });
            setShowBreakdown(false);
          }}
        />
      )}

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Curriculum Hierarchy Bar */}
      <LmsHierarchyBar
        hierarchy={hierarchy}
        onChange={setHierarchy}
        classes={classOptions}
        subjects={subjectOptions}
        chapters={chapterOptions}
        lockedStream={isStudentPortal ? activeStudent?.stream : undefined}
      />

      {/* Separated LMS Modules Surface */}
      <Surface className="overflow-hidden">
        <div className="px-3.5 sm:px-5 pt-2.5 sm:pt-3 border-b border-[#E2E8F0] bg-[#F8FAFC]/50 flex items-center gap-1 overflow-x-auto">
          {moduleTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2.5 text-[12.5px] sm:text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#14532D] text-[#14532D] bg-white rounded-t-md'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                <span className="text-[11.5px] tabular-nums text-[#64748B]">({tab.count})</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === 'materials' && (
            <MaterialsSection
              materials={visibleMaterials}
              hierarchy={hierarchy}
              canEdit={canEditContent}
              canDelete={canDeleteContent}
              isStudentView={isStudentPortal}
              onPreview={(mat) => setPreviewMaterial(mat)}
              onEdit={(mat) => {
                setEditingMaterial(mat);
                setMaterialModalOpen(true);
              }}
              onChangeStatus={(id, status) => updateLmsMaterial(id, { status }, actor)}
              onDelete={(id) => deleteLmsMaterial(id, actor)}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeTab === 'lessons' && (
            <LessonsSection
              lessons={visibleLessons}
              hierarchy={hierarchy}
              canEdit={canEditContent}
              canDelete={canDeleteContent}
              isStudentView={isStudentPortal}
              onViewLesson={(les) => setViewingLesson(les)}
              onEditLesson={(les) => {
                setEditingLesson(les);
                setLessonModalOpen(true);
              }}
              onChangeStatus={(id, status) => updateLmsLesson(id, { status }, actor)}
              onDeleteLesson={(id) => deleteLmsLesson(id, actor)}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeTab === 'assignments' && (
            <AssignmentsSection
              assignments={visibleAssignments}
              hierarchy={hierarchy}
              canEdit={canEditContent}
              canDelete={canDeleteContent}
              canSubmit={canSubmitWork}
              isStudentView={isStudentPortal}
              studentSubmissionsMap={studentSubmissionsMap}
              onSubmitWork={(asg) => setSubmittingAssignment(asg)}
              onViewSubmissions={(asgId) => {
                setSubmissionAsgFilter(asgId);
                setActiveTab('submissions');
              }}
              onEditAssignment={(asg) => {
                setEditingAssignment(asg);
                setAssignmentModalOpen(true);
              }}
              onChangeStatus={(id, status) => updateLmsAssignment(id, { status }, actor)}
              onDeleteAssignment={(id) => deleteLmsAssignment(id, actor)}
              onRequestConfirm={setConfirmState}
              onNotify={setFeedback}
            />
          )}

          {activeTab === 'submissions' && (
            <SubmissionsSection
              submissions={visibleSubmissions}
              assignments={visibleAssignments}
              hierarchy={hierarchy}
              canGrade={canEditContent}
              selectedAssignmentId={submissionAsgFilter}
              onAssignmentFilterChange={setSubmissionAsgFilter}
              onOpenGrade={(sub) => setGradingSubmission(sub)}
            />
          )}
        </div>
      </Surface>

      {/* Modals */}
      <MaterialModal
        open={materialModalOpen}
        material={editingMaterial}
        defaultInstructor={currentUser.name}
        instructors={instructorOptions}
        classSuggestions={classOptions}
        subjectSuggestions={subjectOptions}
        onClose={() => {
          setMaterialModalOpen(false);
          setEditingMaterial(null);
        }}
        onSave={(payload, existingId) => {
          if (existingId) {
            updateLmsMaterial(existingId, payload, actor);
            setFeedback({ type: 'success', message: `Material "${payload.title}" updated.` });
          } else {
            addLmsMaterial(payload, actor);
            setFeedback({
              type: 'success',
              message: `Material "${payload.title}" ${payload.status === 'Published' ? 'published' : 'saved as draft'}.`,
            });
          }
        }}
      />

      <MaterialPreviewModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
      />

      <LessonModal
        open={lessonModalOpen}
        lesson={editingLesson}
        defaultInstructor={currentUser.name}
        instructors={instructorOptions}
        classSuggestions={classOptions}
        subjectSuggestions={subjectOptions}
        nextUnitNumber={erp.lmsLessons.length + 1}
        onClose={() => {
          setLessonModalOpen(false);
          setEditingLesson(null);
        }}
        onSave={(payload, existingId) => {
          if (existingId) {
            updateLmsLesson(existingId, payload, actor);
            setFeedback({ type: 'success', message: `Lesson "${payload.title}" updated.` });
          } else {
            addLmsLesson(payload, actor);
            setFeedback({
              type: 'success',
              message: `Lesson "${payload.title}" ${payload.status === 'Published' ? 'published' : 'saved as draft'}.`,
            });
          }
        }}
      />

      <LessonDetailModal lesson={viewingLesson} onClose={() => setViewingLesson(null)} />

      <AssignmentModal
        open={assignmentModalOpen}
        assignment={editingAssignment}
        defaultInstructor={currentUser.name}
        instructors={instructorOptions}
        classSuggestions={classOptions}
        subjectSuggestions={subjectOptions}
        onClose={() => {
          setAssignmentModalOpen(false);
          setEditingAssignment(null);
        }}
        onSave={(payload, existingId) => {
          if (existingId) {
            updateLmsAssignment(existingId, payload, actor);
            setFeedback({ type: 'success', message: `Assignment "${payload.title}" updated.` });
          } else {
            addLmsAssignment(payload, actor);
            setFeedback({
              type: 'success',
              message: `Assignment "${payload.title}" ${payload.status === 'Active' ? 'published' : 'saved as draft'}.`,
            });
          }
        }}
      />

      <SubmissionModal
        assignment={submittingAssignment}
        onClose={() => setSubmittingAssignment(null)}
        onSubmit={(payload) => {
          submitLmsAssignment(
            {
              assignmentId: payload.assignmentId,
              studentId: activeStudent?.id || currentUser.linkedStudentId || 'MS-2026-0101',
              studentName: activeStudent?.name || currentUser.name,
              submittedAt: new Date().toISOString().slice(0, 10),
              note: payload.note,
              attachmentName: payload.attachmentName,
              attachmentDataUrl: payload.attachmentDataUrl,
            },
            actor
          );
          setActiveTab('submissions');
          setFeedback({ type: 'success', message: 'Assignment work submitted successfully.' });
        }}
      />

      <GradingModal
        submission={gradingSubmission}
        assignment={
          gradingSubmission
            ? erp.lmsAssignments.find((a) => a.id === gradingSubmission.assignmentId)
            : undefined
        }
        canGrade={canEditContent}
        onClose={() => setGradingSubmission(null)}
        onEvaluate={(subId, marks, fb) => {
          evaluateLmsSubmission(subId, marks, fb, actor);
          setFeedback({
            type: 'success',
            message: `Evaluation saved for submission ${subId}.`,
          });
        }}
      />

      <ConfirmDialog state={confirmState} onClose={() => setConfirmState(null)} />
    </div>
  );
}
