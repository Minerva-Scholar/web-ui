import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvSelectComponent } from './select.component';
import { MnvSelectCompareFn, MnvSelectOption, MnvSelectSize } from './select.types';

const DEFAULT_PLACEHOLDER = 'Selecione...';
const CUSTOM_PLACEHOLDER = 'Escolha um curso...';
const CUSTOM_SEARCH_PLACEHOLDER = 'Buscar curso...';
const CUSTOM_EMPTY_MESSAGE = 'Nenhum curso encontrado.';
const CUSTOM_ID = 'curso-select';
const STANDALONE_ARIA_LABEL = 'Curso de graduação';
const CLEAR_BUTTON_LABEL = 'Limpar seleção';
const CUSTOM_CLASS = 'w-72';
const FORM_FIELD_LABEL = 'Departamento';
const FORM_FIELD_DESCRIPTION = 'Selecione o departamento responsável.';
const SEARCH_TERM_COMPUTACAO = 'computação';
const SEARCH_TERM_NONEXISTENT = 'astrologia';

const COURSE_OPTIONS: readonly MnvSelectOption<string>[] = [
  {
    value: 'cc',
    label: 'Ciência da Computação',
    description: 'Bacharelado integral',
    icon: 'laptop',
  },
  {
    value: 'es',
    label: 'Engenharia de Software',
    description: 'Ênfase em arquitetura',
    disabled: true,
  },
  {
    value: 'si',
    label: 'Sistemas de Informação',
    description: 'Período noturno',
    icon: 'database',
  },
];

interface DepartmentOption {
  readonly id: number;
  readonly code: string;
}

const DEPT_MATH: DepartmentOption = { id: 1, code: 'MAT' };
const DEPT_PHYS: DepartmentOption = { id: 2, code: 'FIS' };
const DEPT_PHYS_CLONE: DepartmentOption = { id: 2, code: 'FIS' };

const DEPARTMENT_OPTIONS: readonly MnvSelectOption<DepartmentOption>[] = [
  { value: DEPT_MATH, label: 'Matemática' },
  { value: DEPT_PHYS, label: 'Física' },
];

@Component({
  imports: [MnvSelectComponent],
  template: `
    <mnv-select
      [options]="options()"
      [(value)]="selectedValue"
      [id]="customId()"
      [size]="size()"
      [placeholder]="placeholder()"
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
  `,
})
class SelectHostComponent {
  readonly options = signal<readonly MnvSelectOption<string>[]>(COURSE_OPTIONS);
  readonly selectedValue = signal<string | null>(null);
  readonly customId = signal<string | undefined>(undefined);
  readonly size = signal<MnvSelectSize>('lg');
  readonly placeholder = signal(DEFAULT_PLACEHOLDER);
  readonly searchable = signal(false);
  readonly searchPlaceholder = signal(CUSTOM_SEARCH_PLACEHOLDER);
  readonly clearable = signal(false);
  readonly loading = signal(false);
  readonly disabled = signal(false);
  readonly required = signal(false);
  readonly emptyMessage = signal(CUSTOM_EMPTY_MESSAGE);
  readonly ariaLabel = signal<string | undefined>(STANDALONE_ARIA_LABEL);
  readonly extraClass = signal('');
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvSelectComponent],
  template: `
    <mnv-form-field [label]="label" [description]="description">
      <mnv-select [options]="options" [formControl]="control" [placeholder]="placeholder" />
    </mnv-form-field>
  `,
})
class ReactiveSelectFormFieldHostComponent {
  readonly label = FORM_FIELD_LABEL;
  readonly description = FORM_FIELD_DESCRIPTION;
  readonly placeholder = CUSTOM_PLACEHOLDER;
  readonly options = COURSE_OPTIONS;
  readonly control = new FormControl<string | null>(null, {
    validators: [Validators.required],
  });
}

@Component({
  imports: [FormsModule, MnvSelectComponent],
  template: `
    <mnv-select
      name="course"
      [options]="options"
      [(ngModel)]="selectedCourse"
      required
      [aria-label]="ariaLabel"
    />
  `,
})
class NgModelSelectHostComponent {
  readonly options = COURSE_OPTIONS;
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly selectedCourse = signal<string | null>('si');
}

@Component({
  imports: [MnvSelectComponent],
  template: `
    <mnv-select
      [options]="options"
      [(value)]="selectedDepartment"
      [compareWith]="compareById"
      [aria-label]="ariaLabel"
    />
  `,
})
class CompareWithSelectHostComponent {
  readonly options = DEPARTMENT_OPTIONS;
  readonly ariaLabel = FORM_FIELD_LABEL;
  readonly selectedDepartment = signal<DepartmentOption | null>(DEPT_PHYS_CLONE);
  readonly compareById: MnvSelectCompareFn<DepartmentOption> = (a, b) => a.id === b.id;
}

describe('MnvSelectComponent', () => {
  it('renders defaults with combobox attributes, lg size, placeholder and unique id', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const debugEl = fixture.debugElement.query(By.directive(MnvSelectComponent));
    const component = debugEl.componentInstance as MnvSelectComponent<string>;
    const providedControl = debugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const hostEl = debugEl.nativeElement as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    expect(providedControl).toBe(component);
    expect(hostEl.hasAttribute('id')).toBe(false);
    expect(hostEl.hasAttribute('aria-label')).toBe(false);
    expect(triggerEl).not.toBeNull();
    expect(triggerEl.id).toMatch(/^mnv-select-\d+$/);
    expect(triggerEl.getAttribute('aria-haspopup')).toBe('listbox');
    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
    expect(triggerEl.getAttribute('aria-label')).toBe(STANDALONE_ARIA_LABEL);
    expect(triggerEl.textContent).toContain(DEFAULT_PLACEHOLDER);
    expect(triggerEl.className).toContain('h-control-lg');
    expect(triggerEl.className).toContain('border-default');
    expect(triggerEl.className).toContain('focus-visible:focus-ring');
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
  });

  it('supports sm, md, lg sizes, custom id, placeholder and extra host classes', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.customId.set(CUSTOM_ID);
    fixture.componentInstance.placeholder.set(CUSTOM_PLACEHOLDER);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    expect(triggerEl.id).toBe(CUSTOM_ID);
    expect(triggerEl.textContent).toContain(CUSTOM_PLACEHOLDER);
    expect(triggerEl.className).toContain('h-control-sm');
    expect(hostEl.className).toContain(CUSTOM_CLASS);

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();

    expect(triggerEl.className).toContain('h-control-md');
  });

  it('opens dropdown, renders options with icons and descriptions, selects option and closes', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    fixture.detectChanges();

    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');
    const listboxEl = hostEl.querySelector('[role="listbox"]') as HTMLElement;
    expect(listboxEl).not.toBeNull();
    expect(triggerEl.getAttribute('aria-controls')).toBe(listboxEl.id);

    const optionEls = Array.from(
      hostEl.querySelectorAll('[role="option"]'),
    ) as HTMLElement[];
    expect(optionEls).toHaveLength(COURSE_OPTIONS.length);
    expect(optionEls[0].textContent).toContain(COURSE_OPTIONS[0].label);
    expect(optionEls[0].textContent).toContain(COURSE_OPTIONS[0].description!);
    expect(optionEls[0].querySelector('mnv-icon i')?.className).toContain('ph-laptop');

    optionEls[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBe(COURSE_OPTIONS[0].value);
    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(triggerEl.textContent).toContain(COURSE_OPTIONS[0].label);

    triggerEl.click();
    fixture.detectChanges();

    const reopenedOptions = Array.from(
      hostEl.querySelectorAll('[role="option"]'),
    ) as HTMLElement[];
    expect(reopenedOptions[0].getAttribute('aria-selected')).toBe('true');
    expect(reopenedOptions[0].querySelector('i.ph-check')).not.toBeNull();
    expect(reopenedOptions[2].getAttribute('aria-selected')).toBe('false');
  });

  it('filters options when searchable is true and shows emptyMessage when none match', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    fixture.detectChanges();

    const searchInput = hostEl.querySelector('input[type="search"]') as HTMLInputElement;
    expect(searchInput).not.toBeNull();
    expect(searchInput.placeholder).toBe(CUSTOM_SEARCH_PLACEHOLDER);

    searchInput.value = SEARCH_TERM_COMPUTACAO;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filteredOptions = hostEl.querySelectorAll('[role="option"]');
    expect(filteredOptions).toHaveLength(1);
    expect(filteredOptions[0].textContent).toContain(COURSE_OPTIONS[0].label);

    searchInput.value = SEARCH_TERM_NONEXISTENT;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(hostEl.querySelectorAll('[role="option"]')).toHaveLength(0);
    expect(hostEl.querySelector('[role="listbox"]')?.textContent).toContain(CUSTOM_EMPTY_MESSAGE);
  });

  it('clears value to null and keeps dropdown closed when clearable button is clicked', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.componentInstance.clearable.set(true);
    fixture.componentInstance.selectedValue.set(COURSE_OPTIONS[0].value);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const focusSpy = vi.spyOn(triggerEl, 'focus');

    const clearButton = hostEl.querySelector(
      `button[aria-label="${CLEAR_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    expect(clearButton).not.toBeNull();

    clearButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBeNull();
    expect(triggerEl.textContent).toContain(DEFAULT_PLACEHOLDER);
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('supports keyboard navigation (ArrowDown, Enter, Escape) skipping disabled options and closes on outside pointerdown', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const focusSpy = vi.spyOn(triggerEl, 'focus');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();

    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');
    const options = Array.from(hostEl.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(options[0].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();

    expect(options[1].getAttribute('data-active')).toBeNull();
    expect(options[2].getAttribute('data-active')).toBe('');
    expect(triggerEl.getAttribute('aria-activedescendant')).toBe(options[2].id);

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBe(COURSE_OPTIONS[2].value);
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();

    triggerEl.click();
    fixture.detectChanges();
    expect(hostEl.querySelector('[role="listbox"]')).not.toBeNull();

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(focusSpy).toHaveBeenCalled();

    triggerEl.click();
    fixture.detectChanges();
    expect(hostEl.querySelector('[role="listbox"]')).not.toBeNull();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();

    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
  });

  it('blocks disabled option selection, blocks disabled select opening, and renders loading spinner', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    expect(hostEl.getAttribute('data-loading')).toBe('');
    expect(triggerEl.getAttribute('aria-busy')).toBe('true');
    expect(triggerEl.querySelector('svg.animate-spin')).not.toBeNull();

    triggerEl.click();
    fixture.detectChanges();

    const disabledOption = hostEl.querySelectorAll('[role="option"]')[1] as HTMLElement;
    expect(disabledOption.getAttribute('aria-disabled')).toBe('true');
    expect(disabledOption.className).toContain('text-disabled');
    expect(disabledOption.className).toContain('cursor-not-allowed');

    disabledOption.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBeNull();
    expect(hostEl.querySelector('[role="listbox"]')).not.toBeNull();

    fixture.componentInstance.clearable.set(true);
    fixture.componentInstance.selectedValue.set(COURSE_OPTIONS[0].value);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(hostEl.getAttribute('data-disabled')).toBe('');
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(triggerEl.disabled).toBe(true);
    expect(triggerEl.className).toContain('bg-disabled');
    expect(triggerEl.className).toContain('text-disabled');
    expect(triggerEl.className).toContain('border-disabled');
    expect(triggerEl.className).toContain('cursor-not-allowed');
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();

    triggerEl.click();
    fixture.detectChanges();
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
  });

  it('integrates with Reactive Forms inside mnv-form-field including validation and disable()', () => {
    const fixture = TestBed.createComponent(ReactiveSelectFormFieldHostComponent);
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

    const errorEl = formFieldEl.querySelector('[role="alert"]') as HTMLElement;
    expect(triggerEl.getAttribute('aria-invalid')).toBe('true');
    expect(triggerEl.className).toContain('border-destructive');
    expect(triggerEl.className).toContain('ring-1');
    expect(triggerEl.className).toContain('ring-inset');
    expect(triggerEl.className).toContain('ring-destructive');
    expect(triggerEl.className).toContain('focus-visible:focus-ring-destructive');
    expect(errorEl).not.toBeNull();
    expect(triggerEl.getAttribute('aria-describedby')).toContain(`${triggerEl.id}-error`);

    triggerEl.click();
    fixture.detectChanges();
    (formFieldEl.querySelectorAll('[role="option"]')[0] as HTMLElement).click();
    fixture.detectChanges();

    expect(control.value).toBe(COURSE_OPTIONS[0].value);
    expect(triggerEl.getAttribute('aria-invalid')).toBeNull();
    expect(formFieldEl.querySelector('[role="alert"]')).toBeNull();

    control.disable();
    fixture.detectChanges();

    expect(triggerEl.disabled).toBe(true);
    expect(triggerEl.className).toContain('bg-disabled');
  });

  it('integrates with template-driven ngModel and compareWith', async () => {
    const ngModelFixture = TestBed.createComponent(NgModelSelectHostComponent);
    ngModelFixture.detectChanges();
    await ngModelFixture.whenStable();
    ngModelFixture.detectChanges();

    const triggerEl = ngModelFixture.nativeElement.querySelector(
      'button[role="combobox"]',
    ) as HTMLButtonElement;
    expect(triggerEl.textContent).toContain(COURSE_OPTIONS[2].label);

    triggerEl.click();
    ngModelFixture.detectChanges();
    (ngModelFixture.nativeElement.querySelectorAll('[role="option"]')[0] as HTMLElement).click();
    ngModelFixture.detectChanges();

    expect(ngModelFixture.componentInstance.selectedCourse()).toBe(COURSE_OPTIONS[0].value);

    const compareFixture = TestBed.createComponent(CompareWithSelectHostComponent);
    compareFixture.detectChanges();

    const compareTrigger = compareFixture.nativeElement.querySelector(
      'button[role="combobox"]',
    ) as HTMLButtonElement;
    expect(compareTrigger.textContent).toContain(DEPARTMENT_OPTIONS[1].label);

    compareTrigger.click();
    compareFixture.detectChanges();

    const compareOptions = Array.from(
      compareFixture.nativeElement.querySelectorAll('[role="option"]'),
    ) as HTMLElement[];
    expect(compareOptions[1].getAttribute('aria-selected')).toBe('true');

    compareOptions[0].click();
    compareFixture.detectChanges();

    expect(compareFixture.componentInstance.selectedDepartment()).toBe(DEPT_MATH);
  });
});
