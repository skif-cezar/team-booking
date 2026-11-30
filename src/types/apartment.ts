import { BookingReason } from './booking';
import { IsoDate } from './common';

export type ApartmentCategory =
  'Классика Букиных' | 'Холостяцкая берлога' | 'Люкс с джакузи' | 'Гараж и дача' | 'Элитный пентхаус';

export interface AmenityItem {
  id: string;
  icon: 'sofa' | 'tv' | 'wifi' | 'fridge' | 'coffee' | 'shower' | 'parking' | 'shirt' | 'flame' | 'footprints';
  title: string;
  note: string;
}

export interface ServiceOption {
  id: string;
  title: string;
  description: string;
  price: number;
  unit: string;
}

export interface Apartment {
  id: string;
  slug: string;
  title: string;
  district: string;
  address: string;
  category: ApartmentCategory;
  pricePerNight: number;
  maxGuests: number;
  rooms: number;
  areaSqm: number;
  rating: string;
  reviewsCount: number;
  imageUrl: string;
  shortHook: string;
  fullDescription: string[];
  amenities: AmenityItem[];
  services: ServiceOption[];
  houseRules: string[];
  bookedDates: Record<IsoDate, BookingReason>;
}
