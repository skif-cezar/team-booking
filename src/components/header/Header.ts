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

const createLink = ({ path, label }: NavLink, activePath: RoutePath): HTMLAnchorElement => {
  // На странице бронирования навигация не подсвечивается
  const isActive = path === activePath;

  return h(
    'a',
    {
      class: isActive ? 'header__link header__link--active' : 'header__link',
      href: `#${path}`,
      'aria-current': isActive ? 'page' : null,
    },
    label,
  );
};

/**
 * Шапка сайта: логотип и навигация «О нас» / «Поиск жилья».
 *
 * @param activePath - Активный маршрут (результат getActivePath); на странице
 *   бронирования передавайте путь, которого нет в NAV_LINKS, чтобы ничего не подсвечивалось
 */
export const Header = (activePath: RoutePath): HTMLElement =>
  h(
    'header',
    { class: 'header' },
    h(
      'div',
      { class: 'header__inner' },
      createLogo(),
      h('nav', { class: 'header__nav' }, ...NAV_LINKS.map((link) => createLink(link, activePath))),
    ),
  );
