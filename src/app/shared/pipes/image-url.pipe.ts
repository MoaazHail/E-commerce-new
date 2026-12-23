import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../../environments/environment.development';

const API_ORIGIN = environment.apiUrl.replace(/\/api\/v\d+\/?$/, '');
export const FALLBACK_IMAGE = 'assets/no-item.png';

/** Turns uploaded image paths (/uploads/...) into full URLs and falls back to a placeholder. */
export function resolveImageUrl(url: string | null | undefined, fallback = FALLBACK_IMAGE): string {
  if (!url) return fallback;
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (url.startsWith('/uploads/')) return `${API_ORIGIN}${url}`;
  return url;
}

@Pipe({ name: 'imageUrl', standalone: false })
export class ImageUrlPipe implements PipeTransform {
  transform(url: string | null | undefined, fallback = FALLBACK_IMAGE): string {
    return resolveImageUrl(url, fallback);
  }
}
