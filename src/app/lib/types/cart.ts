import { Product } from './product';

/** One line of the cart kept in localStorage (guests and users). */
export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UserCart {
  createdAt: string;
  deletedAt: null;
  items: {
    price: number;
    product: Product;
    quantity: number;
    _id: string;
  }[];
  totalPrice: number;
  updatedAt: string;
  user: string;
  __v: number;
  _id: string;
}
