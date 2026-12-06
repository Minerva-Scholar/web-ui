import { InjectionToken, Signal } from '@angular/core';
import { ValidationErrors } from '@angular/forms';

export interface MnvFormFieldControl {
  readonly id: Signal<string>;
  readonly isInvalid: Signal<boolean>;
  readonly isDisabled: Signal<boolean>;
  readonly isRequired: Signal<boolean>;
  readonly currentLength: Signal<number>;
  readonly nativeMaxLength: Signal<number | undefined>;
  readonly errors: Signal<ValidationErrors | null>;
  readonly isPasswordToggleEnabled?: Signal<boolean>;
  readonly isPasswordVisible?: Signal<boolean>;
  readonly togglePasswordVisibility?: () => void;
}

export const MNV_FORM_FIELD_CONTROL = new InjectionToken<MnvFormFieldControl>(
  'MNV_FORM_FIELD_CONTROL',
);

export interface MnvFormFieldState {
  readonly describedBy: Signal<string | null>;
  readonly maxLength: Signal<number | undefined>;
  readonly minLength: Signal<number | undefined>;
}

export const MNV_FORM_FIELD_STATE = new InjectionToken<MnvFormFieldState>('MNV_FORM_FIELD_STATE');
