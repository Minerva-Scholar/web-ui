import { InjectionToken } from '@angular/core';
import { MnvOverlayRef } from '../overlay';

export interface MnvDialogTemplateContext<TData = unknown, TResult = unknown> {
  $implicit: TData | undefined;
  dialogRef: MnvOverlayRef<TResult>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MNV_DIALOG_DATA = new InjectionToken<any>('MNV_DIALOG_DATA');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MNV_DIALOG_REF = new InjectionToken<MnvOverlayRef<any>>('MNV_DIALOG_REF');
