import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { map, Observable, of, startWith, switchMap } from 'rxjs';

interface StepControlStatus {
  readonly valid: boolean;
  readonly showError: boolean;
}

const UNCONTROLLED_STATUS: StepControlStatus = { valid: true, showError: false };

function isControlValid(control: AbstractControl): boolean {
  return control.valid || control.disabled;
}

function readControlStatus(control: AbstractControl): StepControlStatus {
  return {
    valid: isControlValid(control),
    showError: control.invalid && control.touched,
  };
}

function watchControlStatus(control: AbstractControl | undefined): Observable<StepControlStatus> {
  if (!control) {
    return of(UNCONTROLLED_STATUS);
  }

  return control.events.pipe(
    startWith(null),
    map(() => readControlStatus(control)),
  );
}

@Component({
  selector: 'mnv-step',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    hidden: '',
  },
  template: `<ng-template #content><ng-content /></ng-template>`,
})
export class MnvStepComponent {
  readonly label = input.required<string>();
  readonly stepControl = input<AbstractControl | undefined>(undefined);

  readonly content = viewChild<TemplateRef<unknown>>('content');

  private readonly status = toSignal(
    toObservable(this.stepControl).pipe(switchMap(watchControlStatus)),
    {
      initialValue: UNCONTROLLED_STATUS,
      equal: (previous, current) =>
        previous.valid === current.valid && previous.showError === current.showError,
    },
  );

  readonly isValid = computed(() => this.status().valid);
  readonly hasError = computed(() => this.status().showError);

  validate(): boolean {
    const control = this.stepControl();
    if (!control || isControlValid(control)) {
      return true;
    }

    control.markAllAsTouched();
    return false;
  }
}
