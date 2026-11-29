import { Booking } from '../../types';

const STORAGE_KEY = 'team-booking-reservations';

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
