import { InjectionToken, Signal } from '@angular/core';

export type MnvRadioCompareFn<T = unknown> = (a: T, b: T) => boolean;
export type MnvRadioOrientation = 'vertical' | 'horizontal';
export type MnvRadioSize = 'sm' | 'md';

export interface MnvRadioOptionHandle {
  readonly value: Signal<unknown>;
  readonly isDisabled: Signal<boolean>;
  readonly focus: () => void;
}

export interface MnvRadioGroupContext<T = unknown> {
  readonly value: Signal<T | null>;
  readonly disabled: Signal<boolean>;
  readonly isInvalid: Signal<boolean>;
  readonly orientation: Signal<MnvRadioOrientation>;
  readonly isSelected: (value: T) => boolean;
  readonly select: (value: T) => void;
  readonly markAsTouched: () => void;
  readonly registerOption: (option: MnvRadioOptionHandle) => void;
  readonly unregisterOption: (option: MnvRadioOptionHandle) => void;
  readonly isTabbable: (option: MnvRadioOptionHandle) => boolean;
  readonly navigateByArrow: (current: MnvRadioOptionHandle, direction: 1 | -1) => void;
}

export const MNV_RADIO_GROUP = new InjectionToken<MnvRadioGroupContext>('MNV_RADIO_GROUP');
