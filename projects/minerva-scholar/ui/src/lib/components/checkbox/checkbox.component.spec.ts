import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvCheckboxComponent, MnvCheckboxSize } from './checkbox.component';

const LABEL_TEXT = 'Aceito os termos acadêmicos';
const DESCRIPTION_TEXT = 'Inclui normas de matrícula, biblioteca e avaliação.';
const STANDALONE_ARIA_LABEL = 'Selecionar item';
const LABELLED_BY_ID = 'checkbox-external-label';
const LABELLED_BY_TEXT = 'Notificações por e-mail';
const CUSTOM_ID = 'checkbox-custom-id';
const CUSTOM_CLASS = 'tracking-wide';
const FIELD_LABEL = 'Termos de uso';
const FIELD_DESCRIPTION = 'Confirme o aceite para concluir o cadastro.';

@Component({
  imports: [MnvCheckboxComponent],
  template: `
    <mnv-checkbox
      [id]="customId()"
      [checked]="checked()"
      [indeterminate]="indeterminate()"
      [disabled]="disabled()"
      [required]="required()"
      [size]="size()"
      [description]="description()"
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
  readonly customId = signal<string | undefined>(undefined);
  readonly checked = signal<boolean | undefined>(undefined);
  readonly indeterminate = signal(false);
  readonly disabled = signal(false);
  readonly required = signal(false);
  readonly size = signal<MnvCheckboxSize>('md');
  readonly description = signal<string | undefined>(undefined);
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
  template: ` <mnv-checkbox [formControl]="control">{{ labelText }}</mnv-checkbox> `,
})
class ReactiveCheckboxHostComponent {
  readonly labelText = LABEL_TEXT;
  readonly control = new FormControl(false, { nonNullable: true });
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvCheckboxComponent],
  template: `
    <mnv-form-field [label]="fieldLabel" [description]="fieldDescription">
      <mnv-checkbox [formControl]="control" [description]="checkboxDescription">
        {{ labelText }}
      </mnv-checkbox>
    </mnv-form-field>
  `,
})
class ReactiveFormFieldCheckboxHostComponent {
  readonly fieldLabel = FIELD_LABEL;
  readonly fieldDescription = FIELD_DESCRIPTION;
  readonly checkboxDescription = DESCRIPTION_TEXT;
  readonly labelText = LABEL_TEXT;
  readonly control = new FormControl(false, {
    nonNullable: true,
    validators: [Validators.requiredTrue],
  });
}

@Component({
  imports: [FormsModule, MnvCheckboxComponent],
  template: ` <mnv-checkbox [(ngModel)]="accepted">{{ labelText }}</mnv-checkbox> `,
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

    expect(hostEl.id).toMatch(/^mnv-checkbox-\d+$/);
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
    expect(boxEl.className).toContain('border-control');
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

  it('supports sm and md sizes, description with items-start, required, custom id/class and aria-labelledby', () => {
    const fixture = TestBed.createComponent(CheckboxHostComponent);
    fixture.componentInstance.showLabel.set(true);
    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.description.set(DESCRIPTION_TEXT);
    fixture.componentInstance.required.set(true);
    fixture.componentInstance.customId.set(CUSTOM_ID);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    const boxEl = hostEl.firstElementChild as HTMLElement;
    const descEl = hostEl.querySelector(`#${CUSTOM_ID}-checkbox-description`) as HTMLElement;

    expect(hostEl.id).toBe(CUSTOM_ID);
    expect(hostEl.className).toContain(CUSTOM_CLASS);
    expect(hostEl.className).toContain('items-start');
    expect(hostEl.className).not.toContain('items-center');
    expect(hostEl.getAttribute('aria-required')).toBe('true');
    expect(hostEl.getAttribute('aria-describedby')).toBe(`${CUSTOM_ID}-checkbox-description`);
    expect(boxEl.className).toContain('size-4');

    expect(descEl).not.toBeNull();
    expect(descEl.textContent?.trim()).toBe(DESCRIPTION_TEXT);
    expect(descEl.className).toContain('text-xs');
    expect(descEl.className).toContain('text-muted');

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();
    expect(boxEl.className).toContain('size-5');

    const labelledByFixture = TestBed.createComponent(AriaLabelledByCheckboxHostComponent);
    labelledByFixture.detectChanges();
    const labelledHost = labelledByFixture.nativeElement.querySelector(
      'mnv-checkbox',
    ) as HTMLElement;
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
    fixture.componentInstance.showLabel.set(true);
    fixture.componentInstance.description.set(DESCRIPTION_TEXT);
    fixture.componentInstance.checked.set(true);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    const boxEl = hostEl.firstElementChild as HTMLElement;
    const descEl = hostEl.querySelector(`#${hostEl.id}-checkbox-description`) as HTMLElement;

    expect(hostEl.getAttribute('aria-disabled')).toBe('true');
    expect(hostEl.hasAttribute('data-disabled')).toBe(true);
    expect(hostEl.getAttribute('tabindex')).toBe('-1');
    expect(hostEl.className).toContain('text-disabled');
    expect(hostEl.className).toContain('cursor-not-allowed');
    expect(descEl.className).toContain('text-disabled');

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

  it('integrates with mnv-form-field and Validators.requiredTrue validation', () => {
    const fixture = TestBed.createComponent(ReactiveFormFieldCheckboxHostComponent);
    fixture.detectChanges();

    const checkboxDebugEl = fixture.debugElement.query(By.directive(MnvCheckboxComponent));
    const checkboxInstance = checkboxDebugEl.injector.get(MnvCheckboxComponent);
    const providedControl = checkboxDebugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const hostEl = fixture.nativeElement.querySelector('mnv-checkbox') as HTMLElement;
    const boxEl = hostEl.firstElementChild as HTMLElement;
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const control = fixture.componentInstance.control;

    expect(providedControl).toBe(checkboxInstance);
    expect(labelEl.getAttribute('for')).toBe(hostEl.id);
    expect(labelEl.querySelector('span[aria-hidden="true"]')?.textContent?.trim()).toBe('*');
    expect(hostEl.getAttribute('aria-required')).toBe('true');
    expect(hostEl.getAttribute('aria-invalid')).toBeNull();
    expect(hostEl.getAttribute('aria-describedby')).toBe(
      `${hostEl.id}-description ${hostEl.id}-checkbox-description`,
    );
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    control.markAsTouched();
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent?.trim()).toBe('Campo obrigatório.');
    expect(hostEl.getAttribute('aria-invalid')).toBe('true');
    expect(hostEl.getAttribute('aria-describedby')).toBe(
      `${hostEl.id}-description ${hostEl.id}-error ${hostEl.id}-checkbox-description`,
    );
    expect(hostEl.className).toContain('focus-visible:focus-ring-destructive');
    expect(boxEl.className).toContain('border-destructive');

    hostEl.click();
    fixture.detectChanges();

    expect(control.value).toBe(true);
    expect(hostEl.getAttribute('aria-invalid')).toBeNull();
    expect(boxEl.className).not.toContain('border-destructive');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    hostEl.click();
    fixture.detectChanges();

    expect(control.value).toBe(false);
    expect(hostEl.getAttribute('aria-invalid')).toBe('true');
    expect(boxEl.className).toContain('border-destructive');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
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
