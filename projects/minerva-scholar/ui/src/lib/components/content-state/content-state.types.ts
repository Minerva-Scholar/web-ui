export type MnvContentStateKind = 'empty' | 'error';

export interface MnvEmptyState {
  readonly title?: string;
  readonly description?: string;
  readonly icon?: string;
}

export interface MnvErrorState {
  readonly title?: string;
  readonly description?: string;
  readonly icon?: string;
  readonly retryable?: boolean;
  readonly retryLabel?: string;
}
