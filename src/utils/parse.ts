import { ISO } from '../features/booking/booking';
import { IsoDate, SortOrder } from '../types';
import { MONTHS_GENITIVE_RU, SORT_ORDERS } from '../features/filtering/constants';

/** '' → null, иначе строка даты как есть */
export const parseDateInput = (raw: string): IsoDate | null => {
  const trimmed = raw.trim();

  return ISO.test(trimmed) ? (trimmed as IsoDate) : null;
};

/** '' → null, '120' → 120, мусор и отрицательные значения → null */
export const parsePrice = (raw: string): number | null => {
  const trimmed = raw.trim();

  if (trimmed === '') {
    return null;
  }

  const value = Number(trimmed);

  return Number.isFinite(value) && value >= 0 ? value : null;
};

/** '' → null, '3' → 3, 0 / дробные / мусор / отрицательные → null */
export const parseGuests = (raw: string): number | null => {
  const trimmed = raw.trim();

  if (trimmed === '') {
    return null;
  }

  const value = Number(trimmed);

  return Number.isInteger(value) && value >= 1 ? value : null;
};

export const parseSort = (raw: string): SortOrder => {
  return SORT_ORDERS.find((order) => order === raw) ?? 'default';
};

export const formatRuDate = (iso: IsoDate): string => {
  const [year, month, day] = iso.split('-');
  const monthIndex0 = Number(month) - 1;

  return `${Number(day)} ${MONTHS_GENITIVE_RU[monthIndex0] ?? ''} ${year}`.trim();
};

export const pluralizeNights = (count: number): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} ночь`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} ночи`;

  return `${count} ночей`;
};

export const pluralizeGuests = (count: number): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} гость`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} гостя`;

  return `${count} гостей`;
};

export const formatPrice = (price: number): string =>
  price === 0 ? 'Бесплатно' : `${price.toLocaleString('ru-RU')} ₽`;
