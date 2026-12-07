import { InjectionToken, Signal } from '@angular/core';

export type MnvSegmentedControlSize = 'sm' | 'md' | 'lg';
export type MnvSegmentedCompareFn<T = unknown> = (a: T, b: T) => boolean;

export interface MnvSegmentedItemHandle {
  readonly value: Signal<unknown>;
  readonly isDisabled: Signal<boolean>;
  readonly focus: () => void;
}

export interface MnvSegmentedControlContext<T = unknown> {
  readonly value: Signal<T | null>;
  readonly size: Signal<MnvSegmentedControlSize>;
  readonly fullWidth: Signal<boolean>;
  readonly disabled: Signal<boolean>;
  readonly isInvalid: Signal<boolean>;
  readonly isSelected: (value: T) => boolean;
  readonly select: (value: T) => void;
  readonly markAsTouched: () => void;
  readonly registerItem: (item: MnvSegmentedItemHandle) => void;
  readonly unregisterItem: (item: MnvSegmentedItemHandle) => void;
  readonly isTabbable: (item: MnvSegmentedItemHandle) => boolean;
  readonly navigateByArrow: (current: MnvSegmentedItemHandle, direction: 1 | -1) => void;
  readonly navigateToEdge: (edge: 'first' | 'last') => void;
}

export const MNV_SEGMENTED_CONTROL = new InjectionToken<MnvSegmentedControlContext>(
  'MNV_SEGMENTED_CONTROL',
);
