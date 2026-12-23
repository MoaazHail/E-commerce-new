import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { ShippingAddress } from '../../lib/types/order';

export type OrderStatusFilter = 'all' | 'processing' | 'completed' | 'delivered';

export interface OrderQuery {
  page?: number;
  limit?: number;
  status?: OrderStatusFilter;
  /** (part of) the order id */
  search?: string;
}

const toParams = ({ page = 1, limit = 10, status, search }: OrderQuery) => {
  let params = new HttpParams().set('page', page).set('limit', limit);
  if (status && status !== 'all') params = params.set('status', status);
  if (search?.trim()) params = params.set('search', search.trim());
  return params;
};

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly _api = `${environment.apiUrl}/order`;
  private _http = inject(HttpClient);

  // Create an order from the (already synced) server cart
  createCashOrder(shippingAddress: ShippingAddress): Observable<any> {
    const { city, details, phone, postalCode } = shippingAddress;
    return this._http.post(this._api, { shippingAddress: { city, details, phone, postalCode } });
  }

  getMyOrders(query: OrderQuery = {}): Observable<any> {
    return this._http.get(this._api, { params: toParams(query) });
  }

  getAllOrders(query: OrderQuery = {}): Observable<any> {
    return this._http.get(`${this._api}/all`, { params: toParams(query) });
  }

  updateOrder(orderId: string, status: { isDelivered: boolean; isPaid: boolean }): Observable<any> {
    return this._http.patch(`${this._api}/${orderId}`, status);
  }

  deleteOrder(orderId: string): Observable<any> {
    return this._http.delete(`${this._api}/${orderId}`);
  }
}
