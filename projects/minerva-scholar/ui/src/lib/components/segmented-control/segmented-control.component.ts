import {
  AfterContentChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MNV_FORM_FIELD_CONTROL, MNV_FORM_FIELD_STATE, MnvFormFieldControl } from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';
import {
  MNV_SEGMENTED_CONTROL,
  MnvSegmentedCompareFn,
  MnvSegmentedControlContext,
  MnvSegmentedControlSize,
  MnvSegmentedItemHandle,
} from './segmented-control.tokens';

const SEGMENTED_CONTROL_BASE_CLASSES =
  'inline-flex items-center p-1 gap-1 rounded-default bg-surface-muted border border-default';

const SEGMENTED_CONTROL_SIZE_CLASSES: Record<MnvSegmentedControlSize, string> = {
  sm: 'h-control-sm',
  md: 'h-control-md',
  lg: 'h-control-lg',
};

@Component({
  selector: 'mnv-segmented-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MNV_SEGMENTED_CONTROL,
      useFactory: () => inject(MnvSegmentedControlComponent).controlContext,
    },
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvSegmentedControlComponent),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvSegmentedControlComponent),
    },
  ],
  host: {
    role: 'radiogroup',
    '[class]': 'hostClass()',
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
  template: `<ng-content />`,
})
export class MnvSegmentedControlComponent<T = unknown>
  implements AfterContentChecked, ControlValueAccessor, MnvFormFieldControl
{
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly fallbackId = uniqueId('mnv-segmented-control');

  private onChangeFn?: (value: T | null) => void;
  private onTouchedFn?: () => void;

  readonly value = model<T | null>(null);
  readonly size = input<MnvSegmentedControlSize>('md');
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly compareWith = input<MnvSegmentedCompareFn<T>>(Object.is);
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });
  readonly class = input('');

  private readonly items = signal<readonly MnvSegmentedItemHandle[]>([]);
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

  protected readonly hostClass = computed(() =>
    cn(
      SEGMENTED_CONTROL_BASE_CLASSES,
      SEGMENTED_CONTROL_SIZE_CLASSES[this.size()],
      this.fullWidth() ? 'flex w-full' : 'w-fit max-w-full',
      this.isInvalid() ? 'border-destructive' : '',
      this.class(),
    ),
  );

  private readonly tabbableItem = computed<MnvSegmentedItemHandle | null>(() => {
    if (this.isDisabled()) {
      return null;
    }

    const enabled = this.items().filter((item) => !item.isDisabled());
    if (enabled.length === 0) {
      return null;
    }

    const selected = enabled.find((item) => this.isSelected(item.value() as T));
    return selected ?? enabled[0];
  });

  readonly controlContext: MnvSegmentedControlContext<T> = {
    value: this.value.asReadonly(),
    size: this.size,
    fullWidth: this.fullWidth,
    disabled: this.isDisabled,
    isInvalid: this.isInvalid,
    isSelected: (itemValue: T) => this.isSelected(itemValue),
    select: (itemValue: T) => this.select(itemValue),
    markAsTouched: () => this.markAsTouched(),
    registerItem: (item: MnvSegmentedItemHandle) => this.registerItem(item),
    unregisterItem: (item: MnvSegmentedItemHandle) => this.unregisterItem(item),
    isTabbable: (item: MnvSegmentedItemHandle) => this.isTabbable(item),
    navigateByArrow: (current: MnvSegmentedItemHandle, direction: 1 | -1) =>
      this.navigateByArrow(current, direction),
    navigateToEdge: (edge: 'first' | 'last') => this.navigateToEdge(edge),
  };

  ngAfterContentChecked(): void {
    this.controlSync.connect();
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
    this.controlSync.setDisabled(isDisabled);
  }

  isSelected(itemValue: T): boolean {
    const current = this.value();
    if (
      current === null ||
      current === undefined ||
      itemValue === null ||
      itemValue === undefined
    ) {
      return false;
    }
    return this.compareWith()(current, itemValue);
  }

  select(itemValue: T): void {
    if (this.isDisabled() || this.isSelected(itemValue)) {
      return;
    }

    this.value.set(itemValue);
    this.onChangeFn?.(itemValue);
    this.controlSync.sync();
  }

  markAsTouched(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
  }

  registerItem(item: MnvSegmentedItemHandle): void {
    this.items.update((current) => (current.includes(item) ? current : [...current, item]));
  }

  unregisterItem(item: MnvSegmentedItemHandle): void {
    this.items.update((current) => current.filter((entry) => entry !== item));
  }

  isTabbable(item: MnvSegmentedItemHandle): boolean {
    return this.tabbableItem() === item;
  }

  navigateByArrow(current: MnvSegmentedItemHandle, direction: 1 | -1): void {
    if (this.isDisabled()) {
      return;
    }

    const allItems = this.items();
    const currentIndex = allItems.indexOf(current);
    if (currentIndex === -1 || allItems.length === 0) {
      return;
    }

    for (let step = 1; step <= allItems.length; step++) {
      const nextIndex = (currentIndex + direction * step + allItems.length) % allItems.length;
      const candidate = allItems[nextIndex];
      if (!candidate.isDisabled()) {
        this.select(candidate.value() as T);
        candidate.focus();
        return;
      }
    }
  }

  navigateToEdge(edge: 'first' | 'last'): void {
    if (this.isDisabled()) {
      return;
    }

    const enabled = this.items().filter((item) => !item.isDisabled());
    if (enabled.length === 0) {
      return;
    }

    const target = edge === 'first' ? enabled[0] : enabled[enabled.length - 1];
    this.select(target.value() as T);
    target.focus();
  }
}
