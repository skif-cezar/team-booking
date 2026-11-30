import { Apartment } from '../../../types';
import { h } from '../../../utils/dom';

export const createRulesSection = (apartment: Apartment): HTMLElement[] => [
  h('h2', null, 'Правила дома'),
  h(
    'ol',
    { class: 'booking-page__rules' },
    ...apartment.houseRules.map((rule, index) =>
      h(
        'li',
        { class: 'booking-page__rule' },
        h('span', { class: 'booking-page__rule-num', 'aria-hidden': 'true' }, `0${index + 1}`),
        rule,
      ),
    ),
  ),
];
