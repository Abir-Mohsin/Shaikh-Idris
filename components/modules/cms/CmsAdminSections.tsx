'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { CmsAuditEntry, CmsSiteData } from '@/lib/cms-types';
import { FormField, PrimaryButton, SecondaryButton, inputClassName } from '@/components/ui/Primitives';
import { ConfirmDialogState, FeedbackState, FilterToolbar } from './cms-ui';

/* --------------------------------------------------------------------------
   10. Identity & Contact Settings Section
   -------------------------------------------------------------------------- */
export function IdentityContactSection({
  data,
  onSave,
  onNotify,
}: {
  data: CmsSiteData;
  onSave: (payload: {
    about: Partial<CmsSiteData['about']>;
    contactInfo: Partial<CmsSiteData['contactInfo']>;
  }) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const [instName, setInstName] = useState(data.contactInfo.institutionName);
  const [instTagline, setInstTagline] = useState(data.contactInfo.tagline);
  const [overview, setOverview] = useState(data.about.overview);
  const [history, setHistory] = useState(data.about.history);
  const [philosophy, setPhilosophy] = useState(data.about.philosophy);
  const [mission, setMission] = useState(data.about.mission);
  const [vision, setVision] = useState(data.about.vision);
  const [whyChoose, setWhyChoose] = useState(data.about.whyChoose);

  const [address, setAddress] = useState(data.contactInfo.mainAddress);
  const [phone, setPhone] = useState(data.contactInfo.phone);
  const [email, setEmail] = useState(data.contactInfo.email);
  const [officeHours, setOfficeHours] = useState(data.contactInfo.officeHours);
  const [facebook, setFacebook] = useState(data.contactInfo.socialLinks.facebook);
  const [youtube, setYoutube] = useState(data.contactInfo.socialLinks.youtube);
  const [linkedin, setLinkedin] = useState(data.contactInfo.socialLinks.linkedin);
  const [campuses, setCampuses] = useState(data.contactInfo.campuses);

  const [showNarrative, setShowNarrative] = useState(false);
  const [showWhyChoose, setShowWhyChoose] = useState(false);
  const [showCampuses, setShowCampuses] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      about: {
        overview,
        history,
        philosophy,
        mission,
        vision,
        whyChoose: whyChoose.filter((c) => c.title.trim()),
      },
      contactInfo: {
        institutionName: instName,
        tagline: instTagline,
        mainAddress: address,
        phone,
        email,
        officeHours,
        campuses: campuses.filter((c) => c.name.trim()),
        socialLinks: {
          facebook: facebook.trim(),
          youtube: youtube.trim(),
          linkedin: linkedin.trim(),
        },
      },
    });
    onNotify({
      type: 'success',
      message: 'Public website identity, narrative, campuses, and contact details updated.',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Identity &amp; Contact</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Core branding, contact directory, campus branches, social links, and institutional narrative.
          </p>
        </div>
        <PrimaryButton type="submit">Save Changes</PrimaryButton>
      </div>

      <div className="border border-[#E2E8F0] rounded-md p-5 space-y-4">
        <div className="text-[13px] font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
          Institutional Branding
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Institution Name">
            <input
              type="text"
              value={instName}
              onChange={(e) => setInstName(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <FormField label="Tagline">
            <input
              type="text"
              value={instTagline}
              onChange={(e) => setInstTagline(e.target.value)}
              className={inputClassName}
            />
          </FormField>
        </div>
      </div>

      <div className="border border-[#E2E8F0] rounded-md p-5 space-y-4">
        <div className="text-[13px] font-semibold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
          Contact Information &amp; Social Channels
        </div>
        <FormField label="Central Campus Address">
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Telephone">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <FormField label="Email">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClassName}
            />
          </FormField>
          <FormField label="Office Hours">
            <input
              type="text"
              value={officeHours}
              onChange={(e) => setOfficeHours(e.target.value)}
              className={inputClassName}
            />
          </FormField>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E2E8F0]">
          <FormField label="Facebook URL">
            <input
              type="url"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              placeholder="https://facebook.com/..."
              className={inputClassName}
            />
          </FormField>
          <FormField label="YouTube URL">
            <input
              type="url"
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              placeholder="https://youtube.com/..."
              className={inputClassName}
            />
          </FormField>
          <FormField label="LinkedIn URL">
            <input
              type="url"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="https://linkedin.com/..."
              className={inputClassName}
            />
          </FormField>
        </div>
      </div>

      {/* Collapsible About, History, Philosophy, Mission & Vision */}
      <div className="border border-[#E2E8F0] rounded-md p-5">
        <button
          type="button"
          onClick={() => setShowNarrative((prev) => !prev)}
          className="flex items-center justify-between w-full text-left cursor-pointer"
        >
          <div>
            <div className="text-[13px] font-semibold text-[#0F172A]">
              About, History, Philosophy, Mission &amp; Vision
            </div>
            <div className="text-[12px] text-[#64748B]">
              Long-form narrative statements shown on /about and /about/mission-vision.
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14532D]">
            {showNarrative ? (
              <>
                <span>Collapse</span>
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Edit Narrative</span>
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </span>
        </button>

        {showNarrative && (
          <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-4">
            <FormField label="Institutional Overview">
              <textarea
                rows={3}
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Institutional History & Heritage">
              <textarea
                rows={2}
                value={history}
                onChange={(e) => setHistory(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <FormField label="Educational Philosophy">
              <textarea
                rows={2}
                value={philosophy}
                onChange={(e) => setPhilosophy(e.target.value)}
                className={inputClassName}
              />
            </FormField>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Mission Statement">
                <textarea
                  rows={3}
                  value={mission}
                  onChange={(e) => setMission(e.target.value)}
                  className={inputClassName}
                />
              </FormField>
              <FormField label="Vision Statement">
                <textarea
                  rows={3}
                  value={vision}
                  onChange={(e) => setVision(e.target.value)}
                  className={inputClassName}
                />
              </FormField>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Why Choose Institutional Cards */}
      <div className="border border-[#E2E8F0] rounded-md p-5">
        <button
          type="button"
          onClick={() => setShowWhyChoose((prev) => !prev)}
          className="flex items-center justify-between w-full text-left cursor-pointer"
        >
          <div>
            <div className="text-[13px] font-semibold text-[#0F172A]">
              Why Choose Highlights ({whyChoose.length})
            </div>
            <div className="text-[12px] text-[#64748B]">
              Numbered feature cards displayed on the public Homepage.
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14532D]">
            {showWhyChoose ? (
              <>
                <span>Collapse</span>
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Edit Highlights</span>
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </span>
        </button>

        {showWhyChoose && (
          <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-3">
            {whyChoose.map((card, idx) => (
              <div
                key={card.id}
                className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#14532D] tabular-nums">
                    Highlight #{String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove highlight ${idx + 1}`}
                    onClick={() =>
                      setWhyChoose((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-[11.5px] text-[#991B1B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setWhyChoose((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                    );
                  }}
                  placeholder="Card title..."
                  className={inputClassName}
                />
                <textarea
                  rows={2}
                  value={card.description}
                  onChange={(e) => {
                    const val = e.target.value;
                    setWhyChoose((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, description: val } : item))
                    );
                  }}
                  placeholder="Concise description..."
                  className={inputClassName}
                />
              </div>
            ))}
            <SecondaryButton
              onClick={() =>
                setWhyChoose((prev) => [
                  ...prev,
                  {
                    id: `wc-${Date.now()}`,
                    title: 'New Institutional Strength',
                    description: 'Describe this educational pillar.',
                  },
                ])
              }
              className="inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Highlight Card</span>
            </SecondaryButton>
          </div>
        )}
      </div>

      {/* Collapsible Campus Branch Directory */}
      <div className="border border-[#E2E8F0] rounded-md p-5">
        <button
          type="button"
          onClick={() => setShowCampuses((prev) => !prev)}
          className="flex items-center justify-between w-full text-left cursor-pointer"
        >
          <div>
            <div className="text-[13px] font-semibold text-[#0F172A]">
              Campus Branch Directory ({campuses.length})
            </div>
            <div className="text-[12px] text-[#64748B]">
              Campuses displayed on Homepage, /contact, /contact/location, and admission forms.
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14532D]">
            {showCampuses ? (
              <>
                <span>Collapse</span>
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Edit Campuses</span>
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </span>
        </button>

        {showCampuses && (
          <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-4">
            {campuses.map((campus, idx) => (
              <div
                key={`${campus.name}-${idx}`}
                className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#14532D]">
                    Branch #{idx + 1}
                  </span>
                  {campuses.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setCampuses((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[11.5px] text-[#991B1B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField label="Campus Name">
                    <input
                      type="text"
                      value={campus.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCampuses((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, name: val } : c))
                        );
                      }}
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField label="Phone Number">
                    <input
                      type="text"
                      value={campus.phone}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCampuses((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, phone: val } : c))
                        );
                      }}
                      className={inputClassName}
                    />
                  </FormField>
                </div>
                <FormField label="Street Address">
                  <input
                    type="text"
                    value={campus.address}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCampuses((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, address: val } : c))
                      );
                    }}
                    className={inputClassName}
                  />
                </FormField>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FormField label="Office Hours">
                    <input
                      type="text"
                      value={campus.hours}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCampuses((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, hours: val } : c))
                        );
                      }}
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField label="Programs / Streams">
                    <input
                      type="text"
                      value={campus.streams}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCampuses((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, streams: val } : c))
                        );
                      }}
                      className={inputClassName}
                    />
                  </FormField>
                  <FormField label="Google Maps Query">
                    <input
                      type="text"
                      value={campus.mapQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCampuses((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, mapQuery: val } : c))
                        );
                      }}
                      className={inputClassName}
                    />
                  </FormField>
                </div>
              </div>
            ))}
            <SecondaryButton
              onClick={() =>
                setCampuses((prev) => [
                  ...prev,
                  {
                    name: 'New Campus Branch',
                    address: 'Dhaka, Bangladesh',
                    phone: '+880 1700-000000',
                    hours: 'Saturday – Thursday · 08:00 AM – 04:00 PM',
                    streams: 'Nazera, Hifz, Deeniyat',
                    mapQuery: 'Dhaka, Bangladesh',
                  },
                ])
              }
              className="inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Campus Branch</span>
            </SecondaryButton>
          </div>
        )}
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------------
   11. Backup & Reset Section
   -------------------------------------------------------------------------- */
export function BackupResetSection({
  data,
  onImportJson,
  onResetDefaults,
  onRequestConfirm,
  onNotify,
}: {
  data: CmsSiteData;
  onImportJson: (raw: string) => boolean;
  onResetDefaults: () => void;
  onRequestConfirm: (confirm: ConfirmDialogState) => void;
  onNotify: (fb: FeedbackState) => void;
}) {
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mahadush-shaikh-idris-cms-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify({ type: 'success', message: 'CMS snapshot exported as JSON.' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-[15px] font-semibold text-[#0F172A]">Backup &amp; Restore</h3>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">
          Export full website CMS configuration or restore from a saved JSON snapshot.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="border border-[#E2E8F0] rounded-md p-5 space-y-4">
          <div className="text-[13.5px] font-semibold text-[#0F172A]">Export &amp; Import</div>
          <p className="text-[12.5px] text-[#64748B]">
            Download all notices, slides, programs, results, and settings for safekeeping.
          </p>
          <SecondaryButton
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download JSON Snapshot</span>
          </SecondaryButton>

          <div className="pt-3 border-t border-[#E2E8F0]">
            <label className="block">
              <span className="block text-[12px] font-medium text-[#0F172A] mb-1.5">
                Restore from JSON File
              </span>
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const ok = onImportJson(String(reader.result ?? ''));
                    onNotify(
                      ok
                        ? { type: 'success', message: 'CMS backup imported successfully.' }
                        : { type: 'error', message: 'Invalid CMS JSON backup file.' }
                    );
                  };
                  reader.readAsText(file);
                }}
                className="block w-full text-[12px] text-[#475569] file:mr-3 file:py-1.5 file:px-3 file:rounded file:border file:border-[#E2E8F0] file:text-[12px] file:bg-white file:text-[#0F172A] cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="border border-[#FECACA] bg-[#FEF2F2]/40 rounded-md p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="text-[13.5px] font-semibold text-[#991B1B]">Reset CMS Content</div>
            <p className="text-[12.5px] text-[#64748B] leading-relaxed">
              Restore all public website notices, hero slides, programs, and settings back to institutional defaults.
            </p>
          </div>
          <div>
            <SecondaryButton
              onClick={() =>
                onRequestConfirm({
                  title: 'Reset All CMS Content?',
                  description:
                    'This will revert all website slides, notices, programs, downloads, and contact details back to defaults. Custom edits will be lost.',
                  confirmLabel: 'Reset to Defaults',
                  onConfirm: () => {
                    onResetDefaults();
                    onNotify({
                      type: 'success',
                      message: 'CMS content restored to institutional defaults.',
                    });
                  },
                })
              }
              className="inline-flex items-center gap-1.5 text-[#991B1B] border-[#FECACA] hover:bg-[#FEF2F2]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset to Defaults</span>
            </SecondaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   12. Audit Log Section
   -------------------------------------------------------------------------- */
export function AuditLogSection({ logs }: { logs: CmsAuditEntry[] }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.actor.toLowerCase().includes(q) ||
        l.section.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q)
    );
  }, [logs, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">CMS Audit Log</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Recent publishing and administrative activity across all website sections.
          </p>
        </div>
        <FilterToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Filter actor, module, or action..."
        />
      </div>

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
              <th className="py-2.5 px-4 font-medium">Timestamp</th>
              <th className="py-2.5 px-4 font-medium">Actor</th>
              <th className="py-2.5 px-4 font-medium">Section</th>
              <th className="py-2.5 px-4 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-[#64748B]">
                  No audit records match your search.
                </td>
              </tr>
            ) : (
              filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4 tabular-nums text-[12px] text-[#64748B] whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#0F172A]">{log.actor}</td>
                  <td className="py-3 px-4 text-[#14532D]">{log.section}</td>
                  <td className="py-3 px-4 text-[#475569]">{log.action}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
