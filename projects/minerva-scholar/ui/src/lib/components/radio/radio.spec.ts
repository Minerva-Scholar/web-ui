import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import {
  MnvRadioCompareFn,
  MnvRadioComponent,
  MnvRadioGroupComponent,
  MnvRadioGroupDirective,
  MnvRadioOptionDirective,
  MnvRadioOrientation,
  MnvRadioSize,
} from './index';

const GROUP_ARIA_LABEL = 'Modalidade de matrícula';
const GROUP_CUSTOM_ID = 'matricula-modalidade';
const GROUP_CUSTOM_CLASS = 'p-default';
const GROUP_LABELLED_BY_ID = 'radio-external-label';
const GROUP_LABELLED_BY_TEXT = 'Turno preferencial';
const GROUP_DESCRIBED_BY_ID = 'radio-external-hint';
const OPTION_CUSTOM_CLASS = 'tracking-wide';
const OPTION_PRESENCIAL_VALUE = 'presencial';
const OPTION_HIBRIDO_VALUE = 'hibrido';
const OPTION_EAD_VALUE = 'ead';
const OPTION_PRESENCIAL_LABEL = 'Presencial';
const OPTION_HIBRIDO_LABEL = 'Híbrido';
const OPTION_EAD_LABEL = 'Ensino a distância';
const OPTION_DESCRIPTION = 'Aulas em laboratório e encontros síncronos.';
const FIELD_LABEL = 'Regime acadêmico';
const FIELD_DESCRIPTION = 'Selecione uma opção obrigatória.';
const REQUIRED_ERROR_MESSAGE = 'Campo obrigatório.';

interface PlanOption {
  readonly id: string;
  readonly label: string;
}

const PLAN_BASIC: PlanOption = { id: 'basic', label: 'Plano Básico' };
const PLAN_PRO: PlanOption = { id: 'pro', label: 'Plano Pro' };
const PLAN_PRO_CLONE: PlanOption = { id: 'pro', label: 'Plano Pro' };

@Component({
  imports: [MnvRadioGroupComponent, MnvRadioComponent],
  template: `
    <mnv-radio-group
      [id]="customId()"
      [(value)]="selectedValue"
      [disabled]="groupDisabled()"
      [required]="required()"
      [orientation]="orientation()"
      [aria-label]="ariaLabel()"
      [aria-describedby]="ariaDescribedby()"
      [class]="groupClass()"
      (valueChange)="onValueChange($event)"
    >
      <mnv-radio
        [value]="presencialValue"
        [size]="size()"
        [description]="firstDescription()"
        [class]="optionClass()"
      >
        {{ presencialLabel }}
      </mnv-radio>
      <mnv-radio
        [value]="hibridoValue"
        [size]="size()"
        [disabled]="secondDisabled()"
      >
        {{ hibridoLabel }}
      </mnv-radio>
      <mnv-radio [value]="eadValue" [size]="size()">
        {{ eadLabel }}
      </mnv-radio>
    </mnv-radio-group>
  `,
})
class RadioGroupHostComponent {
  readonly presencialValue = OPTION_PRESENCIAL_VALUE;
  readonly hibridoValue = OPTION_HIBRIDO_VALUE;
  readonly eadValue = OPTION_EAD_VALUE;
  readonly presencialLabel = OPTION_PRESENCIAL_LABEL;
  readonly hibridoLabel = OPTION_HIBRIDO_LABEL;
  readonly eadLabel = OPTION_EAD_LABEL;

  readonly customId = signal<string | undefined>(undefined);
  readonly selectedValue = signal<string | null>(null);
  readonly groupDisabled = signal(false);
  readonly secondDisabled = signal(false);
  readonly required = signal(false);
  readonly orientation = signal<MnvRadioOrientation>('vertical');
  readonly size = signal<MnvRadioSize>('md');
  readonly firstDescription = signal<string | undefined>(undefined);
  readonly ariaLabel = signal<string | undefined>(GROUP_ARIA_LABEL);
  readonly ariaDescribedby = signal<string | undefined>(undefined);
  readonly groupClass = signal('');
  readonly optionClass = signal('');
  readonly valueEvents: Array<string | null> = [];

  onValueChange(value: string | null): void {
    this.valueEvents.push(value);
  }
}

@Component({
  imports: [MnvRadioGroupComponent, MnvRadioComponent],
  template: `
    <span [id]="labelId">{{ labelText }}</span>
    <span [id]="hintId">Dica externa</span>
    <mnv-radio-group [aria-labelledby]="labelId" [aria-describedby]="hintId">
      <mnv-radio [value]="presencialValue">{{ presencialLabel }}</mnv-radio>
    </mnv-radio-group>
  `,
})
class AriaLabelledByRadioHostComponent {
  readonly labelId = GROUP_LABELLED_BY_ID;
  readonly labelText = GROUP_LABELLED_BY_TEXT;
  readonly hintId = GROUP_DESCRIBED_BY_ID;
  readonly presencialValue = OPTION_PRESENCIAL_VALUE;
  readonly presencialLabel = OPTION_PRESENCIAL_LABEL;
}

@Component({
  imports: [MnvRadioGroupComponent, MnvRadioComponent],
  template: `
    <mnv-radio-group [(value)]="selectedPlan" [compareWith]="compareById" aria-label="Planos">
      <mnv-radio [value]="basicPlan">{{ basicPlan.label }}</mnv-radio>
      <mnv-radio [value]="proPlan">{{ proPlan.label }}</mnv-radio>
    </mnv-radio-group>
  `,
})
class CompareWithRadioHostComponent {
  readonly basicPlan = PLAN_BASIC;
  readonly proPlan = PLAN_PRO;
  readonly selectedPlan = signal<PlanOption | null>(PLAN_PRO_CLONE);
  readonly compareById: MnvRadioCompareFn<PlanOption> = (a, b) => a.id === b.id;
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvRadioGroupComponent, MnvRadioComponent],
  template: `
    <mnv-form-field [label]="fieldLabel" [description]="fieldDescription">
      <mnv-radio-group [formControl]="control" [aria-label]="fieldLabel">
        <mnv-radio [value]="presencialValue">{{ presencialLabel }}</mnv-radio>
        <mnv-radio [value]="eadValue">{{ eadLabel }}</mnv-radio>
      </mnv-radio-group>
    </mnv-form-field>
  `,
})
class ReactiveFormFieldRadioHostComponent {
  readonly fieldLabel = FIELD_LABEL;
  readonly fieldDescription = FIELD_DESCRIPTION;
  readonly presencialValue = OPTION_PRESENCIAL_VALUE;
  readonly eadValue = OPTION_EAD_VALUE;
  readonly presencialLabel = OPTION_PRESENCIAL_LABEL;
  readonly eadLabel = OPTION_EAD_LABEL;
  readonly control = new FormControl<string | null>(null, {
    validators: [Validators.required],
  });
}

@Component({
  imports: [FormsModule, MnvRadioGroupComponent, MnvRadioComponent],
  template: `
    <mnv-radio-group [(ngModel)]="modality" [aria-label]="ariaLabel">
      <mnv-radio [value]="presencialValue">{{ presencialLabel }}</mnv-radio>
      <mnv-radio [value]="eadValue">{{ eadLabel }}</mnv-radio>
    </mnv-radio-group>
  `,
})
class NgModelRadioHostComponent {
  readonly ariaLabel = GROUP_ARIA_LABEL;
  readonly presencialValue = OPTION_PRESENCIAL_VALUE;
  readonly eadValue = OPTION_EAD_VALUE;
  readonly presencialLabel = OPTION_PRESENCIAL_LABEL;
  readonly eadLabel = OPTION_EAD_LABEL;
  readonly modality = signal<string | null>(OPTION_EAD_VALUE);
}

@Component({
  imports: [ReactiveFormsModule, MnvRadioGroupDirective, MnvRadioOptionDirective],
  template: `
    <div mnvRadioGroup [formControl]="control" orientation="horizontal" [aria-label]="ariaLabel">
      @for (option of options; track option.value) {
        <div
          mnvRadioOption
          [value]="option.value"
          [disabled]="option.disabled"
          class="rounded-default border border-default p-default data-[checked]:border-primary data-[checked]:bg-primary-soft"
        >
          {{ option.label }}
        </div>
      }
    </div>
  `,
})
class DirectiveCardsHostComponent {
  readonly ariaLabel = GROUP_ARIA_LABEL;
  readonly control = new FormControl<string | null>(OPTION_PRESENCIAL_VALUE);
  readonly options = [
    { value: OPTION_PRESENCIAL_VALUE, label: OPTION_PRESENCIAL_LABEL, disabled: false },
    { value: OPTION_HIBRIDO_VALUE, label: OPTION_HIBRIDO_LABEL, disabled: true },
    { value: OPTION_EAD_VALUE, label: OPTION_EAD_LABEL, disabled: false },
  ];
}

function getRadioElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll('[role="radio"]')) as HTMLElement[];
}

describe('MnvRadioGroupComponent & MnvRadioComponent', () => {
  it('renders vertical radio group with single selection, roving tabindex and visual dot', () => {
    const fixture = TestBed.createComponent(RadioGroupHostComponent);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('mnv-radio-group') as HTMLElement;
    const radios = getRadioElements(groupEl);
    const [firstRadio, secondRadio, thirdRadio] = radios;
    const firstCircle = firstRadio.firstElementChild as HTMLElement;

    expect(groupEl.id).toMatch(/^mnv-radio-group-\d+$/);
    expect(groupEl.getAttribute('role')).toBe('radiogroup');
    expect(groupEl.getAttribute('aria-orientation')).toBe('vertical');
    expect(groupEl.getAttribute('aria-label')).toBe(GROUP_ARIA_LABEL);
    expect(groupEl.className).toContain('flex');
    expect(groupEl.className).toContain('flex-col');
    expect(groupEl.className).toContain('gap-tight');

    expect(radios).toHaveLength(3);
    expect(firstRadio.getAttribute('tabindex')).toBe('0');
    expect(secondRadio.getAttribute('tabindex')).toBe('-1');
    expect(thirdRadio.getAttribute('tabindex')).toBe('-1');
    expect(firstRadio.getAttribute('aria-checked')).toBe('false');
    expect(firstRadio.hasAttribute('data-checked')).toBe(false);
    expect(firstRadio.className).toContain('items-center');
    expect(firstRadio.className).toContain('focus-visible:focus-ring');
    expect(firstRadio.textContent).toContain(OPTION_PRESENCIAL_LABEL);

    expect(firstCircle.className).toContain('size-5');
    expect(firstCircle.className).toContain('rounded-full');
    expect(firstCircle.className).toContain('bg-surface');
    expect(firstCircle.className).toContain('border-default');
    expect(firstCircle.firstElementChild).toBeNull();

    secondRadio.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_HIBRIDO_VALUE);
    expect(fixture.componentInstance.valueEvents).toEqual([OPTION_HIBRIDO_VALUE]);
    expect(secondRadio.getAttribute('aria-checked')).toBe('true');
    expect(secondRadio.hasAttribute('data-checked')).toBe(true);
    expect(secondRadio.getAttribute('tabindex')).toBe('0');
    expect(firstRadio.getAttribute('tabindex')).toBe('-1');
    expect(firstRadio.getAttribute('aria-checked')).toBe('false');

    const secondCircle = secondRadio.firstElementChild as HTMLElement;
    const secondDot = secondCircle.firstElementChild as HTMLElement;
    expect(secondCircle.className).toContain('border-primary');
    expect(secondDot).not.toBeNull();
    expect(secondDot.className).toContain('rounded-full');
    expect(secondDot.className).toContain('size-2.5');
    expect(secondDot.className).toContain('bg-primary');

    secondRadio.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.valueEvents).toEqual([OPTION_HIBRIDO_VALUE]);

    thirdRadio.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_EAD_VALUE);
    expect(secondRadio.getAttribute('aria-checked')).toBe('false');
    expect(thirdRadio.getAttribute('aria-checked')).toBe('true');
    expect(thirdRadio.getAttribute('tabindex')).toBe('0');
  });

  it('supports sm/md sizes, description, horizontal orientation, custom id/class and aria-labelledby', () => {
    const fixture = TestBed.createComponent(RadioGroupHostComponent);
    fixture.componentInstance.customId.set(GROUP_CUSTOM_ID);
    fixture.componentInstance.selectedValue.set(OPTION_PRESENCIAL_VALUE);
    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.orientation.set('horizontal');
    fixture.componentInstance.firstDescription.set(OPTION_DESCRIPTION);
    fixture.componentInstance.groupClass.set(GROUP_CUSTOM_CLASS);
    fixture.componentInstance.optionClass.set(OPTION_CUSTOM_CLASS);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('mnv-radio-group') as HTMLElement;
    const [firstRadio] = getRadioElements(groupEl);
    const firstCircle = firstRadio.firstElementChild as HTMLElement;
    const firstDot = firstCircle.firstElementChild as HTMLElement;

    expect(groupEl.id).toBe(GROUP_CUSTOM_ID);
    expect(groupEl.getAttribute('aria-orientation')).toBe('horizontal');
    expect(groupEl.className).toContain('flex-row');
    expect(groupEl.className).toContain('flex-wrap');
    expect(groupEl.className).toContain('gap-default');
    expect(groupEl.className).toContain(GROUP_CUSTOM_CLASS);

    expect(firstRadio.className).toContain('items-start');
    expect(firstRadio.className).toContain(OPTION_CUSTOM_CLASS);
    expect(firstCircle.className).toContain('size-4');
    expect(firstDot.className).toContain('size-2');
    expect(firstRadio.textContent).toContain(OPTION_DESCRIPTION);

    const descSpan = firstRadio.querySelector('span.text-xs') as HTMLElement;
    expect(descSpan).not.toBeNull();
    expect(descSpan.className).toContain('text-muted');
    expect(descSpan.textContent?.trim()).toBe(OPTION_DESCRIPTION);

    const labelledFixture = TestBed.createComponent(AriaLabelledByRadioHostComponent);
    labelledFixture.detectChanges();
    const labelledGroup = labelledFixture.nativeElement.querySelector('mnv-radio-group') as HTMLElement;
    expect(labelledGroup.getAttribute('aria-labelledby')).toBe(GROUP_LABELLED_BY_ID);
    expect(labelledGroup.getAttribute('aria-describedby')).toBe(GROUP_DESCRIBED_BY_ID);
  });

  it('handles individual and group disabled states with neutral tokens and blocked interaction', () => {
    const fixture = TestBed.createComponent(RadioGroupHostComponent);
    fixture.componentInstance.selectedValue.set(OPTION_HIBRIDO_VALUE);
    fixture.componentInstance.secondDisabled.set(true);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('mnv-radio-group') as HTMLElement;
    const [firstRadio, secondRadio] = getRadioElements(groupEl);
    const secondCircle = secondRadio.firstElementChild as HTMLElement;
    const secondDot = secondCircle.firstElementChild as HTMLElement;

    expect(secondRadio.getAttribute('aria-disabled')).toBe('true');
    expect(secondRadio.hasAttribute('data-disabled')).toBe(true);
    expect(secondRadio.getAttribute('tabindex')).toBe('-1');
    expect(firstRadio.getAttribute('tabindex')).toBe('0');
    expect(secondRadio.className).toContain('text-disabled');
    expect(secondRadio.className).toContain('cursor-not-allowed');
    expect(secondCircle.className).toContain('bg-disabled');
    expect(secondCircle.className).toContain('border-disabled');
    expect(secondDot.className).toContain('bg-disabled');

    secondRadio.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.valueEvents).toEqual([]);

    fixture.componentInstance.secondDisabled.set(false);
    fixture.componentInstance.groupDisabled.set(true);
    fixture.detectChanges();

    expect(groupEl.getAttribute('aria-disabled')).toBe('true');
    expect(groupEl.hasAttribute('data-disabled')).toBe(true);
    for (const radio of getRadioElements(groupEl)) {
      expect(radio.getAttribute('aria-disabled')).toBe('true');
      expect(radio.getAttribute('tabindex')).toBe('-1');
    }

    firstRadio.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_HIBRIDO_VALUE);
  });

  it('supports keyboard navigation with arrows (wrap-around, skipping disabled), Space and Enter', () => {
    const fixture = TestBed.createComponent(RadioGroupHostComponent);
    fixture.componentInstance.secondDisabled.set(true);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('mnv-radio-group') as HTMLElement;
    const [firstRadio, , thirdRadio] = getRadioElements(groupEl);

    firstRadio.focus();
    firstRadio.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_PRESENCIAL_VALUE);

    firstRadio.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_EAD_VALUE);
    expect(document.activeElement).toBe(thirdRadio);

    thirdRadio.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_PRESENCIAL_VALUE);
    expect(document.activeElement).toBe(firstRadio);

    firstRadio.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_EAD_VALUE);
    expect(document.activeElement).toBe(thirdRadio);

    thirdRadio.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_PRESENCIAL_VALUE);
    expect(document.activeElement).toBe(firstRadio);
  });

  it('matches object values using compareWith without crashing on null', () => {
    const fixture = TestBed.createComponent(CompareWithRadioHostComponent);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('mnv-radio-group') as HTMLElement;
    const [basicRadio, proRadio] = getRadioElements(groupEl);

    expect(basicRadio.getAttribute('aria-checked')).toBe('false');
    expect(proRadio.getAttribute('aria-checked')).toBe('true');

    basicRadio.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedPlan()).toBe(PLAN_BASIC);
    expect(basicRadio.getAttribute('aria-checked')).toBe('true');
    expect(proRadio.getAttribute('aria-checked')).toBe('false');

    fixture.componentInstance.selectedPlan.set(null);
    fixture.detectChanges();
    expect(basicRadio.getAttribute('aria-checked')).toBe('false');
    expect(proRadio.getAttribute('aria-checked')).toBe('false');
  });

  it('integrates with Reactive Forms and mnv-form-field including Validators.required validation', () => {
    const fixture = TestBed.createComponent(ReactiveFormFieldRadioHostComponent);
    fixture.detectChanges();

    const groupDebugEl = fixture.debugElement.query(By.directive(MnvRadioGroupDirective));
    const groupInstance = groupDebugEl.injector.get(MnvRadioGroupDirective);
    const providedControl = groupDebugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const groupEl = fixture.nativeElement.querySelector('mnv-radio-group') as HTMLElement;
    const [firstRadio, secondRadio] = getRadioElements(groupEl);
    const firstCircle = firstRadio.firstElementChild as HTMLElement;
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const control = fixture.componentInstance.control;

    expect(providedControl).toBe(groupInstance);
    expect(labelEl.getAttribute('for')).toBe(groupEl.id);
    expect(labelEl.querySelector('span[aria-hidden="true"]')?.textContent?.trim()).toBe('*');
    expect(groupEl.getAttribute('aria-required')).toBe('true');
    expect(groupEl.getAttribute('aria-invalid')).toBeNull();
    expect(groupEl.getAttribute('aria-describedby')).toBe(`${groupEl.id}-description`);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    firstRadio.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent?.trim()).toBe(REQUIRED_ERROR_MESSAGE);
    expect(groupEl.getAttribute('aria-invalid')).toBe('true');
    expect(groupEl.hasAttribute('data-invalid')).toBe(true);
    expect(groupEl.getAttribute('aria-describedby')).toBe(
      `${groupEl.id}-description ${groupEl.id}-error`,
    );
    expect(firstRadio.className).toContain('focus-visible:focus-ring-destructive');
    expect(firstCircle.className).toContain('border-destructive');

    secondRadio.click();
    fixture.detectChanges();

    expect(control.value).toBe(OPTION_EAD_VALUE);
    expect(control.dirty).toBe(true);
    expect(groupEl.getAttribute('aria-invalid')).toBeNull();
    expect(groupEl.hasAttribute('data-invalid')).toBe(false);
    expect(firstCircle.className).not.toContain('border-destructive');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    control.disable();
    fixture.detectChanges();
    expect(groupEl.getAttribute('aria-disabled')).toBe('true');
    expect(firstCircle.className).toContain('bg-disabled');

    firstRadio.click();
    fixture.detectChanges();
    expect(control.value).toBe(OPTION_EAD_VALUE);

    control.enable();
    fixture.detectChanges();
    expect(groupEl.getAttribute('aria-disabled')).toBeNull();
    expect(firstCircle.className).not.toContain('bg-disabled');
  });

  it('integrates with template-driven ngModel two-way binding', async () => {
    const fixture = TestBed.createComponent(NgModelRadioHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('mnv-radio-group') as HTMLElement;
    const [firstRadio, secondRadio] = getRadioElements(groupEl);

    expect(firstRadio.getAttribute('aria-checked')).toBe('false');
    expect(secondRadio.getAttribute('aria-checked')).toBe('true');

    firstRadio.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.modality()).toBe(OPTION_PRESENCIAL_VALUE);
    expect(firstRadio.getAttribute('aria-checked')).toBe('true');

    fixture.componentInstance.modality.set(OPTION_EAD_VALUE);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(secondRadio.getAttribute('aria-checked')).toBe('true');
  });
});

describe('MnvRadioGroupDirective & MnvRadioOptionDirective', () => {
  it('applies full radio group behavior, data attributes, keyboard arrows and FormControl to custom cards', () => {
    const fixture = TestBed.createComponent(DirectiveCardsHostComponent);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('[mnvRadioGroup]') as HTMLElement;
    const cards = getRadioElements(groupEl);
    const [firstCard, disabledCard, thirdCard] = cards;

    expect(groupEl.getAttribute('role')).toBe('radiogroup');
    expect(groupEl.getAttribute('aria-orientation')).toBe('horizontal');
    expect(groupEl.getAttribute('aria-label')).toBe(GROUP_ARIA_LABEL);

    expect(firstCard.getAttribute('role')).toBe('radio');
    expect(firstCard.getAttribute('aria-checked')).toBe('true');
    expect(firstCard.hasAttribute('data-checked')).toBe(true);
    expect(firstCard.getAttribute('tabindex')).toBe('0');

    expect(disabledCard.getAttribute('aria-disabled')).toBe('true');
    expect(disabledCard.hasAttribute('data-disabled')).toBe(true);
    expect(disabledCard.getAttribute('tabindex')).toBe('-1');

    expect(thirdCard.getAttribute('aria-checked')).toBe('false');
    expect(thirdCard.hasAttribute('data-checked')).toBe(false);

    firstCard.focus();
    firstCard.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBe(OPTION_EAD_VALUE);
    expect(thirdCard.getAttribute('aria-checked')).toBe('true');
    expect(thirdCard.hasAttribute('data-checked')).toBe(true);
    expect(firstCard.hasAttribute('data-checked')).toBe(false);
    expect(document.activeElement).toBe(thirdCard);

    disabledCard.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.control.value).toBe(OPTION_EAD_VALUE);
  });
});
