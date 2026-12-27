import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { MnvButtonComponent } from '../button';
import { MnvFormFieldComponent } from '../form-field';
import { MnvInputDirective } from '../input';
import {
  MNV_STEPPER,
  MnvStepComponent,
  MnvStepperComponent,
  MnvStepperNextDirective,
  MnvStepperOrientation,
  MnvStepperPreviousDirective,
} from './index';

const PERSONAL_LABEL = 'Dados pessoais';
const ADDRESS_LABEL = 'Endereço';
const REVIEW_LABEL = 'Revisão';
const STEP_COUNT = 3;

const FIRST_INDEX = 0;
const SECOND_INDEX = 1;
const THIRD_INDEX = 2;

const VALID_NAME = 'Ana Clara Souza';
const VALID_STREET = 'Rua das Acácias, 120';
const TYPED_DRAFT = 'Rascunho preservado';

const REVIEW_TEXT = 'Confira os dados antes de enviar.';
const NEXT_LABEL = 'Próximo';
const PREVIOUS_LABEL = 'Voltar';
const CUSTOM_STEPPER_CLASS = 'mt-4';

const STATE_PENDING = 'pending';
const STATE_CURRENT = 'current';
const STATE_COMPLETED = 'completed';
const STATE_ERROR = 'error';

@Component({
  imports: [
    ReactiveFormsModule,
    MnvStepperComponent,
    MnvStepComponent,
    MnvStepperNextDirective,
    MnvStepperPreviousDirective,
    MnvButtonComponent,
    MnvFormFieldComponent,
    MnvInputDirective,
  ],
  template: `
    <form [formGroup]="form">
      <mnv-stepper
        [(activeIndex)]="activeIndex"
        [linear]="linear()"
        [orientation]="orientation()"
        [class]="stepperClass()"
      >
        <mnv-step [label]="personalLabel" [stepControl]="form.controls.personal">
          <div formGroupName="personal">
            <mnv-form-field label="Nome completo">
              <input mnvInput formControlName="name" />
            </mnv-form-field>
          </div>
        </mnv-step>

        <mnv-step [label]="addressLabel" [stepControl]="form.controls.address">
          <div formGroupName="address">
            <mnv-form-field label="Logradouro">
              <input mnvInput formControlName="street" />
            </mnv-form-field>
          </div>
        </mnv-step>

        <mnv-step [label]="reviewLabel">
          <p>{{ reviewText }}</p>
        </mnv-step>

        <div>
          <button mnvButton variant="secondary" mnvStepperPrevious>{{ previousLabel }}</button>
          <button mnvButton mnvStepperNext>{{ nextLabel }}</button>
        </div>
      </mnv-stepper>
    </form>
  `,
})
class StepperHostComponent {
  readonly personalLabel = PERSONAL_LABEL;
  readonly addressLabel = ADDRESS_LABEL;
  readonly reviewLabel = REVIEW_LABEL;
  readonly reviewText = REVIEW_TEXT;
  readonly nextLabel = NEXT_LABEL;
  readonly previousLabel = PREVIOUS_LABEL;

  readonly activeIndex = signal(FIRST_INDEX);
  readonly linear = signal(true);
  readonly orientation = signal<MnvStepperOrientation>('horizontal');
  readonly stepperClass = signal('');

  readonly form = new FormGroup({
    personal: new FormGroup({
      name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    }),
    address: new FormGroup({
      street: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    }),
  });
}

function createFixture(): ComponentFixture<StepperHostComponent> {
  const fixture = TestBed.createComponent(StepperHostComponent);
  fixture.detectChanges();
  return fixture;
}

function getStepperElement(fixture: ComponentFixture<StepperHostComponent>): HTMLElement {
  return fixture.nativeElement.querySelector('mnv-stepper');
}

function getHeaders(fixture: ComponentFixture<StepperHostComponent>): HTMLButtonElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('mnv-stepper > ol > li > button'));
}

function getPanels(fixture: ComponentFixture<StepperHostComponent>): HTMLElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('[role="region"]'));
}

function getNextButton(fixture: ComponentFixture<StepperHostComponent>): HTMLButtonElement {
  return fixture.nativeElement.querySelector('button[mnvStepperNext]');
}

function getPreviousButton(fixture: ComponentFixture<StepperHostComponent>): HTMLButtonElement {
  return fixture.nativeElement.querySelector('button[mnvStepperPrevious]');
}

function getAccessibleText(element: HTMLElement): string {
  return (element.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function getStates(fixture: ComponentFixture<StepperHostComponent>): (string | null)[] {
  return getHeaders(fixture).map((header) => header.getAttribute('data-state'));
}

function clickAndDetect(
  fixture: ComponentFixture<StepperHostComponent>,
  element: HTMLElement,
): void {
  element.click();
  fixture.detectChanges();
}

function fillPersonal(fixture: ComponentFixture<StepperHostComponent>): void {
  fixture.componentInstance.form.controls.personal.controls.name.setValue(VALID_NAME);
  fixture.detectChanges();
}

function fillAddress(fixture: ComponentFixture<StepperHostComponent>): void {
  fixture.componentInstance.form.controls.address.controls.street.setValue(VALID_STREET);
  fixture.detectChanges();
}

describe('MnvStepperComponent', () => {
  it('renders defaults: horizontal ordered list, first step current and only the first panel visible', () => {
    const fixture = createFixture();
    const stepperEl = getStepperElement(fixture);
    const listEl = stepperEl.querySelector('ol') as HTMLOListElement;
    const headers = getHeaders(fixture);
    const panels = getPanels(fixture);

    expect(stepperEl.getAttribute('data-orientation')).toBe('horizontal');
    expect(stepperEl.className).toContain('flex-col');
    expect(stepperEl.className).toContain('gap-default');
    expect(listEl.getAttribute('role')).toBe('list');
    expect(listEl.className).toContain('items-center');
    expect(listEl.querySelectorAll(':scope > li')).toHaveLength(STEP_COUNT);
    expect(headers).toHaveLength(STEP_COUNT);
    expect(panels).toHaveLength(STEP_COUNT);

    expect(getStates(fixture)).toEqual([STATE_CURRENT, STATE_PENDING, STATE_PENDING]);
    expect(headers[FIRST_INDEX].getAttribute('aria-current')).toBe('step');
    expect(headers[SECOND_INDEX].getAttribute('aria-current')).toBeNull();
    expect(headers[FIRST_INDEX].getAttribute('type')).toBe('button');
    expect(headers[FIRST_INDEX].className).toContain('focus-visible:focus-ring');

    expect(panels[FIRST_INDEX].hidden).toBe(false);
    expect(panels[SECOND_INDEX].hidden).toBe(true);
    expect(panels[SECOND_INDEX].className).toContain('hidden');
    expect(panels[THIRD_INDEX].hidden).toBe(true);
    expect(panels[THIRD_INDEX].textContent).toContain(REVIEW_TEXT);

    const stepHosts = Array.from(stepperEl.querySelectorAll('mnv-step')) as HTMLElement[];
    expect(stepHosts.every((step) => step.hidden && step.childElementCount === 0)).toBe(true);
    expect(stepperEl.textContent).toContain(NEXT_LABEL);
  });

  it('exposes position and state in the accessible name and labels each panel by its header', () => {
    const fixture = createFixture();
    const headers = getHeaders(fixture);
    const panels = getPanels(fixture);

    expect(getAccessibleText(headers[FIRST_INDEX])).toBe(
      `1 Passo 1 de ${STEP_COUNT}: ${PERSONAL_LABEL}, atual`,
    );
    expect(getAccessibleText(headers[SECOND_INDEX])).toContain(
      `Passo 2 de ${STEP_COUNT}: ${ADDRESS_LABEL}, pendente`,
    );
    expect(headers[FIRST_INDEX].querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe(
      '1',
    );

    panels.forEach((panel, index) => {
      expect(panel.getAttribute('aria-labelledby')).toBe(headers[index].id);
      expect(panel.getAttribute('tabindex')).toBe('-1');
    });

    fillPersonal(fixture);
    clickAndDetect(fixture, getNextButton(fixture));

    expect(getAccessibleText(headers[FIRST_INDEX])).toContain(
      `Passo 1 de ${STEP_COUNT}: ${PERSONAL_LABEL}, concluído`,
    );
    expect(headers[FIRST_INDEX].querySelector('.ph-check')).not.toBeNull();
    expect(headers[SECOND_INDEX].getAttribute('aria-current')).toBe('step');
  });

  it('blocks next() in linear mode while the current stepControl is invalid and marks it as touched', () => {
    const fixture = createFixture();
    const personal = fixture.componentInstance.form.controls.personal;
    const headers = getHeaders(fixture);

    expect(personal.touched).toBe(false);

    clickAndDetect(fixture, getNextButton(fixture));

    expect(fixture.componentInstance.activeIndex()).toBe(FIRST_INDEX);
    expect(personal.controls.name.touched).toBe(true);
    expect(getStates(fixture)[FIRST_INDEX]).toBe(STATE_ERROR);
    expect(getAccessibleText(headers[FIRST_INDEX])).toContain(`${PERSONAL_LABEL}, com erro`);
    expect(headers[FIRST_INDEX].querySelector('.ph-warning')).not.toBeNull();
    expect(headers[FIRST_INDEX].querySelector('span')?.className).toContain('bg-destructive');
    expect(headers[FIRST_INDEX].className).toContain('focus-visible:focus-ring-destructive');
    expect(headers[FIRST_INDEX].getAttribute('aria-current')).toBe('step');

    fillPersonal(fixture);
    expect(getStates(fixture)[FIRST_INDEX]).toBe(STATE_CURRENT);

    clickAndDetect(fixture, getNextButton(fixture));

    expect(fixture.componentInstance.activeIndex()).toBe(SECOND_INDEX);
    expect(getStates(fixture)).toEqual([STATE_COMPLETED, STATE_CURRENT, STATE_PENDING]);
    expect(headers[FIRST_INDEX].querySelector('span')?.className).toContain('bg-primary-soft');
    expect(headers[SECOND_INDEX].querySelector('span')?.className).toContain('bg-primary');
  });

  it('disables previous on the first step and next on the last step with neutral tokens', () => {
    const fixture = createFixture();
    const previousButton = getPreviousButton(fixture);
    const nextButton = getNextButton(fixture);

    expect(previousButton.disabled).toBe(true);
    expect(previousButton.className).toContain('bg-disabled');
    expect(nextButton.disabled).toBe(false);

    fillPersonal(fixture);
    clickAndDetect(fixture, nextButton);
    expect(previousButton.disabled).toBe(false);

    fillAddress(fixture);
    clickAndDetect(fixture, nextButton);

    expect(fixture.componentInstance.activeIndex()).toBe(THIRD_INDEX);
    expect(nextButton.disabled).toBe(true);
    expect(nextButton.className).toContain('bg-disabled');

    clickAndDetect(fixture, previousButton);
    expect(fixture.componentInstance.activeIndex()).toBe(SECOND_INDEX);
    expect(nextButton.disabled).toBe(false);
  });

  it('only enables headers of visited steps reachable without skipping an invalid step in linear mode', () => {
    const fixture = createFixture();
    const headers = getHeaders(fixture);

    expect(headers.map((header) => header.disabled)).toEqual([false, true, true]);
    expect(headers[SECOND_INDEX].className).toContain('cursor-not-allowed');
    expect(headers[SECOND_INDEX].querySelector('span')?.className).toContain('bg-disabled');

    clickAndDetect(fixture, headers[SECOND_INDEX]);
    expect(fixture.componentInstance.activeIndex()).toBe(FIRST_INDEX);

    fillPersonal(fixture);
    clickAndDetect(fixture, getNextButton(fixture));
    clickAndDetect(fixture, headers[FIRST_INDEX]);

    expect(fixture.componentInstance.activeIndex()).toBe(FIRST_INDEX);
    expect(headers.map((header) => header.disabled)).toEqual([false, false, true]);

    clickAndDetect(fixture, headers[SECOND_INDEX]);
    expect(fixture.componentInstance.activeIndex()).toBe(SECOND_INDEX);

    clickAndDetect(fixture, headers[FIRST_INDEX]);
    fixture.componentInstance.form.controls.personal.controls.name.setValue('');
    fixture.detectChanges();

    expect(headers[SECOND_INDEX].disabled).toBe(true);
  });

  it('allows free navigation and skips validation when linear is false', () => {
    const fixture = createFixture();
    fixture.componentInstance.linear.set(false);
    fixture.detectChanges();

    const headers = getHeaders(fixture);
    expect(headers.every((header) => !header.disabled)).toBe(true);

    clickAndDetect(fixture, headers[THIRD_INDEX]);
    expect(fixture.componentInstance.activeIndex()).toBe(THIRD_INDEX);
    expect(getStates(fixture)).toEqual([STATE_PENDING, STATE_PENDING, STATE_CURRENT]);

    clickAndDetect(fixture, headers[FIRST_INDEX]);
    clickAndDetect(fixture, getNextButton(fixture));

    expect(fixture.componentInstance.activeIndex()).toBe(SECOND_INDEX);
    expect(fixture.componentInstance.form.controls.personal.touched).toBe(false);
  });

  it('derives the error state reactively from the control even outside navigation', () => {
    const fixture = createFixture();
    fixture.componentInstance.linear.set(false);
    fixture.componentInstance.activeIndex.set(SECOND_INDEX);
    fixture.detectChanges();

    fixture.componentInstance.form.controls.personal.markAllAsTouched();
    fixture.detectChanges();
    expect(getStates(fixture)[FIRST_INDEX]).toBe(STATE_ERROR);

    fillPersonal(fixture);
    expect(getStates(fixture)).toEqual([STATE_COMPLETED, STATE_CURRENT, STATE_PENDING]);

    fixture.componentInstance.form.controls.address.markAllAsTouched();
    fixture.detectChanges();
    expect(getStates(fixture)[SECOND_INDEX]).toBe(STATE_ERROR);
  });

  it('supports [(activeIndex)] two-way binding and the MNV_STEPPER context API', () => {
    const fixture = createFixture();
    fixture.componentInstance.linear.set(false);
    fixture.componentInstance.activeIndex.set(THIRD_INDEX);
    fixture.detectChanges();

    const headers = getHeaders(fixture);
    const panels = getPanels(fixture);
    expect(headers[THIRD_INDEX].getAttribute('aria-current')).toBe('step');
    expect(panels[THIRD_INDEX].hidden).toBe(false);
    expect(panels[FIRST_INDEX].hidden).toBe(true);

    const context = fixture.debugElement
      .query((debugEl) => debugEl.name === 'mnv-stepper')
      .injector.get(MNV_STEPPER);

    expect(context.stepCount()).toBe(STEP_COUNT);
    expect(context.isLastStep()).toBe(true);
    expect(context.goTo(SECOND_INDEX)).toBe(true);
    fixture.detectChanges();
    expect(fixture.componentInstance.activeIndex()).toBe(SECOND_INDEX);

    expect(context.previous()).toBe(true);
    expect(context.previous()).toBe(false);
    expect(context.goTo(STEP_COUNT)).toBe(false);
    fixture.detectChanges();
    expect(fixture.componentInstance.activeIndex()).toBe(FIRST_INDEX);
    expect(context.isFirstStep()).toBe(true);
  });

  it('renders the vertical orientation with panels under each header and merges custom classes', () => {
    const fixture = createFixture();
    fixture.componentInstance.orientation.set('vertical');
    fixture.componentInstance.stepperClass.set(CUSTOM_STEPPER_CLASS);
    fixture.detectChanges();

    const stepperEl = getStepperElement(fixture);
    const items = Array.from(stepperEl.querySelectorAll('ol > li')) as HTMLElement[];

    expect(stepperEl.getAttribute('data-orientation')).toBe('vertical');
    expect(stepperEl.className).toContain(CUSTOM_STEPPER_CLASS);
    expect(stepperEl.className).not.toContain('gap-default');
    expect(stepperEl.querySelector('ol')?.className).toContain('flex-col');

    items.forEach((item) => {
      expect(item.querySelector('[role="region"]')).not.toBeNull();
    });
    expect(items[FIRST_INDEX].querySelector('[role="region"]')?.parentElement?.className).toContain(
      'border-s',
    );
    expect(items[THIRD_INDEX].querySelector('[role="region"]')?.parentElement?.className).toContain(
      'border-transparent',
    );
    expect(getPanels(fixture)[FIRST_INDEX].hidden).toBe(false);
    expect(getPanels(fixture)[SECOND_INDEX].hidden).toBe(true);
  });

  it('keeps inactive panels in the DOM so typed values and elements are preserved', () => {
    const fixture = createFixture();
    fixture.componentInstance.linear.set(false);
    fixture.detectChanges();

    const nameInput = fixture.nativeElement.querySelector(
      'input[formControlName="name"]',
    ) as HTMLInputElement;
    nameInput.value = TYPED_DRAFT;
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    clickAndDetect(fixture, getHeaders(fixture)[THIRD_INDEX]);
    expect(nameInput.isConnected).toBe(true);
    expect(getPanels(fixture)[FIRST_INDEX].contains(nameInput)).toBe(true);

    clickAndDetect(fixture, getHeaders(fixture)[FIRST_INDEX]);
    expect(fixture.nativeElement.querySelector('input[formControlName="name"]')).toBe(nameInput);
    expect(nameInput.value).toBe(TYPED_DRAFT);
    expect(fixture.componentInstance.form.controls.personal.controls.name.value).toBe(TYPED_DRAFT);
  });

  it('moves focus to the newly active panel after navigation', async () => {
    const fixture = createFixture();
    fillPersonal(fixture);

    clickAndDetect(fixture, getNextButton(fixture));
    await fixture.whenStable();

    expect(document.activeElement).toBe(getPanels(fixture)[SECOND_INDEX]);
  });
});
