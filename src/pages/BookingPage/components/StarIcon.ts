import { svg } from '../../../utils/dom';

export const createStarIcon = (): SVGElement =>
  svg(
    'svg',
    {
      class: 'booking-page__star',
      width: 16,
      height: 16,
      viewBox: '0 0 24 24',
      fill: 'currentColor',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    svg('path', {
      d: 'M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z',
    }),
  );
