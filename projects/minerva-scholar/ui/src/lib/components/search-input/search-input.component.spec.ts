import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvInputSize } from '../input/input.directive';
import { MnvSearchInputComponent } from './search-input.component';

const DEFAULT_PLACEHOLDER = 'Buscar...';
const CUSTOM_PLACEHOLDER = 'Pesquisar disciplinas...';
const CUSTOM_ID = 'busca-disciplinas';
const STANDALONE_ARIA_LABEL = 'Buscar no catálogo';
const CLEAR_BUTTON_LABEL = 'Limpar busca';
const SEARCH_QUERY = 'Algoritmos';
const SECOND_QUERY = 'Estruturas de Dados';
const DEBOUNCE_DELAY_MS = 300;
const CUSTOM_CLASS = 'w-64';
const FORM_FIELD_LABEL = 'Buscar disciplina';
const FORM_FIELD_DESCRIPTION = 'Informe nome ou código da disciplina.';
const INITIAL_NG_MODEL_VALUE = 'Cálculo I';
const MIN_LENGTH = 3;

@Component({
  imports: [MnvSearchInputComponent],
  template: `
    <mnv-search-input
      [(value)]="query"
      [id]="customId()"
      [size]="size()"
      [placeholder]="placeholder()"
      [disabled]="disabled()"
      [required]="required()"
      [loading]="loading()"
      [clearable]="clearable()"
      [debounceMs]="debounceMs()"
      [aria-label]="ariaLabel()"
      [class]="extraClass()"
      (searchChange)="onSearchChange($event)"
      (cleared)="onCleared()"
    />
  `,
})
class SearchInputHostComponent {
  readonly query = signal('');
  readonly customId = signal<string | undefined>(undefined);
  readonly size = signal<MnvInputSize>('lg');
  readonly placeholder = signal(DEFAULT_PLACEHOLDER);
  readonly disabled = signal(false);
  readonly required = signal(false);
  readonly loading = signal(false);
  readonly clearable = signal(true);
  readonly debounceMs = signal(0);
  readonly ariaLabel = signal<string | undefined>(STANDALONE_ARIA_LABEL);
  readonly extraClass = signal('');

  readonly searchEvents: string[] = [];
  clearCount = 0;

  onSearchChange(value: string): void {
    this.searchEvents.push(value);
  }

  onCleared(): void {
    this.clearCount += 1;
  }
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvSearchInputComponent],
  template: `
    <mnv-form-field [label]="label" [description]="description">
      <mnv-search-input [formControl]="control" [placeholder]="placeholder" />
    </mnv-form-field>
  `,
})
class ReactiveSearchFormFieldHostComponent {
  readonly label = FORM_FIELD_LABEL;
  readonly description = FORM_FIELD_DESCRIPTION;
  readonly placeholder = CUSTOM_PLACEHOLDER;
  readonly control = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
}

@Component({
  imports: [FormsModule, MnvSearchInputComponent],
  template: `
    <mnv-search-input
      name="query"
      [(ngModel)]="query"
      required
      minlength="3"
      [aria-label]="ariaLabel"
    />
  `,
})
class NgModelSearchInputHostComponent {
  readonly ariaLabel = STANDALONE_ARIA_LABEL;
  readonly query = signal(INITIAL_NG_MODEL_VALUE);
}

describe('MnvSearchInputComponent', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders defaults with magnifying glass icon, lg control height, placeholder and unique id', () => {
    const fixture = TestBed.createComponent(SearchInputHostComponent);
    fixture.detectChanges();

    const debugEl = fixture.debugElement.query(By.directive(MnvSearchInputComponent));
    const component = debugEl.componentInstance as MnvSearchInputComponent;
    const providedControl = debugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const hostEl = debugEl.nativeElement as HTMLElement;
    const inputEl = hostEl.querySelector('input[type="search"]') as HTMLInputElement;
    const iconEl = hostEl.querySelector('mnv-icon i') as HTMLElement;
    const clearButton = hostEl.querySelector('button');

    expect(providedControl).toBe(component);
    expect(hostEl.hasAttribute('id')).toBe(false);
    expect(hostEl.hasAttribute('aria-label')).toBe(false);
    expect(hostEl.getAttribute('data-empty')).toBe('');

    expect(inputEl).not.toBeNull();
    expect(inputEl.id).toMatch(/^mnv-search-input-\d+$/);
    expect(inputEl.getAttribute('aria-label')).toBe(STANDALONE_ARIA_LABEL);
    expect(inputEl.placeholder).toBe(DEFAULT_PLACEHOLDER);
    expect(inputEl.className).toContain('h-control-lg');
    expect(inputEl.className).toContain('pl-9');
    expect(inputEl.className).toContain('border-default');
    expect(inputEl.className).toContain('focus-visible:focus-ring');
    expect(inputEl.className).not.toContain('pr-9');

    expect(iconEl).not.toBeNull();
    expect(iconEl.className).toContain('ph-magnifying-glass');
    expect(clearButton).toBeNull();
  });

  it('supports sm, md, lg sizes, custom id, placeholder and extra host classes', () => {
    const fixture = TestBed.createComponent(SearchInputHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-search-input') as HTMLElement;
    const inputEl = hostEl.querySelector('input') as HTMLInputElement;

    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.customId.set(CUSTOM_ID);
    fixture.componentInstance.placeholder.set(CUSTOM_PLACEHOLDER);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    expect(inputEl.id).toBe(CUSTOM_ID);
    expect(inputEl.placeholder).toBe(CUSTOM_PLACEHOLDER);
    expect(inputEl.className).toContain('h-control-sm');
    expect(hostEl.className).toContain(CUSTOM_CLASS);

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();

    expect(inputEl.className).toContain('h-control-md');
  });

  it('updates two-way value on typing, shows clear button, clears on click and restores focus', () => {
    const fixture = TestBed.createComponent(SearchInputHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-search-input') as HTMLElement;
    const inputEl = hostEl.querySelector('input') as HTMLInputElement;
    const focusSpy = vi.spyOn(inputEl, 'focus');

    inputEl.value = SEARCH_QUERY;
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.query()).toBe(SEARCH_QUERY);
    expect(fixture.componentInstance.searchEvents).toEqual([SEARCH_QUERY]);
    expect(hostEl.getAttribute('data-empty')).toBeNull();
    expect(inputEl.className).toContain('pr-9');

    const clearButton = hostEl.querySelector(
      `button[aria-label="${CLEAR_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    expect(clearButton).not.toBeNull();
    expect(clearButton.querySelector('mnv-icon i')?.className).toContain('ph-x');

    clearButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.query()).toBe('');
    expect(inputEl.value).toBe('');
    expect(fixture.componentInstance.clearCount).toBe(1);
    expect(fixture.componentInstance.searchEvents).toEqual([SEARCH_QUERY, '']);
    expect(focusSpy).toHaveBeenCalledTimes(1);
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
  });

  it('clears value on Escape when clearable is true and preserves value when clearable is false', () => {
    const fixture = TestBed.createComponent(SearchInputHostComponent);
    fixture.componentInstance.query.set(SEARCH_QUERY);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-search-input') as HTMLElement;
    const inputEl = hostEl.querySelector('input') as HTMLInputElement;

    inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.query()).toBe('');
    expect(fixture.componentInstance.clearCount).toBe(1);
    expect(fixture.componentInstance.searchEvents).toEqual(['']);

    fixture.componentInstance.clearable.set(false);
    fixture.componentInstance.query.set(SEARCH_QUERY);
    fixture.detectChanges();

    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();

    inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.query()).toBe(SEARCH_QUERY);
    expect(fixture.componentInstance.clearCount).toBe(1);
  });

  it('debounces searchChange emissions when debounceMs is greater than zero', () => {
    vi.useFakeTimers();

    const fixture = TestBed.createComponent(SearchInputHostComponent);
    fixture.componentInstance.debounceMs.set(DEBOUNCE_DELAY_MS);
    fixture.detectChanges();

    const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    inputEl.value = SEARCH_QUERY;
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.query()).toBe(SEARCH_QUERY);
    expect(fixture.componentInstance.searchEvents).toEqual([]);

    vi.advanceTimersByTime(DEBOUNCE_DELAY_MS - 50);
    inputEl.value = SECOND_QUERY;
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.searchEvents).toEqual([]);

    vi.advanceTimersByTime(DEBOUNCE_DELAY_MS - 1);
    expect(fixture.componentInstance.searchEvents).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(fixture.componentInstance.searchEvents).toEqual([SECOND_QUERY]);

    fixture.destroy();
  });

  it('renders spinner and sets aria-busy when loading is true', () => {
    const fixture = TestBed.createComponent(SearchInputHostComponent);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-search-input') as HTMLElement;
    const inputEl = hostEl.querySelector('input') as HTMLInputElement;
    const spinnerEl = hostEl.querySelector('svg.animate-spin');

    expect(hostEl.getAttribute('data-loading')).toBe('');
    expect(inputEl.getAttribute('aria-busy')).toBe('true');
    expect(spinnerEl).not.toBeNull();
    expect(hostEl.querySelector('i.ph-magnifying-glass')).toBeNull();
  });

  it('applies neutral disabled styling, blocks input and hides clear button when disabled', () => {
    const fixture = TestBed.createComponent(SearchInputHostComponent);
    fixture.componentInstance.query.set(SEARCH_QUERY);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-search-input') as HTMLElement;
    const inputEl = hostEl.querySelector('input') as HTMLInputElement;

    expect(hostEl.getAttribute('data-disabled')).toBe('');
    expect(inputEl.disabled).toBe(true);
    expect(inputEl.getAttribute('data-disabled')).toBe('');
    expect(inputEl.className).toContain('bg-disabled');
    expect(inputEl.className).toContain('text-disabled');
    expect(inputEl.className).toContain('border-disabled');
    expect(inputEl.className).toContain('cursor-not-allowed');
    expect(hostEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();

    inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.query()).toBe(SEARCH_QUERY);
    expect(fixture.componentInstance.clearCount).toBe(0);
  });

  it('integrates with Reactive Forms inside mnv-form-field including validation and disable()', () => {
    const fixture = TestBed.createComponent(ReactiveSearchFormFieldHostComponent);
    fixture.detectChanges();

    const formFieldEl = fixture.nativeElement.querySelector('mnv-form-field') as HTMLElement;
    const labelEl = formFieldEl.querySelector('label') as HTMLLabelElement;
    const inputEl = formFieldEl.querySelector('input[type="search"]') as HTMLInputElement;
    const control = fixture.componentInstance.control;

    expect(labelEl.getAttribute('for')).toBe(inputEl.id);
    expect(labelEl.textContent).toContain('*');
    expect(inputEl.required).toBe(true);
    expect(inputEl.getAttribute('aria-describedby')).toBe(`${inputEl.id}-description`);
    expect(inputEl.getAttribute('aria-invalid')).toBeNull();
    expect(formFieldEl.querySelector('[role="alert"]')).toBeNull();

    control.markAsTouched();
    fixture.detectChanges();

    const errorEl = formFieldEl.querySelector('[role="alert"]') as HTMLElement;
    expect(inputEl.getAttribute('aria-invalid')).toBe('true');
    expect(inputEl.className).toContain('border-destructive');
    expect(inputEl.className).toContain('ring-1');
    expect(inputEl.className).toContain('ring-inset');
    expect(inputEl.className).toContain('ring-destructive');
    expect(inputEl.className).toContain('focus-visible:focus-ring-destructive');
    expect(errorEl).not.toBeNull();
    expect(inputEl.getAttribute('aria-describedby')).toContain(`${inputEl.id}-error`);

    inputEl.value = SEARCH_QUERY;
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(control.value).toBe(SEARCH_QUERY);
    expect(inputEl.getAttribute('aria-invalid')).toBeNull();
    expect(formFieldEl.querySelector('[role="alert"]')).toBeNull();

    control.disable();
    fixture.detectChanges();

    expect(inputEl.disabled).toBe(true);
    expect(inputEl.className).toContain('bg-disabled');
    expect(formFieldEl.querySelector(`button[aria-label="${CLEAR_BUTTON_LABEL}"]`)).toBeNull();
  });

  it('integrates with template-driven ngModel and native validation attributes', async () => {
    const fixture = TestBed.createComponent(NgModelSearchInputHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const debugEl = fixture.debugElement.query(By.directive(MnvSearchInputComponent));
    const component = debugEl.componentInstance as MnvSearchInputComponent;
    const inputEl = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;

    expect(inputEl.value).toBe(INITIAL_NG_MODEL_VALUE);
    expect(component.isRequired()).toBe(true);
    expect(component.isInvalid()).toBe(false);

    inputEl.value = 'AB';
    inputEl.dispatchEvent(new Event('input'));
    inputEl.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(fixture.componentInstance.query()).toBe('AB');
    expect(fixture.componentInstance.query().length).toBeLessThan(MIN_LENGTH);
    expect(component.isInvalid()).toBe(true);
    expect(component.errors()).toHaveProperty('minlength');
    expect(inputEl.getAttribute('aria-invalid')).toBe('true');

    const clearButton = fixture.nativeElement.querySelector(
      `button[aria-label="${CLEAR_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    clearButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.query()).toBe('');
    expect(component.errors()).toHaveProperty('required');
  });
});
