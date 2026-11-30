import { BookingReason, IsoDate } from '../../types';
import { toUtc } from '../../features/booking/bookingDates';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export const countNightsBetween = (checkIn: IsoDate, checkOut: IsoDate): number => {
  const start = toUtc(checkIn);
  const end = toUtc(checkOut);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  const diff = Math.round((end - start) / MS_PER_DAY);
  return diff > 0 ? diff : 0;
};

export const mergeBookedDates = (
  mockBookedDates: Record<IsoDate, BookingReason>,
  userBookedDates: Record<IsoDate, BookingReason>,
): Record<IsoDate, BookingReason> => ({
  ...userBookedDates,
  ...mockBookedDates,
});
