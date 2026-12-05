import {
  EnvironmentProviders,
  InjectionToken,
  Signal,
  makeEnvironmentProviders,
} from '@angular/core';

export type MnvSnackbarVariant = 'default' | 'info' | 'success' | 'warning' | 'destructive';
export type MnvSnackbarPosition = 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface MnvSnackbarOptions {
  message: string;
  variant?: MnvSnackbarVariant;
  actionLabel?: string;
  actionIcon?: string;
  actionAriaLabel?: string;
  onAction?: () => void;
  duration?: number | null;
  position?: MnvSnackbarPosition;
}

export interface MnvSnackbarConfig {
  position?: MnvSnackbarPosition;
  duration?: number | null;
}

export interface MnvSnackbarRecord {
  readonly id: string;
  readonly message: string;
  readonly variant: MnvSnackbarVariant;
  readonly actionLabel?: string;
  readonly actionIcon?: string;
  readonly actionAriaLabel?: string;
  readonly onAction?: () => void;
  readonly duration: number | null;
  readonly position: MnvSnackbarPosition;
}

export interface MnvSnackbarBridge {
  readonly current: Signal<MnvSnackbarRecord | null>;
  readonly queuedCount: Signal<number>;
  readonly paused: Signal<boolean>;
  readonly dismiss: () => void;
  readonly triggerAction: () => void;
  readonly pause: () => void;
  readonly resume: () => void;
}

export const MNV_SNACKBAR_CONFIG = new InjectionToken<MnvSnackbarConfig>('MNV_SNACKBAR_CONFIG');

export const MNV_SNACKBAR_BRIDGE = new InjectionToken<MnvSnackbarBridge>('MNV_SNACKBAR_BRIDGE');

export function provideMnvSnackbar(config: MnvSnackbarConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: MNV_SNACKBAR_CONFIG, useValue: config }]);
}
