import { Apartment } from '../../../types';
import { h } from '../../../utils/dom';
import { createPinIcon } from './PinIcon';
import { createStarIcon } from './StarIcon';

export const createHero = (apartment: Apartment): HTMLElement =>
  h(
    'header',
    { class: 'booking-page__hero' },
    h(
      'div',
      { class: 'booking-page__meta' },
      h('span', { class: 'booking-page__category' }, apartment.category),
      h('span', { class: 'booking-page__address' }, createPinIcon(), `${apartment.address} (${apartment.district})`),
      h('span', { class: 'booking-page__dot', 'aria-hidden': 'true' }, '·'),
      h(
        'span',
        { class: 'booking-page__rating' },
        createStarIcon(),
        `${apartment.rating} (${apartment.reviewsCount} отзывов)`,
      ),
    ),
    h('h1', { class: 'booking-page__title' }, apartment.title),
    h(
      'p',
      { class: 'booking-page__facts' },
      `${apartment.rooms} комн. · ${apartment.areaSqm} м² · до ${apartment.maxGuests} гостя`,
    ),
  );
