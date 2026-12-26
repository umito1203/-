import { ChalkColor } from '../types/board';

export const JAPANESE_WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;

export const CHALK_COLORS: Record<
  ChalkColor,
  { label: string; textClass: string; hex: string; swatchClass: string }
> = {
  white: {
    label: '白',
    textClass: 'text-[#F7F8F3]',
    hex: '#F7F8F3',
    swatchClass: 'bg-[#F5F6F0] border-[#D0D5CE]',
  },
  yellow: {
    label: '黄',
    textClass: 'text-[#FCE588]',
    hex: '#FCE588',
    swatchClass: 'bg-[#F7DC6F] border-[#D9BC4A]',
  },
  pink: {
    label: '赤',
    textClass: 'text-[#FCA5A5]',
    hex: '#FCA5A5',
    swatchClass: 'bg-[#F69898] border-[#D97474]',
  },
  blue: {
    label: '青',
    textClass: 'text-[#93C5FD]',
    hex: '#93C5FD',
    swatchClass: 'bg-[#8CC0FB] border-[#6199DE]',
  },
};

// Common Japanese national holidays (YYYY-MM-DD) for 2025-2027
export const JAPANESE_HOLIDAYS: Record<string, string> = {
  '2025-01-01': '元日',
  '2025-01-13': '成人の日',
  '2025-02-11': '建国記念の日',
  '2025-02-23': '天皇誕生日',
  '2025-02-24': '振替休日',
  '2025-03-20': '春分の日',
  '2025-04-29': '昭和の日',
  '2025-05-03': '憲法記念日',
  '2025-05-04': 'みどりの日',
  '2025-05-05': 'こどもの日',
  '2025-05-06': '振替休日',
  '2025-07-21': '海の日',
  '2025-08-11': '山の日',
  '2025-09-15': '敬老の日',
  '2025-09-23': '秋分の日',
  '2025-10-13': 'スポーツの日',
  '2025-11-03': '文化の日',
  '2025-11-23': '勤労感謝の日',
  '2025-11-24': '振替休日',
  '2026-01-01': '元日',
  '2026-01-12': '成人の日',
  '2026-02-11': '建国記念の日',
  '2026-02-23': '天皇誕生日',
  '2026-03-20': '春分の日',
  '2026-04-29': '昭和の日',
  '2026-05-03': '憲法記念日',
  '2026-05-04': 'みどりの日',
  '2026-05-05': 'こどもの日',
  '2026-05-06': '振替休日',
  '2026-07-20': '海の日',
  '2026-08-11': '山の日',
  '2026-09-21': '敬老の日',
  '2026-09-22': '国民の休日',
  '2026-09-23': '秋分の日',
  '2026-10-12': 'スポーツの日',
  '2026-11-03': '文化の日',
  '2026-11-23': '勤労感謝の日',
  '2027-01-01': '元日',
  '2027-01-11': '成人の日',
  '2027-02-11': '建国記念の日',
  '2027-02-23': '天皇誕生日',
  '2027-03-21': '春分の日',
  '2027-03-22': '振替休日',
  '2027-04-29': '昭和の日',
  '2027-05-03': '憲法記念日',
  '2027-05-04': 'みどりの日',
  '2027-05-05': 'こどもの日',
  '2027-07-19': '海の日',
  '2027-08-11': '山の日',
  '2027-09-20': '敬老の日',
  '2027-09-23': '秋分の日',
  '2027-10-11': 'スポーツの日',
  '2027-11-03': '文化の日',
  '2027-11-23': '勤労感謝の日',
};

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function parseDateKey(dateKey: string): { year: number; month: number; day: number; weekdayIndex: number; weekdayJa: string } {
  const [yStr, mStr, dStr] = dateKey.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const month = Number(mStr) || 1;
  const day = Number(dStr) || 1;
  const dt = new Date(year, month - 1, day);
  const weekdayIndex = dt.getDay();
  return {
    year,
    month,
    day,
    weekdayIndex,
    weekdayJa: JAPANESE_WEEKDAYS[weekdayIndex],
  };
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const { year, month, day } = parseDateKey(dateKey);
  const dt = new Date(year, month - 1, day + deltaDays);
  return formatDateKey(dt);
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function getWeekdayForDay(year: number, month: number, day: number): { index: number; label: string } {
  const dt = new Date(year, month - 1, day);
  const index = dt.getDay();
  return { index, label: JAPANESE_WEEKDAYS[index] };
}

export function getHolidayName(year: number, month: number, day: number): string | undefined {
  const key = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return JAPANESE_HOLIDAYS[key];
}

export function sumNumericStrings(values: string[]): string {
  let hasAny = false;
  let total = 0;
  for (const val of values) {
    const trimmed = val.trim();
    if (trimmed !== '') {
      const parsed = Number(trimmed);
      if (!Number.isNaN(parsed)) {
        total += parsed;
        hasAny = true;
      }
    }
  }
  return hasAny ? String(total) : '';
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
