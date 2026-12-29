import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatMonthYear(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateRange(
  startDate: string,
  endDate: string | null,
  isCurrent: boolean
): string {
  const start = formatMonthYear(startDate);
  if (isCurrent) return `${start} — Sekarang`;
  if (!endDate) return start;
  return `${start} — ${formatMonthYear(endDate)}`;
}

/**
 * Menghitung warna teks (#111111 atau #FFFFFF) dengan kontras WCAG yang memadai
 * terhadap warna aksen hex (mis. #C6F432 -> #111111, #2F5BFF -> #FFFFFF).
 */
export function getAccentForeground(hexColor: string): '#111111' | '#FFFFFF' {
  const clean = hexColor.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#FFFFFF';

  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? '#111111' : '#FFFFFF';
}

export function isValidHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return url.startsWith('http://') || url.startsWith('https://');
}
