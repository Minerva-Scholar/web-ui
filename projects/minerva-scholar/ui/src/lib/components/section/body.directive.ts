import { computed, Directive, input } from '@angular/core';
import { cn } from '../../utils/cn';

const BASE_CLASSES =
  'block flex-1 overflow-y-auto scrollbar-subtle px-5 py-4 text-sm text-foreground';

@Directive({
  selector: '[mnvBody]',
  host: {
    '[class]': 'hostClass()',
  },
})
export class MnvBodyDirective {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn(BASE_CLASSES, this.class()));
}
