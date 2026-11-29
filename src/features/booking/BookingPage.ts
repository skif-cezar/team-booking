import { Apartment, Page, IsoDate } from '../../types';
import { h, svg } from '../../utils/dom';
import { createAvailabilityCalendar } from '../../components/AvailabilityCalendar/AvailabilityCalendar';
import { saveBooking } from './bookingService';
import { createAmenityIcon } from '../../utils/amenityIcons';
import { MONTHS_GENITIVE_RU } from '../filtering/constants';
import './BookingPage.scss';

const formatRuDate = (iso: IsoDate): string => {
  const [year, month, day] = iso.split('-');
  return `${Number(day)} ${MONTHS_GENITIVE_RU[Number(month) - 1]} ${year}`;
};

const pluralizeNights = (count: number): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} ночь`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} ночи`;
  return `${count} ночей`;
};

const createPinIcon = (): SVGElement =>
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

const createStarIcon = (): SVGElement =>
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

const createSuccessBanner = (booking: {
  code: string;
  guestName: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  nights: number;
  totalPrice: number;
}): HTMLElement =>
  h(
    'div',
    { class: 'booking-page__success', role: 'status' },
    h(
      'div',
      { class: 'booking-page__success-title' },
      h('span', { class: 'booking-page__success-icon', 'aria-hidden': 'true' }, '📅'),
      `Бронь ${booking.code} оформлена`,
    ),
    h(
      'p',
      { class: 'booking-page__success-text' },
      `${booking.guestName}, ждём вас с ${formatRuDate(booking.checkIn)} по ${formatRuDate(booking.checkOut)} (${pluralizeNights(booking.nights)}). Итоговая сумма `,
      h('strong', null, `${booking.totalPrice.toLocaleString('ru-RU')} ₽`),
      ' — оплата при заселении наличными или картой. Гена уже протёр пульт!',
    ),
    h(
      'div',
      { class: 'booking-page__success-footer' },
      h('span', { class: 'booking-page__success-check', 'aria-hidden': 'true' }, '✓'),
      h('span', null, 'Заявка зафиксирована в тестовом режиме шаблона'),
    ),
  );

export const createBookingPage = (apartment: Apartment): Page => {
  let checkIn: IsoDate | null = null;
  let checkOut: IsoDate | null = null;
  let guests = 1;
  let guestName = '';
  const selectedServiceIds = new Set<string>();

  // Состояние для блока подтверждённой брони
  let confirmedBooking: {
    code: string;
    guestName: string;
    checkIn: IsoDate;
    checkOut: IsoDate;
    nights: number;
    totalPrice: number;
  } | null = null;

  const container = h('div', { class: 'booking-page' });

  // Инициализируем календарь доступности один раз
  const calendar = createAvailabilityCalendar({ apartment }, (date) => {
    if (!checkIn || (checkIn && checkOut)) {
      checkIn = date;
      checkOut = null;
    } else if (date > checkIn) {
      checkOut = date;
    } else {
      checkIn = date;
      checkOut = null;
    }
    render();
  });

  // Подсчёт количества ночей
  const getNightsCount = (): number => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn).getTime();
    const end = new Date(checkOut).getTime();
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const render = () => {
    calendar.sync({
      apartment,
      selectedDates: [checkIn, checkOut].filter(Boolean) as IsoDate[],
    });

    const nights = getNightsCount();
    const isDatesValid = nights > 0;
    const isReady = isDatesValid && guestName.trim().length > 0;

    // Считаем стоимость выбранных доп. услуг
    const servicesTotal = apartment.services
      .filter((s) => selectedServiceIds.has(s.id || s.title))
      .reduce((sum, s) => sum + s.price, 0);

    const rentTotal = nights * apartment.pricePerNight;
    const grandTotal = rentTotal + servicesTotal;

    const bookingAction = h(
      'button',
      {
        class: 'booking-page__cta',
        disabled: !isReady,
        onClick: () => {
          if (checkIn && checkOut && nights > 0 && guestName.trim().length > 0) {
            const bookingId = crypto.randomUUID();
            const randomNum = Math.floor(1000 + Math.random() * 9000);
            const code = `ГБ-${randomNum}`;

            saveBooking({
              id: bookingId,
              propertyId: apartment.id,
              userId: 'user-1',
              guestName: guestName.trim(),
              checkIn,
              checkOut,
              guests,
              totalPrice: grandTotal,
              status: 'confirmed',
              createdAt: new Date().toISOString(),
            });

            confirmedBooking = {
              code,
              guestName: guestName.trim(),
              checkIn,
              checkOut,
              nights,
              totalPrice: grandTotal,
            };

            const card = container.querySelector('.booking-page__card');
            if (card) {
              card.querySelector('.booking-page__success')?.remove();
              card.append(createSuccessBanner(confirmedBooking));
            }
          }
        },
      },
      'Забронировать',
    );

    // Генерация опций для селекта гостей
    const guestOptions = Array.from({ length: apartment.maxGuests }, (_, i) => {
      const count = i + 1;
      const label = count === 1 ? '1 гость' : count < 5 ? `${count} гостя` : `${count} гостей`;
      return h('option', { value: String(count), selected: guests === count }, label);
    });

    const successBanner = confirmedBooking
      ? h(
          'div',
          { class: 'booking-page__success', role: 'status' },
          h(
            'div',
            { class: 'booking-page__success-title' },
            h('span', { class: 'booking-page__success-icon', 'aria-hidden': 'true' }, '📅'),
            `Бронь ${confirmedBooking.code} оформлена`,
          ),
          h(
            'p',
            { class: 'booking-page__success-text' },
            `${confirmedBooking.guestName}, ждём вас с ${formatRuDate(confirmedBooking.checkIn)} по ${formatRuDate(confirmedBooking.checkOut)} (${pluralizeNights(confirmedBooking.nights)}). Итоговая сумма `,
            h('strong', null, `${confirmedBooking.totalPrice.toLocaleString('ru-RU')} ₽`),
            ' — оплата при заселении наличными или картой. Гена уже протёр пульт!',
          ),
          h(
            'div',
            { class: 'booking-page__success-footer' },
            h('span', { class: 'booking-page__success-check', 'aria-hidden': 'true' }, '✓'),
            h('span', null, 'Заявка зафиксирована в тестовом режиме шаблона'),
          ),
        )
      : null;

    // Карточка бронирования (правая колонка)
    const bookingCard = h(
      'aside',
      { class: 'booking-page__booking' },
      h(
        'div',
        { class: 'booking-page__card' },
        h(
          'div',
          { class: 'booking-page__card-header' },
          h(
            'div',
            { class: 'booking-page__price' },
            `${apartment.pricePerNight.toLocaleString('ru-RU')} ₽ `,
            h('span', { class: 'booking-page__price-unit-label' }, '/ сутки'),
          ),
          h('span', { class: 'booking-page__guests-badge' }, `до ${apartment.maxGuests} гостя`),
        ),

        h(
          'div',
          { class: 'booking-page__dates-row' },
          h(
            'label',
            { class: 'booking-page__field' },
            h('span', { class: 'booking-page__label' }, 'ЗАЕЗД'),
            h('input', {
              type: 'date',
              class: 'booking-page__input',
              value: checkIn ?? '',
              onChange: (e: Event) => {
                checkIn = (e.target as HTMLInputElement).value as IsoDate;
                if (checkOut && checkOut <= checkIn) checkOut = null;
                render();
              },
            }),
          ),
          h(
            'label',
            { class: 'booking-page__field' },
            h('span', { class: 'booking-page__label' }, 'ВЫЕЗД'),
            h('input', {
              type: 'date',
              class: 'booking-page__input',
              value: checkOut ?? '',
              min: checkIn ?? undefined,
              onChange: (e: Event) => {
                checkOut = (e.target as HTMLInputElement).value as IsoDate;
                render();
              },
            }),
          ),
        ),

        h(
          'label',
          { class: 'booking-page__field' },
          h('span', { class: 'booking-page__label' }, 'КОЛИЧЕСТВО ГОСТЕЙ'),
          h(
            'div',
            { class: 'booking-page__select-wrap' },
            h(
              'select',
              {
                class: 'booking-page__select',
                onChange: (e: Event) => {
                  guests = Number((e.target as HTMLSelectElement).value);
                },
              },
              ...guestOptions,
            ),
          ),
        ),

        h(
          'label',
          { class: 'booking-page__field' },
          h('span', { class: 'booking-page__label' }, 'ВАШЕ ИМЯ (ДЛЯ КЛЮЧА ПОД КОВРИКОМ)'),
          h('input', {
            type: 'text',
            class: 'booking-page__input',
            placeholder: 'Например: Толик Полено',
            value: guestName,
            onInput: (e: Event) => {
              guestName = (e.target as HTMLInputElement).value;
              const btn = container.querySelector('.booking-page__cta') as HTMLButtonElement;
              if (btn) btn.disabled = !(isDatesValid && guestName.trim().length > 0);
            },
          }),
        ),

        h(
          'div',
          { class: 'booking-page__summary-row' },
          h(
            'span',
            null,
            isDatesValid
              ? `${apartment.pricePerNight.toLocaleString('ru-RU')} ₽ × ${nights} сут.`
              : 'Выберите даты заезда и выезда',
          ),
          h('span', null, isDatesValid ? `${rentTotal.toLocaleString('ru-RU')} ₽` : '—'),
        ),

        h(
          'div',
          { class: 'booking-page__total-row' },
          h('span', null, 'Итого'),
          h('span', null, isDatesValid ? `${grandTotal.toLocaleString('ru-RU')} ₽` : '—'),
        ),

        bookingAction,
        ...(successBanner ? [successBanner] : []),
      ),
    );

    const topBar = h(
      'div',
      { class: 'booking-page__topbar' },
      h(
        'a',
        { class: 'booking-page__back', href: '#/catalog' },
        h('span', { class: 'booking-page__back-icon', 'aria-hidden': 'true' }, '←'),
        'Назад к поиску жилья',
      ),
      h(
        'a',
        {
          class: 'booking-page__external',
          href: `#/booking/${apartment.slug}`,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
        'Открыть в отдельной вкладке браузера',
        h('span', { class: 'booking-page__external-icon', 'aria-hidden': 'true' }, '↗'),
      ),
    );

    const meta = h(
      'div',
      { class: 'booking-page__meta' },
      h('span', { class: 'booking-page__category' }, apartment.category),
      h('span', { class: 'booking-page__address' }, createPinIcon(), `${apartment.address} (${apartment.district})`),
      h('span', { class: 'booking-page__dot', 'aria-hidden': 'true' }, '·'),
      h(
        'span',
        { class: 'booking-page__rating' },
        createStarIcon(),
        `${apartment.rating} (${apartment.reviewsCount} отзывов)`,
      ),
    );

    const facts = h(
      'p',
      { class: 'booking-page__facts' },
      `${apartment.rooms} комн. · ${apartment.areaSqm} м² · до ${apartment.maxGuests} гостя`,
    );

    container.replaceChildren(
      topBar,
      h(
        'header',
        { class: 'booking-page__hero' },
        meta,
        h('h1', { class: 'booking-page__title' }, apartment.title),
        facts,
      ),
      h(
        'div',
        { class: 'booking-page__layout' },
        h(
          'div',
          { class: 'booking-page__info' },
          h(
            'div',
            { class: 'booking-page__image-wrap' },
            h('img', {
              class: 'booking-page__image',
              src: apartment.imageUrl,
              alt: apartment.title,
              loading: 'lazy',
            }),
          ),
          h(
            'section',
            { class: 'booking-page__section' },
            h('h2', null, 'Подробное описание'),
            ...apartment.fullDescription.map((p) => h('p', null, p)),
          ),
          h('h2', null, 'Удобства в квартире'),
          h(
            'div',
            { class: 'booking-page__amenities' },
            ...apartment.amenities.map((a) =>
              h(
                'div',
                { class: 'booking-page__amenity' },
                h('span', { class: 'booking-page__amenity-icon', 'aria-hidden': 'true' }, createAmenityIcon(a.icon)),
                h('div', null, h('h3', null, a.title), h('p', null, a.note)),
              ),
            ),
          ),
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
                    render();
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
                  h(
                    'span',
                    { class: 'booking-page__price-amount' },
                    service.price === 0 ? 'Бесплатно' : `${service.price.toLocaleString('ru-RU')} ₽`,
                  ),
                  h('span', { class: 'booking-page__price-unit' }, service.unit),
                ),
              );
            }),
          ),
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
          h('div', { class: 'booking-page__calendar-wrap' }, calendar.element),
        ),
        bookingCard,
      ),
    );
  };

  render();
  return { element: container };
};
