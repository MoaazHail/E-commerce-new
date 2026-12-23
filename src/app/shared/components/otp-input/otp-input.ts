import { Component, computed, ElementRef, input, model, output, viewChildren } from '@angular/core';

/**
 * 6-box one-time-code input.
 * <app-otp-input [(value)]="code" (completed)="verify($event)" />
 * Supports typing, backspace navigation, arrows and pasting the whole code.
 */
@Component({
  selector: 'app-otp-input',
  standalone: false,
  templateUrl: './otp-input.html',
  styleUrl: './otp-input.css',
})
export class OtpInput {
  length = input<number>(6);
  disabled = input<boolean>(false);
  invalid = input<boolean>(false);

  value = model<string>('');
  completed = output<string>();

  private _boxes = viewChildren<ElementRef<HTMLInputElement>>('box');

  indexes = computed(() => Array.from({ length: this.length() }, (_, i) => i));
  digits = computed(() => this.indexes().map((i) => this.value()[i] ?? ''));

  onInput(index: number, event: Event) {
    const input = event.target as HTMLInputElement;
    const typed = input.value.replace(/\D/g, '');

    if (typed.length > 1) {
      // Pasted / autofilled several digits into one box
      this.fillFrom(index, typed);
      return;
    }

    this.setDigit(index, typed);
    input.value = typed;
    if (typed) this.focus(index + 1);
  }

  onKeydown(index: number, event: KeyboardEvent) {
    if (event.key === 'Backspace' && !this.digits()[index]) {
      event.preventDefault();
      this.setDigit(index - 1, '');
      this.focus(index - 1);
    } else if (event.key === 'ArrowLeft') {
      this.focus(index + (document.dir === 'rtl' ? 1 : -1));
    } else if (event.key === 'ArrowRight') {
      this.focus(index + (document.dir === 'rtl' ? -1 : 1));
    }
  }

  onPaste(index: number, event: ClipboardEvent) {
    const pasted = (event.clipboardData?.getData('text') ?? '').replace(/\D/g, '');
    if (!pasted) return;
    event.preventDefault();
    this.fillFrom(index, pasted);
  }

  focusFirstEmpty() {
    const first = this.digits().findIndex((d) => !d);
    this.focus(first === -1 ? this.length() - 1 : first);
  }

  private fillFrom(index: number, digits: string) {
    const chars = this.digits();
    digits
      .slice(0, this.length() - index)
      .split('')
      .forEach((d, i) => (chars[index + i] = d));
    this.update(chars);
    this.focus(Math.min(index + digits.length, this.length() - 1));
  }

  private setDigit(index: number, digit: string) {
    if (index < 0 || index >= this.length()) return;
    const chars = this.digits();
    chars[index] = digit;
    this.update(chars);
  }

  private update(chars: string[]) {
    // Keep the value compact: digits after an empty box are kept in place via spaces
    const value = chars.map((c) => c || ' ').join('').trimEnd();
    this.value.set(value);
    if (/^\d+$/.test(value) && value.length === this.length()) this.completed.emit(value);
  }

  private focus(index: number) {
    const boxes = this._boxes();
    if (index < 0 || index >= boxes.length) return;
    const el = boxes[index].nativeElement;
    el.focus();
    el.select();
  }
}
