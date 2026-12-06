'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useErp } from '@/lib/erp-store';
import { hasPermission, PortalUserSession } from '@/lib/rbac';
import {
  FormField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusLabel,
  Surface,
  inputClassName,
} from '@/components/ui/Primitives';

export function GuardiansView({
  currentUser,
  onSelectStudent,
}: {
  currentUser: PortalUserSession;
  onSelectStudent: (studentId: string) => void;
}) {
  const { state: erp, addGuardian } = useErp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Father');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nid, setNid] = useState('');
  const [occupation, setOccupation] = useState('');
  const [address, setAddress] = useState('');

  const canCreate = hasPermission(currentUser.role, 'guardians', 'CREATE');
  const actor = { actorName: currentUser.name, actorRole: currentUser.role };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return erp.guardians;
    return erp.guardians.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q) ||
        g.id.toLowerCase().includes(q) ||
        g.nameBengali.includes(search.trim())
    );
  }, [erp.guardians, search]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    addGuardian(
      {
        name: name.trim(),
        nameBengali: name.trim(),
        relation,
        phone: phone.trim(),
        email: email.trim() || 'guardian@mahadushshaikhidris.edu.bd',
        nidNumber: nid.trim() || 'Pending Verification',
        occupation: occupation.trim() || 'Guardian',
        address: address.trim() || 'Dhaka, Bangladesh',
        studentIds: [],
      },
      actor
    );
    setModalOpen(false);
    setName('');
    setPhone('');
    setEmail('');
    setNid('');
    setOccupation('');
    setAddress('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Surface className="p-4 sm:p-6">
        <SectionHeader
          title="Guardians & Family Directory"
          subtitle="Verified parent/guardian contacts linked 1-to-many with Student 360° profiles"
          action={
            canCreate && (
              <PrimaryButton onClick={() => setModalOpen(true)}>Add Guardian</PrimaryButton>
            )
          }
        />

        <div className="mt-4 relative max-w-md">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guardian name, phone, or ID..."
            className={`${inputClassName} pl-8`}
          />
        </div>

        <div className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">Guardian ID</th>
                <th className="py-2.5 pr-4 font-medium">Guardian Name</th>
                <th className="py-2.5 pr-4 font-medium">Contact &amp; NID</th>
                <th className="py-2.5 pr-4 font-medium">Linked Students</th>
                <th className="py-2.5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {filtered.map((g) => {
                const linkedStudents = erp.students.filter(
                  (s) => g.studentIds.includes(s.id) || s.guardianId === g.id
                );
                return (
                  <tr key={g.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 tabular-nums font-semibold text-[#14532D] whitespace-nowrap">
                      {g.id}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-[#0F172A]">{g.name}</div>
                      <div className="text-[11.5px] text-[#64748B]">
                        {g.relation} ({g.occupation})
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="tabular-nums text-[#0F172A]">{g.phone}</div>
                      <div className="text-[11px] text-[#64748B] tabular-nums">
                        {g.email} · NID: {g.nidNumber}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        {linkedStudents.length === 0 ? (
                          <span className="text-[12px] text-[#64748B]">No linked child</span>
                        ) : (
                          linkedStudents.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => onSelectStudent(st.id)}
                              className="text-[12px] font-medium text-[#14532D] hover:underline cursor-pointer"
                            >
                              {st.name} ({st.id})
                            </button>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <StatusLabel status="Verified" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>

      <Modal open={modalOpen} title="Register Guardian Profile" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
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
            <FormField label="Phone" required>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Relation">
              <select
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                className={inputClassName}
              >
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Brother">Brother</option>
                <option value="Legal Guardian">Legal Guardian</option>
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="NID Number">
              <input
                type="text"
                value={nid}
                onChange={(e) => setNid(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Occupation">
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Address">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputClassName}
              />
            </FormField>
          </div>
          <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Guardian</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
