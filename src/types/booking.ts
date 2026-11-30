import { DateRange, IsoDate } from './common';

export type BookingReason = string;

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking extends DateRange {
  id: string;
  propertyId: string;
  userId: string;
  guestName: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  checkIn: IsoDate;
  checkOut: IsoDate;
  createdAt: string; // ISO timestamp
}

export interface ConfirmedBooking {
  code: string;
  guestName: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  nights: number;
  totalPrice: number;
}
