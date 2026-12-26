import { computed, Directive, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { OVERLAY_CONTEXT } from '../overlay/overlay-context';

const BASE_CLASSES = 'block text-sm text-foreground';
const OVERLAY_CLASSES = 'flex-1 overflow-y-auto scrollbar-subtle px-5 py-4';

@Directive({
  selector: '[mnvBody]',
  host: {
    'data-mnv-section': 'body',
    '[class]': 'hostClass()',
  },
})
export class MnvBodyDirective {
  private readonly overlay = inject(OVERLAY_CONTEXT, { optional: true });

  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn(BASE_CLASSES, this.overlay ? OVERLAY_CLASSES : '', this.class()),
  );
}
