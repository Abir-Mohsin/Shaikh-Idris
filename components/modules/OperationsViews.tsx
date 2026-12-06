'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { formatBDT } from '@/lib/data';
import { CalendarMode, formatPortalDate } from '@/lib/calendar-utils';
import { downloadCsv, useAccounting } from '@/lib/accounting-store';
import { useCmsData } from '@/lib/cms-store';
import { useErp } from '@/lib/erp-store';
import {
  canAccessModule,
  hasPermission,
  PORTAL_DEMO_USERS,
  PortalUserSession,
  ROLE_PERMISSION_SUMMARY,
} from '@/lib/rbac';
import {
  AccountingVoucher,
  ModuleId,
  NoticeItem,
  PaymentMode,
  PurchaseRequest,
} from '@/lib/types';
import {
  resolveActiveStudent,
  StudentHostelView,
} from '@/components/modules/StudentPortalModules';
import { VoucherPrintModal } from '@/components/modules/VoucherPrintModal';
import { VoucherFormModal } from '@/components/modules/finance/VoucherFormModal';
import {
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

/* ============================================================================
   1. HR & PAYROLL
   ============================================================================ */
export function HrPayrollView({ currentUser }: { currentUser: PortalUserSession }) {
  const {
    state: erp,
    toggleStaffPayrollStatus,
    markStaffPaid,
    addStaffMember,
  } = useErp();
  const { accounts, vouchers, disburseStaffPayroll } = useAccounting();
  const canEdit = hasPermission(currentUser.role, 'hr', 'CREATE');
  const canDisburseFinance = hasPermission(currentUser.role, 'finance', 'POST');
  const canRevertPayroll = hasPermission(currentUser.role, 'hr', 'APPROVE');

  const [modalOpen, setModalOpen] = useState(false);
  const [salaryPaymentMode, setSalaryPaymentMode] = useState<PaymentMode>('Islami Bank');
  const [printVoucher, setPrintVoucher] = useState<AccountingVoucher | null>(null);
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('Muhaddith / Senior Lecturer');
  const [department, setDepartment] = useState('Kitab / Qawmi');
  const [campus, setCampus] = useState('Main Campus (Uttara)');
  const [basicSalary, setBasicSalary] = useState('28000');
  const [allowances, setAllowances] = useState('6000');

  const totalNet = erp.staff.reduce(
    (s, m) => s + (m.basicSalary + m.allowances - m.deductions),
    0
  );

  const handleDisbursePayroll = (staffId: string) => {
    const member = erp.staff.find((s) => s.id === staffId);
    if (!member || erp.financialPeriodClosed) return;
    const voucher = disburseStaffPayroll({
      staffMember: member,
      paymentMode: salaryPaymentMode,
      date: new Date().toISOString().slice(0, 10),
      preparedBy: currentUser.name,
    });
    markStaffPaid(member.id, {
      actorName: currentUser.name,
      actorRole: currentUser.role,
    });
    setPrintVoucher(voucher);
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addStaffMember(
      {
        name: name.trim(),
        nameBengali: name.trim(),
        designation: designation.trim(),
        department: department.trim(),
        campus: campus.trim(),
        joinDate: new Date().toISOString().slice(0, 10),
        employmentType: 'Full-time',
        basicSalary: Number(basicSalary) || 20000,
        allowances: Number(allowances) || 3000,
        deductions: 0,
        status: 'Active',
        payrollStatus: 'Pending',
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setModalOpen(false);
    setName('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {erp.financialPeriodClosed && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3 flex items-center gap-2.5 text-[13px] text-[#92400E]">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Financial Period Lock is active. Salary voucher disbursement is paused until unlocked.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Active Faculty & Staff"
          value={erp.staff.length.toString()}
          trend="Verified personnel records"
        />
        <StatCard
          title="Monthly Payroll Total"
          value={formatBDT(totalNet)}
          trend="Basic + Allowances - Deductions"
          tone="success"
        />
        <StatCard
          title="Pending Disbursement"
          value={erp.staff.filter((s) => s.payrollStatus === 'Pending').length.toString()}
          trend="Disbursement posts SV voucher directly"
          tone={erp.staff.some((s) => s.payrollStatus === 'Pending') ? 'warning' : 'neutral'}
        />
      </div>

      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Faculty & Staff Directory & Payroll"
          subtitle="Manage Ustadhs, teachers, administrative personnel, and double-entry salary disbursement"
          action={
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {canDisburseFinance && (
                <select
                  aria-label="Payroll Payment Account"
                  value={salaryPaymentMode}
                  onChange={(e) => setSalaryPaymentMode(e.target.value as PaymentMode)}
                  className={`${inputClassName} py-1.5 w-full sm:w-48`}
                >
                  <option value="Islami Bank">1102 — Islami Bank</option>
                  <option value="Cash">1101 — Cash Counter</option>
                  <option value="Al-Arafah Bank">1103 — Al-Arafah Bank</option>
                </select>
              )}
              {canEdit && (
                <PrimaryButton onClick={() => setModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-1.5 inline" />
                  Add Staff Member
                </PrimaryButton>
              )}
            </div>
          }
        />
        <div className="mt-4 sm:mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">Staff ID</th>
                <th className="py-2.5 pr-4 font-medium">Name</th>
                <th className="py-2.5 pr-4 font-medium">Designation</th>
                <th className="py-2.5 pr-4 font-medium">Department &amp; Campus</th>
                <th className="py-2.5 pr-4 font-medium text-right">Net Salary</th>
                <th className="py-2.5 pr-4 font-medium">Payroll</th>
                {(canEdit || canDisburseFinance) && (
                  <th className="py-2.5 font-medium text-right">Action</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {erp.staff.map((st) => {
                const net = st.basicSalary + st.allowances - st.deductions;
                const matchingVoucher = vouchers.find(
                  (v) =>
                    v.voucherType === 'SV' &&
                    v.status === 'Posted' &&
                    v.partyName.includes(st.id)
                );
                return (
                  <tr key={st.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                      {st.id}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-[#0F172A]">{st.name}</div>
                    </td>
                    <td className="py-3 pr-4 text-[#475569]">{st.designation}</td>
                    <td className="py-3 pr-4 text-[#64748B]">
                      {st.department} · {st.campus}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums font-semibold text-[#0F172A]">
                      {formatBDT(net)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusLabel status={st.payrollStatus} />
                    </td>
                    {(canEdit || canDisburseFinance) && (
                      <td className="py-3 text-right whitespace-nowrap space-x-2">
                        {st.payrollStatus === 'Pending' && canDisburseFinance && (
                          <button
                            type="button"
                            disabled={erp.financialPeriodClosed}
                            onClick={() => handleDisbursePayroll(st.id)}
                            className="text-[12.5px] font-medium text-[#14532D] hover:underline disabled:opacity-40 cursor-pointer"
                          >
                            Disburse &amp; Issue SV
                          </button>
                        )}
                        {st.payrollStatus === 'Paid' && matchingVoucher && (
                          <button
                            type="button"
                            onClick={() => setPrintVoucher(matchingVoucher)}
                            className="text-[12.5px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Print {matchingVoucher.voucherNo}
                          </button>
                        )}
                        {st.payrollStatus === 'Paid' && canRevertPayroll && (
                          <button
                            type="button"
                            onClick={() =>
                              toggleStaffPayrollStatus(st.id, {
                                actorName: currentUser.name,
                                actorRole: currentUser.role,
                              })
                            }
                            className="text-[12px] text-[#64748B] hover:text-[#0F172A] hover:underline cursor-pointer"
                          >
                            Revert
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>

      <VoucherPrintModal
        voucher={printVoucher}
        accounts={accounts}
        onClose={() => setPrintVoucher(null)}
      />

      <Modal open={modalOpen} title="Add Faculty / Staff Member" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAddStaff} className="space-y-4">
          <FormField label="Full Name" required>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Designation" required>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Department" required>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Campus">
              <input
                type="text"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Basic Salary (BDT)">
              <input
                type="number"
                min={0}
                value={basicSalary}
                onChange={(e) => setBasicSalary(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Allowances (BDT)">
              <input
                type="number"
                min={0}
                value={allowances}
                onChange={(e) => setAllowances(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Add Staff</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================================
   2. HOSTEL (DARUL IQAMAH) MANAGEMENT
   ============================================================================ */
export function HostelView({
  currentUser,
  calendarMode,
  onNavigate,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
  onNavigate?: (id: ModuleId) => void;
}) {
  const {
    state: erp,
    allocateHostelBed,
    vacateHostelBed,
    addHostelComplaint,
    resolveHostelComplaint,
  } = useErp();

  const [activeTab, setActiveTab] = useState('beds');
  const [allocModalBedId, setAllocModalBedId] = useState<string | null>(null);
  const [allocStudentId, setAllocStudentId] = useState(erp.students[0]?.id ?? '');
  const [allocMealPlan, setAllocMealPlan] = useState('Standard Sunnah Boarding (3 Meals)');
  const [allocError, setAllocError] = useState('');

  const [compModal, setCompModal] = useState(false);
  const [compRoom, setCompRoom] = useState('H-102');
  const [compCat, setCompCat] = useState<'Maintenance' | 'Dining' | 'Discipline' | 'Sanitation'>(
    'Maintenance'
  );
  const [compDesc, setCompDesc] = useState('');

  const residents = erp.students.filter((s) => s.hostelResident);
  const totalCapacity = erp.hostelRooms.reduce((s, r) => s + r.capacity, 0);
  const totalOccupied = erp.hostelRooms.reduce((s, r) => s + r.occupied, 0);

  const handleAllocate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocModalBedId) return;
    setAllocError('');
    const res = allocateHostelBed(allocModalBedId, allocStudentId, allocMealPlan, {
      actorName: currentUser.name,
      actorRole: currentUser.role,
    });
    if (!res.ok) {
      setAllocError(res.error ?? 'Allocation error');
      return;
    }
    setAllocModalBedId(null);
  };

  const handleAddComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compDesc.trim()) return;
    addHostelComplaint(
      {
        date: new Date().toISOString().slice(0, 10),
        roomNo: compRoom,
        reportedBy: currentUser.name,
        category: compCat,
        description: compDesc.trim(),
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setCompModal(false);
    setCompDesc('');
  };

  if (currentUser.portal === 'student') {
    return (
      <StudentHostelView
        currentUser={currentUser}
        calendarMode={calendarMode}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Hostel Blocks & Rooms"
          value={`${erp.hostelRooms.length} Rooms`}
          trend="Darul Iqamah A & Hifz Bhaban B"
        />
        <StatCard
          title="Bed Occupancy"
          value={`${totalOccupied} / ${totalCapacity}`}
          trend={`${Math.round((totalOccupied / Math.max(1, totalCapacity)) * 100)}% capacity utilized`}
          tone="success"
        />
        <StatCard
          title="Active Boarding Students"
          value={residents.length.toString()}
          trend="Synced with Student 360°"
        />
      </div>

      <Surface>
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-1">
          <SectionHeader
            title="Darul Iqamah — Hostel & Boarding Management"
            subtitle="Single-occupancy bed enforcement, room rosters, meal plans, and maintenance logs"
            action={
              activeTab === 'complaints' ? (
                <PrimaryButton onClick={() => setCompModal(true)}>
                  <Plus className="w-4 h-4 mr-1.5 inline" />
                  Log Maintenance / Complaint
                </PrimaryButton>
              ) : undefined
            }
          />
          <div className="mt-2">
            <TabBar
              tabs={[
                { id: 'beds', label: 'Bed Allocation', count: erp.hostelBeds.length },
                { id: 'rooms', label: 'Rooms & Monitors', count: erp.hostelRooms.length },
                {
                  id: 'complaints',
                  label: 'Maintenance & Complaints',
                  count: erp.hostelComplaints.filter((c) => c.status === 'Pending').length,
                },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === 'beds' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Bed ID</th>
                    <th className="py-2.5 pr-4 font-medium">Block &amp; Room</th>
                    <th className="py-2.5 pr-4 font-medium">Bed Label</th>
                    <th className="py-2.5 pr-4 font-medium">Assigned Resident</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {erp.hostelBeds.map((bed) => (
                    <tr key={bed.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                        {bed.id}
                      </td>
                      <td className="py-3 pr-4 text-[#0F172A]">
                        {bed.block} · Room {bed.roomNo}
                      </td>
                      <td className="py-3 pr-4 text-[#475569]">{bed.bedLabel}</td>
                      <td className="py-3 pr-4">
                        {bed.studentName ? (
                          <div>
                            <div className="font-medium text-[#0F172A]">{bed.studentName}</div>
                            <div className="text-[11px] font-mono-tabular text-[#64748B]">
                              {bed.studentId}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#64748B]">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusLabel status={bed.status} />
                      </td>
                      <td className="py-3 text-right">
                        {bed.status === 'Vacant' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setAllocError('');
                              setAllocModalBedId(bed.id);
                            }}
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Allocate Bed
                          </button>
                        ) : bed.status === 'Occupied' ? (
                          <button
                            type="button"
                            onClick={() =>
                              vacateHostelBed(bed.id, {
                                actorName: currentUser.name,
                                actorRole: currentUser.role,
                              })
                            }
                            className="text-[12px] font-medium text-[#991B1B] hover:underline cursor-pointer"
                          >
                            Vacate Bed
                          </button>
                        ) : (
                          <span className="text-[12px] text-[#64748B]">Maintenance</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'rooms' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Room #</th>
                    <th className="py-2.5 pr-4 font-medium">Hostel Block</th>
                    <th className="py-2.5 pr-4 font-medium">Floor</th>
                    <th className="py-2.5 pr-4 font-medium">Room Monitor (Nigran)</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Occupancy</th>
                    <th className="py-2.5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {erp.hostelRooms.map((room) => (
                    <tr key={room.roomNo} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                        {room.roomNo}
                      </td>
                      <td className="py-3 pr-4 text-[#0F172A]">{room.block}</td>
                      <td className="py-3 pr-4 text-[#64748B]">{room.floor}</td>
                      <td className="py-3 pr-4 text-[#475569]">{room.monitorName}</td>
                      <td className="py-3 pr-4 text-right tabular-nums font-medium text-[#14532D]">
                        {room.occupied} / {room.capacity}
                      </td>
                      <td className="py-3 text-right">
                        <StatusLabel status={room.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'complaints' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 pr-4 font-medium">Room</th>
                    <th className="py-2.5 pr-4 font-medium">Category</th>
                    <th className="py-2.5 pr-4 font-medium">Description</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {erp.hostelComplaints.map((cmp) => (
                    <tr key={cmp.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 tabular-nums text-[#64748B] whitespace-nowrap">
                        {formatPortalDate(cmp.date, calendarMode)}
                      </td>
                      <td className="py-3 pr-4 font-mono-tabular font-medium text-[#0F172A]">
                        {cmp.roomNo}
                      </td>
                      <td className="py-3 pr-4 text-[#475569]">{cmp.category}</td>
                      <td className="py-3 pr-4 text-[#0F172A]">{cmp.description}</td>
                      <td className="py-3 pr-4">
                        <StatusLabel status={cmp.status} />
                      </td>
                      <td className="py-3 text-right">
                        {cmp.status === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() =>
                              resolveHostelComplaint(cmp.id, {
                                actorName: currentUser.name,
                                actorRole: currentUser.role,
                              })
                            }
                            className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                          >
                            Mark Resolved
                          </button>
                        ) : (
                          <span className="text-[12px] text-[#64748B]">Resolved</span>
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

      {/* Allocate Bed Modal */}
      <Modal
        open={Boolean(allocModalBedId)}
        title={`Allocate Bed ${allocModalBedId ?? ''}`}
        subtitle="Synchronizes directly with Student 360° Hostel tab"
        onClose={() => setAllocModalBedId(null)}
      >
        <form onSubmit={handleAllocate} className="space-y-4">
          {allocError && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] text-[12.5px] text-[#991B1B] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{allocError}</span>
            </div>
          )}
          <FormField label="Select Student" required>
            <select
              value={allocStudentId}
              onChange={(e) => setAllocStudentId(e.target.value)}
              className={inputClassName}
            >
              {erp.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name} ({s.stream})
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Meal Plan" required>
            <select
              value={allocMealPlan}
              onChange={(e) => setAllocMealPlan(e.target.value)}
              className={inputClassName}
            >
              <option value="Standard Sunnah Boarding (3 Meals)">
                Standard Sunnah Boarding (3 Meals)
              </option>
              <option value="Lillah Full Boarding (Subsidized)">
                Lillah Full Boarding (Subsidized)
              </option>
            </select>
          </FormField>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setAllocModalBedId(null)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Confirm Allocation</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Add Hostel Complaint Modal */}
      <Modal
        open={compModal}
        title="Log Hostel Maintenance / Issue"
        onClose={() => setCompModal(false)}
      >
        <form onSubmit={handleAddComplaint} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Room #" required>
              <select
                value={compRoom}
                onChange={(e) => setCompRoom(e.target.value)}
                className={inputClassName}
              >
                {erp.hostelRooms.map((r) => (
                  <option key={r.roomNo} value={r.roomNo}>
                    {r.roomNo} ({r.block})
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Category" required>
              <select
                value={compCat}
                onChange={(e) =>
                  setCompCat(
                    e.target.value as 'Maintenance' | 'Dining' | 'Discipline' | 'Sanitation'
                  )
                }
                className={inputClassName}
              >
                <option value="Maintenance">Maintenance</option>
                <option value="Dining">Dining</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Discipline">Discipline</option>
              </select>
            </FormField>
          </div>
          <FormField label="Issue Description" required>
            <textarea
              required
              rows={3}
              value={compDesc}
              onChange={(e) => setCompDesc(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setCompModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Submit Log</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================================
   3. INVENTORY & PROCUREMENT
   ============================================================================ */
export function InventoryView({ currentUser }: { currentUser: PortalUserSession }) {
  const { state: erp, adjustInventoryQty, addPurchaseRequest, advancePurchaseRequest } = useErp();
  const { accounts, vouchers, fundSummaries, createVoucher } = useAccounting();
  const canManageInventory = hasPermission(currentUser.role, 'inventory', 'CREATE');
  const canApprovePurchase = hasPermission(currentUser.role, 'inventory', 'APPROVE');
  const canCreateFinance = hasPermission(currentUser.role, 'finance', 'CREATE');

  const [activeTab, setActiveTab] = useState('stock');
  const [prModal, setPrModal] = useState(false);
  const [pvTargetPr, setPvTargetPr] = useState<PurchaseRequest | null>(null);
  const [printVoucher, setPrintVoucher] = useState<AccountingVoucher | null>(null);

  const [prSku, setPrSku] = useState(erp.inventory[0]?.sku ?? '');
  const [prQty, setPrQty] = useState('25');
  const [prCost, setPrCost] = useState('12500');
  const [prSupplier, setPrSupplier] = useState('Maktabatul Ashrafia, Dhaka');

  const handleCreatePr = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = erp.inventory.find((i) => i.sku === prSku);
    addPurchaseRequest(
      {
        date: new Date().toISOString().slice(0, 10),
        itemName: matched?.name ?? 'Institutional Supply',
        sku: matched?.sku,
        quantity: Math.max(1, Number(prQty) || 1),
        estimatedCost: Number(prCost) || 0,
        supplier: prSupplier.trim(),
        requestedBy: currentUser.name,
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    setPrModal(false);
    setActiveTab('procurement');
  };

  return (
    <Surface>
      <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-1">
        <SectionHeader
          title="Institutional Inventory & Procurement"
          subtitle="Track Kitab stock, hostel kitchen provisions, classroom assets, and purchase approvals"
          action={
            canManageInventory ? (
              <PrimaryButton onClick={() => setPrModal(true)}>
                <Plus className="w-4 h-4 mr-1.5 inline" />
                New Purchase Request
              </PrimaryButton>
            ) : undefined
          }
        />
        <div className="mt-2">
          <TabBar
            tabs={[
              { id: 'stock', label: 'Stock Register', count: erp.inventory.length },
              {
                id: 'procurement',
                label: 'Purchase Requests',
                count: erp.purchaseRequests.filter((p) => p.status !== 'Received').length,
              },
            ]}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {activeTab === 'stock' && (
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2.5 pr-4 font-medium">SKU</th>
                  <th className="py-2.5 pr-4 font-medium">Item Name</th>
                  <th className="py-2.5 pr-4 font-medium">Category</th>
                  <th className="py-2.5 pr-4 font-medium">Storage Location</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Quantity</th>
                  <th className="py-2.5 pr-4 font-medium">Stock Status</th>
                  {canManageInventory && <th className="py-2.5 font-medium text-right">Adjust</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {erp.inventory.map((item) => (
                  <tr key={item.sku} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-mono-tabular text-[12px] font-medium text-[#0F172A]">
                      {item.sku}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#0F172A]">{item.name}</td>
                    <td className="py-3 pr-4 text-[#475569]">{item.category}</td>
                    <td className="py-3 pr-4 text-[#64748B]">{item.location}</td>
                    <td className="py-3 pr-4 text-right tabular-nums font-medium text-[#0F172A]">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusLabel
                        status={item.quantity <= item.reorderLevel ? 'Low Stock' : 'In Stock'}
                      />
                    </td>
                    {canManageInventory && (
                      <td className="py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() =>
                            adjustInventoryQty(item.sku, -1, {
                              actorName: currentUser.name,
                              actorRole: currentUser.role,
                            })
                          }
                          className="px-2 py-0.5 text-[12px] border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] cursor-pointer"
                        >
                          -1
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            adjustInventoryQty(item.sku, 5, {
                              actorName: currentUser.name,
                              actorRole: currentUser.role,
                            })
                          }
                          className="px-2 py-0.5 text-[12px] border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] cursor-pointer"
                        >
                          +5
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'procurement' && (
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <th className="py-2.5 pr-4 font-medium">PR ID</th>
                  <th className="py-2.5 pr-4 font-medium">Item &amp; Supplier</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Qty</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Est. Cost</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {erp.purchaseRequests.map((pr) => {
                  const linkedPv = vouchers.find(
                    (v) =>
                      v.voucherType === 'PV' &&
                      v.status !== 'Cancelled' &&
                      v.referenceId === pr.id
                  );
                  return (
                    <tr key={pr.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-mono-tabular text-[12px] text-[#0F172A]">
                        {pr.id}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#0F172A]">{pr.itemName}</div>
                        <div className="text-[11.5px] text-[#64748B]">
                          {pr.supplier} · Requested by {pr.requestedBy}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums">{pr.quantity}</td>
                      <td className="py-3 pr-4 text-right tabular-nums font-medium">
                        {formatBDT(pr.estimatedCost)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusLabel status={pr.status} />
                      </td>
                      <td className="py-3 text-right whitespace-nowrap space-x-2">
                        {pr.status === 'Pending' && (
                          canApprovePurchase ? (
                            <button
                              type="button"
                              onClick={() =>
                                advancePurchaseRequest(pr.id, 'Approved', {
                                  actorName: currentUser.name,
                                  actorRole: currentUser.role,
                                })
                              }
                              className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                            >
                              Approve Purchase
                            </button>
                          ) : (
                            <span className="text-[12px] text-[#64748B]">Awaiting Approval</span>
                          )
                        )}
                        {pr.status === 'Approved' && (
                          canManageInventory ? (
                            <button
                              type="button"
                              onClick={() =>
                                advancePurchaseRequest(pr.id, 'Received', {
                                  actorName: currentUser.name,
                                  actorRole: currentUser.role,
                                })
                              }
                              className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                            >
                              Receive Stock
                            </button>
                          ) : (
                            <span className="text-[12px] text-[#14532D]">Approved · Awaiting Receipt</span>
                          )
                        )}
                        {pr.status === 'Received' && (
                          <span className="text-[12px] text-[#64748B]">Stock Added</span>
                        )}
                        {(pr.status === 'Approved' || pr.status === 'Received') &&
                          canCreateFinance &&
                          (linkedPv ? (
                            <button
                              type="button"
                              onClick={() => setPrintVoucher(linkedPv)}
                              className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                            >
                              Print {linkedPv.voucherNo}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={erp.financialPeriodClosed}
                              onClick={() => setPvTargetPr(pr)}
                              className="text-[12px] font-medium text-[#14532D] hover:underline disabled:opacity-40 cursor-pointer"
                            >
                              Post Expense (PV)
                            </button>
                          ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pvTargetPr && (
        <VoucherFormModal
          key={`pr-pv-${pvTargetPr.id}`}
          open={true}
          initialType="PV"
          initialPartyName={pvTargetPr.supplier}
          initialAmount={String(pvTargetPr.estimatedCost)}
          initialReferenceId={pvTargetPr.id}
          initialNarration={`Procurement payment for ${pvTargetPr.itemName} (${pvTargetPr.quantity} units)`}
          preparedBy={currentUser.name}
          isPeriodLocked={erp.financialPeriodClosed}
          accounts={accounts}
          fundSummaries={fundSummaries}
          onClose={() => setPvTargetPr(null)}
          onCreateVoucher={createVoucher}
          onOpenPrint={(created) => setPrintVoucher(created)}
        />
      )}

      <VoucherPrintModal
        voucher={printVoucher}
        accounts={accounts}
        onClose={() => setPrintVoucher(null)}
      />

      <Modal open={prModal} title="Create Purchase Request" onClose={() => setPrModal(false)}>
        <form onSubmit={handleCreatePr} className="space-y-4">
          <FormField label="Inventory Item" required>
            <select
              value={prSku}
              onChange={(e) => setPrSku(e.target.value)}
              className={inputClassName}
            >
              {erp.inventory.map((i) => (
                <option key={i.sku} value={i.sku}>
                  {i.sku} — {i.name} ({i.quantity} {i.unit} in stock)
                </option>
              ))}
            </select>
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Quantity" required>
              <input
                type="number"
                min={1}
                required
                value={prQty}
                onChange={(e) => setPrQty(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Estimated Cost (BDT)" required>
              <input
                type="number"
                min={0}
                required
                value={prCost}
                onChange={(e) => setPrCost(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Vendor / Supplier" required>
            <input
              type="text"
              required
              value={prSupplier}
              onChange={(e) => setPrSupplier(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setPrModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Submit Request</PrimaryButton>
          </div>
        </form>
      </Modal>
    </Surface>
  );
}

/* ============================================================================
   4. INSTITUTIONAL REPORTS CENTER (LIVE ERP + ACCOUNTING EXPORTS)
   ============================================================================ */
export function ReportsView({ currentUser }: { currentUser: PortalUserSession }) {
  const { state: erp } = useErp();
  const { accounts, invoices, vouchers } = useAccounting();
  const [downloadedName, setDownloadedName] = useState('');

  const handleExport = (title: string, headers: string[], rows: (string | number)[][]) => {
    downloadCsv(`${title.toLowerCase().replace(/\s+/g, '_')}.csv`, headers, rows);
    setDownloadedName(title);
  };

  const canViewFinance = canAccessModule(currentUser.role, 'finance');
  const canViewStudents = canAccessModule(currentUser.role, 'students');
  const canViewAttendanceOrHifz =
    canViewStudents ||
    canAccessModule(currentUser.role, 'attendance') ||
    canAccessModule(currentUser.role, 'hifz');
  const canManageLibrary =
    canAccessModule(currentUser.role, 'library') &&
    hasPermission(currentUser.role, 'library', 'CREATE');

  const reports = [
    ...(canViewStudents
      ? [
          {
            title: 'Student Enrollment & Lifecycle Register',
            description: `Live export of all ${erp.students.length} student profiles, streams, guardians, and hostel flags.`,
            action: () =>
              handleExport(
                'Student Enrollment Register',
                ['ID', 'Name', 'Stream', 'Class', 'Campus', 'Guardian', 'Phone', 'Hostel', 'Status'],
                erp.students.map((s) => [
                  s.id,
                  s.name,
                  s.stream,
                  s.classLevel,
                  s.campus,
                  s.guardianName,
                  s.guardianPhone,
                  s.hostelResident ? 'Resident' : 'Non-Resident',
                  s.status,
                ])
              ),
          },
        ]
      : []),
    ...(canViewFinance
      ? [
          {
            title: 'Live Fee Receivable & Aging Summary',
            description: `Generated directly from ${invoices.length} double-entry student fee invoices.`,
            action: () =>
              handleExport(
                'Fee Receivable Summary',
                ['Invoice No', 'Student ID', 'Student Name', 'Stream', 'Total BDT', 'Paid BDT', 'Due BDT', 'Status'],
                invoices.map((inv) => [
                  inv.invoiceNo,
                  inv.studentId,
                  inv.studentName,
                  inv.stream,
                  inv.amount,
                  inv.paid,
                  Math.max(0, inv.amount - inv.paid),
                  inv.status,
                ])
              ),
          },
        ]
      : []),
    ...(canViewAttendanceOrHifz
      ? [
          {
            title: 'Attendance & Hifz Memorization Summary',
            description: 'Combined attendance percentages and Hifz Para progress per enrolled student.',
            action: () =>
              handleExport(
                'Attendance and Hifz Report',
                ['ID', 'Name', 'Stream', 'Attendance (%)', 'Hifz Progress'],
                erp.students.map((s) => [
                  s.id,
                  s.name,
                  s.stream,
                  s.attendanceRate,
                  s.hifzParaProgress || 'N/A',
                ])
              ),
          },
        ]
      : []),
    ...(canViewFinance
      ? [
          {
            title: 'Institutional Trial Balance (Live Chart of Accounts)',
            description: `Real-time balances across ${accounts.length} ledger accounts and ${vouchers.length} vouchers.`,
            action: () =>
              handleExport(
                'Live Trial Balance',
                ['Code', 'Account Name', 'Type', 'Group', 'Current Balance BDT'],
                accounts.map((a) => [a.code, a.name, a.type, a.parentGroup, a.balance])
              ),
          },
        ]
      : []),
    ...(canManageLibrary
      ? [
          {
            title: 'Library Issue & Overdue Register',
            description: 'Active and historical book loans with overdue fine amounts.',
            action: () =>
              handleExport(
                'Library Register',
                ['Issue ID', 'Book', 'Student ID', 'Student', 'Due Date', 'Status', 'Fine BDT'],
                erp.libraryIssues.map((i) => [
                  i.id,
                  i.bookTitle,
                  i.studentId,
                  i.studentName,
                  i.dueDate,
                  i.status,
                  i.fineAmount,
                ])
              ),
          },
        ]
      : []),
  ];

  return (
    <Surface className="p-4 sm:p-6">
      <SectionHeader
        title="Institutional Reports Center"
        subtitle={`Export authorized live CSV registers · Requested by ${currentUser.name}`}
      />
      {downloadedName && (
        <div className="mt-4 px-4 py-2.5 bg-[#ECFDF5] border border-[#A7F3D0] rounded-[6px] text-[12.5px] text-[#14532D] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Generated and downloaded live CSV for <strong>{downloadedName}</strong>.
          </span>
        </div>
      )}
      <div className="mt-5 divide-y divide-[#E2E8F0]">
        {reports.map((rep) => (
          <div
            key={rep.title}
            className="py-4 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="max-w-2xl">
              <h3 className="text-[14px] font-semibold text-[#0F172A]">{rep.title}</h3>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">{rep.description}</p>
            </div>
            <SecondaryButton onClick={rep.action}>
              <Download className="w-3.5 h-3.5 mr-1.5 inline" />
              Export CSV
            </SecondaryButton>
          </div>
        ))}
      </div>
    </Surface>
  );
}

/* ============================================================================
   5. INSTITUTIONAL NOTICES
   ============================================================================ */
export function NoticesView({
  currentUser,
  calendarMode,
}: {
  currentUser: PortalUserSession;
  calendarMode: CalendarMode;
}) {
  const { state: erp, addNotice } = useErp();
  const { addNotice: addPublicNotice } = useCmsData();
  const isStudentPortal = currentUser.portal === 'student';
  const activeStudent = isStudentPortal
    ? resolveActiveStudent(erp.students, currentUser)
    : undefined;
  const canPublish = hasPermission(currentUser.role, 'notices', 'CREATE') && !isStudentPortal && currentUser.portal !== 'guardian';

  const [audienceFilter, setAudienceFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [titleEnglish, setTitleEnglish] = useState('');
  const [audience, setAudience] = useState<NoticeItem['audience']>('All');
  const [description, setDescription] = useState('');
  const [syncToPublic, setSyncToPublic] = useState(true);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const noticeId = `NTC-2026-${15 + erp.notices.length}`;
    const today = new Date().toISOString().slice(0, 10);
    addNotice(
      {
        id: noticeId,
        title: title.trim(),
        titleEnglish: titleEnglish.trim() || 'Institutional Circular',
        date: today,
        audience,
        description: description.trim(),
        publishedBy: currentUser.name,
        status: 'Active',
      },
      { actorName: currentUser.name, actorRole: currentUser.role }
    );
    if (syncToPublic) {
      addPublicNotice({
        id: noticeId,
        title: title.trim(),
        titleEnglish: titleEnglish.trim() || 'Institutional Circular',
        date: today,
        category: audience === 'Students & Guardians' ? 'Academic' : 'General',
        audience,
        description: description.trim(),
        status: 'Published',
      });
    }
    setModalOpen(false);
    setTitle('');
    setTitleEnglish('');
    setDescription('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Institutional Notice Board"
          subtitle="Official Bengali, Arabic, and English announcements for students, guardians, and faculty"
          action={
            canPublish ? (
              <PrimaryButton onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4 mr-1.5 inline" />
                Publish Notice
              </PrimaryButton>
            ) : undefined
          }
        />

        <div className="mt-4 flex items-center gap-3">
          <select
            aria-label="Filter notices by audience"
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value)}
            className={`${inputClassName} w-full sm:max-w-[220px]`}
          >
            <option value="All">All Audiences</option>
            <option value="Students & Guardians">Students &amp; Guardians</option>
            {!isStudentPortal && <option value="Teachers">Teachers</option>}
            {(!isStudentPortal || Boolean(activeStudent?.hostelResident)) && (
              <option value="Hostel Residents">Hostel Residents</option>
            )}
          </select>
        </div>

        <div className="mt-5 divide-y divide-[#E2E8F0]">
          {erp.notices
            .filter((n) => {
              if (isStudentPortal) {
                if (n.status !== 'Active') return false;
                const allowedForResident =
                  Boolean(activeStudent?.hostelResident) &&
                  n.audience === 'Hostel Residents';
                const allowedAudience =
                  n.audience === 'All' ||
                  n.audience === 'Students & Guardians' ||
                  allowedForResident;
                if (!allowedAudience) return false;
              }
              return audienceFilter === 'All' || n.audience === audienceFilter;
            })
            .map((notice) => (
              <article key={notice.id} className="py-5 first:pt-2 last:pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12px] text-[#64748B]">
                    <span className="font-mono-tabular font-medium text-[#14532D]">{notice.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{notice.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatPortalDate(notice.date, calendarMode)}
                    </span>
                  </div>
                  <StatusLabel status={notice.status} />
                </div>
                <h3 className="text-[16px] font-semibold text-[#0F172A] font-bengali mt-2">
                  {notice.title}
                </h3>
                <div className="text-[12.5px] text-[#64748B] mt-0.5">{notice.titleEnglish}</div>
                <p className="text-[13.5px] text-[#334155] font-bengali mt-2 leading-relaxed max-w-4xl">
                  {notice.description}
                </p>
                <div className="text-[11.5px] text-[#64748B] mt-2">
                  Issued by {notice.publishedBy}
                </div>
              </article>
            ))}
        </div>
      </Surface>

      <Modal
        open={modalOpen}
        title="Publish Institutional Notice"
        subtitle="Supports Bengali, Arabic, and English announcements"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <FormField label="Notice Headline (Bengali / Arabic / English)" required>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="আগামী ১৫ ডিসেম্বর থেকে বার্ষিক পরীক্ষা শুরু হবে।"
              className={`${inputClassName} font-bengali`}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="English Reference Title">
              <input
                type="text"
                value={titleEnglish}
                onChange={(e) => setTitleEnglish(e.target.value)}
                placeholder="Annual Examination Circular"
                className={inputClassName}
              />
            </FormField>
            <FormField label="Target Audience">
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as NoticeItem['audience'])}
                className={inputClassName}
              >
                <option value="All">All</option>
                <option value="Students & Guardians">Students &amp; Guardians</option>
                <option value="Teachers">Teachers</option>
                <option value="Hostel Residents">Hostel Residents</option>
              </select>
            </FormField>
          </div>
          <FormField label="Notice Description" required>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="সকল শিক্ষার্থীকে নির্ধারিত সময়ে উপস্থিত থাকার নির্দেশ দেওয়া হলো।"
              className={`${inputClassName} font-bengali`}
            />
          </FormField>
          <label className="flex items-center gap-2.5 text-[13px] text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={syncToPublic}
              onChange={(e) => setSyncToPublic(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#14532D] focus:ring-[#14532D]"
            />
            <span>Also publish to Public Website Notice Board (/resources &amp; Home)</span>
          </label>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Publish Notice</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================================
   6. SYSTEM SETTINGS, RBAC MATRIX, FINANCIAL LOCK & AUDIT TRAIL
   ============================================================================ */
export function SettingsView({
  academicYear,
  currentUser,
  onSwitchUser,
}: {
  academicYear: string;
  currentUser: PortalUserSession;
  onSwitchUser: (user: PortalUserSession) => void;
}) {
  const { state: erp, toggleFinancialPeriodLock, resetErpDefaults } = useErp();
  const { data: cmsData, updateContactInfo } = useCmsData();

  const [activeTab, setActiveTab] = useState('institution');
  const [institutionName, setInstitutionName] = useState(cmsData.contactInfo.institutionName);
  const [arabicName, setArabicName] = useState('معهد الشيخ إدريس الإسلامي');
  const [phone, setPhone] = useState(cmsData.contactInfo.phone);
  const [email, setEmail] = useState(cmsData.contactInfo.email);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateContactInfo({
      institutionName: institutionName.trim() || 'Mahadush Shaikh Idris Al-Islami',
      phone: phone.trim(),
      email: email.trim(),
    });
    setSaved(true);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Surface>
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-1">
          <SectionHeader
            title="System Settings, RBAC Governance & Audit Trail"
            subtitle="Institutional configuration, 14-role permissions matrix, financial period lock, and immutable audit log"
          />
          <div className="mt-2">
            <TabBar
              tabs={[
                { id: 'institution', label: 'Institution Profile' },
                { id: 'rbac', label: 'Users & RBAC Matrix', count: ROLE_PERMISSION_SUMMARY.length },
                { id: 'governance', label: 'Financial Lock & Backup' },
                { id: 'audit', label: 'Immutable Audit Trail', count: erp.auditLogs.length },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === 'institution' && (
            <form onSubmit={handleSave} className="max-w-3xl space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Institution Name (English)">
                  <input
                    type="text"
                    value={institutionName}
                    onChange={(e) => {
                      setInstitutionName(e.target.value);
                      setSaved(false);
                    }}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Institution Name (Arabic)">
                  <input
                    type="text"
                    dir="rtl"
                    value={arabicName}
                    onChange={(e) => {
                      setArabicName(e.target.value);
                      setSaved(false);
                    }}
                    className={`${inputClassName} font-arabic`}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Official Phone">
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setSaved(false);
                    }}
                    className={inputClassName}
                  />
                </FormField>
                <FormField label="Official Email">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSaved(false);
                    }}
                    className={inputClassName}
                  />
                </FormField>
              </div>

              <div className="p-4 border border-[#E2E8F0] rounded-[6px] bg-[#F8FAFC] text-[13px] text-[#475569]">
                Active Academic Session: <strong className="text-[#0F172A]">{academicYear}</strong> ·
                Registered Campuses: Main Campus (Uttara), Banani Branch, Girls Wing (Mirpur).
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                {saved ? (
                  <span className="text-[12.5px] font-medium text-[#14532D]">
                    Institutional configuration saved &amp; synced with Public Website.
                  </span>
                ) : (
                  <span />
                )}
                <PrimaryButton type="submit">Save Configuration</PrimaryButton>
              </div>
            </form>
          )}

          {activeTab === 'rbac' && (
            <div className="space-y-6">
              {currentUser.role === 'Super Admin' && (
                <div>
                  <h3 className="text-[14px] font-semibold text-[#0F172A]">
                    Quick Portal &amp; Role Impersonation (Demo Governance)
                  </h3>
                  <p className="text-[12.5px] text-[#64748B] mt-0.5">
                    Switch active session to inspect RBAC sidebar scoping across Admin, Teacher, Student, and Guardian portals.
                  </p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {PORTAL_DEMO_USERS.map((u) => {
                      const active = u.userId === currentUser.userId;
                      return (
                        <button
                          key={u.userId}
                          type="button"
                          onClick={() => onSwitchUser(u)}
                          className={`text-left p-3.5 rounded-[8px] border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#14532D] bg-[#F2F7F4]'
                              : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#14532D]">
                              {u.portal}
                            </span>
                            {active && (
                              <span className="text-[11px] font-medium text-[#14532D]">Active</span>
                            )}
                          </div>
                          <div className="text-[13px] font-semibold text-[#0F172A] mt-1">
                            {u.name}
                          </div>
                          <div className="text-[11.5px] text-[#64748B]">{u.role}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <th className="py-2.5 pr-4 font-medium">Role</th>
                      <th className="py-2.5 pr-4 font-medium">Portal</th>
                      <th className="py-2.5 pr-4 font-medium">Granted Permissions</th>
                      <th className="py-2.5 font-medium">Governance Scope</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                    {ROLE_PERMISSION_SUMMARY.map((item) => (
                      <tr key={item.role} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-4 font-medium text-[#0F172A] whitespace-nowrap">
                          {item.role}
                        </td>
                        <td className="py-3 pr-4 uppercase text-[11.5px] font-semibold text-[#14532D]">
                          {item.portal}
                        </td>
                        <td className="py-3 pr-4 font-mono-tabular text-[11.5px] text-[#475569]">
                          {item.permissions.join(' · ')}
                        </td>
                        <td className="py-3 text-[#475569]">{item.scopeNote}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'governance' && (
            <div className="space-y-4 sm:space-y-5 max-w-3xl">
              <div className="p-4 sm:p-5 border border-[#E2E8F0] rounded-[8px] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#14532D]" />
                    <h3 className="text-[14px] font-semibold text-[#0F172A]">
                      Financial Period Closing Lock (FY 2025–2026)
                    </h3>
                  </div>
                  <p className="text-[12.5px] text-[#64748B] mt-1">
                    When locked, retrospective voucher edits and unapproved backdated postings are restricted for audit integrity.
                  </p>
                </div>
                <SecondaryButton
                  onClick={() =>
                    toggleFinancialPeriodLock({
                      actorName: currentUser.name,
                      actorRole: currentUser.role,
                    })
                  }
                >
                  {erp.financialPeriodClosed ? (
                    <>
                      <Unlock className="w-4 h-4 mr-1.5 inline" />
                      Reopen Period
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-1.5 inline" />
                      Lock Fiscal Period
                    </>
                  )}
                </SecondaryButton>
              </div>

              {currentUser.role === 'Super Admin' && (
                <div className="p-4 sm:p-5 border border-[#E2E8F0] rounded-[8px] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#0F172A]">
                      Reset ERP Operational Store to Seed Baseline
                    </h3>
                    <p className="text-[12.5px] text-[#64748B] mt-1">
                      Restores default students, guardians, routines, hostel beds, library books, and audit logs.
                    </p>
                  </div>
                  <SecondaryButton onClick={resetErpDefaults}>
                    <RotateCcw className="w-4 h-4 mr-1.5 inline" />
                    Restore Baseline
                  </SecondaryButton>
                </div>
              )}
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                    <th className="py-2.5 pr-4 font-medium">Timestamp</th>
                    <th className="py-2.5 pr-4 font-medium">Actor &amp; Role</th>
                    <th className="py-2.5 pr-4 font-medium">Module</th>
                    <th className="py-2.5 pr-4 font-medium">Action</th>
                    <th className="py-2.5 pr-4 font-medium">Record ID</th>
                    <th className="py-2.5 font-medium">Change Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[12.5px]">
                  {erp.auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-2.5 pr-4 font-mono-tabular text-[#64748B] whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-2.5 pr-4">
                        <div className="font-medium text-[#0F172A]">{log.actorName}</div>
                        <div className="text-[11px] text-[#64748B]">{log.actorRole}</div>
                      </td>
                      <td className="py-2.5 pr-4 uppercase text-[11px] font-semibold text-[#475569]">
                        {log.module}
                      </td>
                      <td className="py-2.5 pr-4">
                        <StatusLabel status={log.action} />
                      </td>
                      <td className="py-2.5 pr-4 font-mono-tabular text-[#0F172A]">
                        {log.recordId}
                      </td>
                      <td className="py-2.5 text-[#334155]">
                        {log.previousValue && (
                          <span className="text-[#64748B] mr-1">
                            [{log.previousValue} →]
                          </span>
                        )}
                        {log.newValue}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Surface>
    </div>
  );
}
