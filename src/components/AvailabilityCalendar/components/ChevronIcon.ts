import { svg } from '../../../utils/dom';

export const createChevronSvg = (direction: 'left' | 'right'): SVGElement =>
  svg(
    'svg',
    {
      class: 'calendar__nav-icon',
      width: 24,
      height: 24,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    svg('path', { d: direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6' }),
  );
