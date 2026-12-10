import { booleanAttribute, computed, Directive, input } from '@angular/core';
import { cn } from '../../utils/cn';

export type MnvPageSize = 'narrow' | 'default' | 'wide' | 'full';

const PAGE_SIZE_CLASSES: Record<MnvPageSize, string> = {
  narrow: 'max-w-page-narrow',
  default: 'max-w-page-default',
  wide: 'max-w-page-wide',
  full: '',
};

const PAGE_PADDING_CLASSES = 'px-default py-default md:px-section md:py-section';

export function buildMnvPageContainerClasses(
  size: MnvPageSize,
  padded: boolean,
  ...extraClasses: string[]
): string {
  return cn(
    'block w-full mx-auto',
    PAGE_SIZE_CLASSES[size],
    padded ? PAGE_PADDING_CLASSES : '',
    ...extraClasses,
  );
}

@Directive({
  selector: '[mnvPageContainer]',
  host: {
    '[class]': 'hostClass()',
    '[attr.data-size]': 'size()',
  },
})
export class MnvPageContainerDirective {
  readonly size = input<MnvPageSize>('default');
  readonly padded = input(true, { transform: booleanAttribute });
  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    buildMnvPageContainerClasses(this.size(), this.padded(), this.class()),
  );
}
