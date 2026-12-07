export interface MnvSelectOption<T = unknown> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
  readonly icon?: string;
}

export type MnvSelectCompareFn<T = unknown> = (a: T, b: T) => boolean;

export type MnvSelectSize = 'sm' | 'md' | 'lg';
