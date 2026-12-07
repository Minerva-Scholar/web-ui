import { InjectionToken, Signal } from '@angular/core';

export type MnvBreadcrumbSeparator = 'chevron' | 'slash';

export interface MnvBreadcrumbState {
  readonly separator: Signal<MnvBreadcrumbSeparator>;
}

export const MNV_BREADCRUMB_STATE = new InjectionToken<MnvBreadcrumbState>('MNV_BREADCRUMB_STATE');
