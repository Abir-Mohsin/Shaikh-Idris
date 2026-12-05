'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Clock,
  Filter,
  TrendingUp,
} from 'lucide-react';
import {
  AdmissionWorkflowFilter,
  ClassAnalyticsRow,
  FunnelStageMetric,
} from '@/lib/admission-engine';
import { SectionHeader, Surface } from '@/components/ui/Primitives';

const STREAM_COLORS: Record<string, string> = {
  'Kitab / Qawmi': '#14532D',
  Hifz: '#1E40AF',
  'General Education': '#B89B5E',
  Deeniyat: '#0F766E',
  Nazera: '#7C3AED',
  'Arabic Language': '#92400E',
  'Other Programs': '#475569',
};

export function AdmissionAnalyticsCharts({
  classRows,
  streamRows,
  campusRows,
  trendRows,
  funnelStages,
  onDrillClass,
  onDrillStream,
  onDrillCampus,
  onDrillFunnelStage,
}: {
  classRows: ClassAnalyticsRow[];
  streamRows: { stream: string; count: number; percentage: number }[];
  campusRows: { campus: string; total: number; approved: number; enrolled: number; pending: number }[];
  trendRows: { date: string; count: number }[];
  funnelStages: FunnelStageMetric[];
  onDrillClass: (className: string, stream?: string, campus?: string) => void;
  onDrillStream: (stream: string) => void;
  onDrillCampus: (campus: string) => void;
  onDrillFunnelStage: (statusFilter: AdmissionWorkflowFilter) => void;
}) {
  const [hoveredStream, setHoveredStream] = useState<string | null>(null);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  const maxClassTotal = Math.max(1, ...classRows.map((c) => c.totalApplications));
  const maxCampusTotal = Math.max(1, ...campusRows.map((c) => c.total));
  const totalStreamCount = Math.max(
    1,
    streamRows.reduce((s, r) => s + r.count, 0)
  );

  // Build SVG Donut arcs
  const donutSegments = (() => {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    return streamRows.reduce<
      Array<{
        stream: string;
        count: number;
        percentage: number;
        color: string;
        dashArray: string;
        dashOffset: number;
        endOffset: number;
      }>
    >((acc, s) => {
      const startOffset = acc.length === 0 ? 0 : acc[acc.length - 1].endOffset;
      const frac = s.count / totalStreamCount;
      const len = frac * circumference;
      acc.push({
        ...s,
        color: STREAM_COLORS[s.stream] ?? '#64748B',
        dashArray: `${len} ${circumference - len}`,
        dashOffset: -startOffset,
        endOffset: startOffset + len,
      });
      return acc;
    }, []);
  })();

  // Build Trend Line points
  const trendChart = (() => {
    if (trendRows.length === 0) return null;
    const width = 560;
    const height = 170;
    const padX = 28;
    const padY = 20;
    const maxCount = Math.max(1, ...trendRows.map((t) => t.count));
    const stepX =
      trendRows.length > 1 ? (width - padX * 2) / (trendRows.length - 1) : 0;

    const points = trendRows.map((t, i) => {
      const x = trendRows.length === 1 ? width / 2 : padX + i * stepX;
      const y = height - padY - (t.count / maxCount) * (height - padY * 2);
      return { ...t, x, y };
    });

    const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
    return { width, height, points, polyline, maxCount };
  })();

  return (
    <div className="space-y-6">
      {/* Admission Funnel Analytics */}
      <Surface className="p-6">
        <SectionHeader
          title="Admission Funnel Analytics"
          subtitle="Tracks actual workflow events from submission through enrollment (Approval and Enrollment remain strictly separate)"
        />
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {funnelStages.map((stage, idx) => (
            <button
              key={stage.stageId}
              type="button"
              onClick={() => onDrillFunnelStage(stage.filterValue)}
              className="group text-left p-4 rounded-lg border border-[#E2E8F0] hover:border-[#14532D] bg-[#F8FAFC] hover:bg-white transition-all cursor-pointer relative"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#64748B] tabular-nums">
                  Stage 0{idx + 1}
                </span>
                {idx > 0 && (
                  <span className="text-[11px] font-semibold text-[#14532D] tabular-nums">
                    {stage.conversionFromPrev}% conv
                  </span>
                )}
              </div>
              <div className="mt-1.5 text-[13.5px] font-semibold text-[#0F172A] group-hover:text-[#14532D] transition-colors">
                {stage.label}
              </div>
              <div className="mt-2 text-[26px] font-semibold text-[#0F172A] tabular-nums leading-none">
                {stage.count}
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] space-y-1 text-[11.5px] text-[#64748B] tabular-nums">
                {idx > 0 && (
                  <div className="flex items-center justify-between">
                    <span>Drop-off:</span>
                    <span className="font-medium text-[#991B1B]">{stage.dropOffFromPrev}%</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    Avg time:
                  </span>
                  <span className="font-medium text-[#0F172A]">{stage.avgProcessingDays}d</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Pending action:</span>
                  <span className="font-semibold text-[#92400E]">{stage.pendingAtStage}</span>
                </div>
              </div>

              {idx < funnelStages.length - 1 && (
                <ArrowRight
                  aria-hidden="true"
                  className="hidden lg:block w-4 h-4 text-[#94A3B8] absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full"
                />
              )}
            </button>
          ))}
        </div>
      </Surface>

      {/* Class-wise Application Analytics Table */}
      <Surface className="p-6">
        <SectionHeader
          title="Class-wise Application & Seat Demand Report"
          subtitle="Click any class row to jump to its filtered applications; rows exceeding available seats are highlighted"
        />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
                <th className="py-2.5 pr-4 font-medium">Class / Marhala</th>
                <th className="py-2.5 pr-4 font-medium">Education Stream</th>
                <th className="py-2.5 pr-4 font-medium">Campus</th>
                <th className="py-2.5 pr-4 font-medium text-right">Total Apps</th>
                <th className="py-2.5 pr-4 font-medium text-right">Pending</th>
                <th className="py-2.5 pr-4 font-medium text-right">Approved</th>
                <th className="py-2.5 pr-4 font-medium text-right">Enrolled</th>
                <th className="py-2.5 pr-4 font-medium text-right">Available Seats</th>
                <th className="py-2.5 pr-4 font-medium text-right">Remaining</th>
                <th className="py-2.5 font-medium text-right">Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {classRows.map((row) => (
                <tr
                  key={row.key}
                  onClick={() => onDrillClass(row.className, row.stream, row.campus)}
                  className={`cursor-pointer transition-colors ${
                    row.overCapacity
                      ? 'bg-[#FEF2F2]/60 hover:bg-[#FEF2F2]'
                      : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[#0F172A] flex items-center gap-2">
                      <span>{row.className}</span>
                      {row.overCapacity && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#991B1B] bg-[#FEE2E2] rounded-[4px] whitespace-nowrap shrink-0">
                          <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                          High Demand
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-[#475569]">{row.stream}</td>
                  <td className="py-3 pr-4 text-[#475569]">{row.campus}</td>
                  <td className="py-3 pr-4 text-right font-semibold text-[#0F172A] tabular-nums">
                    {row.totalApplications}
                  </td>
                  <td className="py-3 pr-4 text-right text-[#92400E] tabular-nums">
                    {row.pendingCount}
                  </td>
                  <td className="py-3 pr-4 text-right text-[#1E40AF] tabular-nums">
                    {row.approvedTotalCount}
                  </td>
                  <td className="py-3 pr-4 text-right font-semibold text-[#14532D] tabular-nums">
                    {row.enrolledCount}
                  </td>
                  <td className="py-3 pr-4 text-right text-[#475569] tabular-nums">
                    {row.availableSeats}
                  </td>
                  <td
                    className={`py-3 pr-4 text-right font-semibold tabular-nums ${
                      row.remainingSeats === 0 ? 'text-[#991B1B]' : 'text-[#14532D]'
                    }`}
                  >
                    {row.remainingSeats}
                  </td>
                  <td className="py-3 text-right tabular-nums text-[#0F172A]">
                    {row.conversionRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Bar Chart - Applications by Class */}
        <Surface className="p-6">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-[15px] font-semibold text-[#0F172A] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                Applications by Class
              </h3>
              <p className="text-[12px] text-[#64748B]">Click a bar to filter table by class</p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {classRows.slice(0, 8).map((row) => {
              const pct = Math.round((row.totalApplications / maxClassTotal) * 100);
              return (
                <button
                  key={`bar-${row.key}`}
                  type="button"
                  onClick={() => onDrillClass(row.className)}
                  className="w-full text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className="font-medium text-[#0F172A] group-hover:text-[#14532D] truncate pr-3">
                      {row.className}
                    </span>
                    <span className="tabular-nums font-semibold text-[#0F172A] shrink-0">
                      {row.totalApplications} apps · {row.availableSeats} seats
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        row.overCapacity ? 'bg-[#991B1B]' : 'bg-[#14532D]'
                      }`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </Surface>

        {/* Chart 2: Stacked Bar Chart - Status Distribution by Class */}
        <Surface className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Status Distribution by Class
              </h3>
              <p className="text-[12px] text-[#64748B]">
                Stacked breakdown across workflow states
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#475569]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#D97706]" /> Pending
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" /> Verified
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#B89B5E]" /> Approved
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#14532D]" /> Enrolled
              </span>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {classRows.slice(0, 8).map((row) => {
              const denom = Math.max(1, row.totalApplications);
              const pPct = (row.pendingCount / denom) * 100;
              const vPct = (row.verifiedCount / denom) * 100;
              const aPct = (row.approvedNotEnrolledCount / denom) * 100;
              const ePct = (row.enrolledCount / denom) * 100;
              const wPct = ((row.waitlistedCount + row.rejectedCount) / denom) * 100;
              return (
                <div key={`stack-${row.key}`}>
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className="font-medium text-[#0F172A] truncate pr-2">
                      {row.className}
                    </span>
                    <span className="text-[11px] text-[#64748B] tabular-nums shrink-0">
                      P:{row.pendingCount} · V:{row.verifiedCount} · A:{row.approvedNotEnrolledCount} · E:{row.enrolledCount}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-[#F1F5F9] rounded-full overflow-hidden flex">
                    {pPct > 0 && <div style={{ width: `${pPct}%` }} className="bg-[#D97706]" title={`Pending: ${row.pendingCount}`} />}
                    {vPct > 0 && <div style={{ width: `${vPct}%` }} className="bg-[#2563EB]" title={`Verified: ${row.verifiedCount}`} />}
                    {aPct > 0 && <div style={{ width: `${aPct}%` }} className="bg-[#B89B5E]" title={`Approved (Awaiting Enrollment): ${row.approvedNotEnrolledCount}`} />}
                    {ePct > 0 && <div style={{ width: `${ePct}%` }} className="bg-[#14532D]" title={`Enrolled: ${row.enrolledCount}`} />}
                    {wPct > 0 && <div style={{ width: `${wPct}%` }} className="bg-[#94A3B8]" title={`Waitlisted/Rejected: ${row.waitlistedCount + row.rejectedCount}`} />}
                  </div>
                </div>
              );
            })}
          </div>
        </Surface>

        {/* Chart 3: Donut Chart - Applications by Education Stream */}
        <Surface className="p-6">
          <div className="pb-3 border-b border-[#E2E8F0]">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              Applications by Education Stream
            </h3>
            <p className="text-[12px] text-[#64748B]">
              Click any stream segment or legend item to filter
            </p>
          </div>
          <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-40 h-40 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r="56"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="20"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.stream}
                    cx="70"
                    cy="70"
                    r="56"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoveredStream === seg.stream ? 24 : 20}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredStream(seg.stream)}
                    onMouseLeave={() => setHoveredStream(null)}
                    onClick={() => onDrillStream(seg.stream)}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[20px] font-semibold text-[#0F172A] tabular-nums leading-none">
                  {hoveredStream
                    ? streamRows.find((r) => r.stream === hoveredStream)?.count ?? 0
                    : totalStreamCount}
                </span>
                <span className="text-[10.5px] text-[#64748B] mt-1 max-w-[82px] truncate">
                  {hoveredStream ?? 'Total Apps'}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {donutSegments.map((seg) => (
                <button
                  key={`leg-${seg.stream}`}
                  type="button"
                  onMouseEnter={() => setHoveredStream(seg.stream)}
                  onMouseLeave={() => setHoveredStream(null)}
                  onClick={() => onDrillStream(seg.stream)}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md hover:bg-[#F8FAFC] text-[12.5px] cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="text-[#0F172A] font-medium truncate">{seg.stream}</span>
                  </span>
                  <span className="tabular-nums text-[#475569] shrink-0">
                    <strong className="text-[#0F172A]">{seg.count}</strong> ({seg.percentage}%)
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Surface>

        {/* Chart 4: Bar Chart - Applications by Campus */}
        <Surface className="p-6">
          <div className="pb-3 border-b border-[#E2E8F0]">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              Applications by Campus / Branch
            </h3>
            <p className="text-[12px] text-[#64748B]">
              Total vs Approved vs Enrolled comparison across branches
            </p>
          </div>
          <div className="mt-5 space-y-4">
            {campusRows.map((c) => (
              <button
                key={c.campus}
                type="button"
                onClick={() => onDrillCampus(c.campus)}
                className="w-full text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                  <span className="font-semibold text-[#0F172A] group-hover:text-[#14532D] flex items-center gap-1.5">
                    <Filter className="w-3 h-3 text-[#64748B]" aria-hidden="true" />
                    {c.campus}
                  </span>
                  <span className="tabular-nums text-[#475569]">
                    Total <strong className="text-[#0F172A]">{c.total}</strong> · Approved {c.approved} · Enrolled{' '}
                    <strong className="text-[#14532D]">{c.enrolled}</strong>
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1E40AF] rounded-full"
                      style={{ width: `${Math.max(5, Math.round((c.total / maxCampusTotal) * 100))}%` }}
                    />
                  </div>
                  <div className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#14532D] rounded-full"
                      style={{ width: `${Math.max(3, Math.round((c.enrolled / maxCampusTotal) * 100))}%` }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Surface>
      </div>

      {/* Chart 5: Line Chart - Application Intake Trends */}
      <Surface className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0F172A] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
              Application Submission Trend
            </h3>
            <p className="text-[12px] text-[#64748B]">
              Chronological intake velocity responding dynamically to active academic year and filters
            </p>
          </div>
          {hoveredPointIdx !== null && trendChart && trendChart.points[hoveredPointIdx] && (
            <div className="text-[12px] font-medium text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-1 rounded tabular-nums">
              {trendChart.points[hoveredPointIdx].date}:{' '}
              {trendChart.points[hoveredPointIdx].count} application(s)
            </div>
          )}
        </div>

        {trendChart ? (
          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${trendChart.width} ${trendChart.height}`}
              className="w-full min-w-[440px] h-44"
            >
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y =
                  trendChart.height -
                  20 -
                  ratio * (trendChart.height - 40);
                return (
                  <line
                    key={ratio}
                    x1="20"
                    x2={trendChart.width - 20}
                    y1={y}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                );
              })}
              {trendChart.points.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#14532D"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={trendChart.polyline}
                />
              )}
              {trendChart.points.map((pt, idx) => (
                <g
                  key={pt.date}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPointIdx(idx)}
                  onMouseLeave={() => setHoveredPointIdx(null)}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredPointIdx === idx ? 5.5 : 4}
                    fill="#14532D"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x}
                    y={trendChart.height - 4}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#64748B"
                  >
                    {pt.date.slice(5)}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        ) : (
          <div className="py-8 text-center text-[13px] text-[#64748B]">
            No trend data available for current filters.
          </div>
        )}
      </Surface>
    </div>
  );
}
