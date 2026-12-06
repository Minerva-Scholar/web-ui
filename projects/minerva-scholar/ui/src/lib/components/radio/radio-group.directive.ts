import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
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
  MNV_RADIO_GROUP,
  MnvRadioCompareFn,
  MnvRadioGroupContext,
  MnvRadioOptionHandle,
  MnvRadioOrientation,
} from './radio-group.tokens';

@Directive({
  selector: '[mnvRadioGroup]',
  providers: [
    {
      provide: MNV_RADIO_GROUP,
      useFactory: () => inject(MnvRadioGroupDirective).groupContext,
    },
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvRadioGroupDirective),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvRadioGroupDirective),
    },
  ],
  host: {
    role: 'radiogroup',
    '[attr.aria-orientation]': 'orientation()',
    '[attr.id]': 'id()',
    '[attr.aria-label]': 'ariaLabel() ?? null',
    '[attr.aria-labelledby]': 'ariaLabelledby() ?? null',
    '[attr.aria-describedby]': 'resolvedDescribedBy()',
    '[attr.aria-invalid]': 'isInvalid() ? "true" : null',
    '[attr.aria-required]': 'isRequired() ? "true" : null',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-invalid]': 'isInvalid() ? "" : null',
  },
})
export class MnvRadioGroupDirective<T = unknown>
  implements OnInit, ControlValueAccessor, MnvFormFieldControl
{
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly fallbackId = uniqueId('mnv-radio-group');

  private ngControl: NgControl | null = null;
  private onChangeFn?: (value: T | null) => void;
  private onTouchedFn?: () => void;

  readonly value = model<T | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly orientation = input<MnvRadioOrientation>('vertical');
  readonly compareWith = input<MnvRadioCompareFn<T>>((a, b) => Object.is(a, b));
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  private readonly options = signal<readonly MnvRadioOptionHandle[]>([]);
  private readonly cvaDisabled = signal(false);
  private readonly controlInvalid = signal(false);
  private readonly controlTouched = signal(false);
  private readonly controlDirty = signal(false);
  private readonly controlDisabled = signal(false);
  private readonly controlRequired = signal(false);
  private readonly controlErrors = signal<ValidationErrors | null>(null);

  readonly errors = this.controlErrors.asReadonly();
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  readonly isDisabled = computed(
    () => this.disabled() || this.cvaDisabled() || this.controlDisabled(),
  );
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

  private readonly tabbableOption = computed<MnvRadioOptionHandle | null>(() => {
    if (this.isDisabled()) {
      return null;
    }

    const enabled = this.options().filter((option) => !option.isDisabled());
    if (enabled.length === 0) {
      return null;
    }

    const selected = enabled.find((option) => this.isSelected(option.value() as T));
    return selected ?? enabled[0];
  });

  readonly groupContext: MnvRadioGroupContext<T> = {
    value: this.value.asReadonly(),
    disabled: this.isDisabled,
    isInvalid: this.isInvalid,
    orientation: this.orientation,
    isSelected: (optionValue: T) => this.isSelected(optionValue),
    select: (optionValue: T) => this.select(optionValue),
    markAsTouched: () => this.markAsTouched(),
    registerOption: (option: MnvRadioOptionHandle) => this.registerOption(option),
    unregisterOption: (option: MnvRadioOptionHandle) => this.unregisterOption(option),
    isTabbable: (option: MnvRadioOptionHandle) => this.isTabbable(option),
    navigateByArrow: (current: MnvRadioOptionHandle, direction: 1 | -1) =>
      this.navigateByArrow(current, direction),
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

  writeValue(value: T | null | undefined): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  isSelected(optionValue: T): boolean {
    const current = this.value();
    if (
      current === null ||
      current === undefined ||
      optionValue === null ||
      optionValue === undefined
    ) {
      return false;
    }
    return this.compareWith()(current, optionValue);
  }

  select(optionValue: T): void {
    if (this.isDisabled() || this.isSelected(optionValue)) {
      return;
    }

    this.value.set(optionValue);
    this.onChangeFn?.(optionValue);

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

  registerOption(option: MnvRadioOptionHandle): void {
    this.options.update((current) => (current.includes(option) ? current : [...current, option]));
  }

  unregisterOption(option: MnvRadioOptionHandle): void {
    this.options.update((current) => current.filter((item) => item !== option));
  }

  isTabbable(option: MnvRadioOptionHandle): boolean {
    return this.tabbableOption() === option;
  }

  navigateByArrow(current: MnvRadioOptionHandle, direction: 1 | -1): void {
    if (this.isDisabled()) {
      return;
    }

    const allOptions = this.options();
    const currentIndex = allOptions.indexOf(current);
    if (currentIndex === -1 || allOptions.length === 0) {
      return;
    }

    for (let step = 1; step <= allOptions.length; step++) {
      const nextIndex = (currentIndex + direction * step + allOptions.length) % allOptions.length;
      const candidate = allOptions[nextIndex];
      if (!candidate.isDisabled()) {
        this.select(candidate.value() as T);
        candidate.focus();
        return;
      }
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
  selector: '[mnvRadioOption]',
  host: {
    role: 'radio',
    '[attr.tabindex]': 'isTabbable() ? 0 : -1',
    '[attr.aria-checked]': 'isChecked() ? "true" : "false"',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-checked]': 'isChecked() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '(click)': 'onSelect()',
    '(keydown)': 'onKeydown($event)',
    '(blur)': 'onBlur()',
  },
})
export class MnvRadioOptionDirective<T = unknown> implements OnInit {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly group = inject(MNV_RADIO_GROUP) as MnvRadioGroupContext<T>;

  readonly value = input.required<T>();
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly isDisabled = computed(() => this.disabled() || this.group.disabled());
  readonly isChecked = computed(() => this.group.isSelected(this.value()));
  readonly isInvalid = computed(() => this.group.isInvalid());
  readonly isTabbable = computed(() => !this.isDisabled() && this.group.isTabbable(this.handle));

  private readonly handle: MnvRadioOptionHandle = {
    value: this.value,
    isDisabled: this.isDisabled,
    focus: () => this.elementRef.nativeElement.focus(),
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.group.unregisterOption(this.handle);
    });
  }

  ngOnInit(): void {
    this.group.registerOption(this.handle);
  }

  protected onSelect(): void {
    if (this.isDisabled()) {
      return;
    }
    this.group.select(this.value());
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      this.group.navigateByArrow(this.handle, 1);
      return;
    }

    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      this.group.navigateByArrow(this.handle, -1);
      return;
    }

    if (event.key === ' ' || event.key === 'Spacebar' || event.key === 'Enter') {
      event.preventDefault();
      this.onSelect();
    }
  }

  protected onBlur(): void {
    this.group.markAsTouched();
  }
}
