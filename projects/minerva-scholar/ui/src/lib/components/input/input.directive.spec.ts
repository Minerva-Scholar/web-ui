import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvInputDirective, MnvInputSize } from './input.directive';

const CUSTOM_ID = 'codigo-disciplina';
const HOST_DESCRIBED_BY = 'external-hint';
const MIN_LENGTH = 4;
const NATIVE_MAX_LENGTH = 20;
const INITIAL_FULL_NAME = 'Maria Silva';
const SERVER_ERROR_KEY = 'duplicateCode';
const SERVER_ERROR_MESSAGE = 'Código já cadastrado.';

@Component({
  imports: [ReactiveFormsModule, MnvInputDirective],
  template: `
    <input
      mnvInput
      [id]="customId()"
      [size]="size()"
      [required]="required()"
      [aria-describedby]="describedBy()"
      [formControl]="control"
    />

    <input mnvInput [disabled]="disabled()" aria-label="Campo standalone" />

    <textarea mnvInput [size]="size()" aria-label="Observações"></textarea>
  `,
})
class ReactiveInputHostComponent {
  readonly customId = signal<string | undefined>(undefined);
  readonly size = signal<MnvInputSize>('lg');
  readonly disabled = signal(false);
  readonly required = signal(false);
  readonly describedBy = signal<string | undefined>(undefined);

  readonly control = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(MIN_LENGTH)],
  });
}

@Component({
  imports: [FormsModule, MnvInputDirective],
  template: `
    <input
      mnvInput
      [(ngModel)]="fullName"
      required
      minlength="3"
      [maxlength]="maxLength"
      aria-label="Nome completo"
    />
  `,
})
class NgModelInputHostComponent {
  readonly fullName = signal(INITIAL_FULL_NAME);
  readonly maxLength = NATIVE_MAX_LENGTH;
}

@Component({
  imports: [MnvFormFieldComponent, MnvInputDirective],
  template: `
    <mnv-form-field label="Campo nativo" description="Ajuda do campo">
      <input mnvInput required [attr.maxlength]="maxLength()" />
    </mnv-form-field>
  `,
})
class NativeAttributesAndFieldIntegrationHostComponent {
  readonly maxLength = signal<number | null>(15);
}

describe('MnvInputDirective', () => {
  it('does not expose deprecated invalid input and provides MNV_FORM_FIELD_CONTROL', () => {
    const fixture = TestBed.createComponent(ReactiveInputHostComponent);
    fixture.detectChanges();

    const debugEl = fixture.debugElement.query(By.directive(MnvInputDirective));
    const directive = debugEl.injector.get(MnvInputDirective);
    const providedControl = debugEl.injector.get(MNV_FORM_FIELD_CONTROL);

    expect('invalid' in directive).toBe(false);
    expect(providedControl).toBe(directive);
  });

  it('applies default lg size, sm/md sizes on input and textarea, and unique or custom id', () => {
    const fixture = TestBed.createComponent(ReactiveInputHostComponent);
    fixture.detectChanges();

    const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const textareaEl = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;

    expect(inputEl.id).toMatch(/^mnv-input-\d+$/);
    expect(textareaEl.id).toMatch(/^mnv-input-\d+$/);
    expect(inputEl.id).not.toBe(textareaEl.id);

    expect(inputEl.className).toContain('h-control-lg');
    expect(inputEl.className).toContain('rounded-default');
    expect(inputEl.className).toContain('bg-surface');
    expect(inputEl.className).toContain('border-default');
    expect(inputEl.className).toContain('focus-visible:focus-ring');
    expect(textareaEl.className).toContain('min-h-28');

    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.customId.set(CUSTOM_ID);
    fixture.detectChanges();

    expect(inputEl.id).toBe(CUSTOM_ID);
    expect(inputEl.className).toContain('h-control-sm');
    expect(textareaEl.className).toContain('min-h-20');

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();

    expect(inputEl.className).toContain('h-control-md');
    expect(textareaEl.className).toContain('min-h-24');
  });

  it('applies destructive border and ring classes only when invalid and touched or dirty in Reactive Forms', () => {
    const fixture = TestBed.createComponent(ReactiveInputHostComponent);
    fixture.detectChanges();

    const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const control = fixture.componentInstance.control;

    expect(inputEl.getAttribute('data-invalid')).toBe('');
    expect(inputEl.getAttribute('aria-invalid')).toBeNull();
    expect(inputEl.className).not.toContain('border-destructive');

    control.markAsTouched();
    fixture.detectChanges();

    expect(inputEl.getAttribute('aria-invalid')).toBe('true');
    expect(inputEl.getAttribute('data-touched')).toBe('');
    expect(inputEl.className).toContain('border-destructive');
    expect(inputEl.className).toContain('ring-1');
    expect(inputEl.className).toContain('ring-inset');
    expect(inputEl.className).toContain('ring-destructive');
    expect(inputEl.className).toContain('focus-visible:focus-ring-destructive');

    control.setValue('AB');
    control.markAsDirty();
    fixture.detectChanges();
    expect(inputEl.getAttribute('data-dirty')).toBe('');
    expect(inputEl.getAttribute('aria-invalid')).toBe('true');

    control.setValue('MAT101');
    fixture.detectChanges();
    expect(inputEl.getAttribute('aria-invalid')).toBeNull();
    expect(inputEl.getAttribute('data-valid')).toBe('');
    expect(inputEl.className).not.toContain('border-destructive');
    expect(inputEl.className).toContain('border-default');

    control.setErrors({ [SERVER_ERROR_KEY]: SERVER_ERROR_MESSAGE });
    fixture.detectChanges();
    expect(inputEl.getAttribute('aria-invalid')).toBe('true');
    expect(inputEl.className).toContain('border-destructive');
    expect(inputEl.className).toContain('ring-1');
    expect(inputEl.className).toContain('ring-inset');
    expect(inputEl.className).toContain('ring-destructive');
  });

  it('applies neutral gray disabled styling via disabled input or FormControl.disable()', () => {
    const fixture = TestBed.createComponent(ReactiveInputHostComponent);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    const reactiveInputEl = inputs[0];
    const standaloneInputEl = inputs[1];

    expect(standaloneInputEl.hasAttribute('disabled')).toBe(true);
    expect(standaloneInputEl.getAttribute('data-disabled')).toBe('');
    expect(standaloneInputEl.className).toContain('bg-disabled');
    expect(standaloneInputEl.className).toContain('text-disabled');
    expect(standaloneInputEl.className).toContain('border-disabled');
    expect(standaloneInputEl.className).toContain('cursor-not-allowed');

    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();
    expect(standaloneInputEl.hasAttribute('disabled')).toBe(false);
    expect(standaloneInputEl.className).not.toContain('bg-disabled');

    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(reactiveInputEl.hasAttribute('disabled')).toBe(true);
    expect(reactiveInputEl.getAttribute('data-disabled')).toBe('');
    expect(reactiveInputEl.className).toContain('bg-disabled');
    expect(reactiveInputEl.className).toContain('text-disabled');
    expect(reactiveInputEl.className).toContain('border-disabled');
    expect(reactiveInputEl.className).toContain('cursor-not-allowed');
  });

  it('integrates with template-driven ngModel, required, minlength and maxlength', async () => {
    const fixture = TestBed.createComponent(NgModelInputHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const debugEl = fixture.debugElement.query(By.directive(MnvInputDirective));
    const directive = debugEl.injector.get(MnvInputDirective);
    const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    expect(directive.isRequired()).toBe(true);
    expect(directive.nativeMaxLength()).toBe(NATIVE_MAX_LENGTH);
    expect(directive.currentLength()).toBe(INITIAL_FULL_NAME.length);
    expect(directive.isInvalid()).toBe(false);

    inputEl.value = 'Al';
    inputEl.dispatchEvent(new Event('input'));
    inputEl.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(directive.currentLength()).toBe(2);
    expect(directive.isInvalid()).toBe(true);
    expect(directive.errors()).toHaveProperty('minlength');
    expect(inputEl.getAttribute('aria-invalid')).toBe('true');
    expect(inputEl.className).toContain('border-destructive');

    inputEl.value = '';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(directive.currentLength()).toBe(0);
    expect(directive.errors()).toHaveProperty('required');
  });

  it('detects required and maxlength from native attributes and form-field state without losing host aria-describedby', async () => {
    const reactiveFixture = TestBed.createComponent(ReactiveInputHostComponent);
    reactiveFixture.componentInstance.describedBy.set(HOST_DESCRIBED_BY);
    reactiveFixture.detectChanges();

    const reactiveInput = reactiveFixture.nativeElement.querySelector('input') as HTMLInputElement;
    const reactiveDirective = reactiveFixture.debugElement
      .query(By.directive(MnvInputDirective))
      .injector.get(MnvInputDirective);

    expect(reactiveInput.getAttribute('aria-describedby')).toBe(HOST_DESCRIBED_BY);
    expect(reactiveDirective.isRequired()).toBe(true);

    reactiveFixture.componentInstance.control.clearValidators();
    reactiveFixture.componentInstance.control.updateValueAndValidity();
    reactiveFixture.detectChanges();
    expect(reactiveDirective.isRequired()).toBe(false);

    reactiveFixture.componentInstance.required.set(true);
    reactiveFixture.detectChanges();
    expect(reactiveDirective.isRequired()).toBe(true);

    const nativeFixture = TestBed.createComponent(NativeAttributesAndFieldIntegrationHostComponent);
    nativeFixture.detectChanges();

    const nativeInput = nativeFixture.nativeElement.querySelector('input') as HTMLInputElement;
    const nativeDirective = nativeFixture.debugElement
      .query(By.directive(MnvInputDirective))
      .injector.get(MnvInputDirective);

    expect(nativeDirective.isRequired()).toBe(true);
    expect(nativeDirective.nativeMaxLength()).toBe(15);
    expect(nativeInput.getAttribute('aria-describedby')).toBe(`${nativeInput.id}-description`);

    nativeFixture.componentInstance.maxLength.set(25);
    nativeFixture.detectChanges();
    await Promise.resolve();
    expect(nativeDirective.nativeMaxLength()).toBe(25);
  });
});
