import { Booking } from '../../../types';
import { h } from '../../../utils/dom';
import { formatRuDate, pluralizeGuests, pluralizeNights } from '../../../utils/format';
import { countNightsBetween } from '../bookingPageHelpers';

export const createUserBookingsSection = (
  bookings: readonly Booking[],
  onCancelBooking: (bookingId: string) => void,
): HTMLElement | null => {
  if (bookings.length === 0) {
    return null;
  }

  return h(
    'section',
    { class: 'booking-page__user-bookings', 'aria-label': 'Ваши бронирования' },
    h('h2', null, `Ваши бронирования (${bookings.length})`),
    h(
      'ul',
      { class: 'booking-page__user-bookings-list' },
      ...bookings.map((booking) => {
        const nights = countNightsBetween(booking.checkIn, booking.checkOut);
        return h(
          'li',
          { class: 'booking-page__user-booking-item' },
          h(
            'div',
            { class: 'booking-page__user-booking-info' },
            h(
              'strong',
              { class: 'booking-page__user-booking-dates' },
              `${formatRuDate(booking.checkIn)} — ${formatRuDate(booking.checkOut)}`,
            ),
            h(
              'span',
              { class: 'booking-page__user-booking-meta' },
              `${booking.guestName} · ${pluralizeGuests(booking.guests)} · ${pluralizeNights(nights)} · ${booking.totalPrice.toLocaleString('ru-RU')} ₽`,
            ),
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'booking-page__cancel-btn',
              onClick: () => onCancelBooking(booking.id),
            },
            'Отменить бронь',
          ),
        );
      }),
    ),
  );
};
