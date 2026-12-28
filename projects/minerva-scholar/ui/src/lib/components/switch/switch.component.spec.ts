import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvSwitchComponent, MnvSwitchLabelPosition, MnvSwitchSize } from './switch.component';

const LABEL_TEXT = 'Receber notificações por e-mail';
const DESCRIPTION_TEXT = 'Envia alertas de notas e prazos acadêmicos.';
const STANDALONE_ARIA_LABEL = 'Ativar notificações';
const LABELLED_BY_ID = 'switch-external-label';
const LABELLED_BY_TEXT = 'Modo silencioso';
const CUSTOM_ID = 'switch-custom-id';
const CUSTOM_CLASS = 'tracking-wide';
const FIELD_LABEL = 'Termos do sistema';
const FIELD_DESCRIPTION = 'Confirme para prosseguir com a inscrição.';

@Component({
  imports: [MnvSwitchComponent],
  template: `
    <mnv-switch
      [id]="customId()"
      [checked]="checked()"
      [disabled]="disabled()"
      [size]="size()"
      [labelPosition]="labelPosition()"
      [description]="description()"
      [aria-label]="ariaLabel()"
      [class]="extraClass()"
      (checkedChange)="onCheckedChange($event)"
    >
      @if (showLabel()) {
        {{ labelText }}
      }
    </mnv-switch>
  `,
})
class SwitchHostComponent {
  readonly labelText = LABEL_TEXT;
  readonly showLabel = signal(false);
  readonly customId = signal<string | undefined>(undefined);
  readonly checked = signal<boolean | undefined>(undefined);
  readonly disabled = signal(false);
  readonly size = signal<MnvSwitchSize>('lg');
  readonly labelPosition = signal<MnvSwitchLabelPosition>('right');
  readonly description = signal<string | undefined>(undefined);
  readonly ariaLabel = signal<string | undefined>(STANDALONE_ARIA_LABEL);
  readonly extraClass = signal('');
  readonly checkedEvents: boolean[] = [];

  onCheckedChange(value: boolean): void {
    this.checkedEvents.push(value);
  }
}

@Component({
  imports: [MnvSwitchComponent],
  template: `
    <span [id]="labelId">{{ labelText }}</span>
    <mnv-switch [aria-labelledby]="labelId" />
  `,
})
class AriaLabelledBySwitchHostComponent {
  readonly labelId = LABELLED_BY_ID;
  readonly labelText = LABELLED_BY_TEXT;
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvSwitchComponent],
  template: `
    <mnv-form-field [label]="fieldLabel" [description]="fieldDescription">
      <mnv-switch [formControl]="control">{{ labelText }}</mnv-switch>
    </mnv-form-field>
  `,
})
class ReactiveFormFieldSwitchHostComponent {
  readonly fieldLabel = FIELD_LABEL;
  readonly fieldDescription = FIELD_DESCRIPTION;
  readonly labelText = LABEL_TEXT;
  readonly control = new FormControl(false, {
    nonNullable: true,
    validators: [Validators.requiredTrue],
  });
}

@Component({
  imports: [FormsModule, MnvSwitchComponent],
  template: ` <mnv-switch [(ngModel)]="enabled">{{ labelText }}</mnv-switch> `,
})
class NgModelSwitchHostComponent {
  readonly labelText = LABEL_TEXT;
  readonly enabled = signal(true);
}

describe('MnvSwitchComponent', () => {
  it('renders unchecked by default with lg size, toggles on click and emits checkedChange', () => {
    const fixture = TestBed.createComponent(SwitchHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-switch') as HTMLElement;
    const trackEl = hostEl.firstElementChild as HTMLElement;
    const thumbEl = trackEl.firstElementChild as HTMLElement;

    expect(hostEl.id).toMatch(/^mnv-switch-\d+$/);
    expect(hostEl.getAttribute('role')).toBe('switch');
    expect(hostEl.getAttribute('aria-checked')).toBe('false');
    expect(hostEl.getAttribute('aria-label')).toBe(STANDALONE_ARIA_LABEL);
    expect(hostEl.getAttribute('tabindex')).toBe('0');
    expect(hostEl.className).toContain('inline-flex');
    expect(hostEl.className).toContain('items-center');
    expect(hostEl.className).toContain('gap-tight');
    expect(hostEl.className).toContain('min-h-control-lg');
    expect(hostEl.className).toContain('flex-row');
    expect(hostEl.className).toContain('focus-visible:focus-ring');

    expect(trackEl.className).toContain('rounded-full');
    expect(trackEl.className).toContain('w-10.5');
    expect(trackEl.className).toContain('h-6');
    expect(trackEl.className).toContain('bg-surface-muted');
    expect(trackEl.className).toContain('border-control');
    expect(trackEl.className).toContain('hover:border-hover');

    expect(thumbEl.className).toContain('rounded-full');
    expect(thumbEl.className).toContain('bg-surface');
    expect(thumbEl.className).toContain('size-4.5');
    expect(thumbEl.className).toContain('translate-x-0');
    expect(thumbEl.classList).toContain('motion-reduce:transition-none');

    hostEl.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.checkedEvents).toEqual([true]);
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
    expect(hostEl.hasAttribute('data-checked')).toBe(true);
    expect(trackEl.className).toContain('bg-primary');
    expect(trackEl.className).toContain('border-primary');
    expect(trackEl.className).toContain('hover:bg-primary-hover');
    expect(thumbEl.className).toContain('translate-x-full');

    hostEl.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.checkedEvents).toEqual([true, false]);
    expect(hostEl.getAttribute('aria-checked')).toBe('false');
    expect(thumbEl.className).toContain('translate-x-0');
  });

  it('supports sm, md and lg sizes, labelPosition="left", description, custom id, class and aria-labelledby', () => {
    const fixture = TestBed.createComponent(SwitchHostComponent);
    fixture.componentInstance.showLabel.set(true);
    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.labelPosition.set('left');
    fixture.componentInstance.description.set(DESCRIPTION_TEXT);
    fixture.componentInstance.customId.set(CUSTOM_ID);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-switch') as HTMLElement;
    const trackEl = hostEl.firstElementChild as HTMLElement;
    const thumbEl = trackEl.firstElementChild as HTMLElement;
    const descEl = hostEl.querySelector(`#${CUSTOM_ID}-switch-description`) as HTMLElement;

    expect(hostEl.id).toBe(CUSTOM_ID);
    expect(hostEl.className).toContain(CUSTOM_CLASS);
    expect(hostEl.className).toContain('min-h-control-sm');
    expect(hostEl.className).toContain('flex-row-reverse');
    expect(hostEl.textContent).toContain(LABEL_TEXT);
    expect(hostEl.getAttribute('aria-describedby')).toBe(`${CUSTOM_ID}-switch-description`);

    expect(trackEl.className).toContain('w-7.5');
    expect(trackEl.className).toContain('h-4.5');
    expect(thumbEl.className).toContain('size-3');

    expect(descEl).not.toBeNull();
    expect(descEl.textContent?.trim()).toBe(DESCRIPTION_TEXT);
    expect(descEl.className).toContain('text-sm');
    expect(descEl.className).toContain('text-muted');

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();

    expect(hostEl.className).toContain('min-h-control-md');
    expect(trackEl.className).toContain('w-8.5');
    expect(trackEl.className).toContain('h-5');
    expect(thumbEl.className).toContain('size-3.5');

    fixture.componentInstance.size.set('lg');
    fixture.detectChanges();

    expect(hostEl.className).toContain('min-h-control-lg');
    expect(trackEl.className).toContain('w-10.5');
    expect(trackEl.className).toContain('h-6');
    expect(thumbEl.className).toContain('size-4.5');

    const labelledByFixture = TestBed.createComponent(AriaLabelledBySwitchHostComponent);
    labelledByFixture.detectChanges();
    const labelledHost = labelledByFixture.nativeElement.querySelector('mnv-switch') as HTMLElement;
    expect(labelledHost.getAttribute('aria-labelledby')).toBe(LABELLED_BY_ID);
  });

  it('applies neutral gray disabled tokens and blocks clicks', () => {
    const fixture = TestBed.createComponent(SwitchHostComponent);
    fixture.componentInstance.showLabel.set(true);
    fixture.componentInstance.description.set(DESCRIPTION_TEXT);
    fixture.componentInstance.checked.set(true);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-switch') as HTMLElement;
    const trackEl = hostEl.firstElementChild as HTMLElement;
    const thumbEl = trackEl.firstElementChild as HTMLElement;
    const descEl = hostEl.querySelector(`#${hostEl.id}-switch-description`) as HTMLElement;

    expect(hostEl.getAttribute('aria-disabled')).toBe('true');
    expect(hostEl.hasAttribute('data-disabled')).toBe(true);
    expect(hostEl.getAttribute('tabindex')).toBe('-1');
    expect(hostEl.className).toContain('text-disabled');
    expect(hostEl.className).toContain('cursor-not-allowed');

    expect(trackEl.className).toContain('bg-disabled');
    expect(trackEl.className).toContain('border-disabled');
    expect(trackEl.className).toContain('cursor-not-allowed');
    expect(trackEl.className).not.toContain('bg-primary');

    expect(thumbEl.className).toContain('border-disabled');
    expect(descEl.className).toContain('text-disabled');

    hostEl.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.checkedEvents).toEqual([]);
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
  });

  it('integrates with Reactive Forms and mnv-form-field including Validators.requiredTrue validation', () => {
    const fixture = TestBed.createComponent(ReactiveFormFieldSwitchHostComponent);
    fixture.detectChanges();

    const switchDebugEl = fixture.debugElement.query(By.directive(MnvSwitchComponent));
    const switchInstance = switchDebugEl.injector.get(MnvSwitchComponent);
    const providedControl = switchDebugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const hostEl = fixture.nativeElement.querySelector('mnv-switch') as HTMLElement;
    const trackEl = hostEl.firstElementChild as HTMLElement;
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const control = fixture.componentInstance.control;

    expect(providedControl).toBe(switchInstance);
    expect(labelEl.getAttribute('for')).toBe(hostEl.id);
    expect(labelEl.querySelector('span[aria-hidden="true"]')?.textContent?.trim()).toBe('*');
    expect(hostEl.getAttribute('aria-required')).toBe('true');
    expect(hostEl.getAttribute('aria-invalid')).toBeNull();
    expect(hostEl.getAttribute('aria-describedby')).toBe(`${hostEl.id}-description`);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    control.markAsTouched();
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent?.trim()).toBe('Campo obrigatório.');
    expect(hostEl.getAttribute('aria-invalid')).toBe('true');
    expect(hostEl.getAttribute('aria-describedby')).toBe(
      `${hostEl.id}-description ${hostEl.id}-error`,
    );
    expect(hostEl.className).toContain('focus-visible:focus-ring-destructive');
    expect(trackEl.className).toContain('border-destructive');

    hostEl.click();
    fixture.detectChanges();

    expect(control.value).toBe(true);
    expect(control.dirty).toBe(true);
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
    expect(hostEl.getAttribute('aria-invalid')).toBeNull();
    expect(trackEl.className).not.toContain('border-destructive');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    hostEl.click();
    fixture.detectChanges();

    expect(control.value).toBe(false);
    expect(hostEl.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();

    control.setValue(true);
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
    expect(hostEl.getAttribute('aria-invalid')).toBeNull();

    control.disable();
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-disabled')).toBe('true');
    expect(trackEl.className).toContain('bg-disabled');

    hostEl.click();
    fixture.detectChanges();
    expect(control.value).toBe(true);

    control.enable();
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-disabled')).toBe('false');
    expect(trackEl.className).not.toContain('bg-disabled');
  });

  it('integrates with template-driven ngModel two-way binding', async () => {
    const fixture = TestBed.createComponent(NgModelSwitchHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-switch') as HTMLElement;
    expect(hostEl.getAttribute('aria-checked')).toBe('true');

    hostEl.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.enabled()).toBe(false);
    expect(hostEl.getAttribute('aria-checked')).toBe('false');

    fixture.componentInstance.enabled.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(hostEl.getAttribute('aria-checked')).toBe('true');
  });
});
