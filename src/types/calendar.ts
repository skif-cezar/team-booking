import { Apartment } from './apartment';
import { IsoDate } from './common';

export interface AvailabilityCalendarState {
  apartment: Apartment;
  selectedDates?: IsoDate[];
  today?: IsoDate;
}

export interface AvailabilityCalendarComponent {
  element: HTMLElement;
  sync: (state: AvailabilityCalendarState) => void;
}

export interface YearMonth {
  year: number;
  monthIndex0: number;
}

export interface DayCellData {
  kind: 'empty' | 'day';
  iso?: IsoDate;
  dayNumber?: number;
  isPast?: boolean;
  isBusy?: boolean;
  isSelected?: boolean;
  isInspected?: boolean;
  statusLabel?: string;
  ariaLabel?: string;
}

export interface BusyDateEntry {
  iso: IsoDate;
  formattedDate: string;
  reason: string;
}

export interface BusyNoticeState {
  iso: IsoDate;
  formattedDate: string;
  reasonText: string;
}
