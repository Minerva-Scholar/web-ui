import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import {
  MnvSegmentedCompareFn,
  MnvSegmentedControlComponent,
  MnvSegmentedControlSize,
  MnvSegmentedItemComponent,
} from './index';

const CONTROL_ARIA_LABEL = 'Modo de visualização';
const CONTROL_CUSTOM_ID = 'view-mode-selector';
const CONTROL_CUSTOM_CLASS = 'shadow-sm';
const CONTROL_LABELLED_BY_ID = 'segmented-external-label';
const CONTROL_LABELLED_BY_TEXT = 'Agrupamento';
const CONTROL_DESCRIBED_BY_ID = 'segmented-external-hint';
const ITEM_CUSTOM_CLASS = 'tracking-wide';

const OPTION_LIST_VALUE = 'list';
const OPTION_BOARD_VALUE = 'board';
const OPTION_CALENDAR_VALUE = 'calendar';
const OPTION_LIST_LABEL = 'Lista';
const OPTION_BOARD_LABEL = 'Quadro';
const OPTION_CALENDAR_LABEL = 'Calendário';
const OPTION_LIST_ICON = 'list';
const OPTION_BOARD_ICON = 'kanban';
const OPTION_ICON_ONLY_ARIA_LABEL = 'Visualização em lista';

const FIELD_LABEL = 'Período de exibição';
const FIELD_DESCRIPTION = 'Define o intervalo padrão do painel.';
const REQUIRED_ERROR_MESSAGE = 'Campo obrigatório.';

interface PeriodOption {
  readonly id: string;
  readonly label: string;
}

const PERIOD_WEEK: PeriodOption = { id: 'week', label: 'Semana' };
const PERIOD_MONTH: PeriodOption = { id: 'month', label: 'Mês' };
const PERIOD_MONTH_CLONE: PeriodOption = { id: 'month', label: 'Mês' };

@Component({
  imports: [MnvSegmentedControlComponent, MnvSegmentedItemComponent],
  template: `
    <mnv-segmented-control
      [id]="customId()"
      [(value)]="selectedValue"
      [size]="size()"
      [fullWidth]="fullWidth()"
      [disabled]="controlDisabled()"
      [required]="required()"
      [aria-label]="ariaLabel()"
      [aria-describedby]="ariaDescribedby()"
      [class]="controlClass()"
      (valueChange)="onValueChange($event)"
    >
      <mnv-segmented-item
        [value]="listValue"
        [icon]="firstIcon()"
        [class]="itemClass()"
      >
        {{ listLabel }}
      </mnv-segmented-item>
      <mnv-segmented-item
        [value]="boardValue"
        [icon]="secondIcon()"
        [disabled]="secondDisabled()"
      >
        {{ boardLabel }}
      </mnv-segmented-item>
      <mnv-segmented-item [value]="calendarValue">
        {{ calendarLabel }}
      </mnv-segmented-item>
    </mnv-segmented-control>
  `,
})
class SegmentedControlHostComponent {
  readonly listValue = OPTION_LIST_VALUE;
  readonly boardValue = OPTION_BOARD_VALUE;
  readonly calendarValue = OPTION_CALENDAR_VALUE;
  readonly listLabel = OPTION_LIST_LABEL;
  readonly boardLabel = OPTION_BOARD_LABEL;
  readonly calendarLabel = OPTION_CALENDAR_LABEL;

  readonly customId = signal<string | undefined>(undefined);
  readonly selectedValue = signal<string | null>(null);
  readonly size = signal<MnvSegmentedControlSize>('md');
  readonly fullWidth = signal(false);
  readonly controlDisabled = signal(false);
  readonly secondDisabled = signal(false);
  readonly required = signal(false);
  readonly firstIcon = signal<string | undefined>(undefined);
  readonly secondIcon = signal<string | undefined>(undefined);
  readonly ariaLabel = signal<string | undefined>(CONTROL_ARIA_LABEL);
  readonly ariaDescribedby = signal<string | undefined>(undefined);
  readonly controlClass = signal('');
  readonly itemClass = signal('');
  readonly valueEvents: Array<string | null> = [];

  onValueChange(value: string | null): void {
    this.valueEvents.push(value);
  }
}

@Component({
  imports: [MnvSegmentedControlComponent, MnvSegmentedItemComponent],
  template: `
    <span [id]="labelId">{{ labelText }}</span>
    <span [id]="hintId">Escolha um formato</span>
    <mnv-segmented-control [aria-labelledby]="labelId" [aria-describedby]="hintId">
      <mnv-segmented-item
        [value]="listValue"
        [icon]="listIcon"
        [aria-label]="iconOnlyAriaLabel"
      ></mnv-segmented-item>
      <mnv-segmented-item [value]="boardValue">{{ boardLabel }}</mnv-segmented-item>
    </mnv-segmented-control>
  `,
})
class IconOnlyAndLabelledByHostComponent {
  readonly labelId = CONTROL_LABELLED_BY_ID;
  readonly labelText = CONTROL_LABELLED_BY_TEXT;
  readonly hintId = CONTROL_DESCRIBED_BY_ID;
  readonly listValue = OPTION_LIST_VALUE;
  readonly boardValue = OPTION_BOARD_VALUE;
  readonly listIcon = OPTION_LIST_ICON;
  readonly iconOnlyAriaLabel = OPTION_ICON_ONLY_ARIA_LABEL;
  readonly boardLabel = OPTION_BOARD_LABEL;
}

@Component({
  imports: [MnvSegmentedControlComponent, MnvSegmentedItemComponent],
  template: `
    <mnv-segmented-control
      [(value)]="selectedPeriod"
      [compareWith]="compareById"
      aria-label="Período"
    >
      <mnv-segmented-item [value]="weekPeriod">{{ weekPeriod.label }}</mnv-segmented-item>
      <mnv-segmented-item [value]="monthPeriod">{{ monthPeriod.label }}</mnv-segmented-item>
    </mnv-segmented-control>
  `,
})
class CompareWithSegmentedHostComponent {
  readonly weekPeriod = PERIOD_WEEK;
  readonly monthPeriod = PERIOD_MONTH;
  readonly selectedPeriod = signal<PeriodOption | null>(PERIOD_MONTH_CLONE);
  readonly compareById: MnvSegmentedCompareFn<PeriodOption> = (a, b) => a.id === b.id;
}

@Component({
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvSegmentedControlComponent,
    MnvSegmentedItemComponent,
  ],
  template: `
    <mnv-form-field [label]="fieldLabel" [description]="fieldDescription">
      <mnv-segmented-control [formControl]="control" [aria-label]="fieldLabel">
        <mnv-segmented-item [value]="listValue">{{ listLabel }}</mnv-segmented-item>
        <mnv-segmented-item [value]="boardValue">{{ boardLabel }}</mnv-segmented-item>
      </mnv-segmented-control>
    </mnv-form-field>
  `,
})
class ReactiveFormFieldSegmentedHostComponent {
  readonly fieldLabel = FIELD_LABEL;
  readonly fieldDescription = FIELD_DESCRIPTION;
  readonly listValue = OPTION_LIST_VALUE;
  readonly boardValue = OPTION_BOARD_VALUE;
  readonly listLabel = OPTION_LIST_LABEL;
  readonly boardLabel = OPTION_BOARD_LABEL;
  readonly control = new FormControl<string | null>(null, {
    validators: [Validators.required],
  });
}

@Component({
  imports: [FormsModule, MnvSegmentedControlComponent, MnvSegmentedItemComponent],
  template: `
    <mnv-segmented-control [(ngModel)]="viewMode" [aria-label]="ariaLabel">
      <mnv-segmented-item [value]="listValue">{{ listLabel }}</mnv-segmented-item>
      <mnv-segmented-item [value]="boardValue">{{ boardLabel }}</mnv-segmented-item>
    </mnv-segmented-control>
  `,
})
class NgModelSegmentedHostComponent {
  readonly ariaLabel = CONTROL_ARIA_LABEL;
  readonly listValue = OPTION_LIST_VALUE;
  readonly boardValue = OPTION_BOARD_VALUE;
  readonly listLabel = OPTION_LIST_LABEL;
  readonly boardLabel = OPTION_BOARD_LABEL;
  readonly viewMode = signal<string | null>(OPTION_BOARD_VALUE);
}

function getSegmentedItems(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll('[role="radio"]')) as HTMLElement[];
}

describe('MnvSegmentedControlComponent & MnvSegmentedItemComponent', () => {
  it('renders defaults, roving tabindex, selection and active/inactive styling', () => {
    const fixture = TestBed.createComponent(SegmentedControlHostComponent);
    fixture.detectChanges();

    const controlEl = fixture.nativeElement.querySelector('mnv-segmented-control') as HTMLElement;
    const items = getSegmentedItems(controlEl);
    const [firstItem, secondItem, thirdItem] = items;

    expect(controlEl.id).toMatch(/^mnv-segmented-control-\d+$/);
    expect(controlEl.getAttribute('role')).toBe('radiogroup');
    expect(controlEl.getAttribute('aria-label')).toBe(CONTROL_ARIA_LABEL);
    expect(controlEl.className).toContain('inline-flex');
    expect(controlEl.className).toContain('items-center');
    expect(controlEl.className).toContain('p-1');
    expect(controlEl.className).toContain('gap-1');
    expect(controlEl.className).toContain('rounded-default');
    expect(controlEl.className).toContain('bg-surface-muted');
    expect(controlEl.className).toContain('border-default');
    expect(controlEl.className).toContain('h-control-md');

    expect(items).toHaveLength(3);
    expect(firstItem.getAttribute('tabindex')).toBe('0');
    expect(secondItem.getAttribute('tabindex')).toBe('-1');
    expect(thirdItem.getAttribute('tabindex')).toBe('-1');
    expect(firstItem.getAttribute('aria-checked')).toBe('false');
    expect(firstItem.hasAttribute('data-checked')).toBe(false);
    expect(firstItem.className).toContain('text-muted');
    expect(firstItem.className).toContain('hover:text-foreground');
    expect(firstItem.className).toContain('focus-visible:focus-ring');
    expect(firstItem.textContent?.trim()).toBe(OPTION_LIST_LABEL);

    secondItem.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_BOARD_VALUE);
    expect(fixture.componentInstance.valueEvents).toEqual([OPTION_BOARD_VALUE]);
    expect(secondItem.getAttribute('aria-checked')).toBe('true');
    expect(secondItem.hasAttribute('data-checked')).toBe(true);
    expect(secondItem.getAttribute('tabindex')).toBe('0');
    expect(firstItem.getAttribute('tabindex')).toBe('-1');
    expect(secondItem.className).toContain('bg-primary');
    expect(secondItem.className).toContain('text-primary-fg');
    expect(secondItem.className).toContain('shadow-sm');
    expect(secondItem.className).toContain('font-medium');

    secondItem.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.valueEvents).toEqual([OPTION_BOARD_VALUE]);

    thirdItem.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_CALENDAR_VALUE);
    expect(secondItem.getAttribute('aria-checked')).toBe('false');
    expect(thirdItem.getAttribute('aria-checked')).toBe('true');
    expect(thirdItem.getAttribute('tabindex')).toBe('0');
  });

  it('supports sm/md/lg sizes, fullWidth, custom id/class and required attribute', () => {
    const fixture = TestBed.createComponent(SegmentedControlHostComponent);
    fixture.componentInstance.customId.set(CONTROL_CUSTOM_ID);
    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.fullWidth.set(true);
    fixture.componentInstance.required.set(true);
    fixture.componentInstance.controlClass.set(CONTROL_CUSTOM_CLASS);
    fixture.componentInstance.itemClass.set(ITEM_CUSTOM_CLASS);
    fixture.detectChanges();

    const controlEl = fixture.nativeElement.querySelector('mnv-segmented-control') as HTMLElement;
    const [firstItem, secondItem] = getSegmentedItems(controlEl);

    expect(controlEl.id).toBe(CONTROL_CUSTOM_ID);
    expect(controlEl.getAttribute('aria-required')).toBe('true');
    expect(controlEl.className).toContain('h-control-sm');
    expect(controlEl.className).toContain('flex');
    expect(controlEl.classList).toContain('w-full');
    expect(controlEl.classList).not.toContain('w-fit');
    expect(controlEl.className).toContain(CONTROL_CUSTOM_CLASS);

    expect(firstItem.className).toContain('flex-1');
    expect(firstItem.className).toContain('px-2.5');
    expect(firstItem.className).toContain('text-sm');
    expect(firstItem.className).toContain(ITEM_CUSTOM_CLASS);
    expect(secondItem.className).toContain('flex-1');

    fixture.componentInstance.size.set('lg');
    fixture.componentInstance.fullWidth.set(false);
    fixture.detectChanges();

    expect(controlEl.className).toContain('h-control-lg');
    expect(controlEl.className).toContain('inline-flex');
    expect(controlEl.classList).not.toContain('w-full');
    expect(controlEl.classList).toContain('w-fit');
    expect(firstItem.className).toContain('px-3.5');
    expect(firstItem.className).toContain('text-base');
    expect(firstItem.className).not.toContain('flex-1');
  });

  it('renders optional icons and supports icon-only items with aria-label and aria-labelledby', () => {
    const fixture = TestBed.createComponent(SegmentedControlHostComponent);
    fixture.componentInstance.firstIcon.set(OPTION_LIST_ICON);
    fixture.componentInstance.secondIcon.set(OPTION_BOARD_ICON);
    fixture.detectChanges();

    const controlEl = fixture.nativeElement.querySelector('mnv-segmented-control') as HTMLElement;
    const [firstItem, secondItem, thirdItem] = getSegmentedItems(controlEl);
    const firstIconEl = firstItem.querySelector('mnv-icon i') as HTMLElement;
    const secondIconEl = secondItem.querySelector('mnv-icon i') as HTMLElement;

    expect(firstIconEl).not.toBeNull();
    expect(firstIconEl.className).toContain(`ph-${OPTION_LIST_ICON}`);
    expect(firstIconEl.className).toContain('text-[14px]');
    expect(secondIconEl).not.toBeNull();
    expect(secondIconEl.className).toContain(`ph-${OPTION_BOARD_ICON}`);
    expect(thirdItem.querySelector('mnv-icon')).toBeNull();

    const iconOnlyFixture = TestBed.createComponent(IconOnlyAndLabelledByHostComponent);
    iconOnlyFixture.detectChanges();
    const labelledControl = iconOnlyFixture.nativeElement.querySelector(
      'mnv-segmented-control',
    ) as HTMLElement;
    const [iconOnlyItem] = getSegmentedItems(labelledControl);

    expect(labelledControl.getAttribute('aria-labelledby')).toBe(CONTROL_LABELLED_BY_ID);
    expect(labelledControl.getAttribute('aria-describedby')).toBe(CONTROL_DESCRIBED_BY_ID);
    expect(iconOnlyItem.getAttribute('aria-label')).toBe(OPTION_ICON_ONLY_ARIA_LABEL);
    expect(iconOnlyItem.querySelector('mnv-icon i')?.className).toContain(`ph-${OPTION_LIST_ICON}`);
  });

  it('handles individual and control-level disabled states with neutral tokens and blocked interaction', () => {
    const fixture = TestBed.createComponent(SegmentedControlHostComponent);
    fixture.componentInstance.selectedValue.set(OPTION_BOARD_VALUE);
    fixture.componentInstance.secondDisabled.set(true);
    fixture.detectChanges();

    const controlEl = fixture.nativeElement.querySelector('mnv-segmented-control') as HTMLElement;
    const [firstItem, secondItem, thirdItem] = getSegmentedItems(controlEl);

    expect(secondItem.getAttribute('aria-disabled')).toBe('true');
    expect(secondItem.getAttribute('aria-checked')).toBe('true');
    expect(secondItem.hasAttribute('data-disabled')).toBe(true);
    expect(secondItem.getAttribute('tabindex')).toBe('-1');
    expect(firstItem.getAttribute('tabindex')).toBe('0');
    expect(secondItem.className).toContain('bg-disabled');
    expect(secondItem.className).toContain('text-disabled');
    expect(secondItem.className).toContain('shadow-none');
    expect(secondItem.className).toContain('cursor-not-allowed');

    fixture.componentInstance.selectedValue.set(OPTION_LIST_VALUE);
    fixture.detectChanges();

    expect(secondItem.getAttribute('aria-checked')).toBe('false');
    expect(secondItem.className).toContain('text-disabled');
    expect(secondItem.className).toContain('cursor-not-allowed');
    expect(secondItem.className).not.toContain('bg-disabled');

    secondItem.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.valueEvents).toEqual([]);
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_LIST_VALUE);

    fixture.componentInstance.secondDisabled.set(false);
    fixture.componentInstance.controlDisabled.set(true);
    fixture.detectChanges();

    expect(controlEl.getAttribute('aria-disabled')).toBe('true');
    expect(controlEl.hasAttribute('data-disabled')).toBe(true);
    for (const item of [firstItem, secondItem, thirdItem]) {
      expect(item.getAttribute('aria-disabled')).toBe('true');
      expect(item.getAttribute('tabindex')).toBe('-1');
    }

    thirdItem.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_LIST_VALUE);
  });

  it('supports keyboard navigation with ArrowLeft, ArrowRight, Home, End, Space and Enter skipping disabled items', () => {
    const fixture = TestBed.createComponent(SegmentedControlHostComponent);
    fixture.componentInstance.secondDisabled.set(true);
    fixture.detectChanges();

    const controlEl = fixture.nativeElement.querySelector('mnv-segmented-control') as HTMLElement;
    const [firstItem, , thirdItem] = getSegmentedItems(controlEl);

    firstItem.focus();
    firstItem.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_LIST_VALUE);

    firstItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_CALENDAR_VALUE);
    expect(document.activeElement).toBe(thirdItem);

    thirdItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_LIST_VALUE);
    expect(document.activeElement).toBe(firstItem);

    firstItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_CALENDAR_VALUE);
    expect(document.activeElement).toBe(thirdItem);

    thirdItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_LIST_VALUE);
    expect(document.activeElement).toBe(firstItem);

    firstItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_CALENDAR_VALUE);
    expect(document.activeElement).toBe(thirdItem);

    fixture.componentInstance.selectedValue.set(null);
    fixture.detectChanges();
    firstItem.focus();
    firstItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedValue()).toBe(OPTION_LIST_VALUE);
  });

  it('matches object values using compareWith without crashing on null', () => {
    const fixture = TestBed.createComponent(CompareWithSegmentedHostComponent);
    fixture.detectChanges();

    const controlEl = fixture.nativeElement.querySelector('mnv-segmented-control') as HTMLElement;
    const [weekItem, monthItem] = getSegmentedItems(controlEl);

    expect(weekItem.getAttribute('aria-checked')).toBe('false');
    expect(monthItem.getAttribute('aria-checked')).toBe('true');

    weekItem.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedPeriod()).toBe(PERIOD_WEEK);
    expect(weekItem.getAttribute('aria-checked')).toBe('true');
    expect(monthItem.getAttribute('aria-checked')).toBe('false');

    fixture.componentInstance.selectedPeriod.set(null);
    fixture.detectChanges();
    expect(weekItem.getAttribute('aria-checked')).toBe('false');
    expect(monthItem.getAttribute('aria-checked')).toBe('false');
  });

  it('integrates with Reactive Forms FormControl and mnv-form-field including validation', () => {
    const fixture = TestBed.createComponent(ReactiveFormFieldSegmentedHostComponent);
    fixture.detectChanges();

    const controlDebugEl = fixture.debugElement.query(By.directive(MnvSegmentedControlComponent));
    const controlInstance = controlDebugEl.injector.get(MnvSegmentedControlComponent);
    const providedControl = controlDebugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const controlEl = fixture.nativeElement.querySelector('mnv-segmented-control') as HTMLElement;
    const [firstItem, secondItem] = getSegmentedItems(controlEl);
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const control = fixture.componentInstance.control;

    expect(providedControl).toBe(controlInstance);
    expect(labelEl.getAttribute('for')).toBe(controlEl.id);
    expect(labelEl.querySelector('span[aria-hidden="true"]')?.textContent?.trim()).toBe('*');
    expect(controlEl.getAttribute('aria-required')).toBe('true');
    expect(controlEl.getAttribute('aria-invalid')).toBeNull();
    expect(controlEl.getAttribute('aria-describedby')).toBe(`${controlEl.id}-description`);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    firstItem.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent?.trim()).toBe(REQUIRED_ERROR_MESSAGE);
    expect(controlEl.getAttribute('aria-invalid')).toBe('true');
    expect(controlEl.hasAttribute('data-invalid')).toBe(true);
    expect(controlEl.className).toContain('border-destructive');
    expect(controlEl.getAttribute('aria-describedby')).toBe(
      `${controlEl.id}-description ${controlEl.id}-error`,
    );

    secondItem.click();
    fixture.detectChanges();

    expect(control.value).toBe(OPTION_BOARD_VALUE);
    expect(control.dirty).toBe(true);
    expect(controlEl.getAttribute('aria-invalid')).toBeNull();
    expect(controlEl.hasAttribute('data-invalid')).toBe(false);
    expect(controlEl.className).not.toContain('border-destructive');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    control.disable();
    fixture.detectChanges();
    expect(controlEl.getAttribute('aria-disabled')).toBe('true');
    expect(secondItem.className).toContain('bg-disabled');

    firstItem.click();
    fixture.detectChanges();
    expect(control.value).toBe(OPTION_BOARD_VALUE);

    control.enable();
    fixture.detectChanges();
    expect(controlEl.getAttribute('aria-disabled')).toBeNull();
    expect(secondItem.className).toContain('bg-primary');
  });

  it('integrates with template-driven ngModel two-way binding', async () => {
    const fixture = TestBed.createComponent(NgModelSegmentedHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const controlEl = fixture.nativeElement.querySelector('mnv-segmented-control') as HTMLElement;
    const [firstItem, secondItem] = getSegmentedItems(controlEl);

    expect(firstItem.getAttribute('aria-checked')).toBe('false');
    expect(secondItem.getAttribute('aria-checked')).toBe('true');

    firstItem.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.viewMode()).toBe(OPTION_LIST_VALUE);
    expect(firstItem.getAttribute('aria-checked')).toBe('true');

    fixture.componentInstance.viewMode.set(OPTION_BOARD_VALUE);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(secondItem.getAttribute('aria-checked')).toBe('true');
  });
});
