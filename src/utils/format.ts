import { IsoDate } from '../types';
import { MONTHS_GENITIVE_RU } from './date';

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
