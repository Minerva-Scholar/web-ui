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
import {
  NgpRangeSlider,
  NgpRangeSliderRange,
  NgpRangeSliderThumb,
  NgpRangeSliderTrack,
} from 'ng-primitives/slider';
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

export type MnvRangeSliderValue = readonly [number, number];

const LOW_THUMB_LABEL = 'valor mínimo';
const HIGH_THUMB_LABEL = 'valor máximo';
const RANGE_VALUE_SEPARATOR = ' – ';

function isRangeValue(value: unknown): value is readonly [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number'
  );
}

function normalizeRangeValue(
  value: MnvRangeSliderValue,
  min: number,
  max: number,
): MnvRangeSliderValue {
  const low = clampSliderValue(Math.min(value[0], value[1]), min, max);
  const high = clampSliderValue(Math.max(value[0], value[1]), min, max);
  return [low, high];
}

@Component({
  selector: 'mnv-range-slider',
  imports: [NgpRangeSlider, NgpRangeSliderTrack, NgpRangeSliderRange, NgpRangeSliderThumb],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvRangeSliderComponent),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvRangeSliderComponent),
    },
  ],
  host: {
    role: 'group',
    '[class]': 'hostClass()',
    '[attr.id]': 'id()',
    '[attr.aria-label]': 'ariaLabel() ?? null',
    '[attr.aria-labelledby]': 'ariaLabelledby() ?? null',
    '[attr.aria-describedby]': 'null',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-invalid]': 'isInvalid() ? "" : null',
  },
  templateUrl: './range-slider.component.html',
})
export class MnvRangeSliderComponent
  implements AfterContentChecked, ControlValueAccessor, MnvFormFieldControl
{
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly fallbackId = uniqueId('mnv-range-slider');

  private onChangeFn?: (value: MnvRangeSliderValue) => void;
  private onTouchedFn?: () => void;

  readonly value = input<MnvRangeSliderValue | null | undefined>(undefined);
  readonly valueChange = output<MnvRangeSliderValue>();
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
  private readonly internalValue = linkedSignal<MnvRangeSliderValue | null | undefined>(() =>
    this.value(),
  );

  readonly errors = this.controlSync.errors;
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  readonly isDisabled = computed(() => this.disabled() || this.controlSync.disabled());
  readonly isRequired = computed(() => this.controlSync.required());
  readonly isInvalid = computed(
    () => this.controlSync.invalid() && (this.controlSync.touched() || this.controlSync.dirty()),
  );

  protected readonly lowThumbLabel = LOW_THUMB_LABEL;
  protected readonly highThumbLabel = HIGH_THUMB_LABEL;

  protected readonly currentValue = computed(() =>
    normalizeRangeValue(this.internalValue() ?? [this.min(), this.max()], this.min(), this.max()),
  );
  protected readonly low = computed(() => this.currentValue()[0]);
  protected readonly high = computed(() => this.currentValue()[1]);

  protected readonly formattedValue = computed(() => this.formatRange(this.low(), this.high()));
  protected readonly valueSizerTexts = computed(() => [
    this.formatRange(this.min(), this.min()),
    this.formatRange(this.max(), this.max()),
  ]);
  protected readonly lowAriaValueText = computed(() => this.displayWith()?.(this.low()) ?? null);
  protected readonly highAriaValueText = computed(() => this.displayWith()?.(this.high()) ?? null);

  protected readonly lowThumbLabelId = computed(() => `${this.id()}-low-label`);
  protected readonly highThumbLabelId = computed(() => `${this.id()}-high-label`);

  private readonly groupNameRef = computed(
    () => this.ariaLabelledby() ?? (this.ariaLabel() ? this.id() : null),
  );
  protected readonly lowThumbLabelledBy = computed(() =>
    this.joinIds(this.groupNameRef(), this.lowThumbLabelId()),
  );
  protected readonly highThumbLabelledBy = computed(() =>
    this.joinIds(this.groupNameRef(), this.highThumbLabelId()),
  );

  protected readonly resolvedDescribedBy = computed(() =>
    this.joinIds(this.ariaDescribedby(), this.formFieldState?.describedBy()),
  );

  private readonly visualState = computed<MnvSliderVisualState>(() => ({
    disabled: this.isDisabled(),
    invalid: this.isInvalid(),
  }));

  protected readonly rootClass = SLIDER_ROOT_CLASSES;
  protected readonly hostClass = computed(() => sliderHostClass(this.visualState(), this.class()));
  protected readonly trackClass = computed(() => sliderTrackClass(this.visualState()));
  protected readonly railClass = computed(() => sliderRailClass(this.visualState()));
  protected readonly rangeClass = computed(() => sliderRangeClass(this.visualState()));
  protected readonly thumbClass = computed(() => sliderThumbClass(this.visualState()));
  protected readonly valueClass = computed(() => sliderValueClass(this.visualState()));
  protected readonly valueSizerClass = SLIDER_VALUE_SIZER_CLASSES;
  protected readonly valueTextClass = SLIDER_VALUE_TEXT_CLASSES;

  ngAfterContentChecked(): void {
    this.controlSync.connect();
  }

  writeValue(value: MnvRangeSliderValue | null | undefined): void {
    this.internalValue.set(isRangeValue(value) ? [value[0], value[1]] : null);
  }

  registerOnChange(fn: (value: MnvRangeSliderValue) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.controlSync.setDisabled(isDisabled);
  }

  protected onLowChange(rawValue: number): void {
    this.commit([this.roundValue(rawValue), this.high()]);
  }

  protected onHighChange(rawValue: number): void {
    this.commit([this.low(), this.roundValue(rawValue)]);
  }

  protected onBlur(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
  }

  private commit(nextValue: MnvRangeSliderValue): void {
    const [currentLow, currentHigh] = this.currentValue();
    if (nextValue[0] === currentLow && nextValue[1] === currentHigh) {
      return;
    }

    this.internalValue.set(nextValue);
    this.valueChange.emit(nextValue);
    this.onChangeFn?.(nextValue);
    this.controlSync.sync();
  }

  private formatRange(low: number, high: number): string {
    const displayWith = this.displayWith();
    return [low, high]
      .map((value) => formatSliderValue(value, displayWith))
      .join(RANGE_VALUE_SEPARATOR);
  }

  private roundValue(rawValue: number): number {
    return roundToStepPrecision(rawValue, this.step(), this.min());
  }

  private joinIds(...ids: (string | null | undefined)[]): string | null {
    const resolved = ids.filter((value): value is string => Boolean(value));
    return resolved.length > 0 ? resolved.join(' ') : null;
  }
}
