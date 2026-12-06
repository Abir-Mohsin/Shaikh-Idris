'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  MessageSquare,
  Plus,
  Send,
} from 'lucide-react';
import { CalendarMode, formatPortalDate } from '@/lib/calendar-utils';
import { useErp } from '@/lib/erp-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import {
  AdminTask,
  CommunicationMessage,
  LibraryBook,
  StudentAffairRecord,
} from '@/lib/types';
import {
  EmptyState,
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatCard,
  StatusLabel,
  Surface,
  TabBar,
  inputClassName,
} from '@/components/ui/Primitives';
import { resolveActiveStudent } from '@/components/modules/StudentPortalModules';

/* ============================================================================
   1. LIBRARY (KUTUBKHANA) MANAGEMENT
   ============================================================================ */
export function LibraryView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const {
    state: erp,
    issueLibraryBook,
    returnLibraryBook,
    addLibraryBook,
    requestLibraryAction,
    decideLibraryRequest,
  } = useErp();
  const isStudentPortal = currentUser.portal === 'student';
  const activeStudent = isStudentPortal
    ? resolveActiveStudent(erp.students, currentUser)
    : undefined;
  const canManage = hasPermission(currentUser.role, 'library', 'CREATE') && !isStudentPortal;

  const [activeTab, setActiveTab] = useState('catalog');
  const [search, setSearch] = useState('');
  const [requestFeedback, setRequestFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [issueModal, setIssueModal] = useState(false);
  const [bookModal, setBookModal] = useState(false);

  const [issueBookId, setIssueBookId] = useState(erp.libraryBooks[0]?.id ?? '');
  const [issueStudentId, setIssueStudentId] = useState(erp.students[0]?.id ?? '');
  const [issueDueDate, setIssueDueDate] = useState('2026-12-08');
  const [issueError, setIssueError] = useState('');

  const [bkIsbn, setBkIsbn] = useState('');
  const [bkTitle, setBkTitle] = useState('');
  const [bkAuthor, setBkAuthor] = useState('');
  const [bkCategory, setBkCategory] = useState<LibraryBook['category']>('Hadith');
  const [bkCopies, setBkCopies] = useState('5');
  const [bkShelf, setBkShelf] = useState('SH-A4');

  const visibleIssues = useMemo(() => {
    if (isStudentPortal && activeStudent) {
      return erp.libraryIssues.filter((i) => i.studentId === activeStudent.id);
    }
    return erp.libraryIssues;
  }, [erp.libraryIssues, isStudentPortal, activeStudent]);

  const visibleRequests = useMemo(() => {
    if (isStudentPortal && activeStudent) {
      return erp.libraryRequests.filter((r) => r.studentId === activeStudent.id);
    }
    return erp.libraryRequests;
  }, [erp.libraryRequests, isStudentPortal, activeStudent]);

  const totalCopies = erp.libraryBooks.reduce((s, b) => s + b.totalCopies, 0);
  const availableCopies = erp.libraryBooks.reduce((s, b) => s + b.availableCopies, 0);
  const overdueCount = visibleIssues.filter((i) => i.status === 'Overdue').length;

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    setIssueError('');
    const res = issueLibraryBook(issueBookId, issueStudentId, issueDueDate, {
      actorName: currentUser.name,
      actorRole: currentUser.role,
    });
    if (!res.ok) {
      setIssueError(res.error ?? 'Could not issue book.');
      return;
    }
    setIssueModal(false);
    setActiveTab('issues');
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bkTitle.trim() || !bkAuthor.trim()) return;
    const count = Math.max(1, Number(bkCopies) || 1);
    addLibraryBook(
      {
        isbn: bkIsbn.trim() || `978-984-${1000 + erp.libraryBooks.length}`,
        title: bkTitle.trim(),
        author: bkAuthor.trim(),
        category: bkCategory,
        totalCopies: count,
        availableCopies: count,
        shelfCode: bkShelf.trim(),
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setBookModal(false);
    setBkTitle('');
    setBkAuthor('');
    setBkIsbn('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Cataloged Kitabs & Volumes"
          value={`${availableCopies} / ${totalCopies}`}
          trend={`${erp.libraryBooks.length} unique titles available`}
        />
        <StatCard
          title="Active Borrowings"
          value={visibleIssues.filter((i) => i.status !== 'Returned').length.toString()}
          trend="Currently issued"
          tone="success"
        />
        <StatCard
          title="Overdue Returns"
          value={overdueCount.toString()}
          trend="Requires reminder & fine check"
          tone={overdueCount > 0 ? 'warning' : 'neutral'}
        />
      </div>

      <Surface>
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-1">
          <SectionHeader
            title="Kutubkhana — Institutional Library"
            subtitle="Catalog Arabic & general books, track student borrowing, and manage overdue returns"
            action={
              canManage ? (
                <div className="flex flex-wrap items-center gap-2">
                  <SecondaryButton onClick={() => setBookModal(true)}>
                    <Plus className="w-4 h-4 mr-1 inline" />
                    Add Title
                  </SecondaryButton>
                  <PrimaryButton
                    onClick={() => {
                      setIssueError('');
                      setIssueModal(true);
                    }}
                  >
                    <BookOpen className="w-4 h-4 mr-1.5 inline" />
                    Issue Book
                  </PrimaryButton>
                </div>
              ) : undefined
            }
          />
          <div className="mt-2">
            <TabBar
              tabs={[
                { id: 'catalog', label: 'Book Catalog', count: erp.libraryBooks.length },
                { id: 'issues', label: isStudentPortal ? 'My Borrowed Books' : 'Issue & Return Register', count: visibleIssues.length },
                {
                  id: 'requests',
                  label: isStudentPortal ? 'My Requests' : 'Borrow & Renewal Requests',
                  count: isStudentPortal
                    ? visibleRequests.length
                    : visibleRequests.filter((r) => r.status === 'Pending').length,
                },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          {requestFeedback && (
            <div
              className={`p-3 rounded-md border text-[13px] flex items-center justify-between gap-2 ${
                requestFeedback.type === 'success'
                  ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              }`}
            >
              <span>{requestFeedback.message}</span>
              <button
                type="button"
                onClick={() => setRequestFeedback(null)}
                className="text-[12px] underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
          {activeTab === 'catalog' && (
            <>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, author, category, or shelf..."
                className={`${inputClassName} w-full sm:max-w-sm`}
              />
              <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-4 font-medium">ID / Shelf</th>
                      <th className="py-2.5 pr-4 font-medium">Title &amp; Author</th>
                      <th className="py-2.5 pr-4 font-medium">Category</th>
                      <th className="py-2.5 pr-4 font-medium">ISBN</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Available</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Status</th>
                      {isStudentPortal && (
                        <th className="py-2.5 font-medium text-right">Request</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {erp.libraryBooks
                      .filter(
                        (b) =>
                          !search.trim() ||
                          b.title.toLowerCase().includes(search.toLowerCase()) ||
                          b.author.toLowerCase().includes(search.toLowerCase()) ||
                          b.category.toLowerCase().includes(search.toLowerCase())
                      )
                      .map((book) => {
                        const alreadyBorrowed =
                          isStudentPortal &&
                          visibleIssues.some(
                            (i) => i.bookId === book.id && i.status !== 'Returned'
                          );
                        const hasPendingRequest =
                          isStudentPortal &&
                          visibleRequests.some(
                            (r) =>
                              r.bookId === book.id &&
                              r.requestType === 'Borrow' &&
                              r.status === 'Pending'
                          );
                        return (
                          <tr key={book.id} className="hover:bg-[#F8FAFC]">
                            <td className="py-3 pr-4">
                              <div className="font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                                {book.id}
                              </div>
                              <div className="text-[11px] text-[#64748B]">{book.shelfCode}</div>
                            </td>
                            <td className="py-3 pr-4">
                              <div className="font-medium text-[#0F172A]">{book.title}</div>
                              <div className="text-[12px] text-[#64748B]">{book.author}</div>
                            </td>
                            <td className="py-3 pr-4 text-[#475569]">{book.category}</td>
                            <td className="py-3 pr-4 font-mono-tabular text-[12px] text-[#64748B]">
                              {book.isbn}
                            </td>
                            <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#14532D]">
                              {book.availableCopies} / {book.totalCopies}
                            </td>
                            <td className="py-3 pr-4 text-right">
                              <StatusLabel
                                status={book.availableCopies > 0 ? 'In Stock' : 'Low Stock'}
                                label={book.availableCopies > 0 ? 'Available' : 'Checked Out'}
                              />
                            </td>
                            {isStudentPortal && (
                              <td className="py-3 text-right whitespace-nowrap">
                                {alreadyBorrowed ? (
                                  <span className="text-[12px] text-[#64748B]">Borrowed</span>
                                ) : hasPendingRequest ? (
                                  <span className="text-[12px] text-[#92400E] font-medium">
                                    Request Pending
                                  </span>
                                ) : book.availableCopies > 0 && activeStudent ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = requestLibraryAction(
                                        {
                                          bookId: book.id,
                                          bookTitle: book.title,
                                          studentId: activeStudent.id,
                                          studentName: activeStudent.name,
                                          requestType: 'Borrow',
                                        },
                                        {
                                          actorName: activeStudent.name,
                                          actorRole: currentUser.role,
                                        }
                                      );
                                      setRequestFeedback(
                                        res.ok
                                          ? {
                                              type: 'success',
                                              message: `Borrow request submitted for "${book.title}". The librarian will process your copy soon.`,
                                            }
                                          : {
                                              type: 'error',
                                              message: res.error ?? 'Could not submit request.',
                                            }
                                      );
                                    }}
                                    className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                                  >
                                    Request Borrow
                                  </button>
                                ) : (
                                  <span className="text-[12px] text-[#64748B]">Unavailable</span>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'issues' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Issue ID</th>
                    <th className="py-2.5 pr-4 font-medium">Book Title</th>
                    <th className="py-2.5 pr-4 font-medium">Student</th>
                    <th className="py-2.5 pr-4 font-medium">Issue / Due Date</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    {(canManage || isStudentPortal) && (
                      <th className="py-2.5 font-medium text-right">Action</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {visibleIssues.map((iss) => {
                    const renewalPending =
                      isStudentPortal &&
                      visibleRequests.some(
                        (r) =>
                          (r.issueId === iss.id || r.bookId === iss.bookId) &&
                          r.requestType === 'Renewal' &&
                          r.status === 'Pending'
                      );
                    return (
                      <tr key={iss.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-4 font-mono-tabular text-[12px] text-[#0F172A]">
                          {iss.id}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#0F172A]">{iss.bookTitle}</td>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-[#0F172A]">{iss.studentName}</div>
                          <div className="text-[11.5px] font-mono-tabular text-[#64748B]">
                            {iss.studentId}
                          </div>
                        </td>
                        <td className="py-3 pr-4 tabular-nums text-[#475569]">
                          {formatPortalDate(iss.issueDate, calendarMode)} →{' '}
                          {formatPortalDate(iss.dueDate, calendarMode)}
                        </td>
                        <td className="py-3 pr-4">
                          <StatusLabel status={iss.status} />
                          {iss.fineAmount > 0 && (
                            <div className="text-[11px] text-[#991B1B] mt-0.5 tabular-nums">
                              Fine: ৳{iss.fineAmount}
                            </div>
                          )}
                        </td>
                        {canManage && (
                          <td className="py-3 text-right">
                            {iss.status !== 'Returned' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  returnLibraryBook(iss.id, {
                                    actorName: currentUser.name,
                                    actorRole: currentUser.role,
                                  })
                                }
                                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                              >
                                Mark Returned
                              </button>
                            ) : (
                              <span className="text-[12px] text-[#64748B]">
                                Returned {iss.returnDate}
                              </span>
                            )}
                          </td>
                        )}
                        {isStudentPortal && (
                          <td className="py-3 text-right whitespace-nowrap">
                            {iss.status === 'Returned' ? (
                              <span className="text-[12px] text-[#64748B]">
                                Returned {iss.returnDate}
                              </span>
                            ) : renewalPending ? (
                              <span className="text-[12px] text-[#92400E] font-medium">
                                Renewal Pending
                              </span>
                            ) : activeStudent ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = requestLibraryAction(
                                    {
                                      bookId: iss.bookId,
                                      bookTitle: iss.bookTitle,
                                      studentId: activeStudent.id,
                                      studentName: activeStudent.name,
                                      requestType: 'Renewal',
                                      issueId: iss.id,
                                    },
                                    {
                                      actorName: activeStudent.name,
                                      actorRole: currentUser.role,
                                    }
                                  );
                                  setRequestFeedback(
                                    res.ok
                                      ? {
                                          type: 'success',
                                          message: `7-day renewal requested for "${iss.bookTitle}".`,
                                        }
                                      : {
                                          type: 'error',
                                          message: res.error ?? 'Could not request renewal.',
                                        }
                                  );
                                }}
                                className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                              >
                                Request Renewal
                              </button>
                            ) : null}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              {visibleRequests.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No borrow or renewal requests"
                  description="Requests submitted from the Book Catalog or Borrowed Books tab will appear here."
                />
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-4 font-medium">Request ID</th>
                      <th className="py-2.5 pr-4 font-medium">Type</th>
                      <th className="py-2.5 pr-4 font-medium">Book Title</th>
                      {!isStudentPortal && <th className="py-2.5 pr-4 font-medium">Student</th>}
                      <th className="py-2.5 pr-4 font-medium">Requested</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      {canManage && <th className="py-2.5 font-medium text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {visibleRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                          {req.id}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#0F172A]">
                          {req.requestType}
                        </td>
                        <td className="py-3 pr-4 text-[#0F172A]">{req.bookTitle}</td>
                        {!isStudentPortal && (
                          <td className="py-3 pr-4">
                            <div className="font-medium text-[#0F172A]">{req.studentName}</div>
                            <div className="text-[11.5px] font-mono-tabular text-[#64748B]">
                              {req.studentId}
                            </div>
                          </td>
                        )}
                        <td className="py-3 pr-4 tabular-nums text-[#475569]">
                          {formatPortalDate(req.requestedDate, calendarMode)}
                        </td>
                        <td className="py-3 pr-4">
                          <StatusLabel status={req.status} />
                          {req.handledBy && (
                            <div className="text-[11px] text-[#64748B] mt-0.5">
                              by {req.handledBy}
                            </div>
                          )}
                        </td>
                        {canManage && (
                          <td className="py-3 text-right whitespace-nowrap space-x-2">
                            {req.status === 'Pending' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = decideLibraryRequest(req.id, 'Approved', {
                                      actorName: currentUser.name,
                                      actorRole: currentUser.role,
                                    });
                                    if (!res.ok) {
                                      setRequestFeedback({
                                        type: 'error',
                                        message: res.error ?? 'Could not approve request.',
                                      });
                                    }
                                  }}
                                  className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    decideLibraryRequest(req.id, 'Rejected', {
                                      actorName: currentUser.name,
                                      actorRole: currentUser.role,
                                    })
                                  }
                                  className="text-[12px] font-medium text-[#991B1B] hover:underline cursor-pointer"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span className="text-[12px] text-[#64748B]">Processed</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </Surface>

      {/* Issue Book Modal */}
      <Modal
        open={issueModal}
        title="Issue Library Book"
        subtitle="Verifies available shelf copies before issuing"
        onClose={() => setIssueModal(false)}
      >
        <form onSubmit={handleIssue} className="space-y-4">
          {issueError && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] text-[12.5px] text-[#991B1B] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{issueError}</span>
            </div>
          )}
          <FormField label="Select Book" required>
            <select
              value={issueBookId}
              onChange={(e) => setIssueBookId(e.target.value)}
              className={inputClassName}
            >
              {erp.libraryBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.availableCopies} avail.)
                </option>
              ))}
            </select>
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Borrower Student" required>
              <select
                value={issueStudentId}
                onChange={(e) => setIssueStudentId(e.target.value)}
                className={inputClassName}
              >
                {erp.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Due Return Date" required>
              <input
                type="date"
                required
                value={issueDueDate}
                onChange={(e) => setIssueDueDate(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setIssueModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Issue Copy</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Add Book Modal */}
      <Modal open={bookModal} title="Add Book to Catalog" onClose={() => setBookModal(false)}>
        <form onSubmit={handleAddBook} className="space-y-4">
          <FormField label="Book Title" required>
            <input
              type="text"
              required
              value={bkTitle}
              onChange={(e) => setBkTitle(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Author" required>
              <input
                type="text"
                required
                value={bkAuthor}
                onChange={(e) => setBkAuthor(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Category">
              <select
                value={bkCategory}
                onChange={(e) => setBkCategory(e.target.value as LibraryBook['category'])}
                className={inputClassName}
              >
                <option value="Hadith">Hadith</option>
                <option value="Fiqh">Fiqh</option>
                <option value="Tafsir">Tafsir</option>
                <option value="Arabic Grammar">Arabic Grammar</option>
                <option value="General Studies">General Studies</option>
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="ISBN">
              <input
                type="text"
                value={bkIsbn}
                onChange={(e) => setBkIsbn(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Total Copies">
              <input
                type="number"
                min={1}
                value={bkCopies}
                onChange={(e) => setBkCopies(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Shelf Code">
              <input
                type="text"
                value={bkShelf}
                onChange={(e) => setBkShelf(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setBookModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Add to Catalog</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================================
   2. STUDENT AFFAIRS & DISCIPLINE
   ============================================================================ */
export function StudentAffairsView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp, addStudentAffair, resolveStudentAffair } = useErp();
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [studentId, setStudentId] = useState(erp.students[0]?.id ?? '');
  const [type, setType] = useState<StudentAffairRecord['type']>('Award');
  const [summary, setSummary] = useState('');
  const [confidential, setConfidential] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const st = erp.students.find((s) => s.id === studentId);
    if (!st || !summary.trim()) return;
    addStudentAffair(
      {
        date: new Date().toISOString().slice(0, 10),
        studentId: st.id,
        studentName: st.name,
        type,
        summary: summary.trim(),
        recordedBy: currentUser.name,
        confidential,
        status: type === 'Award' ? 'Resolved' : 'Open',
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setModalOpen(false);
    setSummary('');
  };

  const filtered = erp.studentAffairs.filter((a) => typeFilter === 'All' || a.type === typeFilter);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Merit & Awards"
          value={erp.studentAffairs.filter((a) => a.type === 'Award').length.toString()}
          trend="Academic & Tarbiyah honors"
          tone="success"
        />
        <StatCard
          title="Open Cases / Follow-ups"
          value={erp.studentAffairs.filter((a) => a.status === 'Open').length.toString()}
          trend="Counseling & guardian reviews"
          tone="warning"
        />
        <StatCard
          title="Total Conduct Logs"
          value={erp.studentAffairs.length.toString()}
          trend="Confidentiality governed"
        />
      </div>

      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Student Affairs, Tarbiyah & Conduct"
          subtitle="Awards, counseling sessions, behavior notes, and guardian meetings"
          action={
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1.5 inline" />
              Log Student Affair
            </PrimaryButton>
          }
        />

        <div className="mt-4">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className={`${inputClassName} w-full sm:max-w-[220px]`}
          >
            <option value="All">All Record Types</option>
            <option value="Award">Award</option>
            <option value="Counseling">Counseling</option>
            <option value="Behavior Report">Behavior Report</option>
            <option value="Disciplinary">Disciplinary</option>
            <option value="Guardian Meeting">Guardian Meeting</option>
          </select>
        </div>

        <div className="mt-5">
          {filtered.length === 0 ? (
            <EmptyState
              icon={HeartHandshake}
              title="No Student Affairs records match filter"
              description="Log a merit award, counseling session, or guardian conference."
            />
          ) : (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 pr-4 font-medium">Student</th>
                    <th className="py-2.5 pr-4 font-medium">Category</th>
                    <th className="py-2.5 pr-4 font-medium">Summary</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {filtered.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 tabular-nums text-[#64748B] whitespace-nowrap">
                        {formatPortalDate(rec.date, calendarMode)}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#0F172A]">{rec.studentName}</div>
                        <div className="text-[11.5px] font-mono-tabular text-[#64748B]">
                          {rec.studentId}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-[#475569]">
                        {rec.type}
                        {rec.confidential && (
                          <span className="ml-1.5 text-[11px] font-medium text-[#92400E]">
                            (Confidential)
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-[#0F172A] max-w-md">{rec.summary}</td>
                      <td className="py-3 pr-4">
                        <StatusLabel status={rec.status} />
                      </td>
                      <td className="py-3 text-right">
                        {rec.status === 'Open' ? (
                          <button
                            type="button"
                            onClick={() =>
                              resolveStudentAffair(rec.id, {
                                actorName: currentUser.name,
                                actorRole: currentUser.role,
                              })
                            }
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Resolve Case
                          </button>
                        ) : (
                          <span className="text-[12px] text-[#64748B]">Closed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Surface>

      <Modal open={modalOpen} title="Record Student Affairs Entry" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Student" required>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className={inputClassName}
              >
                {erp.students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.id} — {st.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Record Category" required>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as StudentAffairRecord['type'])}
                className={inputClassName}
              >
                <option value="Award">Award</option>
                <option value="Counseling">Counseling</option>
                <option value="Behavior Report">Behavior Report</option>
                <option value="Disciplinary">Disciplinary</option>
                <option value="Guardian Meeting">Guardian Meeting</option>
              </select>
            </FormField>
          </div>
          <FormField label="Details & Follow-up Note" required>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <label className="flex items-center gap-2 text-[13px] text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={confidential}
              onChange={(e) => setConfidential(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#14532D] focus:ring-[#14532D]"
            />
            <span>Mark as Confidential (Restricted to Principal &amp; Student Affairs)</span>
          </label>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Entry</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================================
   3. TASK MANAGEMENT & INSTITUTIONAL MEETINGS
   ============================================================================ */
export function TasksMeetingsView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp, addAdminTask, updateAdminTaskStatus, addMeetingRecord } = useErp();
  const [activeTab, setActiveTab] = useState('tasks');
  const [taskModal, setTaskModal] = useState(false);
  const [meetingModal, setMeetingModal] = useState(false);

  const [tskTitle, setTskTitle] = useState('');
  const [tskDept, setTskDept] = useState('Academic Affairs');
  const [tskAssignee, setTskAssignee] = useState('Prof. Mahmudul Hasan');
  const [tskPriority, setTskPriority] = useState<AdminTask['priority']>('High');
  const [tskDeadline, setTskDeadline] = useState('2026-12-05');

  const [mtgTitle, setMtgTitle] = useState('');
  const [mtgDate, setMtgDate] = useState('2026-12-02');
  const [mtgChair, setMtgChair] = useState('Maulana Tariqul Islam');
  const [mtgAttendees, setMtgAttendees] = useState('All Department Heads');
  const [mtgDecisions, setMtgDecisions] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tskTitle.trim()) return;
    addAdminTask(
      {
        title: tskTitle.trim(),
        department: tskDept.trim(),
        assignedTo: tskAssignee.trim(),
        priority: tskPriority,
        deadline: tskDeadline,
        status: 'Pending',
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setTaskModal(false);
    setTskTitle('');
  };

  const handleAddMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mtgTitle.trim()) return;
    addMeetingRecord(
      {
        date: mtgDate,
        title: mtgTitle.trim(),
        chairperson: mtgChair.trim(),
        attendees: mtgAttendees.trim(),
        decisions: mtgDecisions.trim() || 'Minutes pending confirmation.',
        status: 'Scheduled',
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setMeetingModal(false);
    setMtgTitle('');
    setMtgDecisions('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Surface>
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-1">
          <SectionHeader
            title="Task Management & Institutional Meetings"
            subtitle="Track departmental action items, deadlines, and Majlis-e-Shura / Academic Council minutes"
            action={
              activeTab === 'tasks' ? (
                <PrimaryButton onClick={() => setTaskModal(true)}>
                  <Plus className="w-4 h-4 mr-1.5 inline" />
                  Assign Task
                </PrimaryButton>
              ) : (
                <PrimaryButton onClick={() => setMeetingModal(true)}>
                  <Calendar className="w-4 h-4 mr-1.5 inline" />
                  Schedule Meeting
                </PrimaryButton>
              )
            }
          />
          <div className="mt-2">
            <TabBar
              tabs={[
                { id: 'tasks', label: 'Department Tasks', count: erp.tasks.length },
                { id: 'meetings', label: 'Meetings & Minutes', count: erp.meetings.length },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === 'tasks' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Task</th>
                    <th className="py-2.5 pr-4 font-medium">Department &amp; Assignee</th>
                    <th className="py-2.5 pr-4 font-medium">Priority</th>
                    <th className="py-2.5 pr-4 font-medium">Deadline</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 font-medium text-right">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {erp.tasks.map((tsk) => (
                    <tr key={tsk.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#0F172A]">{tsk.title}</div>
                        <div className="text-[11px] font-mono-tabular text-[#64748B]">{tsk.id}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="text-[#0F172A]">{tsk.assignedTo}</div>
                        <div className="text-[11.5px] text-[#64748B]">{tsk.department}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <StatusLabel
                          status={tsk.priority === 'High' ? 'Overdue' : 'Scheduled'}
                          label={tsk.priority}
                        />
                      </td>
                      <td className="py-3 pr-4 tabular-nums text-[#475569]">
                        {formatPortalDate(tsk.deadline, calendarMode)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusLabel status={tsk.status} />
                      </td>
                      <td className="py-3 text-right whitespace-nowrap space-x-2">
                        {tsk.status !== 'Completed' ? (
                          <button
                            type="button"
                            onClick={() =>
                              updateAdminTaskStatus(
                                tsk.id,
                                tsk.status === 'Pending' ? 'In Progress' : 'Completed',
                                { actorName: currentUser.name, actorRole: currentUser.role }
                              )
                            }
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            {tsk.status === 'Pending' ? 'Start Task' : 'Mark Complete'}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[12px] text-[#64748B]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#14532D]" />
                            Done
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'meetings' && (
            <div className="divide-y divide-[#E2E8F0]">
              {erp.meetings.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No meetings logged"
                  description="Schedule a faculty or departmental meeting to record decisions."
                />
              ) : (
                erp.meetings.map((mtg) => (
                  <div key={mtg.id} className="py-4 first:pt-1 last:pb-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-tabular text-[12px] text-[#14532D] font-medium mr-2">
                          {mtg.id}
                        </span>
                        <span className="text-[14.5px] font-semibold text-[#0F172A]">
                          {mtg.title}
                        </span>
                      </div>
                      <StatusLabel status={mtg.status} />
                    </div>
                    <div className="text-[12px] text-[#64748B] mt-1">
                      {formatPortalDate(mtg.date, calendarMode)} · Chair: {mtg.chairperson} ·
                      Attendees: {mtg.attendees}
                    </div>
                    <p className="text-[13px] text-[#334155] mt-2 leading-relaxed">
                      <strong>Decisions / Agenda:</strong> {mtg.decisions}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </Surface>

      <Modal open={taskModal} title="Assign Administrative Task" onClose={() => setTaskModal(false)}>
        <form onSubmit={handleAddTask} className="space-y-4">
          <FormField label="Task Title" required>
            <input
              type="text"
              required
              value={tskTitle}
              onChange={(e) => setTskTitle(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Department">
              <input
                type="text"
                value={tskDept}
                onChange={(e) => setTskDept(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Assigned To">
              <input
                type="text"
                value={tskAssignee}
                onChange={(e) => setTskAssignee(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Priority">
              <select
                value={tskPriority}
                onChange={(e) => setTskPriority(e.target.value as AdminTask['priority'])}
                className={inputClassName}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </FormField>
            <FormField label="Deadline">
              <input
                type="date"
                value={tskDeadline}
                onChange={(e) => setTskDeadline(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setTaskModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Assign Task</PrimaryButton>
          </div>
        </form>
      </Modal>

      <Modal open={meetingModal} title="Schedule Meeting / Log Minutes" onClose={() => setMeetingModal(false)}>
        <form onSubmit={handleAddMeeting} className="space-y-4">
          <FormField label="Meeting Title" required>
            <input
              type="text"
              required
              value={mtgTitle}
              onChange={(e) => setMtgTitle(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Date">
              <input
                type="date"
                value={mtgDate}
                onChange={(e) => setMtgDate(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Chairperson">
              <input
                type="text"
                value={mtgChair}
                onChange={(e) => setMtgChair(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Attendees">
            <input
              type="text"
              value={mtgAttendees}
              onChange={(e) => setMtgAttendees(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <FormField label="Agenda / Decisions">
            <textarea
              rows={3}
              value={mtgDecisions}
              onChange={(e) => setMtgDecisions(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setMeetingModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Meeting</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================================
   4. COMMUNICATION CENTER (SMS / WHATSAPP / EMAIL / PORTAL ALERTS)
   ============================================================================ */
export function CommunicationCenterView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp, sendCommunication } = useErp();
  const canSend = hasPermission(currentUser.role, 'communication', 'CREATE');

  const [channel, setChannel] = useState<CommunicationMessage['channel']>('SMS');
  const [audience, setAudience] = useState('All Active Guardians');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sentNotice, setSentNotice] = useState('');

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const count =
      audience.includes('Guardian')
        ? erp.guardians.length
        : audience.includes('Teacher')
        ? erp.staff.length
        : erp.students.length;
    sendCommunication(
      {
        date: new Date().toISOString().slice(0, 10),
        channel,
        audience,
        recipientCount: Math.max(1, count),
        subject: subject.trim(),
        message: message.trim(),
        triggeredBy: currentUser.name,
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setSentNotice(`${channel} broadcast dispatched to ${audience}.`);
    setSubject('');
    setMessage('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Messages Dispatched"
          value={erp.communications.length.toString()}
          trend="SMS, WhatsApp, Email & Portal"
          tone="success"
        />
        <StatCard
          title="Guardian Contacts"
          value={erp.guardians.length.toString()}
          trend="Verified mobile numbers"
        />
        <StatCard
          title="Automated Alerts"
          value={erp.communications
            .filter((c) => c.triggeredBy.includes('Automation'))
            .length.toString()}
          trend="Attendance & fee reminders"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {canSend && (
          <Surface className="p-4 sm:p-6">
            <SectionHeader
              title="Dispatch Message"
              subtitle="Send targeted alerts to guardians, teachers, or students"
            />
            {sentNotice && (
              <div className="mt-3 px-3 py-2 bg-[#ECFDF5] border border-[#A7F3D0] rounded-[6px] text-[12px] text-[#14532D]">
                {sentNotice}
              </div>
            )}
            <form onSubmit={handleDispatch} className="mt-4 space-y-4">
              <FormField label="Channel" required>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as CommunicationMessage['channel'])}
                  className={inputClassName}
                >
                  <option value="SMS">SMS Gateway</option>
                  <option value="WhatsApp">WhatsApp Broadcast</option>
                  <option value="Email">Official Email</option>
                  <option value="Portal Alert">Portal Alert</option>
                </select>
              </FormField>
              <FormField label="Audience Segment" required>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className={inputClassName}
                >
                  <option value="All Active Guardians">All Active Guardians</option>
                  <option value="Guardians with Pending Fees">Guardians with Pending Fees</option>
                  <option value="Faculty & Ustadhs">Faculty &amp; Ustadhs</option>
                  <option value="Hostel Residents">Hostel Residents</option>
                  <option value="Class Coordinator">Principal / Admin Office</option>
                </select>
              </FormField>
              <FormField label="Subject" required>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Monthly Fee Reminder / Parent Conference"
                  className={inputClassName}
                />
              </FormField>
              <FormField label="Message Body (EN / BN / AR)" required>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Assalamu Alaikum..."
                  className={inputClassName}
                />
              </FormField>
              <PrimaryButton type="submit" className="w-full justify-center">
                <Send className="w-4 h-4 mr-1.5 inline" />
                Send Message
              </PrimaryButton>
            </form>
          </Surface>
        )}

        <Surface className={`p-4 sm:p-6 ${canSend ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <SectionHeader
            title="Communication & Delivery Log"
            subtitle="Complete history of manual broadcasts and automated attendance/fee triggers"
          />
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {erp.communications.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No messages dispatched yet"
                description="Use the message composer to notify guardians or staff."
              />
            ) : (
              erp.communications.map((msg) => (
                <div key={msg.id} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[12px] text-[#64748B]">
                      <span className="font-mono-tabular font-medium text-[#14532D]">
                        {msg.channel}
                      </span>
                      <span>·</span>
                      <span>{msg.audience}</span>
                      <span>·</span>
                      <span className="tabular-nums">
                        {formatPortalDate(msg.date, calendarMode)}
                      </span>
                    </div>
                    <StatusLabel status={msg.deliveryStatus} />
                  </div>
                  <div className="text-[14px] font-semibold text-[#0F172A] mt-1">{msg.subject}</div>
                  <p className="text-[13px] text-[#475569] mt-1 leading-relaxed">{msg.message}</p>
                  <div className="text-[11px] text-[#64748B] mt-1.5">
                    Recipients: {msg.recipientCount} · Triggered by {msg.triggeredBy}
                  </div>
                </div>
              ))
            )}
          </div>
        </Surface>
      </div>
    </div>
  );
}
