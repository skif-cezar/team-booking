import { WEEKDAYS_RU } from '../../../utils/date';
import { h } from '../../../utils/dom';

export const createWeekdaysRow = (): HTMLElement =>
  h(
    'ul',
    { class: 'calendar__weekdays', 'aria-hidden': 'true' },
    ...WEEKDAYS_RU.map((dayName) => h('li', { class: 'calendar__weekday' }, dayName)),
  );
