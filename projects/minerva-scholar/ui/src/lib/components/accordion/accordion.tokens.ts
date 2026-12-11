import { InjectionToken, Signal } from '@angular/core';

export type MnvAccordionType = 'single' | 'multiple';
export type MnvAccordionVariant = 'default' | 'contained';
export type MnvAccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type MnvAccordionValue<TType extends MnvAccordionType = MnvAccordionType> =
  TType extends 'multiple' ? string[] : string | null;

export interface MnvAccordionContext {
  readonly headingLevel: Signal<MnvAccordionHeadingLevel>;
}

export const MNV_ACCORDION = new InjectionToken<MnvAccordionContext>('MNV_ACCORDION');
