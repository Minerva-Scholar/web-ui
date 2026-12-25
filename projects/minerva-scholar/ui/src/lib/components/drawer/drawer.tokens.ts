import { InjectionToken, Injector, Signal, ViewContainerRef } from '@angular/core';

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

export const MNV_DRAWER_DATA = new InjectionToken<unknown>('MNV_DRAWER_DATA');
export const MNV_DRAWER_REF = new InjectionToken<MnvDrawerRef<unknown>>('MNV_DRAWER_REF');
