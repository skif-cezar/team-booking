import { DayCellData, IsoDate } from '../../../types';
import { h } from '../../../utils/dom';
import { CalendarDayCell } from '../calendarCells';

const getDayClasses = (cell: CalendarDayCell): string => {
  const classes = ['calendar__day'];
  if (cell.isPast) classes.push('calendar__day--past');
  else if (cell.isBusy) classes.push('calendar__day--busy');
  else classes.push('calendar__day--free');

  if (cell.isSelected) classes.push('calendar__day--selected');
  if (cell.isInRange) classes.push('calendar__day--in-range');
  if (cell.isInspected) classes.push('calendar__day--inspected');

  return classes.join(' ');
};

export const createDayNode = (
  cell: DayCellData,
  onFreeDateClick?: (date: IsoDate) => void,
  onBusyDateClick?: (date: IsoDate) => void,
): HTMLElement => {
  if (cell.kind === 'empty' || !cell.iso || !cell.dayNumber) {
    return h('span', { class: 'calendar__empty', 'aria-hidden': 'true' });
  }

  if (cell.isPast) {
    return h(
      'button',
      {
        type: 'button',
        class: getDayClasses(cell),
        disabled: true,
        'aria-label': cell.ariaLabel ?? '',
      },
      h('span', { class: 'calendar__day-num' }, String(cell.dayNumber)),
    );
  }

  const attrs: Record<string, string> = {
    type: 'button',
    class: getDayClasses(cell),
    'aria-label': cell.ariaLabel ?? '',
  };

  if (!cell.isBusy) {
    attrs['aria-pressed'] = String(Boolean(cell.isSelected));
  }

  const button = h(
    'button',
    attrs,
    h('span', { class: 'calendar__day-num' }, String(cell.dayNumber)),
    h('span', { class: 'calendar__day-status' }, cell.statusLabel ?? ''),
  ) as HTMLButtonElement;

  const targetDate = cell.iso;
  button.addEventListener('click', () => {
    if (cell.isBusy) {
      onBusyDateClick?.(targetDate);
      return;
    }
    onFreeDateClick?.(targetDate);
  });

  return button;
};
