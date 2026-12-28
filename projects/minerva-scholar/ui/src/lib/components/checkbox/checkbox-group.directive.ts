import {
  AfterContentChecked,
  booleanAttribute,
  computed,
  Directive,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { uniqueId } from 'ng-primitives/utils';
import { MNV_FORM_FIELD_CONTROL, MNV_FORM_FIELD_STATE, MnvFormFieldControl } from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';
import {
  MNV_CHECKBOX_GROUP,
  MnvCheckboxCompareFn,
  MnvCheckboxGroupContext,
} from './checkbox-group.tokens';

@Directive({
  selector: '[mnvCheckboxGroup]',
  providers: [
    {
      provide: MNV_CHECKBOX_GROUP,
      useFactory: () => inject(MnvCheckboxGroupDirective).groupContext,
    },
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvCheckboxGroupDirective),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvCheckboxGroupDirective),
    },
  ],
  host: {
    role: 'group',
    '[attr.id]': 'id()',
    '[attr.aria-label]': 'ariaLabel() ?? null',
    '[attr.aria-labelledby]': 'ariaLabelledby() ?? null',
    '[attr.aria-describedby]': 'resolvedDescribedBy()',
    '[attr.aria-invalid]': 'isInvalid() ? "true" : null',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-invalid]': 'isInvalid() ? "" : null',
  },
})
export class MnvCheckboxGroupDirective<T = unknown>
  implements AfterContentChecked, ControlValueAccessor, MnvFormFieldControl
{
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly fallbackId = uniqueId('mnv-checkbox-group');

  private onChangeFn?: (value: readonly T[]) => void;
  private onTouchedFn?: () => void;

  readonly value = model<readonly T[]>([]);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly compareWith = input<MnvCheckboxCompareFn<T>>((a, b) => Object.is(a, b));
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  private readonly controlSync = createFormControlSync();

  readonly errors = this.controlSync.errors;
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  readonly isDisabled = computed(() => this.disabled() || this.controlSync.disabled());
  readonly isRequired = computed(() => this.required() || this.controlSync.required());
  readonly isInvalid = computed(
    () => this.controlSync.invalid() && (this.controlSync.touched() || this.controlSync.dirty()),
  );

  protected readonly resolvedDescribedBy = computed(() => {
    const ids = [this.ariaDescribedby(), this.formFieldState?.describedBy()].filter(
      (value): value is string => Boolean(value),
    );
    return ids.length > 0 ? ids.join(' ') : null;
  });

  readonly groupContext: MnvCheckboxGroupContext<T> = {
    value: this.value.asReadonly(),
    disabled: this.isDisabled,
    isInvalid: this.isInvalid,
    isSelected: (item: T) => this.isSelected(item),
    toggle: (item: T) => this.toggle(item),
    markAsTouched: () => this.markAsTouched(),
  };

  ngAfterContentChecked(): void {
    this.controlSync.connect();
  }

  writeValue(value: readonly T[] | null | undefined): void {
    this.value.set(Array.isArray(value) ? [...value] : []);
  }

  registerOnChange(fn: (value: readonly T[]) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.controlSync.setDisabled(isDisabled);
  }

  isSelected(item: T): boolean {
    const compare = this.compareWith();
    return this.value().some((entry) => compare(entry, item));
  }

  toggle(item: T): void {
    if (this.isDisabled()) {
      return;
    }
    const compare = this.compareWith();
    const current = this.value();
    const exists = current.some((entry) => compare(entry, item));
    const next = exists ? current.filter((entry) => !compare(entry, item)) : [...current, item];
    this.value.set(next);
    this.onChangeFn?.(next);
    this.controlSync.sync();
  }

  markAsTouched(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
  }
}

@Directive({
  selector: '[mnvCheckboxOption]',
  host: {
    role: 'checkbox',
    '[attr.tabindex]': 'isDisabled() ? -1 : 0',
    '[attr.aria-checked]': 'isChecked() ? "true" : "false"',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-checked]': 'isChecked() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '(click)': 'onToggle($event)',
    '(keydown.space)': 'onKeyToggle($event)',
    '(keydown.enter)': 'onKeyToggle($event)',
    '(blur)': 'onBlur()',
  },
})
export class MnvCheckboxOptionDirective<T = unknown> {
  private readonly group = inject<MnvCheckboxGroupContext<T>>(MNV_CHECKBOX_GROUP);

  readonly value = input.required<T>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly isChecked = computed(() => this.group.isSelected(this.value()));
  protected readonly isDisabled = computed(() => this.disabled() || this.group.disabled());

  protected onToggle(event: Event): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }
    this.group.toggle(this.value());
  }

  protected onKeyToggle(event: Event): void {
    event.preventDefault();
    if (this.isDisabled()) {
      return;
    }
    this.group.toggle(this.value());
  }

  protected onBlur(): void {
    this.group.markAsTouched();
  }
}
