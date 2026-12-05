import { LmsResourceFormat } from '@/lib/types';

export const LMS_FORMAT_OPTIONS: LmsResourceFormat[] = [
  'PDF',
  'Audio',
  'Video',
  'Slides',
  'Document',
];

export function displayLmsFormat(format: LmsResourceFormat): string {
  if (format === 'Slide Deck') return 'Slides';
  if (format === 'Reading Note') return 'Document';
  return format;
}

export function triggerFileDownload(params: {
  fileName: string;
  dataUrl?: string;
  fallbackText: string;
}) {
  const { fileName, dataUrl, fallbackText } = params;
  const link = document.createElement('a');
  if (dataUrl) {
    link.href = dataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const blob = new Blob([fallbackText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = fileName.includes('.') ? fileName.replace(/\.[^.]+$/, '.txt') : `${fileName}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function paginateList<T>(items: T[], page: number, pageSize: number) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paged = items.slice(startIndex, startIndex + pageSize);
  return {
    items: paged,
    page: safePage,
    totalPages,
    totalItems,
    startItem: totalItems === 0 ? 0 : startIndex + 1,
    endItem: Math.min(startIndex + pageSize, totalItems),
  };
}
