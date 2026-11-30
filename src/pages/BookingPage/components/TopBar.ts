import { Apartment } from '../../../types';
import { h } from '../../../utils/dom';

export const createTopBar = (apartment: Apartment): HTMLElement =>
  h(
    'div',
    { class: 'booking-page__topbar' },
    h(
      'a',
      { class: 'booking-page__back', href: '#/catalog' },
      h('span', { class: 'booking-page__back-icon', 'aria-hidden': 'true' }, '←'),
      'Назад к поиску жилья',
    ),
    h(
      'a',
      {
        class: 'booking-page__external',
        href: `#/booking/${apartment.slug}`,
        target: '_blank',
        rel: 'noopener noreferrer',
      },
      'Открыть в отдельной вкладке браузера',
      h('span', { class: 'booking-page__external-icon', 'aria-hidden': 'true' }, '↗'),
    ),
  );
