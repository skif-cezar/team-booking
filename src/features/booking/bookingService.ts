import { Booking } from '../../types';

const STORAGE_KEY = 'team-booking-reservations';

export const saveBooking = (booking: Booking): void => {
  const bookings = getAllBookings();
  bookings.push(booking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
};

export const getAllBookings = (): Booking[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};
