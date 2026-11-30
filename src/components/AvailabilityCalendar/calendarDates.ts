import { BookingReason, IsoDate, YearMonth } from '../../types';
import { MONTHS_RU } from '../../utils/date';

const pad2 = (value: number): string => String(value).padStart(2, '0');

export const toIsoDate = (year: number, monthIndex0: number, day: number): IsoDate =>
  `${year}-${pad2(monthIndex0 + 1)}-${pad2(day)}` as IsoDate;

const getSystemToday = (): IsoDate => {
  const now = new Date();

  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
};

export const resolveToday = (today?: IsoDate): IsoDate => today ?? getSystemToday();

const toMonthKey = (iso: IsoDate): string => iso.slice(0, 7);

export const parseMonthKey = (monthKey: string): YearMonth => {
  const [yearStr, monthStr] = monthKey.split('-');
  const rawMonth = Number(monthStr);
  const monthIndex0 = Number.isInteger(rawMonth) && rawMonth >= 1 && rawMonth <= 12 ? rawMonth - 1 : 0;

  return {
    year: Number(yearStr) || new Date().getFullYear(),
    monthIndex0,
  };
};

export const shiftMonthKey = (monthKey: string, delta: number): string => {
  const { year, monthIndex0 } = parseMonthKey(monthKey);
  const shifted = new Date(Date.UTC(year, monthIndex0 + delta, 1));

  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}`;
};

export const formatMonthTitle = (monthKey: string): string => {
  const { year, monthIndex0 } = parseMonthKey(monthKey);

  return `${MONTHS_RU[monthIndex0]} ${year}`;
};

export const getAvailableMonths = (bookedDates: Record<IsoDate, BookingReason>, today: IsoDate): string[] => {
  const monthKeys = new Set<string>([toMonthKey(today)]);

  for (const iso of Object.keys(bookedDates)) {
    monthKeys.add(iso.slice(0, 7));
  }

  return Array.from(monthKeys).sort();
};

export const getInitialMonth = (availableMonths: string[], today: IsoDate): string => {
  const currentMonth = toMonthKey(today);

  return availableMonths.includes(currentMonth) ? currentMonth : (availableMonths[0] ?? currentMonth);
};

export const resolveActiveMonth = (
  currentActiveMonth: string,
  availableMonths: readonly string[],
  today: IsoDate,
): string =>
  availableMonths.includes(currentActiveMonth) ? currentActiveMonth : getInitialMonth([...availableMonths], today);
