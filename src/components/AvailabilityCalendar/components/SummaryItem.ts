import { BusyDateEntry } from '../../../types';
import { h } from '../../../utils/dom';

export const createSummaryItem = (entry: BusyDateEntry): HTMLElement =>
  h(
    'li',
    { class: 'calendar__summary-item' },
    h('time', { class: 'calendar__summary-date', datetime: entry.iso }, entry.formattedDate),
    h('span', { class: 'calendar__summary-sep', 'aria-hidden': 'true' }, '—'),
    h('span', { class: 'calendar__summary-note' }, entry.reason),
  );
