import { InjectionToken, Injector, Signal, TemplateRef, Type, ViewContainerRef } from '@angular/core';

export type MnvDrawerSide = 'left' | 'right';
export type MnvDrawerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface MnvDrawerConfig<TData = unknown> {
  data?: TData;
  side?: MnvDrawerSide;
  size?: MnvDrawerSize;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  ariaLabel?: string;
  class?: string;
  injector?: Injector;
  viewContainerRef?: ViewContainerRef;
}

export interface MnvDrawerRef<TResult = unknown> {
  close(result?: TResult): void;
  afterClosed(): Promise<TResult | undefined>;
  readonly closed: Signal<boolean>;
}

export interface MnvDrawerShellConfig {
  content: Type<unknown> | TemplateRef<unknown>;
  data: unknown;
  side: MnvDrawerSide;
  size: MnvDrawerSize;
  closeOnBackdrop: boolean;
  ariaLabel?: string;
  class?: string;
}

export const MNV_DRAWER_DATA = new InjectionToken<unknown>('MNV_DRAWER_DATA');
export const MNV_DRAWER_REF = new InjectionToken<MnvDrawerRef<unknown>>('MNV_DRAWER_REF');
export const MNV_DRAWER_SHELL_CONFIG = new InjectionToken<MnvDrawerShellConfig>(
  'MNV_DRAWER_SHELL_CONFIG',
);
