import { NextRequest, NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import {
  AdmissionFilterState,
  computeCampusAnalytics,
  computeClassWiseAnalytics,
  DEFAULT_ADMISSION_FILTERS,
  filterAdmissions,
  sortAdmissions,
  UnifiedAdmissionRecord,
} from '@/lib/admission-engine';
import { INITIAL_SEAT_CAPACITIES } from '@/lib/data';
import { SeatCapacityRecord } from '@/lib/types';

export type ExportMode =
  | 'all'
  | 'filtered'
  | 'academic_year'
  | 'stream'
  | 'class_report'
  | 'campus_report'
  | 'approved'
  | 'pending'
  | 'enrolled'
  | 'waitlisted'
  | 'rejected'
  | 'selected';

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF14532D' },
};

const HEADER_FONT: Partial<ExcelJS.Font> = {
  bold: true,
  color: { argb: 'FFFFFFFF' },
  size: 11,
};

const SUBHEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF1F5F9' },
};

function styleDetailedSheet(sheet: ExcelJS.Worksheet, records: UnifiedAdmissionRecord[]) {
  sheet.columns = [
    { header: 'Application ID', key: 'id', width: 16 },
    { header: 'Academic Year', key: 'academicYear', width: 24 },
    { header: 'Applicant (English)', key: 'applicantName', width: 26 },
    { header: 'Applicant (Bengali)', key: 'applicantBengali', width: 26 },
    { header: 'Gender', key: 'gender', width: 10 },
    { header: 'Date of Birth', key: 'dateOfBirth', width: 14 },
    { header: 'Education Stream', key: 'stream', width: 20 },
    { header: 'Class / Marhala', key: 'targetClass', width: 24 },
    { header: 'Campus / Branch', key: 'campus', width: 24 },
    { header: 'Guardian Name', key: 'guardianName', width: 24 },
    { header: 'Guardian Mobile', key: 'guardianPhone', width: 18 },
    { header: 'Admission Type', key: 'admissionType', width: 20 },
    { header: 'Scholarship', key: 'scholarshipStatus', width: 22 },
    { header: 'Assessment Score', key: 'assessmentScore', width: 16 },
    { header: 'Docs Verified', key: 'documentVerified', width: 14 },
    { header: 'Applied Date', key: 'appliedDate', width: 14 },
    { header: 'Workflow Status', key: 'displayStatus', width: 16 },
    { header: 'Enrolled Student ID', key: 'enrolledStudentId', width: 18 },
    { header: 'Source', key: 'source', width: 12 },
  ];

  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: sheet.columns.length },
  };

  const headerRow = sheet.getRow(1);
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });

  for (const r of records) {
    const row = sheet.addRow({
      id: r.id,
      academicYear: r.academicYear,
      applicantName: r.applicantName,
      applicantBengali: r.applicantBengali,
      gender: r.gender,
      dateOfBirth: r.dateOfBirth,
      stream: r.stream,
      targetClass: r.targetClass,
      campus: r.campus,
      guardianName: r.guardianName,
      guardianPhone: r.guardianPhone,
      admissionType: r.admissionType,
      scholarshipStatus: r.scholarshipStatus,
      assessmentScore: r.assessmentScore,
      documentVerified: r.documentVerified ? 'Verified' : 'Pending',
      appliedDate: r.appliedDate,
      displayStatus: r.displayStatus,
      enrolledStudentId: r.enrolledStudentId ?? '—',
      source: r.source,
    });
    row.getCell('assessmentScore').alignment = { horizontal: 'right' };
    row.getCell('appliedDate').alignment = { horizontal: 'center' };
    row.getCell('dateOfBirth').alignment = { horizontal: 'center' };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mode: ExportMode;
      allRecords: UnifiedAdmissionRecord[];
      seatCapacities?: SeatCapacityRecord[];
      filters?: Partial<AdmissionFilterState>;
      selectedIds?: string[];
      targetAcademicYear?: string;
      targetStream?: string;
    };

    const allRecords = Array.isArray(body.allRecords) ? body.allRecords : [];
    const seatCapacities =
      Array.isArray(body.seatCapacities) && body.seatCapacities.length > 0
        ? body.seatCapacities
        : INITIAL_SEAT_CAPACITIES;
    const filters: AdmissionFilterState = {
      ...DEFAULT_ADMISSION_FILTERS,
      ...(body.filters ?? {}),
    };

    // Always use shared query logic for consistency
    const filteredRecords = sortAdmissions(filterAdmissions(allRecords, filters), 'appliedDate', 'desc');
    let exportRecords: UnifiedAdmissionRecord[] = filteredRecords;

    switch (body.mode) {
      case 'all':
        exportRecords = sortAdmissions(allRecords, 'appliedDate', 'desc');
        break;
      case 'filtered':
        exportRecords = filteredRecords;
        break;
      case 'academic_year':
        exportRecords = sortAdmissions(
          allRecords.filter(
            (r) =>
              !body.targetAcademicYear ||
              body.targetAcademicYear === 'All' ||
              r.academicYear === body.targetAcademicYear
          ),
          'appliedDate',
          'desc'
        );
        break;
      case 'stream':
        exportRecords = sortAdmissions(
          allRecords.filter(
            (r) => !body.targetStream || body.targetStream === 'All' || r.stream === body.targetStream
          ),
          'appliedDate',
          'desc'
        );
        break;
      case 'approved':
        exportRecords = filteredRecords.filter((r) => r.status === 'Approved');
        break;
      case 'pending':
        exportRecords = filteredRecords.filter((r) => r.status === 'Pending' || r.status === 'Verified');
        break;
      case 'enrolled':
        exportRecords = filteredRecords.filter((r) => r.isEnrolled);
        break;
      case 'waitlisted':
        exportRecords = filteredRecords.filter((r) => r.status === 'Waitlisted');
        break;
      case 'rejected':
        exportRecords = filteredRecords.filter((r) => r.status === 'Rejected');
        break;
      case 'selected': {
        const set = new Set(body.selectedIds ?? []);
        exportRecords = sortAdmissions(
          allRecords.filter((r) => set.has(r.id)),
          'appliedDate',
          'desc'
        );
        break;
      }
      case 'class_report':
      case 'campus_report':
        exportRecords = filteredRecords;
        break;
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Mahadush Shaikh Idris Al-Islami Admission Management System';
    workbook.created = new Date();

    if (body.mode === 'class_report') {
      const classRows = computeClassWiseAnalytics(
        exportRecords,
        allRecords,
        seatCapacities,
        filters.academicYear
      );

      // Sheet 1: Summary
      const summarySheet = workbook.addWorksheet('Summary');
      summarySheet.columns = [
        { header: 'Class / Marhala', key: 'className', width: 26 },
        { header: 'Education Stream', key: 'stream', width: 20 },
        { header: 'Campus', key: 'campus', width: 24 },
        { header: 'Academic Year', key: 'academicYear', width: 24 },
        { header: 'Total Applications', key: 'totalApplications', width: 18 },
        { header: 'Pending', key: 'pendingCount', width: 12 },
        { header: 'Approved', key: 'approvedTotalCount', width: 12 },
        { header: 'Enrolled', key: 'enrolledCount', width: 12 },
        { header: 'Available Seats', key: 'availableSeats', width: 16 },
        { header: 'Remaining Seats', key: 'remainingSeats', width: 16 },
        { header: 'Conversion %', key: 'conversionRate', width: 14 },
      ];
      summarySheet.views = [{ state: 'frozen', ySplit: 1 }];
      summarySheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: 1, column: summarySheet.columns.length },
      };
      const sumHdr = summarySheet.getRow(1);
      sumHdr.height = 24;
      sumHdr.eachCell((cell) => {
        cell.fill = HEADER_FILL;
        cell.font = HEADER_FONT;
      });
      for (const row of classRows) {
        summarySheet.addRow({
          ...row,
          conversionRate: `${row.conversionRate}%`,
        });
      }

      // Sheet 2: Detailed Applications
      const detailSheet = workbook.addWorksheet('Detailed Applications');
      styleDetailedSheet(detailSheet, exportRecords);

      // Sheet 3: Status Breakdown
      const statusSheet = workbook.addWorksheet('Status Breakdown');
      statusSheet.columns = [
        { header: 'Class / Marhala', key: 'className', width: 26 },
        { header: 'Campus', key: 'campus', width: 24 },
        { header: 'Pending', key: 'pendingCount', width: 12 },
        { header: 'Verified', key: 'verifiedCount', width: 12 },
        { header: 'Approved (Awaiting Enrollment)', key: 'approvedNotEnrolledCount', width: 28 },
        { header: 'Enrolled', key: 'enrolledCount', width: 12 },
        { header: 'Waitlisted', key: 'waitlistedCount', width: 12 },
        { header: 'Rejected', key: 'rejectedCount', width: 12 },
        { header: 'Over Capacity Alert', key: 'overCapacity', width: 18 },
      ];
      statusSheet.views = [{ state: 'frozen', ySplit: 1 }];
      statusSheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: 1, column: statusSheet.columns.length },
      };
      const stHdr = statusSheet.getRow(1);
      stHdr.height = 24;
      stHdr.eachCell((cell) => {
        cell.fill = HEADER_FILL;
        cell.font = HEADER_FONT;
      });
      for (const row of classRows) {
        statusSheet.addRow({
          className: row.className,
          campus: row.campus,
          pendingCount: row.pendingCount,
          verifiedCount: row.verifiedCount,
          approvedNotEnrolledCount: row.approvedNotEnrolledCount,
          enrolledCount: row.enrolledCount,
          waitlistedCount: row.waitlistedCount,
          rejectedCount: row.rejectedCount,
          overCapacity: row.overCapacity ? 'YES (Exceeds Seats)' : 'Within Capacity',
        });
      }
    } else if (body.mode === 'campus_report') {
      const campusRows = computeCampusAnalytics(exportRecords);
      const summarySheet = workbook.addWorksheet('Campus Summary');
      summarySheet.columns = [
        { header: 'Campus / Branch', key: 'campus', width: 28 },
        { header: 'Total Applications', key: 'total', width: 18 },
        { header: 'Pending / Verified', key: 'pending', width: 18 },
        { header: 'Approved', key: 'approved', width: 14 },
        { header: 'Enrolled Students', key: 'enrolled', width: 18 },
      ];
      summarySheet.views = [{ state: 'frozen', ySplit: 1 }];
      summarySheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: 1, column: summarySheet.columns.length },
      };
      const hdr = summarySheet.getRow(1);
      hdr.height = 24;
      hdr.eachCell((cell) => {
        cell.fill = HEADER_FILL;
        cell.font = HEADER_FONT;
      });
      for (const c of campusRows) {
        summarySheet.addRow(c);
      }

      const detailSheet = workbook.addWorksheet('Detailed Applications');
      styleDetailedSheet(detailSheet, exportRecords);
    } else {
      const summarySheet = workbook.addWorksheet('Export Summary');
      summarySheet.columns = [
        { header: 'Report Parameter', key: 'param', width: 28 },
        { header: 'Value', key: 'val', width: 48 },
      ];
      const hdr = summarySheet.getRow(1);
      hdr.height = 22;
      hdr.eachCell((c) => {
        c.fill = SUBHEADER_FILL;
        c.font = { bold: true, color: { argb: 'FF0F172A' } };
      });
      summarySheet.addRow({ param: 'Institution', val: 'Mahadush Shaikh Idris Al-Islami' });
      summarySheet.addRow({ param: 'Export Mode', val: body.mode.toUpperCase() });
      summarySheet.addRow({ param: 'Academic Year Filter', val: filters.academicYear });
      summarySheet.addRow({ param: 'Stream Filter', val: filters.stream });
      summarySheet.addRow({ param: 'Campus Filter', val: filters.campus });
      summarySheet.addRow({ param: 'Status Filter', val: filters.status });
      summarySheet.addRow({ param: 'Total Exported Records', val: exportRecords.length });
      summarySheet.addRow({ param: 'Generated At', val: new Date().toISOString().slice(0, 19).replace('T', ' ') });

      const detailSheet = workbook.addWorksheet('Applications');
      styleDetailedSheet(detailSheet, exportRecords);
    }

    const arrayBuffer = await workbook.xlsx.writeBuffer();

    const filename = `Mahadush_Shaikh_Idris_Al_Islami_Admissions_${body.mode}_${new Date().toISOString().slice(0, 10)}.xlsx`;

    return new NextResponse(arrayBuffer as ArrayBuffer, {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Excel export error:', error);
    return NextResponse.json(
      { error: 'Failed to generate Excel workbook.' },
      { status: 500 }
    );
  }
}
