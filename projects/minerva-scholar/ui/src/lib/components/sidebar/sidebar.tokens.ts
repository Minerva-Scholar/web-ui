import { InjectionToken, Signal } from '@angular/core';

export type MnvSidebarMode = 'responsive' | 'desktop' | 'mobile';

export interface MnvSidebarState {
  readonly collapsed: Signal<boolean>;
  readonly mobileOpen: Signal<boolean>;
  readonly isCompact: Signal<boolean>;
  readonly isFooterInNavbar: Signal<boolean>;
  readonly expand: () => void;
  readonly toggleCollapsed: () => void;
  readonly closeMobile: () => void;
}

export const MNV_SIDEBAR_STATE = new InjectionToken<MnvSidebarState>('MNV_SIDEBAR_STATE');
export const MNV_SIDEBAR_FOOTER_CONTEXT = new InjectionToken<boolean>('MNV_SIDEBAR_FOOTER_CONTEXT');
