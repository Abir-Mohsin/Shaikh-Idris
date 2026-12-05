import { NextRequest, NextResponse } from 'next/server';
import {
  AdmissionFilterState,
  AdmissionSortField,
  computeCampusAnalytics,
  computeClassWiseAnalytics,
  computeDashboardMetrics,
  computeFunnelAnalytics,
  computeStreamAnalytics,
  computeTrendAnalytics,
  DEFAULT_ADMISSION_FILTERS,
  filterAdmissions,
  normalizeAdmissionRecords,
  paginateAdmissions,
  sortAdmissions,
  SortDirection,
  UnifiedAdmissionRecord,
} from '@/lib/admission-engine';
import { INITIAL_ADMISSIONS, INITIAL_SEAT_CAPACITIES } from '@/lib/data';
import { SeatCapacityRecord } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      records?: UnifiedAdmissionRecord[];
      seatCapacities?: SeatCapacityRecord[];
      filters?: Partial<AdmissionFilterState>;
      sortBy?: AdmissionSortField;
      sortDir?: SortDirection;
      page?: number;
      pageSize?: number;
    };

    const allRecords: UnifiedAdmissionRecord[] =
      Array.isArray(body.records) && body.records.length >= 0
        ? body.records
        : normalizeAdmissionRecords(INITIAL_ADMISSIONS, []);

    const seatCapacities: SeatCapacityRecord[] =
      Array.isArray(body.seatCapacities) && body.seatCapacities.length > 0
        ? body.seatCapacities
        : INITIAL_SEAT_CAPACITIES;

    const filters: AdmissionFilterState = {
      ...DEFAULT_ADMISSION_FILTERS,
      ...(body.filters ?? {}),
    };

    const sortBy: AdmissionSortField = body.sortBy ?? 'appliedDate';
    const sortDir: SortDirection = body.sortDir ?? 'desc';
    const page = Number(body.page) || 1;
    const allowedPageSizes = [10, 25, 50, 100];
    const pageSize = allowedPageSizes.includes(Number(body.pageSize))
      ? Number(body.pageSize)
      : 10;

    const filtered = filterAdmissions(allRecords, filters);
    const sorted = sortAdmissions(filtered, sortBy, sortDir);
    const paginated = paginateAdmissions(sorted, page, pageSize);

    const metrics = computeDashboardMetrics(filtered, allRecords, seatCapacities, filters);
    const classAnalytics = computeClassWiseAnalytics(
      filtered,
      allRecords,
      seatCapacities,
      filters.academicYear
    );
    const streamAnalytics = computeStreamAnalytics(filtered);
    const campusAnalytics = computeCampusAnalytics(filtered);
    const trendAnalytics = computeTrendAnalytics(filtered);
    const funnel = computeFunnelAnalytics(filtered);

    return NextResponse.json({
      paginated,
      metrics,
      classAnalytics,
      streamAnalytics,
      campusAnalytics,
      trendAnalytics,
      funnel,
    });
  } catch (error) {
    console.error('Admission query API error:', error);
    return NextResponse.json(
      { error: 'Failed to process admission query.' },
      { status: 400 }
    );
  }
}
