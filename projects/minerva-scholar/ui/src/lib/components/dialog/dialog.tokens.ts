import { InjectionToken, Injector, ViewContainerRef } from '@angular/core';
import { OverlayRef } from '../overlay/overlay-ref';

export { OverlayRef as MnvDialogRef };

export type MnvDialogSize = 'sm' | 'md' | 'lg' | 'xl';

export interface MnvDialogConfig<TData = unknown> {
  data?: TData;
  size?: MnvDialogSize;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  ariaLabel?: string;
  class?: string;
  injector?: Injector;
  viewContainerRef?: ViewContainerRef;
}

export interface MnvDialogTemplateContext<TData = unknown, TResult = unknown> {
  $implicit: TData | undefined;
  dialogRef: OverlayRef<TResult>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MNV_DIALOG_DATA = new InjectionToken<any>('MNV_DIALOG_DATA');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MNV_DIALOG_REF = new InjectionToken<OverlayRef<any>>('MNV_DIALOG_REF');
