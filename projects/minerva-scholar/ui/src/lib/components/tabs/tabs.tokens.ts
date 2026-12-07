import { InjectionToken, Signal } from '@angular/core';

export type MnvTabsVariant = 'underline' | 'pills';
export type MnvTabsSize = 'sm' | 'md';
export type MnvTabsNavigationKey = 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End';

export interface MnvTabItemHandle {
  readonly value: Signal<string>;
  readonly disabled: Signal<boolean>;
  readonly focus: () => void;
}

export interface MnvTabsState {
  readonly id: string;
  readonly value: Signal<string | null>;
  readonly activeValue: Signal<string | null>;
  readonly variant: Signal<MnvTabsVariant>;
  readonly size: Signal<MnvTabsSize>;
  readonly getTabId: (value: string) => string;
  readonly getPanelId: (value: string) => string;
  readonly select: (value: string) => void;
  readonly registerTab: (tab: MnvTabItemHandle) => void;
  readonly unregisterTab: (tab: MnvTabItemHandle) => void;
  readonly navigateByKey: (current: MnvTabItemHandle, key: MnvTabsNavigationKey) => void;
}

export interface MnvTabListState {
  readonly variant: Signal<MnvTabsVariant>;
  readonly size: Signal<MnvTabsSize>;
}

export const MNV_TABS_STATE = new InjectionToken<MnvTabsState>('MNV_TABS_STATE');
export const MNV_TAB_LIST_STATE = new InjectionToken<MnvTabListState>('MNV_TAB_LIST_STATE');
