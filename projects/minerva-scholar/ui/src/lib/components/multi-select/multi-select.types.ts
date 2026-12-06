export type MnvMultiSelectSize = 'sm' | 'md' | 'lg';

export interface MnvMultiSelectOption<T = unknown> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
  readonly icon?: string;
}

export type MnvMultiSelectCompareFn<T = unknown> = (a: T, b: T) => boolean;
