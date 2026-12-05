import { CmsDownloadItem, CmsProgram } from './cms-types';

function toSafePdfText(input: string): string {
  return input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapTextLines(text: string, maxChars: number): string[] {
  const safe = text
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\n]/g, ' ');

  const lines: string[] = [];
  for (const paragraph of safe.split('\n')) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current += ` ${word}`;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export function generateInstitutionalPdfBlob(params: {
  title: string;
  category: string;
  updatedAt: string;
  summary: string;
  program?: CmsProgram;
  syllabusTopics?: string[];
}): Blob {
  const { title, category, updatedAt, summary, program, syllabusTopics } = params;

  const ops: string[] = [];
  let y = 760;

  // Header band
  ops.push('0.078 0.325 0.176 rg'); // #14532D
  ops.push('48 730 516 44 re f');

  ops.push('1 1 1 rg');
  ops.push('BT /F2 15 Tf 62 752 Td (' + toSafePdfText('MAHADUSH SHAIKH IDRIS AL-ISLAMI') + ') Tj ET');
  ops.push(
    'BT /F1 9.5 Tf 62 738 Td (' +
      toSafePdfText('Dhaka, Bangladesh  |  Official Academic Document') +
      ') Tj ET'
  );

  y = 698;
  ops.push('0.078 0.325 0.176 rg');
  ops.push(`BT /F2 10 Tf 48 ${y} Td (${toSafePdfText(category.toUpperCase())}) Tj ET`);
  y -= 22;

  // Title wrapped
  ops.push('0.122 0.161 0.216 rg'); // #1F2937
  const titleLines = wrapTextLines(title, 56);
  for (const line of titleLines) {
    ops.push(`BT /F2 16 Tf 48 ${y} Td (${toSafePdfText(line)}) Tj ET`);
    y -= 20;
  }

  y -= 2;
  ops.push('0.420 0.447 0.502 rg'); // #6B7280
  ops.push(
    `BT /F1 9.5 Tf 48 ${y} Td (${toSafePdfText(
      `Published: ${updatedAt}${program ? `  |  Program: ${program.name}` : ''}`
    )}) Tj ET`
  );
  y -= 14;

  // Divider line
  ops.push('0.898 0.906 0.922 RG 1 w 48 ' + y + ' m 564 ' + y + ' l S');
  y -= 22;

  // Summary section
  ops.push('0.078 0.325 0.176 rg');
  ops.push(`BT /F2 11 Tf 48 ${y} Td (OVERVIEW) Tj ET`);
  y -= 16;

  ops.push('0.216 0.255 0.318 rg');
  for (const line of wrapTextLines(summary, 84)) {
    if (y < 72) break;
    if (line) {
      ops.push(`BT /F1 10.5 Tf 48 ${y} Td (${toSafePdfText(line)}) Tj ET`);
    }
    y -= 15;
  }

  if (program) {
    y -= 10;
    if (y > 140) {
      ops.push('0.078 0.325 0.176 rg');
      ops.push(`BT /F2 11 Tf 48 ${y} Td (PROGRAM DETAILS) Tj ET`);
      y -= 16;

      const metaRows = [
        `Program Track: ${program.name}`,
        `Duration: ${program.duration}`,
        `Medium of Instruction: ${program.medium}`,
        `Eligibility: ${program.eligibility}`,
        `Schedule: ${program.schedule}`,
      ];
      ops.push('0.216 0.255 0.318 rg');
      for (const row of metaRows) {
        for (const line of wrapTextLines(row, 84)) {
          if (y < 72) break;
          ops.push(`BT /F1 10 Tf 48 ${y} Td (${toSafePdfText(line)}) Tj ET`);
          y -= 14;
        }
      }

      y -= 6;
      for (const line of wrapTextLines(program.fullDescription, 84)) {
        if (y < 72) break;
        if (line) {
          ops.push(`BT /F1 10 Tf 48 ${y} Td (${toSafePdfText(line)}) Tj ET`);
        }
        y -= 14;
      }
    }
  }

  if (syllabusTopics && syllabusTopics.length > 0 && y > 110) {
    y -= 12;
    ops.push('0.078 0.325 0.176 rg');
    ops.push(`BT /F2 11 Tf 48 ${y} Td (CURRICULUM & SYLLABUS MODULES) Tj ET`);
    y -= 16;

    ops.push('0.122 0.161 0.216 rg');
    syllabusTopics.forEach((topic, index) => {
      const prefix = `${String(index + 1).padStart(2, '0')}. `;
      const wrapped = wrapTextLines(`${prefix}${topic}`, 80);
      for (const line of wrapped) {
        if (y < 72) break;
        ops.push(`BT /F1 10 Tf 52 ${y} Td (${toSafePdfText(line)}) Tj ET`);
        y -= 14;
      }
      y -= 2;
    });
  }

  // Footer
  ops.push('0.898 0.906 0.922 RG 1 w 48 54 m 564 54 l S');
  ops.push('0.420 0.447 0.502 rg');
  ops.push(
    'BT /F1 8.5 Tf 48 40 Td (' +
      toSafePdfText('Mahadush Shaikh Idris Al-Islami  |  Official Public Syllabus & Institutional Document') +
      ') Tj ET'
  );

  const streamContent = ops.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/data:([^;]+);base64/);
    const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export function getDownloadPdfFilename(item: CmsDownloadItem): string {
  const base = item.fileName.replace(/\.(txt|pdf)$/i, '');
  return `${base}.pdf`;
}

export function createDownloadPdfObjectUrl(
  item: CmsDownloadItem,
  program?: CmsProgram
): string {
  if (item.pdfDataUrl) {
    const uploadedBlob = dataUrlToBlob(item.pdfDataUrl);
    if (uploadedBlob) {
      return URL.createObjectURL(uploadedBlob);
    }
  }
  const generatedBlob = generateInstitutionalPdfBlob({
    title: item.title,
    category: item.category,
    updatedAt: item.updatedAt,
    summary: item.summary,
    program,
    syllabusTopics: item.syllabusTopics,
  });
  return URL.createObjectURL(generatedBlob);
}

export function triggerPdfDownload(item: CmsDownloadItem, program?: CmsProgram) {
  const url = createDownloadPdfObjectUrl(item, program);
  const a = document.createElement('a');
  a.href = url;
  a.download = getDownloadPdfFilename(item);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
