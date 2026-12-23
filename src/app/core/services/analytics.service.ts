import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { AnalyticsOverview, AnalyticsRange } from '../../lib/types/analytics';

/** Admin analytics (dashboard overview). */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private _http = inject(HttpClient);
  private readonly _api = `${environment.apiUrl}/analytics`;

  overview(range: AnalyticsRange, currency?: string | null): Observable<AnalyticsOverview> {
    let params = new HttpParams()
      .set('range', range)
      .set('tz', Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (currency) params = params.set('currency', currency);

    return this._http
      .get<{ data: AnalyticsOverview }>(`${this._api}/overview`, { params })
      .pipe(map(({ data }) => data));
  }
}
