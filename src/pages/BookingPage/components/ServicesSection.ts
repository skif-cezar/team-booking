import { Apartment } from '../../../types';
import { h } from '../../../utils/dom';
import { formatPrice } from '../../../utils/format';

export const createServicesSection = (
  apartment: Apartment,
  selectedServiceIds: Set<string>,
  onToggle: () => void,
): HTMLElement[] => [
  h(
    'div',
    { class: 'booking-page__section-header' },
    h('h2', null, 'Дополнительные услуги'),
    h('span', { class: 'booking-page__section-hint' }, 'Отметьте нужные опции для добавления в расчёт'),
  ),
  h(
    'div',
    { class: 'booking-page__services' },
    ...apartment.services.map((service) => {
      const serviceKey = service.id || service.title;
      return h(
        'label',
        { class: 'booking-page__service' },
        h('input', {
          type: 'checkbox',
          class: 'booking-page__checkbox',
          checked: selectedServiceIds.has(serviceKey),
          onChange: (e: Event) => {
            if ((e.target as HTMLInputElement).checked) {
              selectedServiceIds.add(serviceKey);
            } else {
              selectedServiceIds.delete(serviceKey);
            }
            onToggle();
          },
        }),
        h(
          'div',
          { class: 'booking-page__service-info' },
          h('span', { class: 'booking-page__service-title' }, service.title),
          h('p', { class: 'booking-page__service-desc' }, service.description),
        ),
        h(
          'div',
          { class: 'booking-page__service-price' },
          h('span', { class: 'booking-page__price-amount' }, formatPrice(service.price)),
          h('span', { class: 'booking-page__price-unit' }, service.unit),
        ),
      );
    }),
  ),
];
