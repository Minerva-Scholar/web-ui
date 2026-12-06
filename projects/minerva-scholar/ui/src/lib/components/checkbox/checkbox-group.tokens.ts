import { InjectionToken, Signal } from '@angular/core';

export type MnvCheckboxCompareFn<T = unknown> = (a: T, b: T) => boolean;

export interface MnvCheckboxGroupContext<T = unknown> {
  readonly value: Signal<readonly T[]>;
  readonly disabled: Signal<boolean>;
  readonly isInvalid: Signal<boolean>;
  readonly isSelected: (item: T) => boolean;
  readonly toggle: (item: T) => void;
  readonly markAsTouched: () => void;
}

export const MNV_CHECKBOX_GROUP = new InjectionToken<MnvCheckboxGroupContext>(
  'MNV_CHECKBOX_GROUP',
);
