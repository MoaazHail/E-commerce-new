import { Categories } from '../../lib/types/category';

export interface CategoryState {
  items: Categories[];
  loading: boolean;
  error: string | null;
}
export const initialProductState: CategoryState = { items: [], loading: false, error: null };
