import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvSliderComponent } from './slider.component';
import { MnvSliderDisplayFn } from './slider.shared';

const DEFAULT_MIN = 0;
const DEFAULT_MAX = 100;
const ARIA_LABEL = 'Volume do áudio';
const CUSTOM_MIN = 10;
const CUSTOM_MAX = 50;
const CUSTOM_STEP = 5;
const CUSTOM_VALUE = 20;
const VALUE_BELOW_MIN = 2;
const DISPLAY_VALUE = 40;
const PERCENT_SUFFIX = '%';
const CUSTOM_ID = 'slider-custom-id';
const CUSTOM_CLASS = 'max-w-md';
const LABELLED_BY_ID = 'slider-external-label';
const FIELD_LABEL = 'Carga horária semanal';
const FIELD_DESCRIPTION = 'Quantidade aproximada de horas dedicadas ao curso.';
const FORM_INITIAL_VALUE = 30;
const FORM_MIN_ALLOWED = 40;
const FORM_VALID_VALUE = 70;
const NG_MODEL_INITIAL_VALUE = 60;
const NG_MODEL_UPDATED_VALUE = 25;

const formatPercent: MnvSliderDisplayFn = (value) => `${value}${PERCENT_SUFFIX}`;

function visibleValueText(valueEl: HTMLElement): string | undefined {
  return valueEl.lastElementChild?.textContent?.trim();
}

function sizerTexts(valueEl: HTMLElement): (string | undefined)[] {
  return Array.from(valueEl.querySelectorAll('.invisible')).map((el) => el.textContent?.trim());
}
@Component({
  imports: [MnvSliderComponent],
  template: `
    <mnv-slider
      [id]="customId()"
      [value]="value()"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [disabled]="disabled()"
      [showValue]="showValue()"
      [displayWith]="displayWith()"
      [aria-label]="ariaLabel()"
      [class]="extraClass()"
      (valueChange)="onValueChange($event)"
    />
  `,
})
class SliderHostComponent {
  readonly customId = signal<string | undefined>(undefined);
  readonly value = signal<number | null | undefined>(undefined);
  readonly min = signal(DEFAULT_MIN);
  readonly max = signal(DEFAULT_MAX);
  readonly step = signal(1);
  readonly disabled = signal(false);
  readonly showValue = signal(false);
  readonly displayWith = signal<MnvSliderDisplayFn | undefined>(undefined);
  readonly ariaLabel = signal<string | undefined>(ARIA_LABEL);
  readonly extraClass = signal('');
  readonly valueEvents: number[] = [];

  onValueChange(value: number): void {
    this.valueEvents.push(value);
  }
}

@Component({
  imports: [MnvSliderComponent],
  template: `
    <span [id]="labelId">Volume</span>
    <mnv-slider [aria-labelledby]="labelId" />
  `,
})
class AriaLabelledBySliderHostComponent {
  readonly labelId = LABELLED_BY_ID;
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvSliderComponent],
  template: `
    <mnv-form-field [label]="fieldLabel" [description]="fieldDescription">
      <mnv-slider [formControl]="control" />
    </mnv-form-field>
  `,
})
class ReactiveFormFieldSliderHostComponent {
  readonly fieldLabel = FIELD_LABEL;
  readonly fieldDescription = FIELD_DESCRIPTION;
  readonly control = new FormControl(FORM_INITIAL_VALUE, {
    nonNullable: true,
    validators: [Validators.min(FORM_MIN_ALLOWED)],
  });
}

@Component({
  imports: [FormsModule, MnvSliderComponent],
  template: `<mnv-slider [aria-label]="ariaLabel" [(ngModel)]="hours" />`,
})
class NgModelSliderHostComponent {
  readonly ariaLabel = ARIA_LABEL;
  readonly hours = signal(NG_MODEL_INITIAL_VALUE);
}

function queryThumb(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement;
}

function queryRail(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('[ngpSliderTrack]')!.firstElementChild as HTMLElement;
}

function queryRange(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('[ngpSliderRange]') as HTMLElement;
}

function pressKey(fixture: ComponentFixture<unknown>, key: string): void {
  queryThumb(fixture).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  fixture.detectChanges();
}

describe('MnvSliderComponent', () => {
  it('renders defaults with an accessible thumb and token-based classes', () => {
    const fixture = TestBed.createComponent(SliderHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-slider') as HTMLElement;
    const thumbEl = queryThumb(fixture);
    const railEl = queryRail(fixture);
    const rangeEl = queryRange(fixture);

    expect(hostEl.hasAttribute('id')).toBe(false);
    expect(hostEl.hasAttribute('aria-label')).toBe(false);
    expect(hostEl.className).toContain('min-h-control-lg');
    expect(hostEl.className).toContain('w-full');

    expect(thumbEl.id).toMatch(/^mnv-slider-\d+$/);
    expect(thumbEl.getAttribute('aria-label')).toBe(ARIA_LABEL);
    expect(thumbEl.getAttribute('aria-valuemin')).toBe(String(DEFAULT_MIN));
    expect(thumbEl.getAttribute('aria-valuemax')).toBe(String(DEFAULT_MAX));
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(DEFAULT_MIN));
    expect(thumbEl.getAttribute('aria-orientation')).toBe('horizontal');
    expect(thumbEl.getAttribute('aria-valuetext')).toBeNull();
    expect(thumbEl.getAttribute('aria-disabled')).toBeNull();
    expect(thumbEl.getAttribute('tabindex')).toBe('0');
    expect(thumbEl.className).toContain('rounded-full');
    expect(thumbEl.className).toContain('bg-surface');
    expect(thumbEl.className).toContain('border-primary');
    expect(thumbEl.className).toContain('focus-visible:focus-ring');

    expect(railEl.className).toContain('bg-surface-muted');
    expect(railEl.className).toContain('border-default');
    expect(rangeEl.className).toContain('bg-primary');

    expect(hostEl.textContent?.trim()).toBe('');
  });

  it('applies min, max and step, clamps out-of-range values and responds to the keyboard', () => {
    const fixture = TestBed.createComponent(SliderHostComponent);
    const host = fixture.componentInstance;
    host.min.set(CUSTOM_MIN);
    host.max.set(CUSTOM_MAX);
    host.step.set(CUSTOM_STEP);
    host.value.set(CUSTOM_VALUE);
    fixture.detectChanges();

    const thumbEl = queryThumb(fixture);
    expect(thumbEl.getAttribute('aria-valuemin')).toBe(String(CUSTOM_MIN));
    expect(thumbEl.getAttribute('aria-valuemax')).toBe(String(CUSTOM_MAX));
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(CUSTOM_VALUE));

    pressKey(fixture, 'ArrowRight');
    expect(host.valueEvents).toEqual([CUSTOM_VALUE + CUSTOM_STEP]);
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(CUSTOM_VALUE + CUSTOM_STEP));

    pressKey(fixture, 'End');
    expect(host.valueEvents.at(-1)).toBe(CUSTOM_MAX);

    pressKey(fixture, 'Home');
    expect(host.valueEvents.at(-1)).toBe(CUSTOM_MIN);
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(CUSTOM_MIN));

    host.value.set(VALUE_BELOW_MIN);
    fixture.detectChanges();
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(CUSTOM_MIN));
  });

  it('shows the current value inline, reserves the widest formatted width and formats it with displayWith, including aria-valuetext', () => {
    const fixture = TestBed.createComponent(SliderHostComponent);
    const host = fixture.componentInstance;
    host.value.set(DISPLAY_VALUE);
    host.showValue.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-slider') as HTMLElement;
    const valueEl = hostEl.lastElementChild as HTMLElement;
    const thumbEl = queryThumb(fixture);

    expect(valueEl.getAttribute('aria-hidden')).toBe('true');
    expect(visibleValueText(valueEl)).toBe(String(DISPLAY_VALUE));
    expect(valueEl.className).toContain('text-foreground');
    expect(sizerTexts(valueEl)).toEqual([String(DEFAULT_MIN), String(DEFAULT_MAX)]);
    expect(thumbEl.getAttribute('aria-valuetext')).toBeNull();

    host.displayWith.set(formatPercent);
    fixture.detectChanges();

    expect(visibleValueText(valueEl)).toBe(formatPercent(DISPLAY_VALUE));
    expect(sizerTexts(valueEl)).toEqual([formatPercent(DEFAULT_MIN), formatPercent(DEFAULT_MAX)]);
    expect(thumbEl.getAttribute('aria-valuetext')).toBe(formatPercent(DISPLAY_VALUE));

    pressKey(fixture, 'ArrowRight');
    expect(visibleValueText(valueEl)).toBe(formatPercent(DISPLAY_VALUE + 1));
    expect(sizerTexts(valueEl)).toEqual([formatPercent(DEFAULT_MIN), formatPercent(DEFAULT_MAX)]);
    expect(thumbEl.getAttribute('aria-valuetext')).toBe(formatPercent(DISPLAY_VALUE + 1));
  });

  it('applies neutral disabled tokens and blocks keyboard interaction', () => {
    const fixture = TestBed.createComponent(SliderHostComponent);
    const host = fixture.componentInstance;
    host.value.set(DISPLAY_VALUE);
    host.showValue.set(true);
    host.disabled.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-slider') as HTMLElement;
    const thumbEl = queryThumb(fixture);
    const valueEl = hostEl.lastElementChild as HTMLElement;

    expect(hostEl.hasAttribute('data-disabled')).toBe(true);
    expect(thumbEl.getAttribute('aria-disabled')).toBe('true');
    expect(thumbEl.getAttribute('tabindex')).toBe('-1');
    expect(thumbEl.className).toContain('border-disabled');
    expect(thumbEl.className).toContain('cursor-not-allowed');
    expect(thumbEl.className).not.toContain('border-primary');
    expect(queryRail(fixture).className).toContain('bg-disabled');
    expect(queryRail(fixture).className).toContain('border-disabled');
    expect(queryRange(fixture).className).toContain('text-disabled');
    expect(queryRange(fixture).className).not.toContain('bg-primary');
    expect(valueEl.className).toContain('text-disabled');

    pressKey(fixture, 'ArrowRight');
    expect(host.valueEvents).toEqual([]);
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(DISPLAY_VALUE));
  });

  it('supports custom id, class and aria-labelledby', () => {
    const fixture = TestBed.createComponent(SliderHostComponent);
    fixture.componentInstance.customId.set(CUSTOM_ID);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-slider') as HTMLElement;
    expect(queryThumb(fixture).id).toBe(CUSTOM_ID);
    expect(hostEl.className).toContain(CUSTOM_CLASS);

    const labelledByFixture = TestBed.createComponent(AriaLabelledBySliderHostComponent);
    labelledByFixture.detectChanges();
    expect(queryThumb(labelledByFixture).getAttribute('aria-labelledby')).toBe(LABELLED_BY_ID);
  });

  it('integrates with Reactive Forms and mnv-form-field including validation errors', () => {
    const fixture = TestBed.createComponent(ReactiveFormFieldSliderHostComponent);
    fixture.detectChanges();

    const sliderDebugEl = fixture.debugElement.query(By.directive(MnvSliderComponent));
    const sliderInstance = sliderDebugEl.injector.get(MnvSliderComponent);
    const providedControl = sliderDebugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const thumbEl = queryThumb(fixture);
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const control = fixture.componentInstance.control;

    expect(providedControl).toBe(sliderInstance);
    expect(labelEl.getAttribute('for')).toBe(thumbEl.id);
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(FORM_INITIAL_VALUE));
    expect(thumbEl.getAttribute('aria-describedby')).toBe(`${thumbEl.id}-description`);
    expect(thumbEl.getAttribute('aria-invalid')).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    control.markAsTouched();
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(`O valor mínimo é ${FORM_MIN_ALLOWED}.`);
    expect(thumbEl.getAttribute('aria-invalid')).toBe('true');
    expect(thumbEl.getAttribute('aria-describedby')).toBe(
      `${thumbEl.id}-description ${thumbEl.id}-error`,
    );
    expect(thumbEl.className).toContain('border-destructive');
    expect(thumbEl.className).toContain('focus-visible:focus-ring-destructive');
    expect(queryRail(fixture).className).toContain('border-destructive');

    pressKey(fixture, 'ArrowRight');
    expect(control.value).toBe(FORM_INITIAL_VALUE + 1);
    expect(control.dirty).toBe(true);

    control.setValue(FORM_VALID_VALUE);
    fixture.detectChanges();
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(FORM_VALID_VALUE));
    expect(thumbEl.getAttribute('aria-invalid')).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    control.disable();
    fixture.detectChanges();
    expect(thumbEl.getAttribute('aria-disabled')).toBe('true');
    expect(thumbEl.getAttribute('tabindex')).toBe('-1');
    expect(queryRail(fixture).className).toContain('bg-disabled');

    pressKey(fixture, 'ArrowRight');
    expect(control.value).toBe(FORM_VALID_VALUE);

    control.enable();
    fixture.detectChanges();
    expect(thumbEl.getAttribute('aria-disabled')).toBeNull();
    expect(queryRail(fixture).className).not.toContain('bg-disabled');
  });

  it('integrates with template-driven ngModel two-way binding', async () => {
    const fixture = TestBed.createComponent(NgModelSliderHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const thumbEl = queryThumb(fixture);
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(NG_MODEL_INITIAL_VALUE));

    pressKey(fixture, 'ArrowLeft');
    expect(fixture.componentInstance.hours()).toBe(NG_MODEL_INITIAL_VALUE - 1);

    fixture.componentInstance.hours.set(NG_MODEL_UPDATED_VALUE);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(thumbEl.getAttribute('aria-valuenow')).toBe(String(NG_MODEL_UPDATED_VALUE));
  });
});
