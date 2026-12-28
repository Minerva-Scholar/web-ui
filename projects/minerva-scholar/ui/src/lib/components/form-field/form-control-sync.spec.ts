import { Component, Directive, forwardRef, OnInit } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  AsyncValidatorFn,
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { createFormControlSync, FormControlSync } from './form-control-sync';

const INITIAL_VALUE = 'algoritmos';
const SHORT_VALUE = 'abc';
const UPDATED_VALUE = 'estruturas';
const CUSTOM_ERROR_KEY = 'customError';
const ASYNC_ERROR_KEY = 'asyncTaken';
const MIN_LENGTH = 5;

@Directive({
  selector: '[testControlSync]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TestControlSyncDirective),
      multi: true,
    },
  ],
})
class TestControlSyncDirective implements OnInit, ControlValueAccessor {
  readonly syncState: FormControlSync = createFormControlSync();

  ngOnInit(): void {
    this.syncState.connect();
  }

  writeValue(): void {}

  registerOnChange(): void {}

  registerOnTouched(): void {}

  setDisabledState(isDisabled: boolean): void {
    this.syncState.setDisabled(isDisabled);
  }
}

@Component({
  imports: [ReactiveFormsModule, TestControlSyncDirective],
  template: `<div testControlSync [formControl]="control"></div>`,
})
class NgControlHostComponent {
  readonly control = new FormControl(INITIAL_VALUE, {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(MIN_LENGTH)],
  });
}

@Component({
  selector: 'test-standalone-sync-host',
  template: '',
})
class StandaloneSyncHostComponent {
  readonly syncedValues: unknown[] = [];
  readonly syncState = createFormControlSync({
    onSync: (control) => {
      this.syncedValues.push(control.value);
    },
  });
}

@Component({
  selector: 'test-required-true-sync-host',
  template: '',
})
class RequiredTrueSyncHostComponent {
  readonly defaultSync = createFormControlSync();
  readonly checkboxSync = createFormControlSync({ includeRequiredTrue: true });
}

describe('createFormControlSync', () => {
  it('exposes safe initial defaults before connecting and handles sync/setDisabled without a control', () => {
    const fixture = TestBed.createComponent(StandaloneSyncHostComponent);
    const { syncState, syncedValues } = fixture.componentInstance;

    expect(syncState.invalid()).toBe(false);
    expect(syncState.valid()).toBe(false);
    expect(syncState.touched()).toBe(false);
    expect(syncState.pristine()).toBe(true);
    expect(syncState.dirty()).toBe(false);
    expect(syncState.pending()).toBe(false);
    expect(syncState.disabled()).toBe(false);
    expect(syncState.required()).toBe(false);
    expect(syncState.errors()).toBeNull();
    expect(syncState.connected()).toBe(false);

    syncState.sync();
    expect(syncedValues).toEqual([]);

    syncState.setDisabled(true);
    expect(syncState.disabled()).toBe(true);

    syncState.setDisabled(false);
    expect(syncState.disabled()).toBe(false);

    syncState.connect(null);
    expect(syncedValues).toEqual([]);
  });

  it('connects to an explicit AbstractControl, reacts to events and invokes onSync', () => {
    const fixture = TestBed.createComponent(StandaloneSyncHostComponent);
    const { syncState, syncedValues } = fixture.componentInstance;
    const control = new FormControl(INITIAL_VALUE, {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(MIN_LENGTH)],
    });

    syncState.connect(control);

    expect(syncState.connected()).toBe(true);
    expect(syncState.valid()).toBe(true);
    expect(syncState.invalid()).toBe(false);
    expect(syncState.pristine()).toBe(true);
    expect(syncState.dirty()).toBe(false);
    expect(syncState.touched()).toBe(false);
    expect(syncState.disabled()).toBe(false);
    expect(syncState.required()).toBe(true);
    expect(syncState.errors()).toBeNull();
    expect(syncedValues).toEqual([INITIAL_VALUE]);

    control.setValue(SHORT_VALUE);
    control.markAsDirty();
    control.markAsTouched();

    expect(syncState.invalid()).toBe(true);
    expect(syncState.valid()).toBe(false);
    expect(syncState.dirty()).toBe(true);
    expect(syncState.pristine()).toBe(false);
    expect(syncState.touched()).toBe(true);
    expect(syncState.errors()).toEqual({
      minlength: { requiredLength: MIN_LENGTH, actualLength: SHORT_VALUE.length },
    });

    control.setErrors({ [CUSTOM_ERROR_KEY]: true });
    expect(syncState.errors()).toEqual({ [CUSTOM_ERROR_KEY]: true });

    control.disable();
    expect(syncState.disabled()).toBe(true);
    expect(syncState.invalid()).toBe(false);

    control.enable();
    control.setValue(UPDATED_VALUE);
    const countBeforeManualSync = syncedValues.length;
    syncState.sync();
    expect(syncedValues.length).toBe(countBeforeManualSync + 1);
    expect(syncedValues.at(-1)).toBe(UPDATED_VALUE);
  });

  it('ignores a repeated connect to the same control and releases the previous one', () => {
    const fixture = TestBed.createComponent(StandaloneSyncHostComponent);
    const { syncState, syncedValues } = fixture.componentInstance;
    const previousControl = new FormControl(INITIAL_VALUE);
    const nextControl = new FormControl(UPDATED_VALUE);

    syncState.connect(previousControl);
    syncState.connect(previousControl);
    expect(syncedValues).toEqual([INITIAL_VALUE]);

    syncState.connect(nextControl);
    previousControl.setValue(SHORT_VALUE);
    expect(syncedValues).toEqual([INITIAL_VALUE, UPDATED_VALUE]);
  });

  it('resolves NgControl lazily in ngOnInit without circular NG_VALUE_ACCESSOR dependency', () => {
    const fixture = TestBed.createComponent(NgControlHostComponent);
    fixture.detectChanges();

    const directive = fixture.debugElement.children[0].injector.get(TestControlSyncDirective);
    const { control } = fixture.componentInstance;

    expect(directive.syncState.required()).toBe(true);
    expect(directive.syncState.valid()).toBe(true);
    expect(directive.syncState.pristine()).toBe(true);

    control.setValue('');
    control.markAsTouched();

    expect(directive.syncState.invalid()).toBe(true);
    expect(directive.syncState.touched()).toBe(true);
    expect(directive.syncState.errors()).toEqual({ required: true });

    control.disable();
    expect(directive.syncState.disabled()).toBe(true);
  });

  it('respects includeRequiredTrue option for Validators.requiredTrue', () => {
    const fixture = TestBed.createComponent(RequiredTrueSyncHostComponent);
    const { defaultSync, checkboxSync } = fixture.componentInstance;
    const control = new FormControl(false, {
      nonNullable: true,
      validators: [Validators.requiredTrue],
    });

    defaultSync.connect(control);
    checkboxSync.connect(control);

    expect(defaultSync.required()).toBe(false);
    expect(checkboxSync.required()).toBe(true);
  });

  it('tracks pending state for async validators', () => {
    const fixture = TestBed.createComponent(StandaloneSyncHostComponent);
    const { syncState } = fixture.componentInstance;
    const pending$ = new Subject<ValidationErrors | null>();
    const asyncValidator: AsyncValidatorFn = (_control: AbstractControl) => pending$;
    const control = new FormControl(INITIAL_VALUE, {
      nonNullable: true,
      asyncValidators: [asyncValidator],
    });

    syncState.connect(control);
    expect(syncState.pending()).toBe(true);
    expect(syncState.valid()).toBe(false);
    expect(syncState.invalid()).toBe(false);

    pending$.next({ [ASYNC_ERROR_KEY]: true });
    pending$.complete();

    expect(syncState.pending()).toBe(false);
    expect(syncState.invalid()).toBe(true);
    expect(syncState.errors()).toEqual({ [ASYNC_ERROR_KEY]: true });
  });

  it('stops reacting to control events after the host context is destroyed', () => {
    const onSyncSpy = vi.fn();

    @Component({
      selector: 'test-destroyable-sync-host',
      template: '',
    })
    class DestroyableSyncHostComponent {
      readonly syncState = createFormControlSync({ onSync: onSyncSpy });
    }

    const fixture = TestBed.createComponent(DestroyableSyncHostComponent);
    const control = new FormControl(INITIAL_VALUE, { nonNullable: true });

    fixture.componentInstance.syncState.connect(control);
    expect(onSyncSpy).toHaveBeenCalledTimes(1);

    fixture.destroy();
    control.setValue(UPDATED_VALUE);

    expect(onSyncSpy).toHaveBeenCalledTimes(1);
  });
});
