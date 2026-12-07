import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvMultiSelectComponent } from './multi-select.component';
import {
  MnvMultiSelectCompareFn,
  MnvMultiSelectOption,
  MnvMultiSelectSize,
} from './multi-select.types';

interface DisciplineItem {
  readonly code: string;
  readonly title: string;
}

const DEFAULT_PLACEHOLDER = 'Selecione...';
const CUSTOM_PLACEHOLDER = 'Escolha as disciplinas...';
const CUSTOM_ID = 'disciplinas-select';
const STANDALONE_ARIA_LABEL = 'Selecionar disciplinas';
const CLEAR_BUTTON_LABEL = 'Limpar seleção';
const SEARCH_PLACEHOLDER = 'Filtrar opções...';
const EMPTY_MESSAGE = 'Nenhuma opção encontrada.';
const CUSTOM_EMPTY_MESSAGE = 'Nenhum resultado para o filtro.';
const CUSTOM_CLASS = 'w-72';
const FORM_FIELD_LABEL = 'Disciplinas matriculadas';
const FORM_FIELD_DESCRIPTION = 'Selecione uma ou mais disciplinas do semestre.';
const MAX_SUMMARY_LABELS = 2;

const SAMPLE_OPTIONS: readonly MnvMultiSelectOption<string>[] = [
  { value: 'calc', label: 'Cálculo I', description: 'Matemática básica', icon: 'function' },
  { value: 'alg', label: 'Algoritmos', description: 'Lógica e complexidade' },
  { value: 'bd', label: 'Banco de Dados', disabled: true },
  { value: 'so', label: 'Sistemas Operacionais' },
  { value: 'redes', label: 'Redes de Computadores' },
];

const OBJECT_OPTIONS: readonly MnvMultiSelectOption<DisciplineItem>[] = [
  { value: { code: 'MAT101', title: 'Cálculo I' }, label: 'Cálculo I' },
  { value: { code: 'COMP202', title: 'Estruturas de Dados' }, label: 'Estruturas de Dados' },
  { value: { code: 'COMP303', title: 'Compiladores' }, label: 'Compiladores' },
];

const INITIAL_NG_MODEL_VALUE: readonly string[] = ['calc'];

@Component({
  imports: [MnvMultiSelectComponent],
  template: `
    <div>
      <button type="button" id="outside-target">Fora</button>
      <mnv-multi-select
        [options]="options()"
        [(value)]="selected"
        [id]="customId()"
        [size]="size()"
        [placeholder]="placeholder()"
        [maxSummaryLabels]="maxSummaryLabels()"
        [searchable]="searchable()"
        [searchPlaceholder]="searchPlaceholder()"
        [clearable]="clearable()"
        [loading]="loading()"
        [disabled]="disabled()"
        [required]="required()"
        [emptyMessage]="emptyMessage()"
        [aria-label]="ariaLabel()"
        [class]="extraClass()"
      />
    </div>
  `,
})
class MultiSelectHostComponent {
  readonly options = signal<readonly MnvMultiSelectOption<string>[]>(SAMPLE_OPTIONS);
  readonly selected = signal<readonly string[]>([]);
  readonly customId = signal<string | undefined>(undefined);
  readonly size = signal<MnvMultiSelectSize>('lg');
  readonly placeholder = signal(DEFAULT_PLACEHOLDER);
  readonly maxSummaryLabels = signal(MAX_SUMMARY_LABELS);
  readonly searchable = signal(false);
  readonly searchPlaceholder = signal(SEARCH_PLACEHOLDER);
  readonly clearable = signal(true);
  readonly loading = signal(false);
  readonly disabled = signal(false);
  readonly required = signal(false);
  readonly emptyMessage = signal(EMPTY_MESSAGE);
  readonly ariaLabel = signal<string | undefined>(STANDALONE_ARIA_LABEL);
  readonly extraClass = signal('');
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvMultiSelectComponent],
  template: `
    <mnv-form-field [label]="label" [description]="description">
      <mnv-multi-select
        [options]="options"
        [formControl]="control"
        [placeholder]="placeholder"
      />
    </mnv-form-field>
  `,
})
class ReactiveMultiSelectFormFieldHostComponent {
  readonly label = FORM_FIELD_LABEL;
  readonly description = FORM_FIELD_DESCRIPTION;
  readonly placeholder = CUSTOM_PLACEHOLDER;
  readonly options = SAMPLE_OPTIONS;
  readonly control = new FormControl<readonly string[]>([], {
    nonNullable: true,
    validators: [Validators.required],
  });
}

@Component({
  imports: [FormsModule, MnvMultiSelectComponent],
  template: `
    <mnv-multi-select
      name="disciplines"
      [options]="options"
      [(ngModel)]="selected"
      [compareWith]="compareByCode"
      [aria-label]="ariaLabel"
      required
    />
  `,
})
class NgModelCompareWithHostComponent {
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly options = OBJECT_OPTIONS;
  readonly selected = signal<readonly DisciplineItem[]>([
    { code: 'COMP202', title: 'Estruturas de Dados' },
  ]);
  readonly compareByCode: MnvMultiSelectCompareFn<DisciplineItem> = (a, b) => a.code === b.code;
}

@Component({
  imports: [FormsModule, MnvMultiSelectComponent],
  template: `
    <mnv-multi-select
      name="simpleDisciplines"
      [options]="options"
      [(ngModel)]="selected"
      [aria-label]="ariaLabel"
      required
    />
  `,
})
class NgModelMultiSelectHostComponent {
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly options = SAMPLE_OPTIONS;
  readonly selected = signal<readonly string[]>(INITIAL_NG_MODEL_VALUE);
}

describe('MnvMultiSelectComponent', () => {
  it('renders defaults with combobox role, lg height, muted placeholder, unique id and form-field provider', () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const debugEl = fixture.debugElement.query(By.directive(MnvMultiSelectComponent));
    const component = debugEl.componentInstance as MnvMultiSelectComponent;
    const providedControl = debugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const hostEl = debugEl.nativeElement as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const summaryEl = triggerEl.querySelector('span') as HTMLSpanElement;

    expect(providedControl).toBe(component);
    expect(hostEl.hasAttribute('id')).toBe(false);
    expect(hostEl.hasAttribute('aria-label')).toBe(false);
    expect(hostEl.getAttribute('data-empty')).toBe('');
    expect(hostEl.getAttribute('data-open')).toBeNull();

    expect(triggerEl).not.toBeNull();
    expect(triggerEl.id).toMatch(/^mnv-multi-select-\d+$/);
    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
    expect(triggerEl.getAttribute('aria-haspopup')).toBe('listbox');
    expect(triggerEl.getAttribute('aria-controls')).toBe(`${triggerEl.id}-listbox`);
    expect(triggerEl.getAttribute('aria-label')).toBe(STANDALONE_ARIA_LABEL);
    expect(triggerEl.className).toContain('h-control-lg');
    expect(triggerEl.className).toContain('border-default');
    expect(triggerEl.className).toContain('focus-visible:focus-ring');

    expect(summaryEl.textContent?.trim()).toBe(DEFAULT_PLACEHOLDER);
    expect(summaryEl.className).toContain('text-muted');
    expect(summaryEl.className).toContain('truncate');
    expect(hostEl.querySelector('i.ph-caret-down')).not.toBeNull();
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
  });

  it('supports sm, md, lg sizes, custom id, placeholder and extra host classes', () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.customId.set(CUSTOM_ID);
    fixture.componentInstance.placeholder.set(CUSTOM_PLACEHOLDER);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    expect(triggerEl.id).toBe(CUSTOM_ID);
    expect(triggerEl.textContent?.trim()).toBe(CUSTOM_PLACEHOLDER);
    expect(triggerEl.className).toContain('h-control-sm');
    expect(hostEl.className).toContain(CUSTOM_CLASS);

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();

    expect(triggerEl.className).toContain('h-control-md');
  });

  it('opens dropdown, selects multiple options keeping dropdown open and summarizes labels without chips', () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    fixture.detectChanges();

    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');
    expect(hostEl.getAttribute('data-open')).toBe('');

    const listboxEl = hostEl.querySelector('[role="listbox"]') as HTMLElement;
    expect(listboxEl).not.toBeNull();
    expect(listboxEl.getAttribute('aria-multiselectable')).toBe('true');

    const options = Array.from(listboxEl.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(options).toHaveLength(SAMPLE_OPTIONS.length);

    options[0].click();
    fixture.detectChanges();

    expect(hostEl.querySelector('[role="listbox"]')).not.toBeNull();
    expect(fixture.componentInstance.selected()).toEqual(['calc']);
    expect(triggerEl.textContent?.trim()).toBe('Cálculo I');
    expect(options[0].getAttribute('aria-selected')).toBe('true');

    options[1].click();
    fixture.detectChanges();

    expect(hostEl.querySelector('[role="listbox"]')).not.toBeNull();
    expect(fixture.componentInstance.selected()).toEqual(['calc', 'alg']);
    expect(triggerEl.textContent?.trim()).toBe('Cálculo I, Algoritmos');

    options[3].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toEqual(['calc', 'alg', 'so']);
    expect(triggerEl.textContent?.trim()).toBe('3 selecionados');
    expect(triggerEl.querySelectorAll('button')).toHaveLength(0);
  });

  it('toggles option off on second click and clears all selections via clear button', () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.componentInstance.selected.set(['calc', 'alg']);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    fixture.detectChanges();

    const options = Array.from(hostEl.querySelectorAll('[role="option"]')) as HTMLElement[];
    options[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toEqual(['alg']);
    expect(triggerEl.textContent?.trim()).toBe('Algoritmos');

    const clearButton = hostEl.querySelector(
      `button[aria-label="${CLEAR_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    expect(clearButton).not.toBeNull();

    const focusSpy = vi.spyOn(triggerEl, 'focus');
    clearButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toEqual([]);
    expect(triggerEl.textContent?.trim()).toBe(DEFAULT_PLACEHOLDER);
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
    expect(focusSpy).toHaveBeenCalledTimes(1);

    fixture.componentInstance.selected.set(['calc']);
    fixture.componentInstance.clearable.set(false);
    fixture.detectChanges();

    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
  });

  it('filters options with internal search and shows emptyMessage when no option matches', () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.componentInstance.emptyMessage.set(CUSTOM_EMPTY_MESSAGE);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    fixture.detectChanges();

    const searchInput = hostEl.querySelector(
      `input[placeholder="${SEARCH_PLACEHOLDER}"]`,
    ) as HTMLInputElement;
    expect(searchInput).not.toBeNull();

    searchInput.value = 'redes';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    let options = Array.from(hostEl.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(options).toHaveLength(1);
    expect(options[0].textContent).toContain('Redes de Computadores');

    searchInput.value = 'inexistente';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    options = Array.from(hostEl.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(options).toHaveLength(0);
    expect(hostEl.querySelector('[role="status"]')?.textContent?.trim()).toBe(CUSTOM_EMPTY_MESSAGE);
  });

  it('supports keyboard navigation with ArrowDown, ArrowUp, Enter, Space, Escape and outside click', () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const outsideButton = fixture.nativeElement.querySelector('#outside-target') as HTMLButtonElement;
    const focusSpy = vi.spyOn(triggerEl, 'focus');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();

    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');
    const options = Array.from(hostEl.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(options[0].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['calc']);

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(options[1].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(options[3].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['calc', 'so']);

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(focusSpy).toHaveBeenCalledTimes(1);

    triggerEl.click();
    fixture.detectChanges();
    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');

    outsideButton.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
  });

  it('handles disabled options, disabled component and loading state', () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    fixture.detectChanges();

    const disabledOption = hostEl.querySelectorAll('[role="option"]')[2] as HTMLElement;
    expect(disabledOption.getAttribute('aria-disabled')).toBe('true');
    expect(disabledOption.className).toContain('text-disabled');
    expect(disabledOption.className).toContain('cursor-not-allowed');

    disabledOption.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual([]);

    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    expect(hostEl.getAttribute('data-loading')).toBe('');
    expect(triggerEl.getAttribute('aria-busy')).toBe('true');
    expect(hostEl.querySelector('svg.animate-spin')).not.toBeNull();
    expect(hostEl.querySelector('i.ph-caret-up')).toBeNull();
    expect(hostEl.querySelector('i.ph-caret-down')).toBeNull();

    fixture.componentInstance.selected.set(['calc']);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(hostEl.getAttribute('data-disabled')).toBe('');
    expect(triggerEl.disabled).toBe(true);
    expect(triggerEl.className).toContain('bg-disabled');
    expect(triggerEl.className).toContain('text-disabled');
    expect(triggerEl.className).toContain('border-disabled');
    expect(triggerEl.className).toContain('cursor-not-allowed');
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
  });

  it('integrates with Reactive Forms inside mnv-form-field including validation and disable()', () => {
    const fixture = TestBed.createComponent(ReactiveMultiSelectFormFieldHostComponent);
    fixture.detectChanges();

    const formFieldEl = fixture.nativeElement.querySelector('mnv-form-field') as HTMLElement;
    const labelEl = formFieldEl.querySelector('label') as HTMLLabelElement;
    const triggerEl = formFieldEl.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const control = fixture.componentInstance.control;

    expect(labelEl.getAttribute('for')).toBe(triggerEl.id);
    expect(labelEl.textContent).toContain('*');
    expect(triggerEl.getAttribute('aria-required')).toBe('true');
    expect(triggerEl.getAttribute('aria-describedby')).toBe(`${triggerEl.id}-description`);
    expect(triggerEl.getAttribute('aria-invalid')).toBeNull();
    expect(formFieldEl.querySelector('[role="alert"]')).toBeNull();

    control.markAsTouched();
    fixture.detectChanges();

    expect(triggerEl.getAttribute('aria-invalid')).toBe('true');
    expect(triggerEl.className).toContain('border-destructive');
    expect(triggerEl.className).toContain('ring-1');
    expect(triggerEl.className).toContain('ring-inset');
    expect(triggerEl.className).toContain('ring-destructive');
    expect(triggerEl.className).toContain('focus-visible:focus-ring-destructive');
    expect(formFieldEl.querySelector('[role="alert"]')).not.toBeNull();
    expect(triggerEl.getAttribute('aria-describedby')).toContain(`${triggerEl.id}-error`);

    triggerEl.click();
    fixture.detectChanges();

    const firstOption = formFieldEl.querySelector('[role="option"]') as HTMLElement;
    firstOption.click();
    fixture.detectChanges();

    expect(control.value).toEqual(['calc']);
    expect(triggerEl.getAttribute('aria-invalid')).toBeNull();
    expect(formFieldEl.querySelector('[role="alert"]')).toBeNull();

    control.disable();
    fixture.detectChanges();

    expect(triggerEl.disabled).toBe(true);
    expect(triggerEl.className).toContain('bg-disabled');
    expect(formFieldEl.querySelector('[role="listbox"]')).toBeNull();
  });

  it('integrates with template-driven ngModel and compareWith', async () => {
    const ngModelFixture = TestBed.createComponent(NgModelMultiSelectHostComponent);
    ngModelFixture.detectChanges();
    await ngModelFixture.whenStable();
    ngModelFixture.detectChanges();

    const debugEl = ngModelFixture.debugElement.query(By.directive(MnvMultiSelectComponent));
    const component = debugEl.componentInstance as MnvMultiSelectComponent<string>;
    const triggerEl = ngModelFixture.nativeElement.querySelector(
      'button[role="combobox"]',
    ) as HTMLButtonElement;

    expect(triggerEl.textContent?.trim()).toBe('Cálculo I');
    expect(component.isRequired()).toBe(true);
    expect(component.isInvalid()).toBe(false);

    const clearButton = ngModelFixture.nativeElement.querySelector(
      `button[aria-label="${CLEAR_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    clearButton.click();
    triggerEl.dispatchEvent(new Event('blur'));
    ngModelFixture.detectChanges();

    expect(ngModelFixture.componentInstance.selected()).toEqual([]);
    expect(component.isInvalid()).toBe(true);
    expect(component.errors()).toHaveProperty('required');
    expect(triggerEl.getAttribute('aria-invalid')).toBe('true');

    const compareFixture = TestBed.createComponent(NgModelCompareWithHostComponent);
    compareFixture.detectChanges();
    await compareFixture.whenStable();
    compareFixture.detectChanges();

    const compareTrigger = compareFixture.nativeElement.querySelector(
      'button[role="combobox"]',
    ) as HTMLButtonElement;
    expect(compareTrigger.textContent?.trim()).toBe('Estruturas de Dados');

    compareTrigger.click();
    compareFixture.detectChanges();

    const options = Array.from(
      compareFixture.nativeElement.querySelectorAll('[role="option"]'),
    ) as HTMLElement[];
    expect(options[1].getAttribute('aria-selected')).toBe('true');

    options[2].click();
    compareFixture.detectChanges();

    expect(compareFixture.componentInstance.selected()).toEqual([
      { code: 'COMP202', title: 'Estruturas de Dados' },
      { code: 'COMP303', title: 'Compiladores' },
    ]);
    expect(compareTrigger.textContent?.trim()).toBe('Estruturas de Dados, Compiladores');
  });
});
