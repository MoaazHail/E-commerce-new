export interface MyOrder {
  _id: string;
  user: {
    _id: string;
    nameDetails: {
      firstName: string;
      maidenName: string;
      lastName: string;
    };
    email: string;
  };
  cartItems: Item[];
  createdAt: string;
  isDelivered: boolean;
  isPaid: boolean;
  shippingAddress?: ShippingAddress;
  paymentMethodType: 'cash' | 'visa';
  shippingPrice?: number;
  /** Currency the order was placed in */
  currency?: string;
  totalOrderPrice: number;
  updatedAt: string;
}
export interface ShippingAddress {
  city: string;
  details: string;
  phone: string;
  postalCode: string;
}
export interface Item {
  product: {
    _id: string;
    name: string;
    image: string;
    price: number;
  } | null; // null when the product was deleted
  quantity: number;
  price: number;
  _id: string;
}
