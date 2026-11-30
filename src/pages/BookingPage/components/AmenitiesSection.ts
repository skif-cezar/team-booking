import { createAmenityIcon } from '../../../assets/icons/amenityIcons';
import { Apartment } from '../../../types';
import { h } from '../../../utils/dom';

export const createAmenitiesSection = (apartment: Apartment): HTMLElement[] => [
  h('h2', null, 'Удобства в квартире'),
  h(
    'div',
    { class: 'booking-page__amenities' },
    ...apartment.amenities.map((a) =>
      h(
        'div',
        { class: 'booking-page__amenity' },
        h('span', { class: 'booking-page__amenity-icon', 'aria-hidden': 'true' }, createAmenityIcon(a.icon)),
        h('div', null, h('h3', null, a.title), h('p', null, a.note)),
      ),
    ),
  ),
];
