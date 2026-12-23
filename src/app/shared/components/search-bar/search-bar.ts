import {
  Component,
  effect,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { debounce, distinctUntilChanged, map, timer } from 'rxjs';

/**
 * Reusable search input (header, dashboard products, dashboard orders).
 *
 * - emits (searchChange) with the trimmed, debounced, de-duplicated term
 * - optional dropdown: set [dropdownOpen] and project the results as content
 * - emits (dismissed) on outside click / Escape so the parent can close the dropdown
 */
@Component({
  selector: 'app-search-bar',
  standalone: false,
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  private _host = inject(ElementRef<HTMLElement>);

  /** Translation key */
  placeholder = input<string>('search.placeholder');
  /** Initial / external value */
  value = input<string>('');
  debounceMs = input<number>(300);
  loading = input<boolean>(false);
  dropdownOpen = input<boolean>(false);

  searchChange = output<string>();
  submitted = output<string>();
  dismissed = output<void>();
  focused = output<void>();

  readonly control = new FormControl('', { nonNullable: true });

  constructor() {
    this.control.valueChanges
      .pipe(
        map((value) => value.trim()),
        debounce((value) => timer(value ? this.debounceMs() : 0)), // clearing is instant
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((term) => this.searchChange.emit(term));

    effect(() => {
      const value = this.value();
      untracked(() => {
        if (value !== this.control.value) this.control.setValue(value, { emitEvent: false });
      });
    });
  }

  clear() {
    this.control.setValue('');
  }

  submit() {
    this.submitted.emit(this.control.value.trim());
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.dropdownOpen() && !this._host.nativeElement.contains(event.target as Node)) {
      this.dismissed.emit();
    }
  }

  @HostListener('keydown.escape')
  onEscape() {
    this.dismissed.emit();
  }
}
