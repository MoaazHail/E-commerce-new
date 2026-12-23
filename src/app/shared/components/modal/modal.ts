import { Component, DOCUMENT, HostListener, inject, input, OnDestroy, OnInit, output } from '@angular/core';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

/**
 * Generic modal shell. It only knows how to look like a modal and how to close;
 * the content is projected by the parent:
 *
 * <app-modal title="products.addTitle" icon="package" (closed)="close()">
 *   ...body...
 *   <div modal-footer>...buttons...</div>
 * </app-modal>
 *
 * Render it with @if (...) so its content is created fresh every time it opens.
 */
@Component({
  selector: 'app-modal',
  standalone: false,
  templateUrl: './modal.html',
  styleUrl: './modal.css',
})
export class Modal implements OnInit, OnDestroy {
  private _document = inject(DOCUMENT);

  /** Translation key */
  title = input<string>('');
  icon = input<string | null>(null);
  /** Bootstrap color of the icon badge: success | danger | warning | primary ... */
  tone = input<string>('success');
  size = input<ModalSize>('md');
  closeOnBackdrop = input<boolean>(true);

  closed = output<void>();

  ngOnInit(): void {
    this._document.body.classList.add('modal-open');
  }

  ngOnDestroy(): void {
    this._document.body.classList.remove('modal-open');
  }

  @HostListener('document:keydown.escape')
  close() {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent) {
    if (this.closeOnBackdrop() && event.target === event.currentTarget) this.close();
  }
}
