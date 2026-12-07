import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvCheckboxGroupDirective, MnvCheckboxOptionDirective } from '../checkbox';
import { MnvRadioGroupDirective, MnvRadioOptionDirective } from '../radio';
import { MnvChipComponent, MnvChipSize } from './chip.component';

const CHIP_LABEL = 'Engenharia de Software';
const DEFAULT_REMOVE_LABEL = 'Remover';
const CUSTOM_REMOVE_LABEL = 'Remover filtro Engenharia de Software';
const ICON_NAME = 'funnel';
const BLANK_ICON = '   ';
const CUSTOM_CLASS = 'bg-accent-soft text-accent-soft-fg px-4';
const FILTER_OPTIONS = ['presencial', 'ead', 'hibrido'] as const;

@Component({
  imports: [MnvChipComponent],
  template: `
    <mnv-chip
      [(selected)]="selected"
      [selectable]="selectable()"
      [removable]="removable()"
      [removeLabel]="removeLabel()"
      [size]="size()"
      [icon]="icon()"
      [disabled]="disabled()"
      [class]="extraClass()"
      (removed)="onRemoved()"
    >
      {{ label }}
    </mnv-chip>
  `,
})
class ChipHostComponent {
  readonly label = CHIP_LABEL;
  readonly selected = signal(false);
  readonly selectable = signal(false);
  readonly removable = signal(false);
  readonly removeLabel = signal(DEFAULT_REMOVE_LABEL);
  readonly size = signal<MnvChipSize>('md');
  readonly icon = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly extraClass = signal('');
  removedCount = 0;

  onRemoved(): void {
    this.removedCount += 1;
  }
}

@Component({
  imports: [MnvCheckboxGroupDirective, MnvCheckboxOptionDirective, MnvChipComponent],
  template: `
    <div
      mnvCheckboxGroup
      [(value)]="selectedFilters"
      [disabled]="groupDisabled()"
      aria-label="Modalidades"
    >
      @for (option of options; track option) {
        <mnv-chip mnvCheckboxOption [value]="option">{{ option }}</mnv-chip>
      }
    </div>
  `,
})
class CheckboxGroupChipHostComponent {
  readonly options = FILTER_OPTIONS;
  readonly selectedFilters = signal<readonly string[]>([FILTER_OPTIONS[0]]);
  readonly groupDisabled = signal(false);
}

@Component({
  imports: [MnvRadioGroupDirective, MnvRadioOptionDirective, MnvChipComponent],
  template: `
    <div
      mnvRadioGroup
      [(value)]="selectedPeriod"
      [disabled]="groupDisabled()"
      orientation="horizontal"
      aria-label="Período"
    >
      @for (option of options; track option) {
        <mnv-chip mnvRadioOption [value]="option">{{ option }}</mnv-chip>
      }
    </div>
  `,
})
class RadioGroupChipHostComponent {
  readonly options = FILTER_OPTIONS;
  readonly selectedPeriod = signal<string | null>(FILTER_OPTIONS[1]);
  readonly groupDisabled = signal(false);
}

describe('MnvChipComponent', () => {
  it('renders defaults, projects content and stays non-interactive when selectable and removable are false', () => {
    const fixture = TestBed.createComponent(ChipHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-chip') as HTMLElement;
    expect(hostEl.textContent?.trim()).toBe(CHIP_LABEL);
    expect(hostEl.getAttribute('role')).toBeNull();
    expect(hostEl.getAttribute('tabindex')).toBeNull();
    expect(hostEl.getAttribute('aria-pressed')).toBeNull();
    expect(hostEl.querySelector('button')).toBeNull();
    expect(hostEl.className).toContain('inline-flex');
    expect(hostEl.className).toContain('items-center');
    expect(hostEl.className).toContain('rounded-default');
    expect(hostEl.className).toContain('h-7');
    expect(hostEl.className).toContain('px-2.5');
    expect(hostEl.className).toContain('text-sm');
    expect(hostEl.className).toContain('bg-surface');
    expect(hostEl.className).toContain('text-foreground');
    expect(hostEl.className).toContain('border-default');

    hostEl.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe(false);
  });

  it('toggles selected on click, Space and Enter when selectable is enabled', () => {
    const fixture = TestBed.createComponent(ChipHostComponent);
    fixture.componentInstance.selectable.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-chip') as HTMLElement;
    expect(hostEl.getAttribute('role')).toBe('button');
    expect(hostEl.getAttribute('tabindex')).toBe('0');
    expect(hostEl.getAttribute('aria-pressed')).toBe('false');
    expect(hostEl.hasAttribute('data-selected')).toBe(false);
    expect(hostEl.className).toContain('cursor-pointer');
    expect(hostEl.className).toContain('focus-visible:focus-ring');

    hostEl.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe(true);
    expect(hostEl.getAttribute('aria-pressed')).toBe('true');
    expect(hostEl.hasAttribute('data-selected')).toBe(true);
    expect(hostEl.className).toContain('bg-primary-soft');
    expect(hostEl.className).toContain('text-primary-soft-fg');
    expect(hostEl.className).toContain('border-primary');

    const spaceEvent = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    hostEl.dispatchEvent(spaceEvent);
    fixture.detectChanges();
    expect(spaceEvent.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.selected()).toBe(false);
    expect(hostEl.getAttribute('aria-pressed')).toBe('false');

    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    hostEl.dispatchEvent(enterEvent);
    fixture.detectChanges();
    expect(enterEvent.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.selected()).toBe(true);
  });

  it('renders remove button with configurable aria-label and emits removed without toggling selection', () => {
    const fixture = TestBed.createComponent(ChipHostComponent);
    fixture.componentInstance.selectable.set(true);
    fixture.componentInstance.removable.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-chip') as HTMLElement;
    const removeButton = hostEl.querySelector('button') as HTMLButtonElement;

    expect(removeButton).not.toBeNull();
    expect(removeButton.getAttribute('type')).toBe('button');
    expect(removeButton.getAttribute('aria-label')).toBe(DEFAULT_REMOVE_LABEL);
    expect(removeButton.querySelector('mnv-icon i')?.className).toContain('ph-x');

    fixture.componentInstance.removeLabel.set(CUSTOM_REMOVE_LABEL);
    fixture.detectChanges();
    expect(removeButton.getAttribute('aria-label')).toBe(CUSTOM_REMOVE_LABEL);

    removeButton.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.removedCount).toBe(1);
    expect(fixture.componentInstance.selected()).toBe(false);

    const enterOnButton = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });
    removeButton.dispatchEvent(enterOnButton);
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe(false);
  });

  it('applies sm and md sizes, optional leading icon and merges custom classes via cn()', () => {
    const fixture = TestBed.createComponent(ChipHostComponent);
    fixture.componentInstance.icon.set(BLANK_ICON);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-chip') as HTMLElement;
    expect(hostEl.querySelector('mnv-icon')).toBeNull();

    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.icon.set(ICON_NAME);
    fixture.detectChanges();

    expect(hostEl.className).toContain('h-6');
    expect(hostEl.className).toContain('px-2');
    expect(hostEl.className).toContain('text-xs');
    expect(hostEl.querySelector('mnv-icon i')?.className).toContain(`ph-${ICON_NAME}`);

    fixture.componentInstance.size.set('md');
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    expect(hostEl.className).toContain('h-7');
    expect(hostEl.className).toContain('bg-accent-soft');
    expect(hostEl.className).toContain('text-accent-soft-fg');
    expect(hostEl.className).toContain('px-4');
    expect(hostEl.className).not.toContain('bg-surface');
  });

  it('applies neutral disabled classes and blocks selection and removal when disabled', () => {
    const fixture = TestBed.createComponent(ChipHostComponent);
    fixture.componentInstance.selectable.set(true);
    fixture.componentInstance.removable.set(true);
    fixture.componentInstance.selected.set(true);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-chip') as HTMLElement;
    const removeButton = hostEl.querySelector('button') as HTMLButtonElement;

    expect(hostEl.getAttribute('aria-disabled')).toBe('true');
    expect(hostEl.hasAttribute('data-disabled')).toBe(true);
    expect(hostEl.getAttribute('tabindex')).toBe('-1');
    expect(hostEl.className).toContain('bg-disabled');
    expect(hostEl.className).toContain('text-disabled');
    expect(hostEl.className).toContain('border-disabled');
    expect(hostEl.className).toContain('cursor-not-allowed');
    expect(hostEl.className).not.toContain('bg-primary-soft');
    expect(removeButton.disabled).toBe(true);

    hostEl.click();
    hostEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    removeButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBe(true);
    expect(fixture.componentInstance.removedCount).toBe(0);
  });

  it('composes cleanly with mnvCheckboxGroup and mnvCheckboxOption via data-checked', () => {
    const fixture = TestBed.createComponent(CheckboxGroupChipHostComponent);
    fixture.detectChanges();

    const chips = Array.from(
      fixture.nativeElement.querySelectorAll('mnv-chip') as NodeListOf<HTMLElement>,
    );
    expect(chips[0].getAttribute('role')).toBe('checkbox');
    expect(chips[0].getAttribute('aria-checked')).toBe('true');
    expect(chips[0].hasAttribute('data-checked')).toBe(true);
    expect(chips[0].getAttribute('aria-pressed')).toBeNull();
    expect(chips[0].className).toContain('data-[checked]:bg-primary-soft');
    expect(chips[1].getAttribute('aria-checked')).toBe('false');
    expect(chips[1].hasAttribute('data-checked')).toBe(false);

    chips[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedFilters()).toEqual([
      FILTER_OPTIONS[0],
      FILTER_OPTIONS[1],
    ]);
    expect(chips[1].getAttribute('aria-checked')).toBe('true');
    expect(chips[1].hasAttribute('data-checked')).toBe(true);

    fixture.componentInstance.groupDisabled.set(true);
    fixture.detectChanges();

    expect(chips[0].getAttribute('aria-disabled')).toBe('true');
    expect(chips[0].hasAttribute('data-disabled')).toBe(true);
    expect(chips[0].className).toContain('bg-disabled');
  });

  it('composes cleanly with mnvRadioGroup and mnvRadioOption via data-checked', () => {
    const fixture = TestBed.createComponent(RadioGroupChipHostComponent);
    fixture.detectChanges();

    const chips = Array.from(
      fixture.nativeElement.querySelectorAll('mnv-chip') as NodeListOf<HTMLElement>,
    );
    expect(chips[1].getAttribute('role')).toBe('radio');
    expect(chips[1].getAttribute('aria-checked')).toBe('true');
    expect(chips[1].hasAttribute('data-checked')).toBe(true);
    expect(chips[1].getAttribute('tabindex')).toBe('0');
    expect(chips[0].getAttribute('tabindex')).toBe('-1');
    expect(chips[0].getAttribute('aria-pressed')).toBeNull();

    chips[2].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedPeriod()).toBe(FILTER_OPTIONS[2]);
    expect(chips[2].getAttribute('aria-checked')).toBe('true');
    expect(chips[2].hasAttribute('data-checked')).toBe(true);
    expect(chips[1].getAttribute('aria-checked')).toBe('false');

    chips[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', cancelable: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedPeriod()).toBe(FILTER_OPTIONS[1]);
  });
});
