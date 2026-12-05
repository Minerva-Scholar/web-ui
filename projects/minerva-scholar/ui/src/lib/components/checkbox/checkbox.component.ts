import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { injectCheckboxState, NgpCheckbox } from 'ng-primitives/checkbox';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';

export type MnvCheckboxSize = 'sm' | 'md';

const CHECKBOX_SIZE_CLASSES: Record<MnvCheckboxSize, string> = {
  sm: 'size-4',
  md: 'size-5',
};

const CHECKBOX_HOST_BASE_CLASSES =
  'group inline-flex items-center gap-tight rounded-default font-sans text-base select-none focus-visible:focus-ring';

const CHECKBOX_BOX_BASE_CLASSES =
  'rounded-default border transition-colors flex items-center justify-center shrink-0';

const CHECKBOX_BOX_UNCHECKED_CLASSES =
  'bg-surface border-default hover:border-hover group-hover:border-hover';

const CHECKBOX_BOX_ACTIVE_CLASSES =
  'bg-primary border-primary text-primary-fg hover:bg-primary-hover group-hover:bg-primary-hover';

const CHECKBOX_BOX_DISABLED_CLASSES =
  'bg-disabled text-disabled border-disabled cursor-not-allowed';

@Component({
  selector: 'mnv-checkbox',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpCheckbox,
      inputs: [
        'ngpCheckboxChecked: checked',
        'ngpCheckboxIndeterminate: indeterminate',
        'ngpCheckboxDisabled: disabled',
        'ngpCheckboxRequired: required',
        'id',
      ],
      outputs: [
        'ngpCheckboxCheckedChange: checkedChange',
        'ngpCheckboxIndeterminateChange: indeterminateChange',
      ],
    },
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvCheckboxComponent),
      multi: true,
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '(blur)': 'onBlur()',
  },
  template: `
    <span [class]="boxClass()" aria-hidden="true">
      @if (isIndeterminate()) {
        <mnv-icon name="minus" weight="bold" size="sm" />
      } @else if (isChecked()) {
        <mnv-icon name="check" weight="bold" size="sm" />
      }
    </span>
    <ng-content />
  `,
})
export class MnvCheckboxComponent implements ControlValueAccessor {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly state = injectCheckboxState();

  readonly size = input<MnvCheckboxSize>('md');
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly class = input<string>('');

  private onChangeFn?: (value: boolean) => void;
  private onTouchedFn?: () => void;

  protected readonly isChecked = computed(() => Boolean(this.state().checked()));
  protected readonly isIndeterminate = computed(() => Boolean(this.state().indeterminate()));
  protected readonly isDisabled = computed(() => Boolean(this.state().disabled()));

  protected readonly hostClass = computed(() =>
    cn(
      CHECKBOX_HOST_BASE_CLASSES,
      this.isDisabled() ? 'text-disabled cursor-not-allowed' : 'text-foreground cursor-pointer',
      this.class(),
    ),
  );

  protected readonly boxClass = computed(() => {
    const stateClasses = this.isDisabled()
      ? CHECKBOX_BOX_DISABLED_CLASSES
      : this.isChecked() || this.isIndeterminate()
        ? CHECKBOX_BOX_ACTIVE_CLASSES
        : CHECKBOX_BOX_UNCHECKED_CLASSES;

    return cn(CHECKBOX_BOX_BASE_CLASSES, CHECKBOX_SIZE_CLASSES[this.size()], stateClasses);
  });

  constructor() {
    this.state()
      .checkedChange.pipe(takeUntilDestroyed())
      .subscribe((checked) => this.onChangeFn?.(checked));

    let hadAriaLabel = false;
    effect(() => {
      const label = this.ariaLabel();
      if (label !== undefined) {
        hadAriaLabel = true;
        this.elementRef.nativeElement.setAttribute('aria-label', label);
      } else if (hadAriaLabel) {
        hadAriaLabel = false;
        this.elementRef.nativeElement.removeAttribute('aria-label');
      }
    });

    let hadAriaLabelledby = false;
    afterRenderEffect(() => {
      const labelledBy = this.ariaLabelledby();
      if (labelledBy !== undefined) {
        hadAriaLabelledby = true;
        this.elementRef.nativeElement.setAttribute('aria-labelledby', labelledBy);
      } else if (hadAriaLabelledby) {
        hadAriaLabelledby = false;
        this.elementRef.nativeElement.removeAttribute('aria-labelledby');
      }
    });
  }

  writeValue(value: boolean | null | undefined): void {
    this.state().setChecked(Boolean(value), { emit: false });
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.state().setDisabled(isDisabled);
  }

  protected onBlur(): void {
    this.onTouchedFn?.();
  }
}
