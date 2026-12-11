import { InjectionToken } from '@angular/core';

export type MnvMenuItemSelectedHandler = () => void;

export const MNV_MENU_ITEM_SELECTED = new InjectionToken<MnvMenuItemSelectedHandler>(
  'MNV_MENU_ITEM_SELECTED',
);
