import { InjectionToken, Signal } from '@angular/core';

export type MnvStepperOrientation = 'horizontal' | 'vertical';
export type MnvStepState = 'pending' | 'current' | 'completed' | 'error';

export interface MnvStepperContext {
  readonly activeIndex: Signal<number>;
  readonly stepCount: Signal<number>;
  readonly isFirstStep: Signal<boolean>;
  readonly isLastStep: Signal<boolean>;
  readonly next: () => boolean;
  readonly previous: () => boolean;
  readonly goTo: (index: number) => boolean;
}

export const MNV_STEPPER = new InjectionToken<MnvStepperContext>('MNV_STEPPER');
