import { computed, Directive, input } from '@angular/core';
import { cn } from '../../utils/cn';

const BASE_CLASSES =
  'flex flex-wrap items-center justify-end gap-tight px-5 py-3.5 border-t border-default shrink-0';

@Directive({
  selector: '[mnvFooter]',
  host: {
    role: 'presentation',
    '[class]': 'hostClass()',
  },
})
export class MnvFooterDirective {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn(BASE_CLASSES, this.class()));
}
