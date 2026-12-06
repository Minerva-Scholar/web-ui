import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  forwardRef,
  inject,
  Injector,
  input,
  model,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  NgControl,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { uniqueId } from 'ng-primitives/utils';
import {
  MNV_FORM_FIELD_CONTROL,
  MNV_FORM_FIELD_STATE,
  MnvFormFieldControl,
} from '../form-field';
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
  implements OnInit, ControlValueAccessor, MnvFormFieldControl
{
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly fallbackId = uniqueId('mnv-checkbox-group');

  private ngControl: NgControl | null = null;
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

  private readonly controlInvalid = signal(false);
  private readonly controlTouched = signal(false);
  private readonly controlDirty = signal(false);
  private readonly controlDisabled = signal(false);
  private readonly controlRequired = signal(false);
  private readonly controlErrors = signal<ValidationErrors | null>(null);

  readonly errors = this.controlErrors.asReadonly();
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  readonly isDisabled = computed(() => this.disabled() || this.controlDisabled());
  readonly isRequired = computed(() => this.required() || this.controlRequired());
  readonly isInvalid = computed(
    () => this.controlInvalid() && (this.controlTouched() || this.controlDirty()),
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

  ngOnInit(): void {
    this.ngControl = this.injector.get(NgControl, null, { optional: true, self: true });
    const control = this.ngControl?.control;
    if (!control) {
      return;
    }

    this.syncFromControl(control);
    control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.syncFromControl(control);
    });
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
    this.controlDisabled.set(isDisabled);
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
    const next = exists
      ? current.filter((entry) => !compare(entry, item))
      : [...current, item];
    this.value.set(next);
    this.onChangeFn?.(next);
    const control = this.ngControl?.control;
    if (control) {
      this.syncFromControl(control);
    }
  }

  markAsTouched(): void {
    this.onTouchedFn?.();
    const control = this.ngControl?.control;
    if (control) {
      this.syncFromControl(control);
    }
  }

  private syncFromControl(control: AbstractControl): void {
    this.controlInvalid.set(Boolean(control.invalid));
    this.controlTouched.set(Boolean(control.touched));
    this.controlDirty.set(Boolean(control.dirty));
    this.controlDisabled.set(Boolean(control.disabled));
    this.controlRequired.set(control.hasValidator(Validators.required));
    this.controlErrors.set(control.errors ?? null);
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
