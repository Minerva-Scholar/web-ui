import {
  AfterContentChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgpSlider, NgpSliderRange, NgpSliderThumb, NgpSliderTrack } from 'ng-primitives/slider';
import { uniqueId } from 'ng-primitives/utils';
import { MNV_FORM_FIELD_CONTROL, MNV_FORM_FIELD_STATE, MnvFormFieldControl } from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';
import {
  clampSliderValue,
  formatSliderValue,
  MnvSliderDisplayFn,
  MnvSliderVisualState,
  roundToStepPrecision,
  SLIDER_ROOT_CLASSES,
  SLIDER_VALUE_SIZER_CLASSES,
  SLIDER_VALUE_TEXT_CLASSES,
  sliderHostClass,
  sliderRailClass,
  sliderRangeClass,
  sliderThumbClass,
  sliderTrackClass,
  sliderValueClass,
} from './slider.shared';

@Component({
  selector: 'mnv-slider',
  imports: [NgpSlider, NgpSliderTrack, NgpSliderRange, NgpSliderThumb],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvSliderComponent),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvSliderComponent),
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-invalid]': 'isInvalid() ? "" : null',
  },
  templateUrl: './slider.component.html',
})
export class MnvSliderComponent
  implements AfterContentChecked, ControlValueAccessor, MnvFormFieldControl
{
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly fallbackId = uniqueId('mnv-slider');

  private onChangeFn?: (value: number) => void;
  private onTouchedFn?: () => void;

  readonly value = input<number | null | undefined>(undefined);
  readonly valueChange = output<number>();
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly showValue = input(false, { transform: booleanAttribute });
  readonly displayWith = input<MnvSliderDisplayFn | undefined>(undefined);
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });
  readonly class = input<string>('');

  private readonly controlSync = createFormControlSync();
  private readonly internalValue = linkedSignal<number | null | undefined>(() => this.value());

  readonly errors = this.controlSync.errors;
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  readonly isDisabled = computed(() => this.disabled() || this.controlSync.disabled());
  readonly isRequired = computed(() => this.controlSync.required());
  readonly isInvalid = computed(
    () => this.controlSync.invalid() && (this.controlSync.touched() || this.controlSync.dirty()),
  );

  protected readonly currentValue = computed(() =>
    clampSliderValue(this.internalValue() ?? this.min(), this.min(), this.max()),
  );
  protected readonly formattedValue = computed(() =>
    formatSliderValue(this.currentValue(), this.displayWith()),
  );
  protected readonly valueSizerTexts = computed(() =>
    [this.min(), this.max()].map((value) => formatSliderValue(value, this.displayWith())),
  );
  protected readonly ariaValueText = computed(() =>
    this.displayWith() ? this.formattedValue() : null,
  );

  protected readonly resolvedDescribedBy = computed(() => {
    const ids = [this.ariaDescribedby(), this.formFieldState?.describedBy()].filter(
      (value): value is string => Boolean(value),
    );
    return ids.length > 0 ? ids.join(' ') : null;
  });

  private readonly visualState = computed<MnvSliderVisualState>(() => ({
    disabled: this.isDisabled(),
    invalid: this.isInvalid(),
  }));

  protected readonly rootClass = SLIDER_ROOT_CLASSES;
  protected readonly hostClass = computed(() => sliderHostClass(this.visualState(), this.class()));
  protected readonly trackClass = computed(() => sliderTrackClass(this.visualState()));
  protected readonly railClass = computed(() => sliderRailClass(this.visualState()));
  protected readonly rangeClass = computed(() => sliderRangeClass(this.visualState(), 'start-0'));
  protected readonly thumbClass = computed(() => sliderThumbClass(this.visualState()));
  protected readonly valueClass = computed(() => sliderValueClass(this.visualState()));
  protected readonly valueSizerClass = SLIDER_VALUE_SIZER_CLASSES;
  protected readonly valueTextClass = SLIDER_VALUE_TEXT_CLASSES;

  ngAfterContentChecked(): void {
    this.controlSync.connect();
  }

  writeValue(value: number | null | undefined): void {
    this.internalValue.set(typeof value === 'number' ? value : null);
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.controlSync.setDisabled(isDisabled);
  }

  protected onValueChange(rawValue: number): void {
    const nextValue = roundToStepPrecision(rawValue, this.step(), this.min());
    if (nextValue === this.currentValue()) {
      return;
    }

    this.internalValue.set(nextValue);
    this.valueChange.emit(nextValue);
    this.onChangeFn?.(nextValue);
    this.controlSync.sync();
  }

  protected onBlur(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
  }
}
