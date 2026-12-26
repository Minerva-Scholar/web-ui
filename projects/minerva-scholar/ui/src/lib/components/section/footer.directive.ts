import { computed, Directive, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { OVERLAY_CONTEXT } from '../overlay/overlay-context';

const BASE_CLASSES = 'flex flex-wrap items-center justify-end gap-tight';
const OVERLAY_CLASSES = 'px-5 py-3.5 border-t border-default shrink-0';
const INLINE_CLASSES = 'pt-section';

@Directive({
  selector: '[mnvFooter]',
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'overlay ? "presentation" : null',
  },
})
export class MnvFooterDirective {
  protected readonly overlay = inject(OVERLAY_CONTEXT, { optional: true });

  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn(BASE_CLASSES, this.overlay ? OVERLAY_CLASSES : INLINE_CLASSES, this.class()),
  );
}
