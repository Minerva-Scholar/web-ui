import { Injector, Signal, ViewContainerRef } from '@angular/core';

export type MnvOverlaySize = 'sm' | 'md' | 'lg' | 'xl';

export interface MnvOverlayConfig<TData = unknown> {
  data?: TData;
  size?: MnvOverlaySize;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  ariaLabel?: string;
  class?: string;
  injector?: Injector;
  viewContainerRef?: ViewContainerRef;
}

export interface MnvOverlayRef<TResult = unknown> {
  close(result?: TResult): void;
  afterClosed(): Promise<TResult | undefined>;
  readonly closed: Signal<boolean>;
}
