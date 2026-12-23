import { Component, computed, input, output } from '@angular/core';
import { TranslateParams } from '../../../core/i18n/translation.service';

export type DialogVariant = 'danger' | 'warning' | 'info' | 'success';

const ICONS: Record<DialogVariant, string> = {
  danger: 'triangle-alert',
  warning: 'triangle-alert',
  info: 'info',
  success: 'circle-check',
};

/**
 * Confirmation / warning dialog built on top of <app-modal>.
 * All texts are translation keys.
 *
 * <app-confirm-dialog variant="danger" title="..." message="..." (confirmed)="..." (cancelled)="..." />
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: false,
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  title = input.required<string>();
  message = input<string>('');
  messageParams = input<TranslateParams | undefined>(undefined);
  confirmText = input<string>('common.confirm');
  cancelText = input<string>('common.cancel');
  variant = input<DialogVariant>('danger');
  showCancel = input<boolean>(true);
  loading = input<boolean>(false);

  confirmed = output<void>();
  cancelled = output<void>();

  icon = computed(() => ICONS[this.variant()]);
}
