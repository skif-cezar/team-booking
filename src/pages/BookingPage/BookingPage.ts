import { createAvailabilityCalendar } from '../../components/AvailabilityCalendar/AvailabilityCalendar';
import { areBookedDatesAvailable } from '../../features/booking/bookingDates';
import {
  buildBookedDatesFromBookings,
  cancelBooking,
  getActiveBookingsByProperty,
  saveBooking,
} from '../../features/booking/bookingService';
import { Apartment, Booking, ConfirmedBooking, IsoDate, Page } from '../../types';
import { h } from '../../utils/dom';
import { pluralizeGuests } from '../../utils/format';
import './BookingPage.scss';
import { BUSY_RANGE_NOTICE } from './bookingPageConstants';
import { countNightsBetween, mergeBookedDates } from './bookingPageHelpers';
import { createAmenitiesSection } from './components/AmenitiesSection';
import { createHero } from './components/Hero';
import { createRulesSection } from './components/RulesSection';
import { createServicesSection } from './components/ServicesSection';
import { createSuccessBanner } from './components/SuccessBanner';
import { createTopBar } from './components/TopBar';
import { createUserBookingsSection } from './components/UserBookingsSection';

export const createBookingPage = (apartment: Apartment): Page => {
  let checkIn: IsoDate | null = null;
  let checkOut: IsoDate | null = null;
  let guests = 1;
  let guestName = '';
  const selectedServiceIds = new Set<string>();
  let confirmedBooking: ConfirmedBooking | null = null;

  const container = h('div', { class: 'booking-page' });

  const getEffectiveApartment = (): {
    effectiveApartment: Apartment;
    activeBookings: Booking[];
  } => {
    const activeBookings = getActiveBookingsByProperty(apartment.id);
    const userBookedDates = buildBookedDatesFromBookings(activeBookings);
    const effectiveApartment: Apartment = {
      ...apartment,
      bookedDates: mergeBookedDates(apartment.bookedDates, userBookedDates),
    };

    return { effectiveApartment, activeBookings };
  };

  const getNightsCount = (): number => {
    if (!checkIn || !checkOut) return 0;
    return countNightsBetween(checkIn, checkOut);
  };

  const calculatePricing = () => {
    const nights = getNightsCount();
    const isDatesValid = nights > 0;
    const selectedServices = apartment.services.filter((s) => selectedServiceIds.has(s.id || s.title));
    const servicesCount = selectedServices.length;
    const servicesTotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
    const rentTotal = nights * apartment.pricePerNight;
    const grandTotal = (isDatesValid ? rentTotal : 0) + servicesTotal;

    return {
      nights,
      isDatesValid,
      servicesCount,
      servicesTotal,
      rentTotal,
      grandTotal,
    };
  };

  const resetRangeWithNotice = (): void => {
    checkIn = null;
    checkOut = null;
    render();
    calendar.showNotice(BUSY_RANGE_NOTICE);
  };

  const trySelectCheckOut = (candidateOut: IsoDate): boolean => {
    if (!checkIn) {
      checkIn = candidateOut;
      checkOut = null;
      calendar.clearNotice();
      render();
      return true;
    }

    const { effectiveApartment } = getEffectiveApartment();
    const isAvailable = areBookedDatesAvailable(effectiveApartment.bookedDates, {
      checkIn,
      checkOut: candidateOut,
    });

    if (!isAvailable) {
      resetRangeWithNotice();
      return false;
    }

    checkOut = candidateOut;
    calendar.clearNotice();
    render();
    return true;
  };

  const calendar = createAvailabilityCalendar({ apartment }, (date) => {
    if (!checkIn || (checkIn && checkOut)) {
      checkIn = date;
      checkOut = null;
      calendar.clearNotice();
      render();
      return;
    }

    if (date <= checkIn) {
      checkIn = date;
      checkOut = null;
      calendar.clearNotice();
      render();
      return;
    }

    trySelectCheckOut(date);
  });

  const handleCancelBooking = (bookingId: string): void => {
    cancelBooking(bookingId);
    render();
  };

  const createBookingCard = (effectiveApartment: Apartment): HTMLElement => {
    const { nights, isDatesValid, servicesCount, servicesTotal, rentTotal, grandTotal } = calculatePricing();
    const isReady = isDatesValid && guestName.trim().length > 0;

    const servicesSummaryRow =
      servicesCount > 0
        ? h(
            'div',
            { class: 'booking-page__summary-row booking-page__summary-row--services' },
            h('span', null, `Доп. услуги (${servicesCount})`),
            h('span', { class: 'booking-page__services-price' }, `${servicesTotal.toLocaleString('ru-RU')} ₽`),
          )
        : null;

    const bookingAction = h(
      'button',
      {
        class: 'booking-page__cta',
        disabled: !isReady,
        onClick: () => {
          if (!checkIn || !checkOut || nights <= 0 || guestName.trim().length === 0) {
            return;
          }

          const isAvailable = areBookedDatesAvailable(effectiveApartment.bookedDates, {
            checkIn,
            checkOut,
          });

          if (!isAvailable) {
            resetRangeWithNotice();
            return;
          }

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

          checkIn = null;
          checkOut = null;
          render();
        },
      },
      'Забронировать',
    );

    const guestOptions = Array.from({ length: apartment.maxGuests }, (_, i) => {
      const count = i + 1;
      return h('option', { value: String(count), selected: guests === count }, pluralizeGuests(count));
    });

    const successBanner = confirmedBooking ? createSuccessBanner(confirmedBooking) : null;

    return h(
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
                const nextCheckIn = (e.target as HTMLInputElement).value as IsoDate;
                checkIn = nextCheckIn || null;
                if (checkIn && checkOut) {
                  if (checkOut <= checkIn) {
                    checkOut = null;
                    calendar.clearNotice();
                    render();
                    return;
                  }
                  trySelectCheckOut(checkOut);
                  return;
                }
                calendar.clearNotice();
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
                const nextCheckOut = (e.target as HTMLInputElement).value as IsoDate;
                if (!nextCheckOut) {
                  checkOut = null;
                  calendar.clearNotice();
                  render();
                  return;
                }
                if (checkIn && nextCheckOut > checkIn) {
                  trySelectCheckOut(nextCheckOut);
                  return;
                }
                checkOut = nextCheckOut;
                calendar.clearNotice();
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
              if (btn) btn.disabled = !(getNightsCount() > 0 && guestName.trim().length > 0);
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
          h(
            'span',
            { class: 'booking-page__services-price' },
            isDatesValid ? `${rentTotal.toLocaleString('ru-RU')} ₽` : '—',
          ),
        ),

        ...(servicesSummaryRow ? [servicesSummaryRow] : []),

        h(
          'div',
          { class: 'booking-page__total-row' },
          h('span', null, 'Итого'),
          h('span', null, isDatesValid || servicesCount > 0 ? `${grandTotal.toLocaleString('ru-RU')} ₽` : '—'),
        ),

        bookingAction,
        ...(successBanner ? [successBanner] : []),
      ),
    );
  };

  const render = () => {
    const { effectiveApartment, activeBookings } = getEffectiveApartment();

    calendar.sync({
      apartment: effectiveApartment,
      selectedDates: [checkIn, checkOut].filter(Boolean) as IsoDate[],
    });

    const userBookingsSection = createUserBookingsSection(activeBookings, handleCancelBooking);

    container.replaceChildren(
      createTopBar(apartment),
      createHero(apartment),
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
          ...createAmenitiesSection(apartment),
          ...createServicesSection(apartment, selectedServiceIds, render),
          ...createRulesSection(apartment),
          h('div', { class: 'booking-page__calendar-wrap' }, calendar.element),
          ...(userBookingsSection ? [userBookingsSection] : []),
        ),
        createBookingCard(effectiveApartment),
      ),
    );
  };

  render();
  return { element: container };
};
