export type AnalyticsRange = 7 | 30 | 90 | 365;

export interface Kpi {
  value: number;
  /** % change vs the previous period. null = no data in the previous period */
  change: number | null;
}

export interface AnalyticsOverview {
  range: AnalyticsRange;
  granularity: 'day' | 'month';
  /** Currency the money values are expressed in */
  currency: string;
  storeCurrency: string;
  /** Currencies that have orders in the period (most used first) */
  currencies: { code: string; orders: number }[];
  kpis: {
    revenue: Kpi;
    orders: Kpi;
    avgOrderValue: Kpi;
    newCustomers: Kpi;
    itemsSold: Kpi;
  };
  totals: { customers: number; products: number; categories: number; outOfStock: number };
  series: { date: string; revenue: number; orders: number }[];
  status: { delivered: number; processing: number; paid: number };
  payments: { method: 'cash' | 'visa'; orders: number; revenue: number }[];
  topProducts: {
    _id: string;
    name: string | null;
    image: string | null;
    category: string | null;
    quantity: number;
    revenue: number;
  }[];
  categories: { name: string; revenue: number; quantity: number }[];
  lowStock: { _id: string; name: string; image: string; stock: number; price: number; category: string }[];
  lowStockLimit: number;
  recentOrders: {
    _id: string;
    totalOrderPrice: number;
    currency: string;
    isDelivered: boolean;
    isPaid: boolean;
    paymentMethodType: 'cash' | 'visa';
    createdAt: string;
    user: { email: string; nameDetails?: { firstName: string; lastName: string } } | null;
  }[];
}
