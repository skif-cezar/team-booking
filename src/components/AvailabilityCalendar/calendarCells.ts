import { BookingReason, BusyDateEntry, DayCellData, IsoDate } from '../../types';
import { formatRuDate } from '../../utils/format';
import { parseMonthKey, toIsoDate } from './calendarDates';

export type CalendarDayCell = DayCellData & {
  isInRange?: boolean;
};

const stripBusyPrefix = (reason: BookingReason): string => reason.replace(/^Занято:\s*/i, '');

const buildBusyAriaLabel = (formattedDate: string, reason: BookingReason): string =>
  reason.startsWith('Занято:') ? `${formattedDate} — ${reason}` : `${formattedDate} — Занято: ${reason}`;

const buildDayCell = (
  iso: IsoDate,
  dayNumber: number,
  today: IsoDate,
  bookedDates: Record<IsoDate, BookingReason>,
  selectedSet: ReadonlySet<IsoDate>,
  rangeStart: IsoDate | undefined,
  rangeEnd: IsoDate | undefined,
  inspectedBusyDate: IsoDate | null,
): CalendarDayCell => {
  const formattedDate = formatRuDate(iso);

  if (iso < today) {
    return {
      kind: 'day',
      iso,
      dayNumber,
      isPast: true,
      ariaLabel: `${formattedDate} — прошла`,
    };
  }

  const busyReason = bookedDates[iso];
  const isBusy = Boolean(busyReason);
  const isSelected = !isBusy && selectedSet.has(iso);
  const isInRange = !isBusy && !isSelected && Boolean(rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd);
  const isInspected = isBusy && inspectedBusyDate === iso;

  return {
    kind: 'day',
    iso,
    dayNumber,
    isPast: false,
    isBusy,
    isSelected,
    isInRange,
    isInspected,
    statusLabel: isBusy ? 'занято' : 'своб.',
    ariaLabel: isBusy && busyReason ? buildBusyAriaLabel(formattedDate, busyReason) : `${formattedDate} — свободно`,
  };
};

export const buildMonthCells = (
  monthKey: string,
  today: IsoDate,
  bookedDates: Record<IsoDate, BookingReason>,
  selectedDates: readonly IsoDate[],
  inspectedBusyDate: IsoDate | null,
): CalendarDayCell[] => {
  const { year, monthIndex0 } = parseMonthKey(monthKey);
  const firstWeekdayMon0 = (new Date(Date.UTC(year, monthIndex0, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
  const totalCells = Math.ceil((firstWeekdayMon0 + daysInMonth) / 7) * 7;
  const trailingEmptyCount = totalCells - (firstWeekdayMon0 + daysInMonth);

  const sortedSelected = [...selectedDates].sort();
  const rangeStart = sortedSelected[0];
  const rangeEnd = sortedSelected.length > 1 ? sortedSelected[sortedSelected.length - 1] : undefined;
  const selectedSet = new Set<IsoDate>([rangeStart, rangeEnd].filter((d): d is IsoDate => Boolean(d)));

  const leadingEmpty: CalendarDayCell[] = Array.from({ length: firstWeekdayMon0 }, () => ({ kind: 'empty' }));
  const trailingEmpty: CalendarDayCell[] = Array.from({ length: trailingEmptyCount }, () => ({ kind: 'empty' }));

  const days: CalendarDayCell[] = Array.from({ length: daysInMonth }, (_, index) => {
    const dayNumber = index + 1;
    const iso = toIsoDate(year, monthIndex0, dayNumber);

    return buildDayCell(iso, dayNumber, today, bookedDates, selectedSet, rangeStart, rangeEnd, inspectedBusyDate);
  });

  return [...leadingEmpty, ...days, ...trailingEmpty];
};

export const getMonthBusyEntries = (monthKey: string, bookedDates: Record<IsoDate, BookingReason>): BusyDateEntry[] =>
  Object.entries(bookedDates)
    .filter(([iso]) => iso.startsWith(`${monthKey}-`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([iso, reason]) => ({
      iso: iso as IsoDate,
      formattedDate: formatRuDate(iso as IsoDate),
      reason: stripBusyPrefix(reason),
    }));
