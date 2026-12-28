import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { MnvCheckboxComponent, MnvCheckboxGroupComponent } from '../checkbox';
import { MnvInputDirective } from '../input';
import { MnvMultiSelectComponent } from '../multi-select';
import { MnvRadioComponent, MnvRadioGroupComponent } from '../radio';
import { MnvSearchInputComponent } from '../search-input/search-input.component';
import { MnvSegmentedControlComponent, MnvSegmentedItemComponent } from '../segmented-control';
import { MnvSelectComponent } from '../select';
import { MnvRangeSliderComponent, MnvSliderComponent } from '../slider';
import { MnvSwitchComponent } from '../switch/switch.component';
import { MnvFormFieldComponent } from './form-field.component';

const FIELD_LABEL = 'Disciplina';
const OPTION_VALUE = 'calculo';
const OPTIONS = [{ value: OPTION_VALUE, label: 'Cálculo' }];
const REQUIRED_MESSAGE = 'Campo obrigatório.';
const ALERT_SELECTOR = '[role="alert"]';
const ASTERISK_SELECTOR = 'label span[aria-hidden="true"]';
const DISABLED_SELECTOR = ':disabled, [aria-disabled="true"]';
const INVALID_SELECTOR = '[aria-invalid="true"]';

const CONTROL_KINDS = [
  'input',
  'searchInput',
  'select',
  'multiSelect',
  'checkbox',
  'checkboxGroup',
  'radioGroup',
  'segmentedControl',
  'switch',
  'slider',
  'rangeSlider',
] as const;

type ControlKind = (typeof CONTROL_KINDS)[number];

const BOOLEAN_KINDS: readonly ControlKind[] = ['checkbox', 'switch'];

const FORM_IMPORTS = [
  MnvCheckboxComponent,
  MnvCheckboxGroupComponent,
  MnvFormFieldComponent,
  MnvInputDirective,
  MnvMultiSelectComponent,
  MnvRadioComponent,
  MnvRadioGroupComponent,
  MnvRangeSliderComponent,
  MnvSearchInputComponent,
  MnvSegmentedControlComponent,
  MnvSegmentedItemComponent,
  MnvSelectComponent,
  MnvSliderComponent,
  MnvSwitchComponent,
  ReactiveFormsModule,
];

function createOptionalControl(): FormControl {
  return new FormControl(null);
}

function createRequiredControl(kind: ControlKind): FormControl {
  return new FormControl(
    null,
    BOOLEAN_KINDS.includes(kind) ? Validators.requiredTrue : Validators.required,
  );
}

function createRequiredGroup(): FormGroup {
  return new FormGroup(
    Object.fromEntries(CONTROL_KINDS.map((kind) => [kind, createRequiredControl(kind)])),
  );
}

@Component({
  imports: FORM_IMPORTS,
  template: `
    <form [formGroup]="form()">
      <mnv-form-field [label]="label">
        @switch (kind()) {
          @case ('input') {
            <input mnvInput formControlName="input" />
          }
          @case ('searchInput') {
            <mnv-search-input formControlName="searchInput" />
          }
          @case ('select') {
            <mnv-select [options]="options" formControlName="select" />
          }
          @case ('multiSelect') {
            <mnv-multi-select [options]="options" formControlName="multiSelect" />
          }
          @case ('checkbox') {
            <mnv-checkbox formControlName="checkbox">Aceito</mnv-checkbox>
          }
          @case ('checkboxGroup') {
            <mnv-checkbox-group formControlName="checkboxGroup">
              <mnv-checkbox [value]="optionValue">Cálculo</mnv-checkbox>
            </mnv-checkbox-group>
          }
          @case ('radioGroup') {
            <mnv-radio-group formControlName="radioGroup">
              <mnv-radio [value]="optionValue">Cálculo</mnv-radio>
            </mnv-radio-group>
          }
          @case ('segmentedControl') {
            <mnv-segmented-control formControlName="segmentedControl">
              <mnv-segmented-item [value]="optionValue">Cálculo</mnv-segmented-item>
            </mnv-segmented-control>
          }
          @case ('switch') {
            <mnv-switch formControlName="switch">Ativo</mnv-switch>
          }
          @case ('slider') {
            <mnv-slider formControlName="slider" />
          }
          @case ('rangeSlider') {
            <mnv-range-slider formControlName="rangeSlider" />
          }
        }
      </mnv-form-field>
    </form>
  `,
})
class FormControlNameHostComponent {
  readonly label = FIELD_LABEL;
  readonly options = OPTIONS;
  readonly optionValue = OPTION_VALUE;
  readonly kind = signal<ControlKind>('input');
  readonly form = signal(createRequiredGroup());
}

@Component({
  imports: FORM_IMPORTS,
  template: `
    <mnv-form-field [label]="label">
      @switch (kind()) {
        @case ('input') {
          <input mnvInput [formControl]="control()" />
        }
        @case ('searchInput') {
          <mnv-search-input [formControl]="control()" />
        }
        @case ('select') {
          <mnv-select [options]="options" [formControl]="control()" />
        }
        @case ('multiSelect') {
          <mnv-multi-select [options]="options" [formControl]="control()" />
        }
        @case ('checkbox') {
          <mnv-checkbox [formControl]="control()">Aceito</mnv-checkbox>
        }
        @case ('checkboxGroup') {
          <mnv-checkbox-group [formControl]="control()">
            <mnv-checkbox [value]="optionValue">Cálculo</mnv-checkbox>
          </mnv-checkbox-group>
        }
        @case ('radioGroup') {
          <mnv-radio-group [formControl]="control()">
            <mnv-radio [value]="optionValue">Cálculo</mnv-radio>
          </mnv-radio-group>
        }
        @case ('segmentedControl') {
          <mnv-segmented-control [formControl]="control()">
            <mnv-segmented-item [value]="optionValue">Cálculo</mnv-segmented-item>
          </mnv-segmented-control>
        }
        @case ('switch') {
          <mnv-switch [formControl]="control()">Ativo</mnv-switch>
        }
        @case ('slider') {
          <mnv-slider [formControl]="control()" />
        }
        @case ('rangeSlider') {
          <mnv-range-slider [formControl]="control()" />
        }
      }
    </mnv-form-field>
  `,
})
class SwappedFormControlHostComponent {
  readonly label = FIELD_LABEL;
  readonly options = OPTIONS;
  readonly optionValue = OPTION_VALUE;
  readonly kind = signal<ControlKind>('input');
  readonly control = signal(createOptionalControl());
}

function hostQuery<T>(fixture: ComponentFixture<T>, selector: string): HTMLElement | null {
  return (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(selector);
}

describe.each(CONTROL_KINDS)('form control integration: %s', (kind) => {
  it('shows asterisk, error and disabled state with formControlName', () => {
    const fixture = TestBed.createComponent(FormControlNameHostComponent);
    fixture.componentInstance.kind.set(kind);
    fixture.detectChanges();
    const form = fixture.componentInstance.form();

    expect(hostQuery(fixture, ASTERISK_SELECTOR)).not.toBeNull();
    expect(hostQuery(fixture, ALERT_SELECTOR)).toBeNull();
    expect(hostQuery(fixture, INVALID_SELECTOR)).toBeNull();

    form.markAllAsTouched();
    fixture.detectChanges();

    expect(hostQuery(fixture, ALERT_SELECTOR)?.textContent?.trim()).toBe(REQUIRED_MESSAGE);
    expect(hostQuery(fixture, INVALID_SELECTOR)).not.toBeNull();

    form.disable();
    fixture.detectChanges();

    expect(hostQuery(fixture, DISABLED_SELECTOR)).not.toBeNull();
    expect(hostQuery(fixture, ALERT_SELECTOR)).toBeNull();
  });

  it('follows the new control when the form group instance changes', () => {
    const fixture = TestBed.createComponent(FormControlNameHostComponent);
    fixture.componentInstance.kind.set(kind);
    fixture.detectChanges();

    fixture.componentInstance.form().markAllAsTouched();
    fixture.detectChanges();
    expect(hostQuery(fixture, ALERT_SELECTOR)).not.toBeNull();

    const nextForm = createRequiredGroup();
    fixture.componentInstance.form.set(nextForm);
    fixture.detectChanges();
    expect(hostQuery(fixture, ALERT_SELECTOR)).toBeNull();

    nextForm.markAllAsTouched();
    fixture.detectChanges();
    expect(hostQuery(fixture, ALERT_SELECTOR)).not.toBeNull();
  });

  it('follows the new control when the formControl instance changes', () => {
    const fixture = TestBed.createComponent(SwappedFormControlHostComponent);
    fixture.componentInstance.kind.set(kind);
    fixture.detectChanges();
    const previousControl = fixture.componentInstance.control();

    expect(hostQuery(fixture, ASTERISK_SELECTOR)).toBeNull();

    const nextControl = createRequiredControl(kind);
    nextControl.markAsTouched();
    fixture.componentInstance.control.set(nextControl);
    fixture.detectChanges();

    expect(hostQuery(fixture, ASTERISK_SELECTOR)).not.toBeNull();
    expect(hostQuery(fixture, ALERT_SELECTOR)?.textContent?.trim()).toBe(REQUIRED_MESSAGE);

    previousControl.markAsDirty();
    previousControl.disable();
    fixture.detectChanges();

    expect(hostQuery(fixture, ALERT_SELECTOR)).not.toBeNull();
    expect(hostQuery(fixture, DISABLED_SELECTOR)).toBeNull();
  });
});
