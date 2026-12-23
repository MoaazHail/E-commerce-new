import { Component, computed, input } from '@angular/core';

export type StatTone = 'blue' | 'green' | 'violet' | 'orange';

/** KPI tile: label, big value, icon and the change vs the previous period. */
@Component({
  selector: 'app-stat-card',
  standalone: false,
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.css',
})
export class StatCard {
  /** Translation key */
  readonly label = input.required<string>();
  /** Already formatted value */
  readonly value = input.required<string | number>();
  readonly icon = input.required<string>();
  readonly tone = input<StatTone>('blue');
  /** % change, null = nothing to compare with, undefined = hide */
  readonly change = input<number | null | undefined>(undefined);
  readonly loading = input(false);

  readonly trend = computed(() => {
    const change = this.change();
    if (change === undefined) return null;
    if (change === null) return 'new';
    return change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
  });

  readonly changeText = computed(() => {
    const change = this.change() ?? 0;
    return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
  });
}
