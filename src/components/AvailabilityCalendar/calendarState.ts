import { AvailabilityCalendarState, BookingReason, BusyNoticeState, IsoDate } from '../../types';
import { formatRuDate } from '../../utils/format';
import { resolveToday } from './calendarDates';

const formatNoticeReason = (reason: BookingReason): string => (/^Занято:/i.test(reason) ? reason : `Занято: ${reason}`);

export const buildBusyNotice = (
  inspectedBusyDate: IsoDate | null,
  bookedDates: Record<IsoDate, BookingReason>,
): BusyNoticeState | null => {
  if (!inspectedBusyDate) {
    return null;
  }

  const reason = bookedDates[inspectedBusyDate];
  if (!reason) {
    return null;
  }

  return {
    iso: inspectedBusyDate,
    formattedDate: formatRuDate(inspectedBusyDate),
    reasonText: formatNoticeReason(reason),
  };
};

export const normalizeCalendarState = (
  nextState: AvailabilityCalendarState,
  fallbackToday?: IsoDate,
): Required<AvailabilityCalendarState> => ({
  apartment: nextState.apartment,
  selectedDates: nextState.selectedDates ?? [],
  today: resolveToday(nextState.today ?? fallbackToday),
});
