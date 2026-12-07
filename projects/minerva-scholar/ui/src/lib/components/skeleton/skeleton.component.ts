import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import { cn } from '../../utils/cn';

export type MnvSkeletonVariant = 'text' | 'rect' | 'circle';

const ANIMATION_CLASSES = 'animate-pulse motion-reduce:animate-none';
const MULTILINE_CONTAINER_CLASSES = 'flex flex-col gap-tight w-full';
const TEXT_LINE_BASE_CLASSES = 'block h-4 rounded-default bg-surface-hover';

const VARIANT_BASE_CLASSES: Record<MnvSkeletonVariant, string> = {
  text: 'block h-4 w-full rounded-default bg-surface-hover',
  rect: 'block h-24 w-full rounded-default bg-surface-hover',
  circle: 'block size-10 shrink-0 rounded-full bg-surface-hover',
};

@Component({
  selector: 'mnv-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    'aria-hidden': 'true',
  },
  template: `
    @if (isMultiLineText()) {
      @for (index of lineIndexes(); track index) {
        <span [class]="lineClass($last)"></span>
      }
    }
  `,
})
export class MnvSkeletonComponent {
  readonly variant = input<MnvSkeletonVariant>('text');
  readonly lines = input(1, { transform: numberAttribute });
  readonly animated = input(true, { transform: booleanAttribute });
  readonly class = input<string>('');

  protected readonly resolvedLines = computed(() => {
    const value = Math.floor(this.lines());
    return Number.isFinite(value) && value >= 1 ? value : 1;
  });

  protected readonly isMultiLineText = computed(
    () => this.variant() === 'text' && this.resolvedLines() > 1,
  );

  protected readonly lineIndexes = computed(() =>
    Array.from({ length: this.resolvedLines() }, (_, index) => index),
  );

  protected readonly animationClass = computed(() => (this.animated() ? ANIMATION_CLASSES : ''));

  protected readonly hostClass = computed(() => {
    if (this.isMultiLineText()) {
      return cn(MULTILINE_CONTAINER_CLASSES, this.class());
    }

    return cn(VARIANT_BASE_CLASSES[this.variant()], this.animationClass(), this.class());
  });

  protected lineClass(isLast: boolean): string {
    return cn(TEXT_LINE_BASE_CLASSES, isLast ? 'w-3/4' : 'w-full', this.animationClass());
  }
}
