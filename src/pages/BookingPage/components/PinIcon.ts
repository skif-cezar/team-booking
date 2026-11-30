import { svg } from '../../../utils/dom';

export const createPinIcon = (): SVGElement =>
  svg(
    'svg',
    {
      class: 'booking-page__pin',
      width: 16,
      height: 16,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    svg('path', { d: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z' }),
    svg('circle', { cx: 12, cy: 10, r: 3 }),
  );
