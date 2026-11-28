import { ROUTES } from '../../app/routes';
import type { RoutePath } from '../../app/routes';
import { h } from '../../utils/dom';
import './Header.scss';

interface NavLink {
  path: RoutePath;
  label: string;
}

/** Пункты меню в порядке отображения */
const NAV_LINKS: readonly NavLink[] = [
  { path: ROUTES.about, label: 'О нас' },
  { path: ROUTES.catalog, label: 'Поиск жилья' },
];

const BRAND_NAME = 'Гена Букинг';

const createLogo = (): HTMLAnchorElement =>
  h(
    'a',
    {
      class: 'header__logo',
      href: '#/',
      // Название нужно скринридеру, ведь на телефоне надпись скрыта стилями
      'aria-label': BRAND_NAME,
    },
    h('span', { class: 'header__mark', 'aria-hidden': 'true' }),
    h('span', { class: 'header__wordmark' }, 'Гена ', h('span', { class: 'header__wordmark-accent' }, 'Букинг')),
  );

const createLink = ({ path, label }: NavLink): HTMLAnchorElement => {
  const hash = window.location.hash;
  // Проверяем, что хэш начинается с пути ссылки и мы НЕ на странице бронирования
  const isBooking = hash.startsWith(`#${ROUTES.booking}`);
  const isActive = !isBooking && hash.includes(path);

  return h(
    'a',
    {
      class: isActive ? 'header__link header__link--active' : 'header__link',
      href: `#${path}`,
      // null не создаёт атрибут: aria-current есть только у активной ссылки
      'aria-current': isActive ? 'page' : null,
    },
    label,
  );
};

/**
 * Шапка сайта: логотип и навигация «О нас» / «Поиск жилья».
 * Ссылка, совпадающая с `activePath`, получает класс `header__link--active`
 * и атрибут `aria-current="page"`.
 *
 * @param activePath - Активный маршрут (результат getActivePath)
 */
export const Header = (): HTMLElement =>
  // убрали аргумент
  h(
    'header',
    { class: 'header' },
    h(
      'div',
      { class: 'header__inner' },
      createLogo(),
      h('nav', { class: 'header__nav' }, ...NAV_LINKS.map((link) => createLink(link))),
    ),
  );
