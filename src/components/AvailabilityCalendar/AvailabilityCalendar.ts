import { AvailabilityCalendarComponent, AvailabilityCalendarState, BusyNoticeState, IsoDate } from '../../types';
import { h } from '../../utils/dom';
import './AvailabilityCalendar.scss';
import { buildMonthCells, getMonthBusyEntries } from './calendarCells';
import {
  formatMonthTitle,
  getAvailableMonths,
  getInitialMonth,
  resolveActiveMonth,
  shiftMonthKey,
} from './calendarDates';
import { buildBusyNotice, normalizeCalendarState } from './calendarState';
import { createLegend } from './components/CalendarLegend';
import { createChevronSvg } from './components/ChevronIcon';
import { createDayNode } from './components/DayNode';
import { createSummaryItem } from './components/SummaryItem';
import { createWeekdaysRow } from './components/WeekdaysRow';

/** Компонент Календарь */
export const createAvailabilityCalendar = (
  initialState: AvailabilityCalendarState,
  onSelectDate?: (date: IsoDate) => void,
): AvailabilityCalendarComponent & {
  showNotice: (message: string) => void;
  clearNotice: () => void;
} => {
  let state: Required<AvailabilityCalendarState> = normalizeCalendarState(initialState);
  let availableMonths = getAvailableMonths(state.apartment.bookedDates, state.today);
  let activeMonth = getInitialMonth(availableMonths, state.today);
  let inspectedBusyDate: IsoDate | null = null;
  let customNoticeMessage: string | null = null;

  const monthTitleEl = h('h3', {
    id: 'calendar-month',
    class: 'calendar__month',
  });

  const prevBtn = h(
    'button',
    { type: 'button', class: 'calendar__nav-btn', 'aria-label': 'Предыдущий месяц' },
    createChevronSvg('left'),
  ) as HTMLButtonElement;

  const nextBtn = h(
    'button',
    { type: 'button', class: 'calendar__nav-btn', 'aria-label': 'Следующий месяц' },
    createChevronSvg('right'),
  ) as HTMLButtonElement;

  const daysGridEl = h('div', { class: 'calendar__days' });
  const noticeDateEl = h('strong', { class: 'calendar__notice-date' });
  const noticeReasonEl = h('span', { class: 'calendar__notice-reason' });
  const noticeTextEl = h('p', { class: 'calendar__notice-text' }, noticeDateEl, ' ', noticeReasonEl);
  const noticeHideBtn = h('button', { type: 'button', class: 'calendar__notice-close' }, 'Скрыть') as HTMLButtonElement;

  const noticeEl = h(
    'div',
    { class: 'calendar__notice', role: 'status', 'aria-live': 'polite' },
    noticeTextEl,
    noticeHideBtn,
  );

  const summaryTitleEl = h('h4', { class: 'calendar__summary-title' });
  const summaryListEl = h('ul', { class: 'calendar__summary-list' });

  const renderNotice = (notice: BusyNoticeState | null): void => {
    if (customNoticeMessage) {
      noticeEl.hidden = false;
      noticeTextEl.replaceChildren(h('span', { class: 'calendar__notice-reason' }, customNoticeMessage));
      return;
    }

    if (!notice) {
      noticeEl.hidden = true;
      return;
    }

    noticeEl.hidden = false;
    noticeDateEl.textContent = `${notice.formattedDate}:`;
    noticeReasonEl.textContent = notice.reasonText;
    noticeTextEl.replaceChildren(noticeDateEl, ' ', noticeReasonEl);
  };

  const render = (): void => {
    const { today, selectedDates, apartment } = state;
    const { bookedDates } = apartment;

    monthTitleEl.textContent = formatMonthTitle(activeMonth);
    prevBtn.disabled = activeMonth <= availableMonths[0];
    nextBtn.disabled = activeMonth >= availableMonths[availableMonths.length - 1];

    const cells = buildMonthCells(activeMonth, today, bookedDates, selectedDates, inspectedBusyDate);
    daysGridEl.replaceChildren(
      ...cells.map((cell) =>
        createDayNode(
          cell,
          (freeDate) => {
            customNoticeMessage = null;
            onSelectDate?.(freeDate);
          },
          (busyDate) => {
            customNoticeMessage = null;
            inspectedBusyDate = busyDate;
            render();
          },
        ),
      ),
    );

    renderNotice(buildBusyNotice(inspectedBusyDate, bookedDates));

    const busyEntries = getMonthBusyEntries(activeMonth, bookedDates);
    summaryTitleEl.textContent = `Занятые даты в этом месяце (${busyEntries.length})`;
    summaryListEl.replaceChildren(...busyEntries.map(createSummaryItem));
  };

  noticeHideBtn.addEventListener('click', () => {
    inspectedBusyDate = null;
    customNoticeMessage = null;
    render();
  });

  prevBtn.addEventListener('click', () => {
    activeMonth = shiftMonthKey(activeMonth, -1);
    render();
  });

  nextBtn.addEventListener('click', () => {
    activeMonth = shiftMonthKey(activeMonth, 1);
    render();
  });

  const element = h(
    'section',
    { class: 'calendar', 'aria-labelledby': 'calendar-title' },
    h('h2', { id: 'calendar-title', class: 'calendar__heading' }, 'Календарь доступности'),
    h(
      'div',
      { class: 'calendar__card' },
      h(
        'header',
        { class: 'calendar__header' },
        h(
          'div',
          { class: 'calendar__title-group' },
          monthTitleEl,
          h('p', { class: 'calendar__hint' }, 'Нажмите на свободную дату для выбора заезда и выезда'),
        ),
        h('nav', { class: 'calendar__nav', 'aria-label': 'Навигация по месяцам' }, prevBtn, nextBtn),
      ),
      createLegend(),
      h(
        'div',
        {
          class: 'calendar__grid-wrapper',
          role: 'group',
          'aria-labelledby': 'calendar-month',
        },
        createWeekdaysRow(),
        daysGridEl,
      ),
      noticeEl,
      h('footer', { class: 'calendar__summary' }, summaryTitleEl, summaryListEl),
    ),
  ) as HTMLElement;

  render();

  return {
    element,
    sync: (nextState) => {
      state = normalizeCalendarState({ ...state, ...nextState }, state.today);
      availableMonths = getAvailableMonths(state.apartment.bookedDates, state.today);
      activeMonth = resolveActiveMonth(activeMonth, availableMonths, state.today);

      if (inspectedBusyDate && !state.apartment.bookedDates[inspectedBusyDate]) {
        inspectedBusyDate = null;
      }

      render();
    },
    showNotice: (message: string) => {
      inspectedBusyDate = null;
      customNoticeMessage = message;
      render();
    },
    clearNotice: () => {
      if (customNoticeMessage) {
        customNoticeMessage = null;
        render();
      }
    },
  };
};
