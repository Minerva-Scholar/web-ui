import { DestroyRef, inject, Injector, signal, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NgControl, ValidationErrors, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';

export interface FormControlSyncOptions {
  readonly includeRequiredTrue?: boolean;
  readonly onSync?: (control: AbstractControl) => void;
}

export interface FormControlSync {
  readonly invalid: Signal<boolean>;
  readonly valid: Signal<boolean>;
  readonly touched: Signal<boolean>;
  readonly pristine: Signal<boolean>;
  readonly dirty: Signal<boolean>;
  readonly pending: Signal<boolean>;
  readonly disabled: Signal<boolean>;
  readonly required: Signal<boolean>;
  readonly errors: Signal<ValidationErrors | null>;
  connect(control?: AbstractControl | null): void;
  sync(): void;
  setDisabled(isDisabled: boolean): void;
}

export function createFormControlSync(options?: FormControlSyncOptions): FormControlSync {
  // Captura Injector e DestroyRef no contexto de injeção para resolver NgControl no ngOnInit sem dependência circular com NG_VALUE_ACCESSOR.
  const injector = inject(Injector);
  const destroyRef = inject(DestroyRef);

  const invalid = signal(false);
  const valid = signal(false);
  const touched = signal(false);
  const pristine = signal(true);
  const dirty = signal(false);
  const pending = signal(false);
  const disabled = signal(false);
  const required = signal(false);
  const errors = signal<ValidationErrors | null>(null);

  let activeControl: AbstractControl | null = null;
  let eventsSubscription: Subscription | null = null;

  const syncFromControl = (control: AbstractControl): void => {
    invalid.set(Boolean(control.invalid));
    valid.set(Boolean(control.valid));
    touched.set(Boolean(control.touched));
    pristine.set(Boolean(control.pristine));
    dirty.set(Boolean(control.dirty));
    pending.set(Boolean(control.pending));
    disabled.set(Boolean(control.disabled));
    required.set(
      control.hasValidator(Validators.required) ||
        Boolean(options?.includeRequiredTrue && control.hasValidator(Validators.requiredTrue)),
    );
    errors.set(control.errors ?? null);
    options?.onSync?.(control);
  };

  const connect = (control?: AbstractControl | null): void => {
    eventsSubscription?.unsubscribe();
    eventsSubscription = null;

    const resolvedControl =
      control !== undefined
        ? control
        : (injector.get(NgControl, null, { optional: true, self: true })?.control ?? null);

    activeControl = resolvedControl;
    if (!resolvedControl) {
      return;
    }

    syncFromControl(resolvedControl);
    eventsSubscription = resolvedControl.events
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => {
        syncFromControl(resolvedControl);
      });
  };

  const sync = (): void => {
    if (activeControl) {
      syncFromControl(activeControl);
    }
  };

  const setDisabled = (isDisabled: boolean): void => {
    disabled.set(isDisabled);
  };

  return {
    invalid: invalid.asReadonly(),
    valid: valid.asReadonly(),
    touched: touched.asReadonly(),
    pristine: pristine.asReadonly(),
    dirty: dirty.asReadonly(),
    pending: pending.asReadonly(),
    disabled: disabled.asReadonly(),
    required: required.asReadonly(),
    errors: errors.asReadonly(),
    connect,
    sync,
    setDisabled,
  };
}
