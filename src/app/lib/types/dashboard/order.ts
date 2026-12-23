import { ShippingAddress } from '../order';

export interface DashboardOrder {
  cartItems: DashboardItem[];
  createdAt: string;
  isDelivered: boolean;
  isPaid: boolean;
  paymentMethodType: 'cash' | 'visa';
  shippingPrice?: number;
  currency?: string;
  shippingAddress?: ShippingAddress;
  totalOrderPrice: number;
  updatedAt: string;
  user: {
    email: string;
    nameDetails: {
      firstName: string;
      lastName: string;
    };
    _id: string;
  } | null; // null when the user was deleted
  _id: string;
}

export interface DashboardItem {
  price: number;
  product: {
    name: string;
    price: number;
    _id: string;
  } | null;
  quantity: number;
  _id: string;
}
