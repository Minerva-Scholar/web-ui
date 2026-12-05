import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

export type MnvToastVariant = 'info' | 'success' | 'warning' | 'destructive';
export type MnvToastPosition = 'top-left' | 'top-center' | 'top-right';

export interface MnvToastOptions {
  title: string;
  description?: string;
  variant?: MnvToastVariant;
  duration?: number | null;
  position?: MnvToastPosition;
}

export interface MnvToastConfig {
  position?: MnvToastPosition;
  duration?: number | null;
}

export interface MnvToastRecord {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly variant: MnvToastVariant;
  readonly duration: number | null;
  readonly position: MnvToastPosition;
}

export const MNV_TOAST_CONFIG = new InjectionToken<MnvToastConfig>('MNV_TOAST_CONFIG');

export function provideMnvToast(config: MnvToastConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: MNV_TOAST_CONFIG, useValue: config }]);
}
