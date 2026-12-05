import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { MnvCheckboxComponent, MnvCheckboxSize } from './checkbox.component';

const LABEL_TEXT = 'Aceito os termos acadêmicos';
const STANDALONE_ARIA_LABEL = 'Selecionar item';
const LABELLED_BY_ID = 'checkbox-external-label';
const LABELLED_BY_TEXT = 'Notificações por e-mail';
const CUSTOM_CLASS = 'tracking-wide';

@Component({
  imports: [MnvCheckboxComponent],
  template: `
    <mnv-checkbox
      [checked]="checked()"
      [indeterminate]="indeterminate()"
      [disabled]="disabled()"
      [size]="size()"
      [aria-label]="ariaLabel()"
      [class]="extraClass()"
      (checkedChange)="onCheckedChange($event)"
      (indeterminateChange)="onIndeterminateChange($event)"
    >
      @if (showLabel()) {
        {{ labelText }}
      }
    </mnv-checkbox>
  `,
})
class CheckboxHostComponent {
  readonly labelText = LABEL_TEXT;
  readonly showLabel = signal(false);
  readonly checked = signal<boolean | undefined>(undefined);
  readonly indeterminate = signal(false);
  readonly disabled = signal(false);
  readonly size = signal<MnvCheckboxSize>('md');
  readonly ariaLabel = signal<string | undefined>(STANDALONE_ARIA_LABEL);
  readonly extraClass = signal('');
  readonly checkedEvents: boolean[] = [];
  readonly indeterminateEvents: boolean[] = [];

  onCheckedChange(value: boolean): void {
    this.checkedEvents.push(value);
  }

  onIndeterminateChange(value: boolean): void {
    this.indeterminateEvents.push(value);
  }
}

@Component({
  imports: [MnvCheckboxComponent],
  template: `
    <span [id]="labelId">{{ labelText }}</span>
    <mnv-checkbox [aria-labelledby]="labelId" />
  `,
})
class AriaLabelledByCheckboxHostComponent {
  readonly labelId = LABELLED_BY_ID;
  readonly labelText = LABELLED_BY_TEXT;
}

@Component({
  imports: [ReactiveFormsModule, MnvCheckboxComponent],
  template: `
    <mnv-checkbox [formControl]="control">{{ labelText }}</mnv-checkbox>
  `,
})
class ReactiveCheckboxHostComponent {
  readonly labelText = LABEL_TEXT;
  readonly control = new FormControl(false, { nonNullable: true });
}

@Component({
  imports: [FormsModule, MnvCheckboxComponent],
  template: `
    <mnv-checkbox [(ngModel)]="accepted">{{ labelText }}</mnv-checkbox>
  `,
})
class NgModelCheckboxHostComponent {
  readonly labelText = LABEL_TEXT;
  readonly accepted = signal(true);
}

describe('MnvCheckboxComponent', () => {
  it('renders unchecked by default, toggles to checked on click and emits checkedChange', () => {
    const fixture = TestBed.createComponent(CheckboxHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    const boxEl = hostEl.firstElementChild as HTMLElement;

    expect(hostEl.getAttribute('role')).toBe('checkbox');
    expect(hostEl.getAttribute('aria-checked')).toBe('false');
    expect(hostEl.getAttribute('aria-label')).toBe(STANDALONE_ARIA_LABEL);
    expect(hostEl.getAttribute('tabindex')).toBe('0');
    expect(hostEl.className).toContain('inline-flex');
    expect(hostEl.className).toContain('items-center');
    expect(hostEl.className).toContain('gap-tight');
    expect(hostEl.className).toContain('focus-visible:focus-ring');

    expect(boxEl.className).toContain('size-5');
    expect(boxEl.className).toContain('rounded-default');
    expect(boxEl.className).toContain('bg-surface');
    expect(boxEl.className).toContain('border-default');
    expect(boxEl.className).toContain('hover:border-hover');
    expect(boxEl.querySelector('mnv-icon')).toBeNull();

    hostEl.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.checkedEvents).toEqual([true]);
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
    expect(hostEl.hasAttribute('data-checked')).toBe(true);
    expect(boxEl.className).toContain('bg-primary');
    expect(boxEl.className).toContain('border-primary');
    expect(boxEl.className).toContain('text-primary-fg');
    expect(boxEl.className).toContain('hover:bg-primary-hover');

    const iconEl = boxEl.querySelector('mnv-icon i');
    expect(iconEl).not.toBeNull();
    expect(iconEl?.className).toContain('ph-bold');
    expect(iconEl?.className).toContain('ph-check');

    hostEl.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.checkedEvents).toEqual([true, false]);
    expect(hostEl.getAttribute('aria-checked')).toBe('false');
    expect(boxEl.querySelector('mnv-icon')).toBeNull();
  });

  it('supports sm and md sizes, custom class merging and aria-labelledby', () => {
    const fixture = TestBed.createComponent(CheckboxHostComponent);
    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    const boxEl = hostEl.firstElementChild as HTMLElement;

    expect(hostEl.className).toContain(CUSTOM_CLASS);
    expect(boxEl.className).toContain('size-4');

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();
    expect(boxEl.className).toContain('size-5');

    const labelledByFixture = TestBed.createComponent(AriaLabelledByCheckboxHostComponent);
    labelledByFixture.detectChanges();
    const labelledHost = labelledByFixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    expect(labelledHost.getAttribute('aria-labelledby')).toBe(LABELLED_BY_ID);
  });

  it('renders minus icon and aria-checked="mixed" in indeterminate state and resolves on click', () => {
    const fixture = TestBed.createComponent(CheckboxHostComponent);
    fixture.componentInstance.indeterminate.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    const boxEl = hostEl.firstElementChild as HTMLElement;
    const iconEl = boxEl.querySelector('mnv-icon i');

    expect(hostEl.getAttribute('aria-checked')).toBe('mixed');
    expect(hostEl.hasAttribute('data-indeterminate')).toBe(true);
    expect(boxEl.className).toContain('bg-primary');
    expect(boxEl.className).toContain('border-primary');
    expect(boxEl.className).toContain('text-primary-fg');
    expect(iconEl).not.toBeNull();
    expect(iconEl?.className).toContain('ph-bold');
    expect(iconEl?.className).toContain('ph-minus');

    hostEl.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.checkedEvents).toEqual([true]);
    expect(fixture.componentInstance.indeterminateEvents).toEqual([false]);
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
    expect(boxEl.querySelector('mnv-icon i')?.className).toContain('ph-check');
  });

  it('applies neutral gray disabled classes and blocks clicks', () => {
    const fixture = TestBed.createComponent(CheckboxHostComponent);
    fixture.componentInstance.checked.set(true);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    const boxEl = hostEl.firstElementChild as HTMLElement;

    expect(hostEl.getAttribute('aria-disabled')).toBe('true');
    expect(hostEl.hasAttribute('data-disabled')).toBe(true);
    expect(hostEl.getAttribute('tabindex')).toBe('-1');
    expect(hostEl.className).toContain('text-disabled');
    expect(hostEl.className).toContain('cursor-not-allowed');

    expect(boxEl.className).toContain('bg-disabled');
    expect(boxEl.className).toContain('text-disabled');
    expect(boxEl.className).toContain('border-disabled');
    expect(boxEl.className).toContain('cursor-not-allowed');
    expect(boxEl.className).not.toContain('bg-primary');

    hostEl.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.checkedEvents).toEqual([]);
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
  });

  it('projects optional label content alongside the checkbox box', () => {
    const fixture = TestBed.createComponent(CheckboxHostComponent);
    fixture.componentInstance.showLabel.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    expect(hostEl.textContent?.trim()).toBe(LABEL_TEXT);
    expect(hostEl.className).toContain('inline-flex');
    expect(hostEl.className).toContain('items-center');
    expect(hostEl.className).toContain('gap-tight');

    hostEl.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checkedEvents).toEqual([true]);
  });

  it('integrates with Reactive Forms FormControl including value, touched and disabled states', () => {
    const fixture = TestBed.createComponent(ReactiveCheckboxHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    const boxEl = hostEl.firstElementChild as HTMLElement;
    const control = fixture.componentInstance.control;

    expect(hostEl.getAttribute('aria-checked')).toBe('false');
    expect(control.dirty).toBe(false);
    expect(control.touched).toBe(false);

    hostEl.click();
    fixture.detectChanges();

    expect(control.value).toBe(true);
    expect(control.dirty).toBe(true);
    expect(hostEl.getAttribute('aria-checked')).toBe('true');

    hostEl.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(control.touched).toBe(true);

    control.setValue(false);
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-checked')).toBe('false');

    control.disable();
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-disabled')).toBe('true');
    expect(boxEl.className).toContain('bg-disabled');
    expect(boxEl.className).toContain('border-disabled');

    hostEl.click();
    fixture.detectChanges();
    expect(control.value).toBe(false);

    control.enable();
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-disabled')).toBe('false');
    expect(boxEl.className).not.toContain('bg-disabled');
  });

  it('integrates with template-driven ngModel two-way binding', async () => {
    const fixture = TestBed.createComponent(NgModelCheckboxHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    expect(hostEl.getAttribute('aria-checked')).toBe('true');

    hostEl.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.accepted()).toBe(false);
    expect(hostEl.getAttribute('aria-checked')).toBe('false');

    fixture.componentInstance.accepted.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
  });
});
