import { ApartmentCategory } from './apartment';
import { IsoDate } from './common';

export type SortOrder = 'default' | 'price-asc' | 'price-desc';

export interface SearchFilters {
  query: string; // поиск по части названия (без учёта регистра)
  category: ApartmentCategory | 'all'; // одна категория или 'all' ('Все категории')
  minPrice: number | null; // «От» (включительно), null = граница не задана
  maxPrice: number | null; // «До» (включительно), null = граница не задана
  checkIn: IsoDate | null; // дата заселения
  checkOut: IsoDate | null; // дата выезда
  guests: number | null; // минимальное число гостей, null = не задано
  sort: SortOrder; // исходный / цена ↑ / цена ↓
}

export interface Control {
  element: HTMLElement;
  sync: (state: SearchFilters) => void;
}
