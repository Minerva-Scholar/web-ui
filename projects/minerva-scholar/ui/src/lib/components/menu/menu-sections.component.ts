import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../utils/cn';

const SEPARATOR_CLASSES = 'block -mx-1 my-1 border-t border-default';
const LABEL_CLASSES = 'block px-3 pt-2 pb-1 text-xs font-medium text-muted select-none truncate';

@Component({
  selector: 'mnv-menu-separator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'separator',
    'aria-orientation': 'horizontal',
    '[class]': 'hostClass()',
  },
  template: '',
})
export class MnvMenuSeparatorComponent {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn(SEPARATOR_CLASSES, this.class()));
}

@Component({
  selector: 'mnv-menu-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvMenuLabelComponent {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn(LABEL_CLASSES, this.class()));
}
