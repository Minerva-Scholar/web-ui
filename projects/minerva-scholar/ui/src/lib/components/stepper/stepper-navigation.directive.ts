import {
  booleanAttribute,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  Signal,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { MNV_STEPPER } from './stepper.tokens';

function syncNavigationDisabled(disabled: Signal<boolean>): void {
  const button = inject(NgpButton, { self: true, optional: true });
  const hostElement = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;

  effect(() => {
    const isDisabled = disabled();
    if (button) {
      button.setDisabled(isDisabled);
      return;
    }

    hostElement.disabled = isDisabled;
  });
}

@Directive({
  selector: 'button[mnvStepperNext]',
  host: {
    '(click)': 'onClick()',
  },
})
export class MnvStepperNextDirective {
  private readonly stepper = inject(MNV_STEPPER);

  readonly disabled = input(false, { transform: booleanAttribute });

  constructor() {
    syncNavigationDisabled(computed(() => this.disabled() || this.stepper.isLastStep()));
  }

  protected onClick(): void {
    this.stepper.next();
  }
}

@Directive({
  selector: 'button[mnvStepperPrevious]',
  host: {
    '(click)': 'onClick()',
  },
})
export class MnvStepperPreviousDirective {
  private readonly stepper = inject(MNV_STEPPER);

  readonly disabled = input(false, { transform: booleanAttribute });

  constructor() {
    syncNavigationDisabled(computed(() => this.disabled() || this.stepper.isFirstStep()));
  }

  protected onClick(): void {
    this.stepper.previous();
  }
}
