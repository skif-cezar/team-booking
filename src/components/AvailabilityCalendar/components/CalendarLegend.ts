import { h, svg } from '../../../utils/dom';

export const createLegend = (): HTMLElement =>
  h(
    'ul',
    { class: 'calendar__legend', 'aria-label': 'Обозначения статусов дат' },
    h(
      'li',
      { class: 'calendar__legend-item calendar__legend-item--free' },
      svg(
        'svg',
        {
          class: 'calendar__legend-icon',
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
        svg('circle', { cx: 12, cy: 12, r: 10 }),
        svg('path', { d: 'm9 12 2 2 4-4' }),
      ),
      h('span', {}, 'Свободно'),
    ),
    h(
      'li',
      { class: 'calendar__legend-item calendar__legend-item--busy' },
      svg(
        'svg',
        {
          class: 'calendar__legend-icon',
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
        svg('path', { d: 'M4.929 4.929 19.07 19.071' }),
        svg('circle', { cx: 12, cy: 12, r: 10 }),
      ),
      h('span', { class: 'calendar__legend-text--crossed' }, 'Занято'),
    ),
    h(
      'li',
      { class: 'calendar__legend-item calendar__legend-item--selected' },
      h('span', { class: 'calendar__legend-swatch', 'aria-hidden': 'true' }),
      h('span', {}, 'Выбранные даты'),
    ),
  );
