import {
  Component,
  Directive,
  forwardRef,
  inject,
  reflectComponentType,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ValidationErrors } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MnvFormFieldComponent, MnvValidationMessages } from './form-field.component';
import {
  MNV_FORM_FIELD_CONTROL,
  MNV_FORM_FIELD_STATE,
  MnvFormFieldControl,
  provideMnvValidationMessages,
} from './form-field.tokens';
import { MnvInputDirective } from '../input';

const CONTROL_ID = 'mock-control-1';
const LABEL_TEXT = 'Código da disciplina';
const DESCRIPTION_TEXT = 'Informe o código único no catálogo acadêmico.';
const CUSTOM_ERROR_KEY = 'forbiddenPrefix';
const CUSTOM_ERROR_MESSAGE = 'O código não pode começar com TEMP.';
const CUSTOM_FN_KEY = 'minCredits';
const SERVER_ERROR_KEY = 'duplicateCode';
const SERVER_ERROR_MESSAGE = 'Código já cadastrado no período letivo.';
const MIN_LENGTH = 4;
const MAX_LENGTH = 10;
const NATIVE_MAX_LENGTH = 15;
const PASSWORD_LABEL = 'Senha de acesso';
const SHOW_PASSWORD_LABEL = 'Mostrar senha';
const HIDE_PASSWORD_LABEL = 'Ocultar senha';
const PASSWORD_EYE_ICON_CLASS = 'ph-eye';
const PASSWORD_EYE_SLASH_ICON_CLASS = 'ph-eye-slash';
const GLOBAL_REQUIRED_MESSAGE = 'Preenchimento obrigatório global.';
const LOCAL_REQUIRED_MESSAGE = 'Preenchimento obrigatório local.';
const GLOBAL_MINLENGTH_PREFIX = 'Global: mínimo de';
const DEFAULT_EMAIL_MESSAGE = 'Informe um endereço de e-mail válido.';

const CUSTOM_ERROR_MESSAGES: MnvValidationMessages = {
  [CUSTOM_ERROR_KEY]: CUSTOM_ERROR_MESSAGE,
  [CUSTOM_FN_KEY]: (error: { required?: number }) =>
    `Informe ao menos ${error?.required ?? 0} créditos.`,
};

@Directive({
  selector: '[mockFormControl]',
  providers: [
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MockFormControlDirective),
    },
  ],
  host: {
    '[attr.id]': 'id()',
    '[attr.aria-describedby]': 'fieldState?.describedBy() ?? null',
    '[attr.minlength]': 'fieldState?.minLength() ?? null',
    '[attr.maxlength]': 'fieldState?.maxLength() ?? nativeMaxLength() ?? null',
  },
})
class MockFormControlDirective implements MnvFormFieldControl {
  protected readonly fieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });

  readonly id = signal(CONTROL_ID);
  readonly isInvalid = signal(false);
  readonly isDisabled = signal(false);
  readonly isRequired = signal(false);
  readonly currentLength = signal(0);
  readonly nativeMaxLength = signal<number | undefined>(undefined);
  readonly errors = signal<ValidationErrors | null>(null);
}

@Component({
  imports: [MnvFormFieldComponent, MockFormControlDirective],
  template: `
    <mnv-form-field
      [label]="label()"
      [description]="description()"
      [errorMessages]="errorMessages()"
      [minLength]="minLength()"
      [maxLength]="maxLength()"
    >
      <input mockFormControl />
    </mnv-form-field>
  `,
})
class FormFieldHostComponent {
  readonly label = signal<string | undefined>(LABEL_TEXT);
  readonly description = signal<string | undefined>(DESCRIPTION_TEXT);
  readonly errorMessages = signal<MnvValidationMessages>(CUSTOM_ERROR_MESSAGES);
  readonly minLength = signal<number | undefined>(undefined);
  readonly maxLength = signal<number | undefined>(MAX_LENGTH);
}

@Component({
  imports: [MnvFormFieldComponent],
  template: `
    <mnv-form-field>
      <div class="projected-only">Conteúdo livre</div>
    </mnv-form-field>

    <mnv-form-field label="Sem controle" description="Descrição sem controle"></mnv-form-field>
  `,
})
class MinimalAndUncontrolledHostComponent {}

@Component({
  imports: [MnvFormFieldComponent, MnvInputDirective],
  template: `
    <mnv-form-field [label]="passwordLabel">
      <input mnvInput type="password" [passwordToggle]="passwordToggle()" [disabled]="disabled()" />
    </mnv-form-field>
  `,
})
class PasswordFormFieldHostComponent {
  readonly passwordLabel = PASSWORD_LABEL;
  readonly passwordToggle = signal(true);
  readonly disabled = signal(false);
}

describe('MnvFormFieldComponent', () => {
  it('does not expose deprecated showCounter, error or required inputs', () => {
    const mirror = reflectComponentType(MnvFormFieldComponent);
    const inputNames = mirror?.inputs.map((entry) => entry.propName) ?? [];

    expect(inputNames).not.toContain('showCounter');
    expect(inputNames).not.toContain('error');
    expect(inputNames).not.toContain('required');

    const fixture = TestBed.createComponent(FormFieldHostComponent);
    fixture.detectChanges();

    const instance = fixture.debugElement.query(
      By.directive(MnvFormFieldComponent),
    ).componentInstance;
    expect('showCounter' in instance).toBe(false);
    expect('error' in instance).toBe(false);
    expect('required' in instance).toBe(false);
  });

  it('renders label with proportional typography, description above control and bottom-aligned counter in title row', () => {
    const fixture = TestBed.createComponent(FormFieldHostComponent);
    fixture.detectChanges();

    const formFieldEl = fixture.nativeElement.querySelector('mnv-form-field') as HTMLElement;
    const controlEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const descEl = fixture.nativeElement.querySelector(`#${CONTROL_ID}-description`) as HTMLElement;
    const counterEl = fixture.nativeElement.querySelector('span.font-mono') as HTMLElement;
    const headerRowEl = labelEl.parentElement as HTMLElement;

    expect(formFieldEl.className).toContain('flex');
    expect(formFieldEl.className).toContain('flex-col');
    expect(formFieldEl.className).toContain('gap-1');

    expect(labelEl.getAttribute('for')).toBe(CONTROL_ID);
    expect(labelEl.className).toContain('text-base');
    expect(labelEl.className).toContain('font-medium');
    expect(labelEl.className).toContain('text-foreground');
    expect(labelEl.className).toContain('leading-snug');
    expect(labelEl.textContent?.trim()).toBe(LABEL_TEXT);

    expect(headerRowEl.className).toContain('flex');
    expect(headerRowEl.className).toContain('items-end');
    expect(headerRowEl.className).toContain('justify-between');
    expect(headerRowEl.className).toContain('gap-tight');
    expect(headerRowEl.contains(counterEl)).toBe(true);
    expect(counterEl.className).toContain('font-mono');
    expect(counterEl.className).toContain('text-xs');
    expect(counterEl.className).toContain('shrink-0');
    expect(counterEl.textContent?.trim()).toBe(`0/${MAX_LENGTH}`);

    expect(descEl.className).toContain('text-sm');
    expect(descEl.className).toContain('text-muted');
    expect(descEl.textContent?.trim()).toBe(DESCRIPTION_TEXT);
    expect(Array.from(formFieldEl.children)).toEqual([headerRowEl, descEl, controlEl]);
    expect(controlEl.getAttribute('aria-describedby')).toBe(descEl.id);
  });

  it('shows automatic required asterisk when projected control signals isRequired', () => {
    const fixture = TestBed.createComponent(FormFieldHostComponent);
    fixture.detectChanges();

    const mockControl = fixture.debugElement
      .query(By.directive(MockFormControlDirective))
      .injector.get(MockFormControlDirective);

    let labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    expect(labelEl.querySelector('span[aria-hidden="true"]')).toBeNull();

    mockControl.isRequired.set(true);
    fixture.detectChanges();

    labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const asteriskEl = labelEl.querySelector('span[aria-hidden="true"]') as HTMLElement;
    expect(asteriskEl).not.toBeNull();
    expect(asteriskEl.classList).toContain('text-destructive-soft-fg');
    expect(asteriskEl.textContent?.trim()).toBe('*');
  });

  it('updates character counter from control, uses nativeMaxLength fallback, turns destructive at limit and aligns right without label', () => {
    const fixture = TestBed.createComponent(FormFieldHostComponent);
    fixture.detectChanges();

    const mockControl = fixture.debugElement
      .query(By.directive(MockFormControlDirective))
      .injector.get(MockFormControlDirective);

    mockControl.currentLength.set(6);
    fixture.detectChanges();

    let counterEl = fixture.nativeElement.querySelector('span.font-mono') as HTMLElement;
    expect(counterEl.textContent?.trim()).toBe(`6/${MAX_LENGTH}`);
    expect(counterEl.className).toContain('text-muted');
    expect(counterEl.className).not.toContain('text-destructive');
    expect(counterEl.className).not.toContain('ml-auto');

    mockControl.currentLength.set(MAX_LENGTH);
    fixture.detectChanges();
    expect(counterEl.textContent?.trim()).toBe(`${MAX_LENGTH}/${MAX_LENGTH}`);
    expect(counterEl.classList).toContain('text-destructive-soft-fg');

    fixture.componentInstance.maxLength.set(undefined);
    mockControl.nativeMaxLength.set(NATIVE_MAX_LENGTH);
    mockControl.currentLength.set(5);
    fixture.detectChanges();
    counterEl = fixture.nativeElement.querySelector('span.font-mono') as HTMLElement;
    expect(counterEl.textContent?.trim()).toBe(`5/${NATIVE_MAX_LENGTH}`);
    expect(counterEl.className).toContain('text-muted');

    fixture.componentInstance.label.set(undefined);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('label')).toBeNull();
    expect(counterEl.className).toContain('ml-auto');
  });

  it('renders font-semibold text-sm errors below control for default, custom string, custom function, direct string and fallback messages', () => {
    const fixture = TestBed.createComponent(FormFieldHostComponent);
    fixture.detectChanges();

    const formFieldEl = fixture.nativeElement.querySelector('mnv-form-field') as HTMLElement;
    const controlEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const mockControl = fixture.debugElement
      .query(By.directive(MockFormControlDirective))
      .injector.get(MockFormControlDirective);

    mockControl.errors.set({ required: true });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    mockControl.isInvalid.set(true);
    fixture.detectChanges();

    let alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.id).toBe(`${CONTROL_ID}-error`);
    expect(alertEl.className).toContain('text-sm');
    expect(alertEl.className).toContain('font-semibold');
    expect(alertEl.classList).toContain('text-destructive-soft-fg');
    expect(alertEl.textContent?.trim()).toBe('Campo obrigatório.');
    expect(formFieldEl.lastElementChild).toBe(alertEl);
    expect(controlEl.nextElementSibling).toBe(alertEl);
    expect(controlEl.getAttribute('aria-describedby')).toBe(
      `${CONTROL_ID}-description ${CONTROL_ID}-error`,
    );

    mockControl.errors.set({ minlength: { requiredLength: MIN_LENGTH } });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(`Mínimo de ${MIN_LENGTH} caracteres.`);

    mockControl.errors.set({ [CUSTOM_ERROR_KEY]: true });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(CUSTOM_ERROR_MESSAGE);

    mockControl.errors.set({ [CUSTOM_FN_KEY]: { required: 4 } });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe('Informe ao menos 4 créditos.');

    mockControl.errors.set({ [SERVER_ERROR_KEY]: SERVER_ERROR_MESSAGE });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(SERVER_ERROR_MESSAGE);

    mockControl.errors.set({ unknownRule: true });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe('Valor inválido.');

    mockControl.isInvalid.set(false);
    mockControl.errors.set(null);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(controlEl.getAttribute('aria-describedby')).toBe(`${CONTROL_ID}-description`);
  });

  it('propagates minLength and maxLength through MNV_FORM_FIELD_STATE', () => {
    const fixture = TestBed.createComponent(FormFieldHostComponent);
    fixture.componentInstance.minLength.set(MIN_LENGTH);
    fixture.detectChanges();

    const controlEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(controlEl.getAttribute('minlength')).toBe(String(MIN_LENGTH));
    expect(controlEl.getAttribute('maxlength')).toBe(String(MAX_LENGTH));

    fixture.componentInstance.minLength.set(undefined);
    fixture.componentInstance.maxLength.set(undefined);
    fixture.detectChanges();

    expect(controlEl.hasAttribute('minlength')).toBe(false);
    expect(controlEl.hasAttribute('maxlength')).toBe(false);
  });

  it('renders minimal DOM without empty wrappers when unconfigured and generates fallback ids without projected control', () => {
    const fixture = TestBed.createComponent(MinimalAndUncontrolledHostComponent);
    fixture.detectChanges();

    const formFields = fixture.nativeElement.querySelectorAll(
      'mnv-form-field',
    ) as NodeListOf<HTMLElement>;

    const minimalField = formFields[0];
    const projectedEl = minimalField.querySelector('.projected-only') as HTMLElement;
    expect(Array.from(minimalField.children)).toEqual([projectedEl]);
    expect(minimalField.querySelector('label')).toBeNull();
    expect(minimalField.querySelector('p')).toBeNull();
    expect(minimalField.querySelector('span')).toBeNull();

    const uncontrolledField = formFields[1];
    const fallbackLabel = uncontrolledField.querySelector('label') as HTMLLabelElement;
    const fallbackDesc = uncontrolledField.querySelector('p') as HTMLElement;
    expect(fallbackLabel.getAttribute('for')).toMatch(/^mnv-field-\d+$/);
    expect(fallbackDesc.id).toBe(`${fallbackLabel.getAttribute('for')}-description`);
  });

  it('renders password visibility toggle button for password inputs and toggles visibility', () => {
    const fixture = TestBed.createComponent(PasswordFormFieldHostComponent);
    fixture.detectChanges();

    const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const wrapperEl = inputEl.parentElement as HTMLElement;
    let toggleButton = fixture.nativeElement.querySelector(
      'button[type="button"]',
    ) as HTMLButtonElement;

    expect(wrapperEl.tagName).toBe('DIV');
    expect(wrapperEl.className).toContain('relative');
    expect(wrapperEl.className).toContain('flex');
    expect(wrapperEl.className).toContain('items-center');
    expect(inputEl.getAttribute('type')).toBe('password');
    expect(toggleButton).not.toBeNull();
    expect(toggleButton.getAttribute('aria-label')).toBe(SHOW_PASSWORD_LABEL);
    expect(toggleButton.getAttribute('aria-pressed')).toBe('false');
    expect(toggleButton.querySelector('mnv-icon i')?.className).toContain(PASSWORD_EYE_ICON_CLASS);

    toggleButton.click();
    fixture.detectChanges();

    expect(inputEl.getAttribute('type')).toBe('text');
    expect(toggleButton.getAttribute('aria-label')).toBe(HIDE_PASSWORD_LABEL);
    expect(toggleButton.getAttribute('aria-pressed')).toBe('true');
    expect(toggleButton.querySelector('mnv-icon i')?.className).toContain(
      PASSWORD_EYE_SLASH_ICON_CLASS,
    );

    toggleButton.click();
    fixture.detectChanges();

    expect(inputEl.getAttribute('type')).toBe('password');
    expect(toggleButton.getAttribute('aria-label')).toBe(SHOW_PASSWORD_LABEL);
    expect(toggleButton.getAttribute('aria-pressed')).toBe('false');

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(toggleButton.disabled).toBe(true);
    toggleButton.click();
    fixture.detectChanges();
    expect(inputEl.getAttribute('type')).toBe('password');

    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.passwordToggle.set(false);
    fixture.detectChanges();

    toggleButton = fixture.nativeElement.querySelector(
      'button[type="button"]',
    ) as HTMLButtonElement;
    expect(toggleButton).toBeNull();
  });

  it('uses global messages from provideMnvValidationMessages (string and function) and falls back to defaults for unoverridden keys', () => {
    TestBed.configureTestingModule({
      providers: [
        provideMnvValidationMessages({
          required: GLOBAL_REQUIRED_MESSAGE,
          minlength: (error: { requiredLength?: number }) =>
            `${GLOBAL_MINLENGTH_PREFIX} ${error?.requiredLength ?? 0} caracteres.`,
        }),
      ],
    });

    const fixture = TestBed.createComponent(FormFieldHostComponent);
    fixture.detectChanges();

    const mockControl = fixture.debugElement
      .query(By.directive(MockFormControlDirective))
      .injector.get(MockFormControlDirective);

    mockControl.isInvalid.set(true);
    mockControl.errors.set({ required: true });
    fixture.detectChanges();

    let alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(GLOBAL_REQUIRED_MESSAGE);

    mockControl.errors.set({ minlength: { requiredLength: MIN_LENGTH } });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(
      `${GLOBAL_MINLENGTH_PREFIX} ${MIN_LENGTH} caracteres.`,
    );

    mockControl.errors.set({ email: true });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(DEFAULT_EMAIL_MESSAGE);
  });

  it('prioritizes local errorMessages over global provideMnvValidationMessages and keeps global/default fallback', () => {
    TestBed.configureTestingModule({
      providers: [
        provideMnvValidationMessages({
          required: GLOBAL_REQUIRED_MESSAGE,
          minlength: (error: { requiredLength?: number }) =>
            `${GLOBAL_MINLENGTH_PREFIX} ${error?.requiredLength ?? 0} caracteres.`,
        }),
      ],
    });

    const fixture = TestBed.createComponent(FormFieldHostComponent);
    fixture.componentInstance.errorMessages.set({
      ...CUSTOM_ERROR_MESSAGES,
      required: LOCAL_REQUIRED_MESSAGE,
    });
    fixture.detectChanges();

    const mockControl = fixture.debugElement
      .query(By.directive(MockFormControlDirective))
      .injector.get(MockFormControlDirective);

    mockControl.isInvalid.set(true);
    mockControl.errors.set({ required: true });
    fixture.detectChanges();

    let alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(LOCAL_REQUIRED_MESSAGE);

    mockControl.errors.set({ minlength: { requiredLength: MIN_LENGTH } });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(
      `${GLOBAL_MINLENGTH_PREFIX} ${MIN_LENGTH} caracteres.`,
    );

    mockControl.errors.set({ email: true });
    fixture.detectChanges();
    alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(DEFAULT_EMAIL_MESSAGE);
  });
});
