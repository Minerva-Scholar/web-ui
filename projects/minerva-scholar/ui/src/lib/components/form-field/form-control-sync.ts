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
  readonly connected: Signal<boolean>;
  connect(control?: AbstractControl | null): void;
  sync(): void;
  setDisabled(isDisabled: boolean): void;
}

export function createFormControlSync(options?: FormControlSyncOptions): FormControlSync {
  // Captura Injector e DestroyRef no contexto de injeção para resolver NgControl depois da criação, sem dependência circular com NG_VALUE_ACCESSOR.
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
  const connected = signal(false);

  let ngControl: NgControl | null | undefined;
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

  const resolveOwnControl = (): AbstractControl | null => {
    if (ngControl === undefined) {
      ngControl = injector.get(NgControl, null, { optional: true, self: true });
    }
    return ngControl?.control ?? null;
  };

  const connect = (control?: AbstractControl | null): void => {
    const resolvedControl = control === undefined ? resolveOwnControl() : control;
    if (resolvedControl === activeControl) {
      return;
    }

    eventsSubscription?.unsubscribe();
    eventsSubscription = null;

    activeControl = resolvedControl;
    connected.set(Boolean(resolvedControl));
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
    connected: connected.asReadonly(),
    connect,
    sync,
    setDisabled,
  };
}
