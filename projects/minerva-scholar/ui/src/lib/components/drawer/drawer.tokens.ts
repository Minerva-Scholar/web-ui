import { InjectionToken } from '@angular/core';
import { MnvOverlayRef } from '../overlay';

export type MnvDrawerSide = 'left' | 'right';

export interface MnvDrawerOptions {
  side?: MnvDrawerSide;
}

export const MNV_DRAWER_DATA = new InjectionToken<unknown>('MNV_DRAWER_DATA');
export const MNV_DRAWER_REF = new InjectionToken<MnvOverlayRef<unknown>>('MNV_DRAWER_REF');
