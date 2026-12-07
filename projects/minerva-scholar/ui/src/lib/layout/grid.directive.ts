import { booleanAttribute, computed, Directive, input } from '@angular/core';
import { cn } from '../utils/cn';

export type MnvGridGap = 'tight' | 'default' | 'section';

const GAP_CLASSES: Record<MnvGridGap, string> = {
  tight: 'gap-tight',
  default: 'gap-3 sm:gap-default',
  section: 'gap-section',
};

@Directive({
  selector: '[mnvGrid]',
  host: {
    '[class]': 'hostClass()',
  },
})
export class MnvGridDirective {
  readonly gap = input<MnvGridGap>('default');
  readonly fluid = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn(
      'grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 w-full',
      this.fluid() ? '' : 'max-w-[1440px] mx-auto',
      GAP_CLASSES[this.gap()],
      this.class(),
    ),
  );
}
