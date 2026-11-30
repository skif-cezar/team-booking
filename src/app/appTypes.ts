import { Store } from '../features/filtering/filtersStore';
import { Apartment } from '../types';

export interface AppOptions {
  apartments?: readonly Apartment[];
  filterStore?: Store;
}
