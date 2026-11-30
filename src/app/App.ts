import { AboutUs } from '../pages/AboutPage/AboutPage';
import { h } from '../utils/dom';
import { DEFAULT_ROUTE, getActivePath, RoutePath, ROUTES, shouldScrollToCatalog } from './routes';
import './App.scss';
import { Page } from '../types';
import { AppOptions } from './appTypes';
import { CatalogPage } from '../pages/CatalogPage/CatalogPage';
import { createBookingPage } from '../pages/BookingPage/BookingPage';
import { store } from '../features/filtering/filtersStore';
import { APARTMENTS } from '../data/apartments';
import { Footer } from '../components/footer/Footer';
import { Header } from '../components/header/Header';

/** Сколько пузырей описано в App.scss (список $bubbles) */
const BUBBLES_COUNT = 8;
const INITIAL_HASH = `#${DEFAULT_ROUTE}`;

const getCurrentPath = (): RoutePath => getActivePath(window.location.hash);

/** Декоративный фон из пузырей. Скрыт от скринридеров. */
const createBubbles = (): HTMLElement =>
  h('div', { class: 'bubbles', 'aria-hidden': 'true' }, ...Array.from({ length: BUBBLES_COUNT }, () => h('i')));

/**
 * Каркас приложения: фон из пузырей, шапка с навигацией и контейнер <main> для страниц.
 *
 * При смене хэша в адресе заново создаётся только шапка, чтобы подсветка
 * активной ссылки была актуальной. Сам <main> не трогаем: в него роутер
 * будет вставлять содержимое страниц.
 */
export const App = ({ apartments = APARTMENTS, filterStore = store }: AppOptions = {}): HTMLElement => {
  // Ставим стартовый хэш #/about только если адресная строка пустая
  if (window.location.hash !== INITIAL_HASH && !window.location.hash.startsWith(`#${ROUTES.booking}`)) {
    window.history.replaceState(null, '', INITIAL_HASH);
  }

  const main = h('main', { class: 'app__main' });
  const headerPath = (): RoutePath =>
    window.location.hash.startsWith(`#${ROUTES.booking}`) ? ROUTES.booking : getCurrentPath();

  const root = h('div', { class: 'app' }, createBubbles(), Header(headerPath()), main, Footer());

  let activePage: Page | null = null;

  const navigateTo = (route: RoutePath): void => {
    window.location.hash = `#${route}`;
  };

  const renderPage = (path: RoutePath): Page => {
    const hash = window.location.hash;
    if (hash.startsWith(`#${ROUTES.booking}`)) {
      const slug = hash.split('/')[2];
      const apartment = apartments.find((a) => a.slug === slug);
      if (apartment) {
        return createBookingPage(apartment);
      }
    }

    switch (path) {
      case ROUTES.catalog:
        return CatalogPage(filterStore, apartments, {
          onSelect: (apartment) => {
            window.location.hash = `${ROUTES.booking}/${apartment.slug}`;
          },
        });

      case ROUTES.about:
      default:
        return {
          element: AboutUs({
            onGoToSearch: () => navigateTo(ROUTES.catalog),
          }),
        };
    }
  };

  const renderRoute = (): void => {
    activePage?.destroy?.();

    const hash = window.location.hash;
    const currentPath = getCurrentPath();
    const nextPage = renderPage(currentPath);

    activePage = nextPage;
    main.replaceChildren(nextPage.element);

    if (shouldScrollToCatalog(hash)) {
      setTimeout(() => {
        document.querySelector('#catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  renderRoute();

  window.addEventListener('hashchange', () => {
    root.querySelector('header')?.replaceWith(Header(headerPath()));
    renderRoute();
  });

  return root;
};
