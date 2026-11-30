import { Booking, BookingReason, IsoDate } from '../../types';
import { toUtc } from './bookingDates';

const STORAGE_KEY = 'team-booking-reservations';
const MS_PER_DAY = 1000 * 60 * 60 * 24;

export const getAllBookings = (): Booking[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return [];
    }

    const parsed: unknown = JSON.parse(data);
    return Array.isArray(parsed) ? (parsed as Booking[]) : [];
  } catch {
    return [];
  }
};

export const saveBooking = (booking: Booking): void => {
  const bookings = getAllBookings();
  bookings.push(booking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
};

export const getActiveBookingsByProperty = (propertyId: string): Booking[] =>
  getAllBookings().filter((booking) => booking.propertyId === propertyId && booking.status !== 'cancelled');

export const cancelBooking = (bookingId: string): void => {
  const updated = getAllBookings().map((booking) =>
    booking.id === bookingId ? { ...booking, status: 'cancelled' as const } : booking,
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

/**
 * Раскладывает полуоткрытые интервалы [checkIn, checkOut) пользовательских броней
 * в словарь занятых ночей для календаря и проверки доступности.
 */
export const buildBookedDatesFromBookings = (bookings: readonly Booking[]): Record<IsoDate, BookingReason> => {
  const result = {} as Record<IsoDate, BookingReason>;

  for (const booking of bookings) {
    if (booking.status === 'cancelled') {
      continue;
    }

    const startMs = toUtc(booking.checkIn);
    const endMs = toUtc(booking.checkOut);
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      continue;
    }

    const reason = `Занято: бронь пользователя (${booking.guestName})` as BookingReason;

    for (let currentMs = startMs; currentMs < endMs; currentMs += MS_PER_DAY) {
      const iso = new Date(currentMs).toISOString().slice(0, 10) as IsoDate;
      result[iso] = reason;
    }
  }

  return result;
};
