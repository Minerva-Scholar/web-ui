import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvRadioOptionDirective } from './radio-group.directive';
import { MnvRadioSize } from './radio-group.tokens';

const RADIO_CIRCLE_SIZE_CLASSES: Record<MnvRadioSize, string> = {
  sm: 'size-4',
  md: 'size-5',
};

const RADIO_DOT_SIZE_CLASSES: Record<MnvRadioSize, string> = {
  sm: 'size-2',
  md: 'size-2.5',
};

const RADIO_HOST_BASE_CLASSES =
  'group inline-flex gap-tight rounded-default font-sans text-base select-none';

const RADIO_CIRCLE_BASE_CLASSES =
  'rounded-full border flex items-center justify-center shrink-0 transition-colors';

const RADIO_CIRCLE_UNCHECKED_CLASSES =
  'bg-surface border-control hover:border-hover group-hover:border-hover';

const RADIO_CIRCLE_CHECKED_CLASSES = 'bg-surface border-primary';

const RADIO_CIRCLE_INVALID_CLASSES = 'bg-surface border-destructive';

const RADIO_CIRCLE_DISABLED_CLASSES = 'bg-disabled border-disabled cursor-not-allowed';

@Component({
  selector: 'mnv-radio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: MnvRadioOptionDirective,
      inputs: ['value', 'disabled'],
    },
  ],
  host: {
    '[class]': 'hostClass()',
  },
  template: `
    <span [class]="circleClass()" aria-hidden="true">
      @if (isChecked()) {
        <span [class]="dotClass()"></span>
      }
    </span>
    <span class="flex flex-col empty:hidden"
      ><ng-content />
      @if (description(); as descriptionText) {
        <span [class]="descriptionClass()">{{ descriptionText }}</span>
      }
    </span>
  `,
})
export class MnvRadioComponent<T = unknown> {
  private readonly option = inject<MnvRadioOptionDirective<T>>(MnvRadioOptionDirective, {
    self: true,
  });

  readonly size = input<MnvRadioSize>('md');
  readonly description = input<string | undefined>(undefined);
  readonly class = input<string>('');

  protected readonly isChecked = this.option.isChecked;
  protected readonly isDisabled = this.option.isDisabled;
  protected readonly isInvalid = this.option.isInvalid;

  protected readonly hostClass = computed(() =>
    cn(
      RADIO_HOST_BASE_CLASSES,
      this.description() ? 'items-start' : 'items-center',
      this.isInvalid() ? 'focus-visible:focus-ring-destructive' : 'focus-visible:focus-ring',
      this.isDisabled() ? 'text-disabled cursor-not-allowed' : 'text-foreground cursor-pointer',
      this.class(),
    ),
  );

  protected readonly circleClass = computed(() => {
    let stateClasses: string;
    if (this.isDisabled()) {
      stateClasses = RADIO_CIRCLE_DISABLED_CLASSES;
    } else if (this.isInvalid()) {
      stateClasses = RADIO_CIRCLE_INVALID_CLASSES;
    } else if (this.isChecked()) {
      stateClasses = RADIO_CIRCLE_CHECKED_CLASSES;
    } else {
      stateClasses = RADIO_CIRCLE_UNCHECKED_CLASSES;
    }

    return cn(RADIO_CIRCLE_BASE_CLASSES, RADIO_CIRCLE_SIZE_CLASSES[this.size()], stateClasses);
  });

  protected readonly dotClass = computed(() =>
    cn(
      'rounded-full',
      RADIO_DOT_SIZE_CLASSES[this.size()],
      this.isDisabled() ? 'bg-disabled border border-disabled' : 'bg-primary',
    ),
  );

  protected readonly descriptionClass = computed(() =>
    cn('text-xs leading-snug', this.isDisabled() ? 'text-disabled' : 'text-muted'),
  );
}
