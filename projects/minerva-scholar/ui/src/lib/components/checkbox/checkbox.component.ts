import {
  AfterContentChecked,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { injectCheckboxState, NgpCheckbox } from 'ng-primitives/checkbox';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MNV_FORM_FIELD_CONTROL, MNV_FORM_FIELD_STATE, MnvFormFieldControl } from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';
import { MnvIconComponent } from '../icon/icon.component';
import { MNV_CHECKBOX_GROUP } from './checkbox-group.tokens';

export type MnvCheckboxSize = 'sm' | 'md';

const CHECKBOX_SIZE_CLASSES: Record<MnvCheckboxSize, string> = {
  sm: 'size-4',
  md: 'size-5',
};

const CHECKBOX_HOST_BASE_CLASSES =
  'group inline-flex gap-tight rounded-default font-sans text-base select-none';

const CHECKBOX_BOX_BASE_CLASSES =
  'rounded-default border transition-colors flex items-center justify-center shrink-0';

const CHECKBOX_BOX_UNCHECKED_CLASSES =
  'bg-surface border-control hover:border-hover group-hover:border-hover';

const CHECKBOX_BOX_ACTIVE_CLASSES =
  'bg-primary border-primary text-primary-fg hover:bg-primary-hover group-hover:bg-primary-hover';

const CHECKBOX_BOX_INVALID_UNCHECKED_CLASSES =
  'bg-surface border-destructive hover:border-destructive group-hover:border-destructive';

const CHECKBOX_BOX_INVALID_ACTIVE_CLASSES =
  'bg-primary border-destructive text-primary-fg hover:bg-primary-hover group-hover:bg-primary-hover';

const CHECKBOX_BOX_DISABLED_CLASSES =
  'bg-disabled text-disabled border-disabled cursor-not-allowed';

@Component({
  selector: 'mnv-checkbox',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpCheckbox,
      inputs: ['ngpCheckboxChecked: checked', 'ngpCheckboxIndeterminate: indeterminate'],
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
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useFactory: () => {
        const group = inject(MNV_CHECKBOX_GROUP, { optional: true });
        return group ? null : inject(MnvCheckboxComponent);
      },
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'id()',
    '[attr.aria-label]': 'ariaLabel() ?? null',
    '[attr.aria-labelledby]': 'ariaLabelledby() ?? null',
    '[attr.aria-describedby]': 'resolvedDescribedBy()',
    '[attr.aria-invalid]': 'hostAriaInvalid()',
    '[attr.aria-required]': 'isRequired() ? "true" : null',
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
    <span class="flex flex-col empty:hidden"
      ><ng-content />
      @if (description(); as descriptionText) {
        <span [id]="descriptionId()" [class]="descriptionClass()">{{ descriptionText }}</span>
      }
    </span>
  `,
})
export class MnvCheckboxComponent
  implements AfterContentChecked, ControlValueAccessor, MnvFormFieldControl
{
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly group = inject(MNV_CHECKBOX_GROUP, { optional: true });
  private readonly state = injectCheckboxState();
  private readonly fallbackId = uniqueId('mnv-checkbox');

  private onChangeFn?: (value: boolean) => void;
  private onTouchedFn?: () => void;

  readonly size = input<MnvCheckboxSize>('md');
  readonly value = input<unknown>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });
  readonly class = input<string>('');

  private readonly controlSync = createFormControlSync({ includeRequiredTrue: true });

  readonly errors = this.controlSync.errors;
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  protected readonly isGrouped = computed(() => Boolean(this.group) && this.value() !== undefined);
  protected readonly isChecked = computed(() =>
    this.isGrouped() ? this.group!.isSelected(this.value()) : Boolean(this.state().checked()),
  );
  protected readonly isIndeterminate = computed(() => Boolean(this.state().indeterminate()));
  readonly isDisabled = computed(
    () => this.disabled() || this.controlSync.disabled() || Boolean(this.group?.disabled()),
  );
  readonly isRequired = computed(() => this.required() || this.controlSync.required());
  readonly isInvalid = computed(() =>
    this.isGrouped()
      ? this.group!.isInvalid()
      : this.controlSync.invalid() && (this.controlSync.touched() || this.controlSync.dirty()),
  );

  protected readonly hostAriaInvalid = computed(() =>
    !this.isGrouped() && this.isInvalid() ? 'true' : null,
  );
  protected readonly descriptionId = computed(() => `${this.id()}-checkbox-description`);

  protected readonly resolvedDescribedBy = computed(() => {
    const ids = [
      this.ariaDescribedby(),
      this.isGrouped() ? null : this.formFieldState?.describedBy(),
      this.description() ? this.descriptionId() : null,
    ].filter((value): value is string => Boolean(value));
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly hostClass = computed(() =>
    cn(
      CHECKBOX_HOST_BASE_CLASSES,
      this.description() ? 'items-start' : 'items-center',
      this.isInvalid() ? 'focus-visible:focus-ring-destructive' : 'focus-visible:focus-ring',
      this.isDisabled() ? 'text-disabled cursor-not-allowed' : 'text-foreground cursor-pointer',
      this.class(),
    ),
  );

  protected readonly boxClass = computed(() => {
    const active = this.isChecked() || this.isIndeterminate();
    let stateClasses: string;

    if (this.isDisabled()) {
      stateClasses = CHECKBOX_BOX_DISABLED_CLASSES;
    } else if (this.isInvalid()) {
      stateClasses = active
        ? CHECKBOX_BOX_INVALID_ACTIVE_CLASSES
        : CHECKBOX_BOX_INVALID_UNCHECKED_CLASSES;
    } else {
      stateClasses = active ? CHECKBOX_BOX_ACTIVE_CLASSES : CHECKBOX_BOX_UNCHECKED_CLASSES;
    }

    return cn(CHECKBOX_BOX_BASE_CLASSES, CHECKBOX_SIZE_CLASSES[this.size()], stateClasses);
  });

  protected readonly descriptionClass = computed(() =>
    cn('text-xs leading-snug', this.isDisabled() ? 'text-disabled' : 'text-muted'),
  );

  constructor() {
    this.state()
      .checkedChange.pipe(takeUntilDestroyed())
      .subscribe((checked) => {
        if (this.isGrouped()) {
          this.group!.toggle(this.value());
          return;
        }
        this.onChangeFn?.(checked);
        this.controlSync.sync();
      });

    effect(() => {
      this.state().setDisabled(this.isDisabled());
    });

    effect(() => {
      if (!this.isGrouped()) {
        return;
      }
      const selected = this.group!.isSelected(this.value());
      if (Boolean(this.state().checked()) !== selected) {
        this.state().setChecked(selected, { emit: false });
      }
    });

    // NgpCheckbox aplica seu próprio id/atributos no host; sincronizamos em um único efeito após o render.
    afterRenderEffect(() => {
      this.applyHostAttribute('id', this.id());
      this.applyHostAttribute('aria-label', this.ariaLabel() ?? null);
      this.applyHostAttribute('aria-labelledby', this.ariaLabelledby() ?? null);
      this.applyHostAttribute('aria-describedby', this.resolvedDescribedBy());
      this.applyHostAttribute('aria-invalid', this.hostAriaInvalid());
      this.applyHostAttribute('aria-required', this.isRequired() ? 'true' : null);
    });
  }

  ngAfterContentChecked(): void {
    this.controlSync.connect();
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
    this.controlSync.setDisabled(isDisabled);
  }

  protected onBlur(): void {
    if (this.isGrouped()) {
      this.group!.markAsTouched();
      return;
    }
    this.onTouchedFn?.();
    this.controlSync.sync();
  }

  private applyHostAttribute(attribute: string, value: string | null): void {
    if (value !== null) {
      this.elementRef.nativeElement.setAttribute(attribute, value);
    } else {
      this.elementRef.nativeElement.removeAttribute(attribute);
    }
  }
}
