import { ApplicationRef, ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
const UNACCENTED_LABEL_TERM = 'COMPUTACAO';
const UNACCENTED_DESCRIPTION_TERM = 'periodo';
const SEARCH_TERM_NONEXISTENT = 'astrologia';
const TOUCHED_NOTICE = 'Campo visitado';
const VIEWPORT_HEIGHT = 800;
const PANEL_HEIGHT = 220;
const TRIGGER_WIDTH_INITIAL = 200;
const TRIGGER_WIDTH_RESIZED = 240;
const BOTTOM_TRIGGER_TOP = 720;
const BOTTOM_TRIGGER_BOTTOM = 760;
const TOP_TRIGGER_TOP = 80;
const TOP_TRIGGER_BOTTOM = 120;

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

@Component({
  imports: [ReactiveFormsModule, MnvSelectComponent],
  template: `
    <mnv-select [options]="options" [formControl]="control" searchable [aria-label]="ariaLabel" />
  `,
})
class ReactiveSearchableSelectHostComponent {
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly options = COURSE_OPTIONS;
  readonly control = new FormControl<string | null>(null);
}

@Component({
  imports: [MnvSelectComponent],
  template: `
    <mnv-select [options]="options" [aria-label]="ariaLabel" />
    {{ registerCheck() }}
  `,
})
class CheckCountingSelectHostComponent {
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly options = COURSE_OPTIONS;
  checkCount = 0;

  registerCheck(): string {
    this.checkCount++;
    return '';
  }
}

async function flushOverlay(fixture: ComponentFixture<unknown>): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
  fixture.detectChanges();
  await Promise.resolve();
  fixture.detectChanges();
}

function getListboxElement(): HTMLElement | null {
  return document.body.querySelector('[role="listbox"]');
}

function getOptionElements(): HTMLElement[] {
  return Array.from(document.body.querySelectorAll('[role="option"]'));
}

function getSearchInputElement(): HTMLInputElement | null {
  return document.body.querySelector('input[type="search"]');
}

function getPanelElement(): HTMLElement | null {
  return document.body.querySelector('[data-overlay][data-placement]');
}

function createDomRect(top: number, bottom: number, width: number, height: number): DOMRect {
  return {
    top,
    bottom,
    left: 0,
    right: width,
    width,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

@Component({
  imports: [ReactiveFormsModule, MnvSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mnv-select [options]="options" [formControl]="control" [aria-label]="ariaLabel" />
    @if (control.touched) {
      <p id="touched-notice">{{ notice }}</p>
    }
  `,
})
class TouchedSelectHostComponent {
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly options = COURSE_OPTIONS;
  readonly notice = TOUCHED_NOTICE;
  readonly control = new FormControl(null);
}

describe('MnvSelectComponent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.querySelectorAll('[data-overlay]').forEach((el) => el.remove());
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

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
    expect(triggerEl.className).toContain('border-control');
    expect(triggerEl.className).toContain('focus-visible:focus-ring');
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(triggerEl.querySelector('i.ph-caret-down')?.closest('mnv-icon')?.classList).toContain(
      'motion-reduce:transition-none',
    );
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

  it('opens dropdown, renders options with icons and descriptions, selects option and closes', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    await flushOverlay(fixture);

    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    const listboxEl = getListboxElement() as HTMLElement;
    expect(listboxEl).not.toBeNull();
    expect(triggerEl.getAttribute('aria-controls')).toBe(listboxEl.id);

    const optionEls = getOptionElements();
    expect(optionEls).toHaveLength(COURSE_OPTIONS.length);
    expect(optionEls[0].textContent).toContain(COURSE_OPTIONS[0].label);
    expect(optionEls[0].textContent).toContain(COURSE_OPTIONS[0].description!);
    expect(optionEls[0].querySelector('mnv-icon i')?.className).toContain('ph-laptop');

    optionEls[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBe(COURSE_OPTIONS[0].value);
    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
    expect(getListboxElement()).toBeNull();
    expect(triggerEl.textContent).toContain(COURSE_OPTIONS[0].label);

    triggerEl.click();
    await flushOverlay(fixture);

    const reopenedOptions = getOptionElements();
    expect(reopenedOptions[0].getAttribute('aria-selected')).toBe('true');
    expect(reopenedOptions[0].querySelector('i.ph-check')).not.toBeNull();
    expect(reopenedOptions[2].getAttribute('aria-selected')).toBe('false');
  });

  it('filters options when searchable is true and shows emptyMessage when none match', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    await flushOverlay(fixture);

    const searchInput = getSearchInputElement() as HTMLInputElement;
    expect(searchInput).not.toBeNull();
    expect(searchInput.placeholder).toBe(CUSTOM_SEARCH_PLACEHOLDER);

    searchInput.value = SEARCH_TERM_COMPUTACAO;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filteredOptions = getOptionElements();
    expect(filteredOptions).toHaveLength(1);
    expect(filteredOptions[0].textContent).toContain(COURSE_OPTIONS[0].label);

    searchInput.value = SEARCH_TERM_NONEXISTENT;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(getOptionElements()).toHaveLength(0);
    expect(getListboxElement()?.textContent).toContain(CUSTOM_EMPTY_MESSAGE);
  });

  it.each([
    { term: UNACCENTED_LABEL_TERM, expected: COURSE_OPTIONS[0].label },
    { term: UNACCENTED_DESCRIPTION_TERM, expected: COURSE_OPTIONS[2].label },
  ])('ignores accents and case when searching for "$term"', async ({ term, expected }) => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[role="combobox"]').click();
    await flushOverlay(fixture);

    const searchInput = getSearchInputElement() as HTMLInputElement;
    searchInput.value = term;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filteredOptions = getOptionElements();
    expect(filteredOptions).toHaveLength(1);
    expect(filteredOptions[0].textContent).toContain(expected);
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

  it('supports keyboard navigation (ArrowDown, Enter, Escape) skipping disabled options and closes on outside pointerdown', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const focusSpy = vi.spyOn(triggerEl, 'focus');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await flushOverlay(fixture);

    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');
    const options = getOptionElements();
    expect(options[0].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();

    expect(options[1].getAttribute('data-active')).toBeNull();
    expect(options[2].getAttribute('data-active')).toBe('');
    expect(triggerEl.getAttribute('aria-activedescendant')).toBe(options[2].id);

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBe(COURSE_OPTIONS[2].value);
    expect(getListboxElement()).toBeNull();

    triggerEl.click();
    await flushOverlay(fixture);
    expect(getListboxElement()).not.toBeNull();

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(getListboxElement()).toBeNull();
    expect(focusSpy).toHaveBeenCalled();

    triggerEl.click();
    await flushOverlay(fixture);
    expect(getListboxElement()).not.toBeNull();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();

    expect(getListboxElement()).toBeNull();
  });

  it('blocks disabled option selection, blocks disabled select opening, and renders loading spinner', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    expect(hostEl.getAttribute('data-loading')).toBe('');
    expect(triggerEl.getAttribute('aria-busy')).toBe('true');
    expect(triggerEl.querySelector('svg.animate-spin')).not.toBeNull();

    triggerEl.click();
    await flushOverlay(fixture);

    const disabledOption = getOptionElements()[1];
    expect(disabledOption.getAttribute('aria-disabled')).toBe('true');
    expect(disabledOption.className).toContain('text-disabled');
    expect(disabledOption.className).toContain('cursor-not-allowed');

    disabledOption.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBeNull();
    expect(getListboxElement()).not.toBeNull();

    fixture.componentInstance.clearable.set(true);
    fixture.componentInstance.selectedValue.set(COURSE_OPTIONS[0].value);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(hostEl.getAttribute('data-disabled')).toBe('');
    expect(getListboxElement()).toBeNull();
    expect(triggerEl.disabled).toBe(true);
    expect(triggerEl.className).toContain('bg-disabled');
    expect(triggerEl.className).toContain('text-disabled');
    expect(triggerEl.className).toContain('border-disabled');
    expect(triggerEl.className).toContain('cursor-not-allowed');
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();

    triggerEl.click();
    await flushOverlay(fixture);
    expect(getListboxElement()).toBeNull();
  });

  it('integrates with Reactive Forms inside mnv-form-field including validation and disable()', async () => {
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
    await flushOverlay(fixture);
    getOptionElements()[0].click();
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
    await flushOverlay(ngModelFixture);
    getOptionElements()[0].click();
    ngModelFixture.detectChanges();

    expect(ngModelFixture.componentInstance.selectedCourse()).toBe(COURSE_OPTIONS[0].value);

    const compareFixture = TestBed.createComponent(CompareWithSelectHostComponent);
    compareFixture.detectChanges();

    const compareTrigger = compareFixture.nativeElement.querySelector(
      'button[role="combobox"]',
    ) as HTMLButtonElement;
    expect(compareTrigger.textContent).toContain(DEPARTMENT_OPTIONS[1].label);

    compareTrigger.click();
    await flushOverlay(compareFixture);

    const compareOptions = getOptionElements();
    expect(compareOptions[1].getAttribute('aria-selected')).toBe('true');

    compareOptions[0].click();
    compareFixture.detectChanges();

    expect(compareFixture.componentInstance.selectedDepartment()).toBe(DEPT_MATH);
  });

  it('renders dropdown portal in document.body with z-50, syncs width and cleans up on destroy', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    const rectSpy = vi
      .spyOn(triggerEl, 'getBoundingClientRect')
      .mockReturnValue(
        createDomRect(TOP_TRIGGER_TOP, TOP_TRIGGER_BOTTOM, TRIGGER_WIDTH_INITIAL, 40),
      );

    triggerEl.click();
    await flushOverlay(fixture);

    const panelEl = getPanelElement() as HTMLElement;
    const listboxEl = getListboxElement() as HTMLElement;

    expect(panelEl).not.toBeNull();
    expect(listboxEl).not.toBeNull();
    expect(panelEl.parentElement).toBe(document.body);
    expect(hostEl.contains(panelEl)).toBe(false);
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(panelEl.className).toContain('fixed');
    expect(panelEl.className).toContain('z-50');
    expect(panelEl.style.width).toBe(`${TRIGGER_WIDTH_INITIAL}px`);

    rectSpy.mockReturnValue(
      createDomRect(TOP_TRIGGER_TOP, TOP_TRIGGER_BOTTOM, TRIGGER_WIDTH_RESIZED, 40),
    );
    window.dispatchEvent(new Event('resize'));
    await flushOverlay(fixture);

    expect(panelEl.style.width).toBe(`${TRIGGER_WIDTH_RESIZED}px`);

    fixture.destroy();

    expect(getPanelElement()).toBeNull();
    expect(getListboxElement()).toBeNull();
  });

  it('keeps dropdown open and does not mark control touched when focusing search or clicking inside portal', async () => {
    const fixture = TestBed.createComponent(ReactiveSearchableSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const control = fixture.componentInstance.control;

    triggerEl.click();
    await flushOverlay(fixture);

    const searchInput = getSearchInputElement() as HTMLInputElement;
    const firstOption = getOptionElements()[0];
    expect(searchInput).not.toBeNull();
    expect(control.touched).toBe(false);

    searchInput.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    triggerEl.dispatchEvent(new FocusEvent('blur', { relatedTarget: searchInput }));
    searchInput.dispatchEvent(new FocusEvent('blur', { relatedTarget: firstOption }));
    fixture.detectChanges();

    expect(getListboxElement()).not.toBeNull();
    expect(control.touched).toBe(false);

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();

    expect(getListboxElement()).toBeNull();
    expect(control.touched).toBe(true);
  });

  it('flips dropdown upward near bottom of viewport and recalculates on resize and scroll', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(VIEWPORT_HEIGHT);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(VIEWPORT_HEIGHT);
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1024);

    let triggerRect = createDomRect(
      BOTTOM_TRIGGER_TOP,
      BOTTOM_TRIGGER_BOTTOM,
      TRIGGER_WIDTH_INITIAL,
      40,
    );
    const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this === triggerEl) {
        return triggerRect;
      }
      if (this.hasAttribute('data-overlay')) {
        return createDomRect(0, PANEL_HEIGHT, triggerRect.width, PANEL_HEIGHT);
      }
      return originalGetBoundingClientRect.call(this);
    });

    const originalOffsetHeight = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'offsetHeight',
    )?.get;
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.hasAttribute('data-overlay')) {
        return PANEL_HEIGHT;
      }
      return originalOffsetHeight ? originalOffsetHeight.call(this) : 0;
    });

    const originalOffsetWidth = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'offsetWidth',
    )?.get;
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.hasAttribute('data-overlay')) {
        return triggerRect.width;
      }
      return originalOffsetWidth ? originalOffsetWidth.call(this) : 0;
    });

    triggerEl.click();
    await flushOverlay(fixture);

    const panelEl = getPanelElement() as HTMLElement;
    expect(panelEl).not.toBeNull();
    expect(panelEl.getAttribute('data-placement')).toBe('top');

    triggerRect = createDomRect(TOP_TRIGGER_TOP, TOP_TRIGGER_BOTTOM, TRIGGER_WIDTH_RESIZED, 40);
    window.dispatchEvent(new Event('resize'));
    await flushOverlay(fixture);

    expect(panelEl.getAttribute('data-placement')).toBe('bottom');
    expect(panelEl.style.width).toBe(`${TRIGGER_WIDTH_RESIZED}px`);

    triggerRect = createDomRect(
      BOTTOM_TRIGGER_TOP,
      BOTTOM_TRIGGER_BOTTOM,
      TRIGGER_WIDTH_RESIZED,
      40,
    );
    window.dispatchEvent(new Event('scroll'));
    await flushOverlay(fixture);

    expect(panelEl.getAttribute('data-placement')).toBe('top');
  });

  it.each([{ searchable: false }, { searchable: true }])(
    'closes the list on Tab and lets the focus follow from the trigger (searchable: $searchable)',
    async ({ searchable }) => {
      const fixture = TestBed.createComponent(SelectHostComponent);
      fixture.componentInstance.searchable.set(searchable);
      fixture.detectChanges();

      const triggerEl = fixture.nativeElement.querySelector(
        'button[role="combobox"]',
      ) as HTMLButtonElement;
      triggerEl.focus();
      triggerEl.click();
      await flushOverlay(fixture);

      const focusedEl = document.activeElement as HTMLElement;
      expect(focusedEl).toBe(searchable ? getSearchInputElement() : triggerEl);

      const tabEvent = new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true,
      });
      focusedEl.dispatchEvent(tabEvent);
      fixture.detectChanges();

      expect(getListboxElement()).toBeNull();
      expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
      expect(tabEvent.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(triggerEl);
    },
  );

  it('listens to the page only while the list is open, without checking the parent when closed', async () => {
    const fixture = TestBed.createComponent(CheckCountingSelectHostComponent);
    const appRef = TestBed.inject(ApplicationRef);
    const host = fixture.componentInstance;
    await flushOverlay(fixture);

    const countChecksOnPageEvents = () => {
      const checksBefore = host.checkCount;
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
      appRef.tick();
      return host.checkCount - checksBefore;
    };

    expect(host.checkCount).toBeGreaterThan(0);
    expect(countChecksOnPageEvents()).toBe(0);

    fixture.nativeElement.querySelector('button[role="combobox"]').click();
    await flushOverlay(fixture);
    expect(getListboxElement()).not.toBeNull();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await flushOverlay(fixture);
    expect(getListboxElement()).toBeNull();
    expect(countChecksOnPageEvents()).toBe(0);
  });

  it('measures the trigger on resize only while the list is open', async () => {
    const fixture = TestBed.createComponent(CheckCountingSelectHostComponent);
    await flushOverlay(fixture);
    const triggerEl = fixture.nativeElement.querySelector('button[role="combobox"]');

    triggerEl.click();
    await flushOverlay(fixture);
    const measureTrigger = vi.spyOn(triggerEl, 'getBoundingClientRect');
    window.dispatchEvent(new Event('resize'));
    expect(measureTrigger).toHaveBeenCalled();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await flushOverlay(fixture);
    expect(getListboxElement()).toBeNull();
    measureTrigger.mockClear();
    window.dispatchEvent(new Event('resize'));
    expect(measureTrigger).not.toHaveBeenCalled();
  });

  it('updates a parent that reads control.touched when the list closes by a press outside', async () => {
    const fixture = TestBed.createComponent(TouchedSelectHostComponent);
    await flushOverlay(fixture);
    fixture.nativeElement.querySelector('button[role="combobox"]').click();
    await flushOverlay(fixture);
    expect(fixture.nativeElement.textContent).not.toContain(TOUCHED_NOTICE);

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    TestBed.inject(ApplicationRef).tick();

    expect(fixture.nativeElement.textContent).toContain(TOUCHED_NOTICE);
  });

  it('closes on Escape pressed outside the control and leaves the next Escape to the page', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();
    const triggerEl = fixture.nativeElement.querySelector('button[role="combobox"]');
    triggerEl.click();
    await flushOverlay(fixture);

    const pressEscapeOnPage = () => {
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      document.body.dispatchEvent(event);
      return event;
    };

    expect(pressEscapeOnPage().defaultPrevented).toBe(true);
    await flushOverlay(fixture);
    expect(getListboxElement()).toBeNull();
    expect(document.activeElement).toBe(triggerEl);
    expect(pressEscapeOnPage().defaultPrevented).toBe(false);
  });

  it('keeps the focus on the control when an option is pressed and lets the search receive it', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[role="combobox"]').click();
    await flushOverlay(fixture);

    const pressOption = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    getListboxElement()?.querySelector('[role="option"]')?.dispatchEvent(pressOption);
    expect(pressOption.defaultPrevented).toBe(true);

    const pressSearch = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    getSearchInputElement()?.dispatchEvent(pressSearch);
    expect(pressSearch.defaultPrevented).toBe(false);
  });
});
