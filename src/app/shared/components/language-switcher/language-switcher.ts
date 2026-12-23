import { Component, inject, input } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';

/** EN / AR toggle button. */
@Component({
  selector: 'app-language-switcher',
  standalone: false,
  template: `
    <button
      type="button"
      class="btn btn-sm d-inline-flex align-items-center gap-1"
      [class]="buttonClass()"
      [attr.aria-label]="'common.switchLanguage' | t"
      (click)="i18n.toggle()"
    >
      <lucide-icon name="languages" size="16" />
      <span>{{ i18n.lang() === 'en' ? 'العربية' : 'English' }}</span>
    </button>
  `,
})
export class LanguageSwitcher {
  protected i18n = inject(TranslationService);
  buttonClass = input<string>('btn-outline-success');
}
