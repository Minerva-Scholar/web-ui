import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cn } from '../../utils/cn';

export type MnvDividerOrientation = 'horizontal' | 'vertical';

const HORIZONTAL_PLAIN_CLASSES = 'block w-full border-t border-default';
const HORIZONTAL_LABEL_CLASSES = 'flex items-center gap-tight w-full';
const VERTICAL_CLASSES = 'inline-block self-stretch border-l border-default min-h-4';

@Component({
  selector: 'mnv-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'hostRole()',
    '[attr.aria-orientation]': 'hostAriaOrientation()',
    '[attr.aria-hidden]': 'hostAriaHidden()',
  },
  template: `
    @if (showLabel()) {
      <span class="flex-1 border-t border-default" aria-hidden="true"></span>
      <span class="text-xs font-medium text-muted shrink-0">{{ resolvedLabel() }}</span>
      <span class="flex-1 border-t border-default" aria-hidden="true"></span>
    }
  `,
})
export class MnvDividerComponent {
  readonly orientation = input<MnvDividerOrientation>('horizontal');
  readonly label = input<string | undefined>(undefined);
  readonly decorative = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');

  protected readonly resolvedLabel = computed(() => this.label()?.trim() || undefined);
  protected readonly showLabel = computed(
    () => this.orientation() === 'horizontal' && Boolean(this.resolvedLabel()),
  );

  protected readonly hostRole = computed(() => (this.decorative() ? 'none' : 'separator'));
  protected readonly hostAriaOrientation = computed(() =>
    this.decorative() ? null : this.orientation(),
  );
  protected readonly hostAriaHidden = computed(() => (this.decorative() ? 'true' : null));

  protected readonly hostClass = computed(() => {
    const baseClasses =
      this.orientation() === 'vertical'
        ? VERTICAL_CLASSES
        : this.showLabel()
          ? HORIZONTAL_LABEL_CLASSES
          : HORIZONTAL_PLAIN_CLASSES;

    return cn(baseClasses, this.class());
  });
}
