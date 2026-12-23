import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

export interface ProductSearchParams {
  keyword?: string | null;
  page?: number;
  limit?: number;
  /** 'name' = search the product name only (dashboard), otherwise name + description */
  field?: 'name' | 'all';
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private _http = inject(HttpClient);
  private _apiUrl = `${environment.apiUrl}/products`;

  // Get Product Using page , limit
  getAllProducts(page = 1, limit = 10): Observable<any> {
    return this._http.get(this._apiUrl, { params: { page, limit } });
  }

  // Flash sales section of the home page
  getTodays(): Observable<any> {
    return this._http.get(this._apiUrl, { params: { page: 3, limit: 12 } });
  }

  // Get Product By ID
  getProductById(id: string): Observable<any> {
    return this._http.get(`${this._apiUrl}/${id}`);
  }

  /** FormData: name, description, category, price, stock + optional image (file) or imageUrl */
  addProduct(form: FormData): Observable<any> {
    return this._http.post(this._apiUrl, form);
  }

  updateProduct(form: FormData, productId: string): Observable<any> {
    return this._http.patch(`${this._apiUrl}/${productId}`, form);
  }

  // Delete A Product
  deleteProduct(productId: string): Observable<any> {
    return this._http.delete(`${this._apiUrl}/${productId}`);
  }

  searchProduct({ keyword, page = 1, limit = 10, field = 'all' }: ProductSearchParams): Observable<any> {
    let params = new HttpParams().set('page', page).set('limit', limit).set('field', field);
    if (keyword?.trim()) params = params.set('keyword', keyword.trim());
    return this._http.get(`${this._apiUrl}/search`, { params });
  }
}
