import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
const VIEWPORT_WIDTH = 1280;
const VIEWPORT_HEIGHT = 800;
const BOTTOM_TRIGGER_TOP = 720;
const BOTTOM_TRIGGER_BOTTOM = 760;
const TOP_TRIGGER_TOP = 80;
const TOP_TRIGGER_BOTTOM = 120;
const TRIGGER_WIDTH = 240;
const RESIZED_TRIGGER_WIDTH = 320;
const PANEL_HEIGHT = 200;
const UNKNOWN_VALUE = 'desconhecida';
const TOUCHED_NOTICE = 'Campo visitado';
const UNACCENTED_LABEL_TERM = 'CALCULO';
const UNACCENTED_DESCRIPTION_TERM = 'logica';

function getBodyListbox(): HTMLElement | null {
  return document.body.querySelector('[role="listbox"]');
}

function getSearchInput(): HTMLInputElement | null {
  return document.body.querySelector(`input[placeholder="${SEARCH_PLACEHOLDER}"]`);
}

function getBodyPanel(): HTMLElement | null {
  return document.body.querySelector('[data-overlay]');
}

function getBodyOptions(): HTMLElement[] {
  return Array.from(document.body.querySelectorAll('[role="option"]'));
}

async function flushOverlay(fixture?: { detectChanges: () => void }): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
  fixture?.detectChanges();
  TestBed.inject(ApplicationRef).tick();
  await Promise.resolve();
  fixture?.detectChanges();
}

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
      <mnv-multi-select [options]="options" [formControl]="control" [placeholder]="placeholder" />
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

@Component({
  imports: [MnvMultiSelectComponent],
  template: `
    <mnv-multi-select [options]="options" [aria-label]="ariaLabel" />
    {{ registerCheck() }}
  `,
})
class CheckCountingMultiSelectHostComponent {
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly options = SAMPLE_OPTIONS;
  checkCount = 0;

  registerCheck(): string {
    this.checkCount++;
    return '';
  }
}

@Component({
  imports: [ReactiveFormsModule, MnvMultiSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mnv-multi-select [options]="options" [formControl]="control" [aria-label]="ariaLabel" />
    @if (control.touched) {
      <p id="touched-notice">{{ notice }}</p>
    }
  `,
})
class TouchedMultiSelectHostComponent {
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly options = SAMPLE_OPTIONS;
  readonly notice = TOUCHED_NOTICE;
  readonly control = new FormControl(null);
}

describe('MnvMultiSelectComponent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.querySelectorAll('[data-overlay], [role="listbox"]').forEach((el) => el.remove());
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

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
    expect(triggerEl.className).toContain('border-control');
    expect(triggerEl.className).toContain('focus-visible:focus-ring');

    expect(summaryEl.textContent?.trim()).toBe(DEFAULT_PLACEHOLDER);
    expect(summaryEl.className).toContain('text-muted');
    expect(summaryEl.className).toContain('truncate');
    expect(hostEl.querySelector('i.ph-caret-down')).not.toBeNull();
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();
    expect(getBodyListbox()).toBeNull();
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

  it('opens dropdown in document.body portal, selects multiple options keeping dropdown open and summarizes labels without chips', async () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    await flushOverlay(fixture);

    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');
    expect(hostEl.getAttribute('data-open')).toBe('');
    expect(hostEl.querySelector('[role="listbox"]')).toBeNull();

    const panelEl = getBodyPanel() as HTMLElement;
    const listboxEl = getBodyListbox() as HTMLElement;
    expect(panelEl).not.toBeNull();
    expect(panelEl.parentElement).toBe(document.body);
    expect(panelEl.className).toContain('fixed');
    expect(panelEl.className).toContain('z-50');
    expect(listboxEl).not.toBeNull();
    expect(listboxEl.getAttribute('aria-multiselectable')).toBe('true');

    const options = getBodyOptions();
    expect(options).toHaveLength(SAMPLE_OPTIONS.length);

    options[0].click();
    fixture.detectChanges();

    expect(getBodyListbox()).not.toBeNull();
    expect(fixture.componentInstance.selected()).toEqual(['calc']);
    expect(triggerEl.textContent?.trim()).toBe('Cálculo I');
    expect(options[0].getAttribute('aria-selected')).toBe('true');

    options[1].click();
    fixture.detectChanges();

    expect(getBodyListbox()).not.toBeNull();
    expect(fixture.componentInstance.selected()).toEqual(['calc', 'alg']);
    expect(triggerEl.textContent?.trim()).toBe('Cálculo I, Algoritmos');

    options[3].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toEqual(['calc', 'alg', 'so']);
    expect(triggerEl.textContent?.trim()).toBe('3 selecionados');
    expect(triggerEl.querySelectorAll('button')).toHaveLength(0);
  });

  it('toggles option off on second click and clears all selections via clear button', async () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.componentInstance.selected.set(['calc', 'alg']);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    await flushOverlay(fixture);

    const options = getBodyOptions();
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

  it('filters options with internal search in portal and keeps dropdown open when interacting inside panel', async () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.componentInstance.emptyMessage.set(CUSTOM_EMPTY_MESSAGE);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    await flushOverlay(fixture);

    const searchInput = document.body.querySelector(
      `input[placeholder="${SEARCH_PLACEHOLDER}"]`,
    ) as HTMLInputElement;
    expect(searchInput).not.toBeNull();

    searchInput.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(getBodyListbox()).not.toBeNull();

    searchInput.value = 'redes';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    let options = getBodyOptions();
    expect(options).toHaveLength(1);
    expect(options[0].textContent).toContain('Redes de Computadores');

    searchInput.value = 'inexistente';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    options = getBodyOptions();
    expect(options).toHaveLength(0);
    expect(document.body.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      CUSTOM_EMPTY_MESSAGE,
    );
  });

  it.each([
    { term: UNACCENTED_LABEL_TERM, expected: SAMPLE_OPTIONS[0].label },
    { term: UNACCENTED_DESCRIPTION_TERM, expected: SAMPLE_OPTIONS[1].label },
  ])('ignores accents and case when searching for "$term"', async ({ term, expected }) => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('mnv-multi-select button[role="combobox"]').click();
    await flushOverlay(fixture);

    const searchInput = document.body.querySelector(
      `input[placeholder="${SEARCH_PLACEHOLDER}"]`,
    ) as HTMLInputElement;
    searchInput.value = term;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const options = getBodyOptions();
    expect(options).toHaveLength(1);
    expect(options[0].textContent).toContain(expected);
  });

  it('supports keyboard navigation with ArrowDown, ArrowUp, Home, End, Enter, Space, Escape and outside click', async () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const outsideButton = fixture.nativeElement.querySelector(
      '#outside-target',
    ) as HTMLButtonElement;
    const focusSpy = vi.spyOn(triggerEl, 'focus');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await flushOverlay(fixture);

    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');
    const options = getBodyOptions();
    expect(options[0].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['calc']);

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(options[1].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(options[4].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(options[0].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(options[3].getAttribute('data-active')).toBe('');

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['calc', 'so']);

    triggerEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
    expect(getBodyListbox()).toBeNull();
    expect(focusSpy).toHaveBeenCalledTimes(1);

    triggerEl.click();
    await flushOverlay(fixture);
    expect(triggerEl.getAttribute('aria-expanded')).toBe('true');

    outsideButton.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
    expect(getBodyListbox()).toBeNull();
  });

  it('handles disabled options, disabled component and loading state', async () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    triggerEl.click();
    await flushOverlay(fixture);

    const disabledOption = getBodyOptions()[2];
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
    expect(getBodyListbox()).toBeNull();
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
  });

  it('integrates with Reactive Forms inside mnv-form-field including validation, focus within portal and disable()', async () => {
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

    triggerEl.click();
    await flushOverlay(fixture);

    const panelEl = getBodyPanel() as HTMLElement;
    const firstOption = getBodyOptions()[0];
    triggerEl.dispatchEvent(
      new FocusEvent('focusout', { relatedTarget: firstOption, bubbles: true }),
    );
    fixture.detectChanges();
    expect(control.touched).toBe(false);
    expect(getBodyListbox()).not.toBeNull();

    const outsideEl = document.createElement('button');
    document.body.appendChild(outsideEl);
    try {
      panelEl.dispatchEvent(
        new FocusEvent('focusout', { relatedTarget: outsideEl, bubbles: true }),
      );
      fixture.detectChanges();
    } finally {
      outsideEl.remove();
    }

    expect(getBodyListbox()).toBeNull();
    expect(control.touched).toBe(true);
    expect(triggerEl.getAttribute('aria-invalid')).toBe('true');
    expect(triggerEl.className).toContain('border-destructive');
    expect(triggerEl.className).toContain('ring-1');
    expect(triggerEl.className).toContain('ring-inset');
    expect(triggerEl.className).toContain('ring-destructive');
    expect(triggerEl.className).toContain('focus-visible:focus-ring-destructive');
    expect(formFieldEl.querySelector('[role="alert"]')).not.toBeNull();
    expect(triggerEl.getAttribute('aria-describedby')).toContain(`${triggerEl.id}-error`);

    triggerEl.click();
    await flushOverlay(fixture);

    getBodyOptions()[0].click();
    fixture.detectChanges();

    expect(control.value).toEqual(['calc']);
    expect(triggerEl.getAttribute('aria-invalid')).toBeNull();
    expect(formFieldEl.querySelector('[role="alert"]')).toBeNull();

    control.disable();
    fixture.detectChanges();

    expect(triggerEl.disabled).toBe(true);
    expect(triggerEl.className).toContain('bg-disabled');
    expect(getBodyListbox()).toBeNull();
  });

  it('integrates with template-driven ngModel and compareWith', async () => {
    const ngModelFixture = TestBed.createComponent(NgModelMultiSelectHostComponent);
    ngModelFixture.detectChanges();
    await flushOverlay(ngModelFixture);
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
    await flushOverlay(compareFixture);
    await compareFixture.whenStable();
    compareFixture.detectChanges();

    const compareTrigger = compareFixture.nativeElement.querySelector(
      'button[role="combobox"]',
    ) as HTMLButtonElement;
    expect(compareTrigger.textContent?.trim()).toBe('Estruturas de Dados');

    compareTrigger.click();
    await flushOverlay(compareFixture);

    const options = getBodyOptions();
    expect(options[1].getAttribute('aria-selected')).toBe('true');

    options[2].click();
    compareFixture.detectChanges();

    expect(compareFixture.componentInstance.selected()).toEqual([
      { code: 'COMP202', title: 'Estruturas de Dados' },
      { code: 'COMP303', title: 'Compiladores' },
    ]);
    expect(compareTrigger.textContent?.trim()).toBe('Estruturas de Dados, Compiladores');
  });

  it('mounts panel in document.body with z-50, synchronizes width on open/resize, flips placement near viewport bottom and cleans up on destroy', async () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-multi-select') as HTMLElement;
    const triggerEl = hostEl.querySelector('button[role="combobox"]') as HTMLButtonElement;

    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(VIEWPORT_HEIGHT);
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(VIEWPORT_WIDTH);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(VIEWPORT_HEIGHT);
    const originalOffsetHeight = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'offsetHeight',
    );
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.hasAttribute('data-overlay')) {
        return PANEL_HEIGHT;
      }
      return originalOffsetHeight?.get ? originalOffsetHeight.get.call(this) : 0;
    });

    let triggerRect = {
      top: TOP_TRIGGER_TOP,
      bottom: TOP_TRIGGER_BOTTOM,
      left: 0,
      right: TRIGGER_WIDTH,
      width: TRIGGER_WIDTH,
      height: 40,
      x: 0,
      y: TOP_TRIGGER_TOP,
      toJSON: () => ({}),
    } as DOMRect;

    const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this === triggerEl) {
        return triggerRect;
      }
      if (this.hasAttribute('data-overlay')) {
        return {
          top: 0,
          bottom: PANEL_HEIGHT,
          left: 0,
          right: triggerRect.width,
          width: triggerRect.width,
          height: PANEL_HEIGHT,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return originalGetBoundingClientRect.call(this);
    });

    triggerEl.click();
    await flushOverlay(fixture);

    const panelEl = getBodyPanel() as HTMLElement;
    expect(panelEl).not.toBeNull();
    expect(panelEl.parentElement).toBe(document.body);
    expect(hostEl.contains(panelEl)).toBe(false);
    expect(panelEl.className).toContain('z-50');
    expect(panelEl.className).toContain('fixed');
    expect(panelEl.style.width).toBe(`${TRIGGER_WIDTH}px`);
    expect(panelEl.getAttribute('data-placement')).toBe('bottom');

    triggerRect = {
      top: BOTTOM_TRIGGER_TOP,
      bottom: BOTTOM_TRIGGER_BOTTOM,
      left: 0,
      right: RESIZED_TRIGGER_WIDTH,
      width: RESIZED_TRIGGER_WIDTH,
      height: 40,
      x: 0,
      y: BOTTOM_TRIGGER_TOP,
      toJSON: () => ({}),
    } as DOMRect;

    window.dispatchEvent(new Event('resize'));
    await flushOverlay(fixture);

    expect(panelEl.style.width).toBe(`${RESIZED_TRIGGER_WIDTH}px`);
    expect(panelEl.getAttribute('data-placement')).toBe('top');

    fixture.destroy();
    expect(getBodyPanel()).toBeNull();
    expect(getBodyListbox()).toBeNull();
  });

  it('is SSR-safe when PLATFORM_ID is server', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.detectChanges();

    const triggerEl = fixture.nativeElement.querySelector(
      'button[role="combobox"]',
    ) as HTMLButtonElement;
    triggerEl.click();
    fixture.detectChanges();

    expect(getBodyPanel()).toBeNull();
    expect(getBodyListbox()).toBeNull();
  });

  it.each([{ searchable: false }, { searchable: true }])(
    'closes the list on Tab and lets the focus follow from the trigger (searchable: $searchable)',
    async ({ searchable }) => {
      const fixture = TestBed.createComponent(MultiSelectHostComponent);
      fixture.componentInstance.searchable.set(searchable);
      fixture.detectChanges();

      const triggerEl = fixture.nativeElement.querySelector(
        'button[role="combobox"]',
      ) as HTMLButtonElement;
      triggerEl.focus();
      triggerEl.click();
      await flushOverlay(fixture);

      const focusedEl = document.activeElement as HTMLElement;
      expect(focusedEl).toBe(searchable ? getSearchInput() : triggerEl);

      const tabEvent = new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true,
      });
      focusedEl.dispatchEvent(tabEvent);
      fixture.detectChanges();

      expect(getBodyListbox()).toBeNull();
      expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
      expect(tabEvent.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(triggerEl);
    },
  );

  it('keeps the focus on the control when an option is pressed and lets the search receive it', async () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[role="combobox"]').click();
    await flushOverlay(fixture);

    const pressOption = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    getBodyOptions()[0].dispatchEvent(pressOption);
    expect(pressOption.defaultPrevented).toBe(true);

    const pressSearch = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    getSearchInput()?.dispatchEvent(pressSearch);
    expect(pressSearch.defaultPrevented).toBe(false);
  });

  it.each([
    { selected: [], summary: DEFAULT_PLACEHOLDER, tone: 'text-muted' },
    { selected: [UNKNOWN_VALUE], summary: '1 selecionado', tone: 'text-foreground' },
    { selected: ['calc', UNKNOWN_VALUE], summary: '2 selecionados', tone: 'text-foreground' },
    {
      selected: ['calc', 'alg', UNKNOWN_VALUE],
      summary: '3 selecionados',
      tone: 'text-foreground',
    },
  ])(
    'shows "$summary" for $selected, without the raw value of a missing option',
    ({ selected, summary, tone }) => {
      const fixture = TestBed.createComponent(MultiSelectHostComponent);
      fixture.componentInstance.selected.set(selected);
      fixture.detectChanges();

      const summaryEl = fixture.nativeElement.querySelector('button[role="combobox"] > span');
      expect(summaryEl.textContent.trim()).toBe(summary);
      expect(summaryEl.className).toContain(tone);
      expect(fixture.componentInstance.selected()).toEqual(selected);
    },
  );

  it('shows the count until the options of the current value are loaded', () => {
    const fixture = TestBed.createComponent(MultiSelectHostComponent);
    fixture.componentInstance.options.set([]);
    fixture.componentInstance.selected.set(['calc', 'alg']);
    fixture.detectChanges();

    const triggerEl = fixture.nativeElement.querySelector('button[role="combobox"]');
    expect(triggerEl.textContent.trim()).toBe('2 selecionados');

    fixture.componentInstance.options.set(SAMPLE_OPTIONS);
    fixture.detectChanges();

    expect(triggerEl.textContent.trim()).toBe('Cálculo I, Algoritmos');
    expect(fixture.componentInstance.selected()).toEqual(['calc', 'alg']);
  });

  it('listens to the page only while the list is open, without checking the parent when closed', async () => {
    const fixture = TestBed.createComponent(CheckCountingMultiSelectHostComponent);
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
    expect(getBodyListbox()).not.toBeNull();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await flushOverlay(fixture);
    expect(getBodyListbox()).toBeNull();
    expect(countChecksOnPageEvents()).toBe(0);
  });

  it('measures the trigger on resize only while the list is open', async () => {
    const fixture = TestBed.createComponent(CheckCountingMultiSelectHostComponent);
    await flushOverlay(fixture);
    const triggerEl = fixture.nativeElement.querySelector('button[role="combobox"]');

    triggerEl.click();
    await flushOverlay(fixture);
    const measureTrigger = vi.spyOn(triggerEl, 'getBoundingClientRect');
    window.dispatchEvent(new Event('resize'));
    expect(measureTrigger).toHaveBeenCalled();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await flushOverlay(fixture);
    expect(getBodyListbox()).toBeNull();
    measureTrigger.mockClear();
    window.dispatchEvent(new Event('resize'));
    expect(measureTrigger).not.toHaveBeenCalled();
  });

  it('updates a parent that reads control.touched when the list closes by a press outside', async () => {
    const fixture = TestBed.createComponent(TouchedMultiSelectHostComponent);
    await flushOverlay(fixture);
    fixture.nativeElement.querySelector('button[role="combobox"]').click();
    await flushOverlay(fixture);
    expect(fixture.nativeElement.textContent).not.toContain(TOUCHED_NOTICE);

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    TestBed.inject(ApplicationRef).tick();

    expect(fixture.nativeElement.textContent).toContain(TOUCHED_NOTICE);
  });
});
