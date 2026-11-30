import { ConfirmedBooking } from '../../../types';
import { h } from '../../../utils/dom';
import { formatRuDate, pluralizeNights } from '../../../utils/format';

export const createSuccessBanner = (booking: ConfirmedBooking): HTMLElement =>
  h(
    'div',
    { class: 'booking-page__success', role: 'status' },
    h(
      'div',
      { class: 'booking-page__success-title' },
      h('span', { class: 'booking-page__success-icon', 'aria-hidden': 'true' }, '📅'),
      `Бронь ${booking.code} оформлена`,
    ),
    h(
      'p',
      { class: 'booking-page__success-text' },
      `${booking.guestName}, ждём вас с ${formatRuDate(booking.checkIn)} по ${formatRuDate(booking.checkOut)} (${pluralizeNights(booking.nights)}). Итоговая сумма `,
      h('strong', null, `${booking.totalPrice.toLocaleString('ru-RU')} ₽`),
      ' — оплата при заселении наличными или картой. Гена уже протёр пульт!',
    ),
    h(
      'div',
      { class: 'booking-page__success-footer' },
      h('span', { class: 'booking-page__success-check', 'aria-hidden': 'true' }, '✓'),
      h('span', null, 'Заявка зафиксирована в тестовом режиме шаблона'),
    ),
  );
