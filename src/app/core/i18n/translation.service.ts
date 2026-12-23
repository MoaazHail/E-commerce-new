import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { EN } from '../../lib/i18n/en';
import { AR } from '../../lib/i18n/ar';

export type Lang = 'en' | 'ar';
export type TranslateParams = Record<string, string | number | null | undefined>;

const STORAGE_KEY = 'lang';
const DICTIONARIES: Record<Lang, object> = { en: EN, ar: AR };

/**
 * Lightweight signal based i18n.
 * - `t('cart.title')` returns the text for the active language (falls back to English, then to the key).
 * - Switching language updates <html lang/dir> and swaps Bootstrap LTR/RTL stylesheet.
 */
@Injectable({ providedIn: 'root' })
export class TranslationService {
  private _document = inject(DOCUMENT);

  readonly lang = signal<Lang>(this.readStoredLang() ?? 'en');
  readonly isRtl = computed(() => this.lang() === 'ar');

  constructor() {
    effect(() => this.applyToDocument(this.lang()));
  }

  setLang(lang: Lang) {
    this.lang.set(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
  }

  /** Uses the store default language only when the visitor never picked one. */
  applyDefault(lang: Lang | undefined) {
    if (lang && !this.readStoredLang()) this.lang.set(lang);
  }

  toggle() {
    this.setLang(this.lang() === 'en' ? 'ar' : 'en');
  }

  t(key: string, params?: TranslateParams): string {
    const value = this.lookup(DICTIONARIES[this.lang()], key) ?? this.lookup(EN, key) ?? key;
    if (!params) return value;
    return value.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name) => `${params[name] ?? ''}`);
  }

  private lookup(dictionary: object, key: string): string | undefined {
    const value = key
      .split('.')
      .reduce<any>((node, part) => (node == null ? undefined : node[part]), dictionary);
    return typeof value === 'string' ? value : undefined;
  }

  private readStoredLang(): Lang | null {
    try {
      const lang = localStorage.getItem(STORAGE_KEY);
      return lang === 'ar' || lang === 'en' ? lang : null;
    } catch {
      return null;
    }
  }

  private applyToDocument(lang: Lang) {
    const html = this._document.documentElement;
    const rtl = lang === 'ar';
    html.lang = lang;
    html.dir = rtl ? 'rtl' : 'ltr';

    const bootstrapLink = this._document.getElementById('bootstrap-css') as HTMLLinkElement | null;
    if (bootstrapLink) {
      bootstrapLink.href = `assets/css/bootstrap${rtl ? '.rtl' : ''}.min.css`;
    }
  }
}
