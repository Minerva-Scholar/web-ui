import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvRangeSliderComponent, MnvRangeSliderValue } from './range-slider.component';
import { MnvSliderDisplayFn } from './slider.shared';

const DEFAULT_MIN = 0;
const DEFAULT_MAX = 100;
const ARIA_LABEL = 'Faixa de preço';
const LOW_THUMB_LABEL = 'valor mínimo';
const HIGH_THUMB_LABEL = 'valor máximo';
const CUSTOM_MIN = 10;
const CUSTOM_MAX = 90;
const CUSTOM_STEP = 10;
const CUSTOM_VALUE: MnvRangeSliderValue = [30, 60];
const COLLAPSED_VALUE: MnvRangeSliderValue = [50, 50];
const REVERSED_VALUE: MnvRangeSliderValue = [70, 20];
const OUT_OF_RANGE_VALUE: MnvRangeSliderValue = [-20, 200];
const YEAR_MIN = 1990;
const YEAR_MAX = 2030;
const YEAR_VALUE: MnvRangeSliderValue = [2000, 2010];
const YEAR_PREFIX = 'Ano ';
const RANGE_SEPARATOR = ' – ';
const CUSTOM_ID = 'range-slider-custom-id';
const CUSTOM_CLASS = 'max-w-md';
const LABELLED_BY_ID = 'range-slider-external-label';
const FIELD_LABEL = 'Período de publicação';
const FIELD_DESCRIPTION = 'Filtra artigos pelo ano de publicação.';
const REQUIRED_MESSAGE = 'Campo obrigatório.';
const NG_MODEL_INITIAL_VALUE: MnvRangeSliderValue = [20, 80];
const NG_MODEL_UPDATED_VALUE: MnvRangeSliderValue = [40, 45];

const formatYear: MnvSliderDisplayFn = (value) => `${YEAR_PREFIX}${value}`;

function visibleValueText(valueEl: HTMLElement): string | undefined {
  return valueEl.lastElementChild?.textContent?.trim();
}

function sizerTexts(valueEl: HTMLElement): (string | undefined)[] {
  return Array.from(valueEl.querySelectorAll('.invisible')).map((el) => el.textContent?.trim());
}
@Component({
  imports: [MnvRangeSliderComponent],
  template: `
    <mnv-range-slider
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
class RangeSliderHostComponent {
  readonly customId = signal<string | undefined>(undefined);
  readonly value = signal<MnvRangeSliderValue | null | undefined>(undefined);
  readonly min = signal(DEFAULT_MIN);
  readonly max = signal(DEFAULT_MAX);
  readonly step = signal(1);
  readonly disabled = signal(false);
  readonly showValue = signal(false);
  readonly displayWith = signal<MnvSliderDisplayFn | undefined>(undefined);
  readonly ariaLabel = signal<string | undefined>(ARIA_LABEL);
  readonly extraClass = signal('');
  readonly valueEvents: MnvRangeSliderValue[] = [];

  onValueChange(value: MnvRangeSliderValue): void {
    this.valueEvents.push(value);
  }
}

@Component({
  imports: [MnvRangeSliderComponent],
  template: `
    <span [id]="labelId">Faixa etária</span>
    <mnv-range-slider [aria-labelledby]="labelId" />
  `,
})
class AriaLabelledByRangeSliderHostComponent {
  readonly labelId = LABELLED_BY_ID;
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvRangeSliderComponent],
  template: `
    <mnv-form-field [label]="fieldLabel" [description]="fieldDescription">
      <mnv-range-slider [formControl]="control" [min]="yearMin" [max]="yearMax" />
    </mnv-form-field>
  `,
})
class ReactiveFormFieldRangeSliderHostComponent {
  readonly fieldLabel = FIELD_LABEL;
  readonly fieldDescription = FIELD_DESCRIPTION;
  readonly yearMin = YEAR_MIN;
  readonly yearMax = YEAR_MAX;
  readonly control = new FormControl<MnvRangeSliderValue | null>(null, Validators.required);
}

@Component({
  imports: [FormsModule, MnvRangeSliderComponent],
  template: `<mnv-range-slider [aria-label]="ariaLabel" [(ngModel)]="range" />`,
})
class NgModelRangeSliderHostComponent {
  readonly ariaLabel = ARIA_LABEL;
  readonly range = signal<MnvRangeSliderValue>(NG_MODEL_INITIAL_VALUE);
}

function queryThumbs(fixture: ComponentFixture<unknown>): [HTMLElement, HTMLElement] {
  const thumbs = fixture.nativeElement.querySelectorAll('[role="slider"]');
  return [thumbs[0] as HTMLElement, thumbs[1] as HTMLElement];
}

function queryRail(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('[ngpRangeSliderTrack]')!
    .firstElementChild as HTMLElement;
}

function queryRange(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('[ngpRangeSliderRange]') as HTMLElement;
}

function queryValueText(fixture: ComponentFixture<unknown>): HTMLElement | null {
  return fixture.nativeElement.querySelector('mnv-range-slider > [aria-hidden="true"]');
}

function pressKey(fixture: ComponentFixture<unknown>, thumb: HTMLElement, key: string): void {
  thumb.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  fixture.detectChanges();
}

function valueNow(thumb: HTMLElement): string | null {
  return thumb.getAttribute('aria-valuenow');
}

describe('MnvRangeSliderComponent', () => {
  it('renders a labelled group with two accessible thumbs spanning min to max by default', () => {
    const fixture = TestBed.createComponent(RangeSliderHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-range-slider') as HTMLElement;
    const [lowThumb, highThumb] = queryThumbs(fixture);
    const lowLabelEl = hostEl.querySelector(`#${hostEl.id}-low-label`) as HTMLElement;
    const highLabelEl = hostEl.querySelector(`#${hostEl.id}-high-label`) as HTMLElement;

    expect(hostEl.getAttribute('role')).toBe('group');
    expect(hostEl.id).toMatch(/^mnv-range-slider-\d+$/);
    expect(hostEl.getAttribute('aria-label')).toBe(ARIA_LABEL);
    expect(hostEl.className).toContain('min-h-control-lg');

    expect(valueNow(lowThumb)).toBe(String(DEFAULT_MIN));
    expect(valueNow(highThumb)).toBe(String(DEFAULT_MAX));
    expect(lowThumb.getAttribute('aria-valuemin')).toBe(String(DEFAULT_MIN));
    expect(highThumb.getAttribute('aria-valuemax')).toBe(String(DEFAULT_MAX));
    expect(lowThumb.getAttribute('tabindex')).toBe('0');
    expect(highThumb.getAttribute('tabindex')).toBe('0');
    expect(lowThumb.getAttribute('aria-labelledby')).toBe(`${hostEl.id} ${lowLabelEl.id}`);
    expect(highThumb.getAttribute('aria-labelledby')).toBe(`${hostEl.id} ${highLabelEl.id}`);
    expect(lowThumb.getAttribute('aria-valuetext')).toBeNull();
    expect(lowLabelEl.hidden).toBe(true);
    expect(lowLabelEl.textContent?.trim()).toBe(LOW_THUMB_LABEL);
    expect(highLabelEl.textContent?.trim()).toBe(HIGH_THUMB_LABEL);

    expect(lowThumb.className).toContain('bg-surface');
    expect(lowThumb.className).toContain('border-primary');
    expect(lowThumb.className).toContain('focus-visible:focus-ring');
    expect(queryRail(fixture).className).toContain('bg-surface-muted');
    expect(queryRange(fixture).className).toContain('bg-primary');
    expect(queryValueText(fixture)).toBeNull();
  });

  it('applies min, max and step, normalizes values and keeps thumbs from crossing', () => {
    const fixture = TestBed.createComponent(RangeSliderHostComponent);
    const host = fixture.componentInstance;
    host.min.set(CUSTOM_MIN);
    host.max.set(CUSTOM_MAX);
    host.step.set(CUSTOM_STEP);
    host.value.set(CUSTOM_VALUE);
    fixture.detectChanges();

    const [lowThumb, highThumb] = queryThumbs(fixture);
    expect(lowThumb.getAttribute('aria-valuemin')).toBe(String(CUSTOM_MIN));
    expect(highThumb.getAttribute('aria-valuemax')).toBe(String(CUSTOM_MAX));
    expect(valueNow(lowThumb)).toBe(String(CUSTOM_VALUE[0]));
    expect(valueNow(highThumb)).toBe(String(CUSTOM_VALUE[1]));

    pressKey(fixture, lowThumb, 'ArrowRight');
    expect(host.valueEvents).toEqual([[CUSTOM_VALUE[0] + CUSTOM_STEP, CUSTOM_VALUE[1]]]);

    pressKey(fixture, highThumb, 'End');
    expect(host.valueEvents.at(-1)).toEqual([CUSTOM_VALUE[0] + CUSTOM_STEP, CUSTOM_MAX]);

    pressKey(fixture, lowThumb, 'Home');
    expect(host.valueEvents.at(-1)).toEqual([CUSTOM_MIN, CUSTOM_MAX]);
    expect(valueNow(lowThumb)).toBe(String(CUSTOM_MIN));

    host.value.set(COLLAPSED_VALUE);
    fixture.detectChanges();
    const emittedBefore = host.valueEvents.length;
    pressKey(fixture, lowThumb, 'ArrowRight');
    expect(host.valueEvents.length).toBe(emittedBefore);
    expect(valueNow(lowThumb)).toBe(String(COLLAPSED_VALUE[0]));

    host.value.set(REVERSED_VALUE);
    fixture.detectChanges();
    expect(valueNow(lowThumb)).toBe(String(REVERSED_VALUE[1]));
    expect(valueNow(highThumb)).toBe(String(REVERSED_VALUE[0]));

    host.value.set(OUT_OF_RANGE_VALUE);
    fixture.detectChanges();
    expect(valueNow(lowThumb)).toBe(String(CUSTOM_MIN));
    expect(valueNow(highThumb)).toBe(String(CUSTOM_MAX));
  });

  it('shows both values inline, reserves the widest formatted width and formats them with displayWith, including aria-valuetext', () => {
    const fixture = TestBed.createComponent(RangeSliderHostComponent);
    const host = fixture.componentInstance;
    host.min.set(YEAR_MIN);
    host.max.set(YEAR_MAX);
    host.value.set(YEAR_VALUE);
    host.showValue.set(true);
    fixture.detectChanges();

    const [lowThumb, highThumb] = queryThumbs(fixture);
    const valueEl = queryValueText(fixture) as HTMLElement;

    expect(visibleValueText(valueEl)).toBe(`${YEAR_VALUE[0]}${RANGE_SEPARATOR}${YEAR_VALUE[1]}`);
    expect(sizerTexts(valueEl)).toEqual([
      `${YEAR_MIN}${RANGE_SEPARATOR}${YEAR_MIN}`,
      `${YEAR_MAX}${RANGE_SEPARATOR}${YEAR_MAX}`,
    ]);
    expect(valueEl.className).toContain('text-foreground');

    host.displayWith.set(formatYear);
    fixture.detectChanges();

    expect(visibleValueText(valueEl)).toBe(
      `${formatYear(YEAR_VALUE[0])}${RANGE_SEPARATOR}${formatYear(YEAR_VALUE[1])}`,
    );
    expect(sizerTexts(valueEl)).toEqual([
      `${formatYear(YEAR_MIN)}${RANGE_SEPARATOR}${formatYear(YEAR_MIN)}`,
      `${formatYear(YEAR_MAX)}${RANGE_SEPARATOR}${formatYear(YEAR_MAX)}`,
    ]);
    expect(lowThumb.getAttribute('aria-valuetext')).toBe(formatYear(YEAR_VALUE[0]));
    expect(highThumb.getAttribute('aria-valuetext')).toBe(formatYear(YEAR_VALUE[1]));

    pressKey(fixture, highThumb, 'ArrowLeft');
    expect(highThumb.getAttribute('aria-valuetext')).toBe(formatYear(YEAR_VALUE[1] - 1));
  });

  it('applies neutral disabled tokens and blocks keyboard interaction on both thumbs', () => {
    const fixture = TestBed.createComponent(RangeSliderHostComponent);
    const host = fixture.componentInstance;
    host.value.set(CUSTOM_VALUE);
    host.showValue.set(true);
    host.disabled.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-range-slider') as HTMLElement;
    const [lowThumb, highThumb] = queryThumbs(fixture);

    expect(hostEl.getAttribute('aria-disabled')).toBe('true');
    expect(hostEl.hasAttribute('data-disabled')).toBe(true);
    for (const thumb of [lowThumb, highThumb]) {
      expect(thumb.getAttribute('aria-disabled')).toBe('true');
      expect(thumb.getAttribute('tabindex')).toBe('-1');
      expect(thumb.className).toContain('border-disabled');
      expect(thumb.className).not.toContain('border-primary');
    }
    expect(queryRail(fixture).className).toContain('bg-disabled');
    expect(queryRange(fixture).className).toContain('text-disabled');
    expect(queryRange(fixture).className).not.toContain('bg-primary');
    expect(queryValueText(fixture)?.className).toContain('text-disabled');

    pressKey(fixture, lowThumb, 'ArrowRight');
    pressKey(fixture, highThumb, 'ArrowLeft');
    expect(host.valueEvents).toEqual([]);
  });

  it('supports custom id, class and aria-labelledby', () => {
    const fixture = TestBed.createComponent(RangeSliderHostComponent);
    fixture.componentInstance.customId.set(CUSTOM_ID);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-range-slider') as HTMLElement;
    expect(hostEl.id).toBe(CUSTOM_ID);
    expect(hostEl.className).toContain(CUSTOM_CLASS);

    const labelledByFixture = TestBed.createComponent(AriaLabelledByRangeSliderHostComponent);
    labelledByFixture.detectChanges();
    const labelledHost = labelledByFixture.nativeElement.querySelector(
      'mnv-range-slider',
    ) as HTMLElement;
    const [lowThumb, highThumb] = queryThumbs(labelledByFixture);

    expect(labelledHost.getAttribute('aria-labelledby')).toBe(LABELLED_BY_ID);
    expect(lowThumb.getAttribute('aria-labelledby')).toBe(
      `${LABELLED_BY_ID} ${labelledHost.id}-low-label`,
    );
    expect(highThumb.getAttribute('aria-labelledby')).toBe(
      `${LABELLED_BY_ID} ${labelledHost.id}-high-label`,
    );
  });

  it('integrates with Reactive Forms and mnv-form-field including validation errors', () => {
    const fixture = TestBed.createComponent(ReactiveFormFieldRangeSliderHostComponent);
    fixture.detectChanges();

    const sliderDebugEl = fixture.debugElement.query(By.directive(MnvRangeSliderComponent));
    const sliderInstance = sliderDebugEl.injector.get(MnvRangeSliderComponent);
    const providedControl = sliderDebugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const hostEl = fixture.nativeElement.querySelector('mnv-range-slider') as HTMLElement;
    const [lowThumb, highThumb] = queryThumbs(fixture);
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const control = fixture.componentInstance.control;

    expect(providedControl).toBe(sliderInstance);
    expect(labelEl.getAttribute('for')).toBe(hostEl.id);
    expect(labelEl.querySelector('span[aria-hidden="true"]')?.textContent?.trim()).toBe('*');
    expect(valueNow(lowThumb)).toBe(String(YEAR_MIN));
    expect(valueNow(highThumb)).toBe(String(YEAR_MAX));
    expect(lowThumb.getAttribute('aria-describedby')).toBe(`${hostEl.id}-description`);
    expect(lowThumb.getAttribute('aria-invalid')).toBeNull();

    control.markAsTouched();
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl.textContent?.trim()).toBe(REQUIRED_MESSAGE);
    for (const thumb of [lowThumb, highThumb]) {
      expect(thumb.getAttribute('aria-invalid')).toBe('true');
      expect(thumb.getAttribute('aria-describedby')).toBe(
        `${hostEl.id}-description ${hostEl.id}-error`,
      );
      expect(thumb.className).toContain('border-destructive');
      expect(thumb.className).toContain('focus-visible:focus-ring-destructive');
    }
    expect(queryRail(fixture).className).toContain('border-destructive');

    pressKey(fixture, lowThumb, 'ArrowRight');
    expect(control.value).toEqual([YEAR_MIN + 1, YEAR_MAX]);
    expect(control.dirty).toBe(true);
    expect(lowThumb.getAttribute('aria-invalid')).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    control.setValue(YEAR_VALUE);
    fixture.detectChanges();
    expect(valueNow(lowThumb)).toBe(String(YEAR_VALUE[0]));
    expect(valueNow(highThumb)).toBe(String(YEAR_VALUE[1]));

    control.disable();
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-disabled')).toBe('true');
    expect(lowThumb.getAttribute('tabindex')).toBe('-1');
    expect(queryRail(fixture).className).toContain('bg-disabled');

    pressKey(fixture, highThumb, 'ArrowRight');
    expect(control.value).toEqual(YEAR_VALUE);

    control.enable();
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-disabled')).toBeNull();
    expect(queryRail(fixture).className).not.toContain('bg-disabled');
  });

  it('integrates with template-driven ngModel two-way binding', async () => {
    const fixture = TestBed.createComponent(NgModelRangeSliderHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const [lowThumb, highThumb] = queryThumbs(fixture);
    expect(valueNow(lowThumb)).toBe(String(NG_MODEL_INITIAL_VALUE[0]));
    expect(valueNow(highThumb)).toBe(String(NG_MODEL_INITIAL_VALUE[1]));

    pressKey(fixture, highThumb, 'ArrowLeft');
    expect(fixture.componentInstance.range()).toEqual([
      NG_MODEL_INITIAL_VALUE[0],
      NG_MODEL_INITIAL_VALUE[1] - 1,
    ]);

    fixture.componentInstance.range.set(NG_MODEL_UPDATED_VALUE);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(valueNow(lowThumb)).toBe(String(NG_MODEL_UPDATED_VALUE[0]));
    expect(valueNow(highThumb)).toBe(String(NG_MODEL_UPDATED_VALUE[1]));
  });
});
