import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MNV_FORM_FIELD_CONTROL, MnvFormFieldComponent } from '../form-field';
import { MnvCheckboxComponent } from './checkbox.component';
import {
  MnvCheckboxGroupComponent,
  MnvCheckboxGroupOrientation,
} from './checkbox-group.component';
import {
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
} from './checkbox-group.directive';
import { MnvCheckboxCompareFn } from './checkbox-group.tokens';

interface CourseItem {
  readonly id: string;
  readonly label: string;
}

const GROUP_ARIA_LABEL = 'Canais de notificação';
const GROUP_LABELLED_BY_ID = 'group-heading';
const GROUP_DESCRIBED_BY_ID = 'group-helper';
const FIELD_LABEL = 'Áreas de interesse';
const FIELD_DESCRIPTION = 'Selecione ao menos uma área para continuar.';
const CUSTOM_GROUP_CLASS = 'max-w-md';

const COURSE_ITEMS: readonly CourseItem[] = [
  { id: 'algorithms', label: 'Algoritmos' },
  { id: 'databases', label: 'Banco de Dados' },
  { id: 'compilers', label: 'Compiladores' },
];

const compareCoursesById: MnvCheckboxCompareFn<CourseItem> = (a, b) => a.id === b.id;

@Component({
  imports: [MnvCheckboxGroupComponent, MnvCheckboxComponent],
  template: `
    <mnv-checkbox-group
      [(value)]="selected"
      [orientation]="orientation()"
      [disabled]="disabled()"
      [aria-label]="ariaLabel()"
      [class]="extraClass()"
    >
      <mnv-checkbox value="email">E-mail</mnv-checkbox>
      <mnv-checkbox value="sms">SMS</mnv-checkbox>
      <mnv-checkbox value="push" [disabled]="thirdDisabled()">Push</mnv-checkbox>
    </mnv-checkbox-group>
  `,
})
class CheckboxGroupHostComponent {
  readonly selected = signal<readonly string[]>(['email']);
  readonly orientation = signal<MnvCheckboxGroupOrientation>('vertical');
  readonly disabled = signal(false);
  readonly thirdDisabled = signal(false);
  readonly ariaLabel = signal<string | undefined>(GROUP_ARIA_LABEL);
  readonly extraClass = signal('');
}

@Component({
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvCheckboxGroupComponent, MnvCheckboxComponent],
  template: `
    <mnv-form-field [label]="fieldLabel" [description]="fieldDescription">
      <mnv-checkbox-group [formControl]="control">
        <mnv-checkbox value="ai">Inteligência Artificial</mnv-checkbox>
        <mnv-checkbox value="hci">Interação Humano-Computador</mnv-checkbox>
      </mnv-checkbox-group>
    </mnv-form-field>
  `,
})
class ReactiveFormFieldCheckboxGroupHostComponent {
  readonly fieldLabel = FIELD_LABEL;
  readonly fieldDescription = FIELD_DESCRIPTION;
  readonly control = new FormControl<readonly string[]>([], {
    nonNullable: true,
    validators: [Validators.required],
  });
}

@Component({
  imports: [FormsModule, MnvCheckboxGroupComponent, MnvCheckboxComponent],
  template: `
    <mnv-checkbox-group [(ngModel)]="selected" [aria-label]="ariaLabel">
      <mnv-checkbox value="a">Opção A</mnv-checkbox>
      <mnv-checkbox value="b">Opção B</mnv-checkbox>
    </mnv-checkbox-group>
  `,
})
class NgModelCheckboxGroupHostComponent {
  readonly ariaLabel = GROUP_ARIA_LABEL;
  readonly selected = signal<readonly string[]>(['b']);
}

@Component({
  imports: [MnvCheckboxGroupComponent, MnvCheckboxComponent],
  template: `
    <mnv-checkbox-group
      [(value)]="selected"
      [compareWith]="compareById"
      [aria-label]="ariaLabel"
    >
      @for (course of courses; track course.id) {
        <mnv-checkbox [value]="course">{{ course.label }}</mnv-checkbox>
      }
    </mnv-checkbox-group>
  `,
})
class CompareWithCheckboxGroupHostComponent {
  readonly ariaLabel = GROUP_ARIA_LABEL;
  readonly courses = COURSE_ITEMS;
  readonly compareById = compareCoursesById;
  readonly selected = signal<readonly CourseItem[]>([{ id: 'databases', label: 'Cópia externa' }]);
}

@Component({
  imports: [ReactiveFormsModule, MnvCheckboxGroupDirective, MnvCheckboxOptionDirective],
  template: `
    <h2 [id]="labelledById">{{ fieldLabel }}</h2>
    <p [id]="describedById">{{ fieldDescription }}</p>
    <div
      mnvCheckboxGroup
      [formControl]="control"
      [compareWith]="compareById"
      [aria-labelledby]="labelledById"
      [aria-describedby]="describedById"
      class="flex flex-col gap-tight"
    >
      @for (course of courses; track course.id) {
        <div
          mnvCheckboxOption
          [value]="course"
          class="rounded-default border border-default p-default data-[checked]:border-primary data-[checked]:bg-primary-soft"
        >
          {{ course.label }}
        </div>
      }
    </div>
  `,
})
class CustomCardsDirectiveHostComponent {
  readonly labelledById = GROUP_LABELLED_BY_ID;
  readonly describedById = GROUP_DESCRIBED_BY_ID;
  readonly fieldLabel = FIELD_LABEL;
  readonly fieldDescription = FIELD_DESCRIPTION;
  readonly courses = COURSE_ITEMS;
  readonly compareById = compareCoursesById;
  readonly control = new FormControl<readonly CourseItem[]>([{ id: 'algorithms', label: 'Algoritmos' }], {
    nonNullable: true,
    validators: [Validators.required],
  });
}

@Component({
  imports: [MnvCheckboxGroupDirective, MnvCheckboxOptionDirective],
  template: `
    <div
      mnvCheckboxGroup
      [(value)]="selected"
      [disabled]="groupDisabled()"
      [aria-label]="ariaLabel"
    >
      <div mnvCheckboxOption value="a">Opção A</div>
      <div mnvCheckboxOption value="b" [disabled]="optionDisabled()">Opção B</div>
    </div>
  `,
})
class DisabledDirectiveHostComponent {
  readonly ariaLabel = GROUP_ARIA_LABEL;
  readonly selected = signal<readonly string[]>(['a']);
  readonly groupDisabled = signal(false);
  readonly optionDisabled = signal(true);
}

describe('MnvCheckboxGroupComponent and Directives', () => {
  it('renders role="group" with vertical/horizontal orientation, custom class and syncs [(value)] with child checkboxes', () => {
    const fixture = TestBed.createComponent(CheckboxGroupHostComponent);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('mnv-checkbox-group') as HTMLElement;
    const checkboxes = Array.from(
      groupEl.querySelectorAll('mnv-checkbox'),
    ) as HTMLElement[];

    expect(groupEl.id).toMatch(/^mnv-checkbox-group-\d+$/);
    expect(groupEl.getAttribute('role')).toBe('group');
    expect(groupEl.getAttribute('aria-label')).toBe(GROUP_ARIA_LABEL);
    expect(groupEl.className).toContain('flex');
    expect(groupEl.className).toContain('flex-col');
    expect(groupEl.className).toContain('gap-tight');

    expect(checkboxes).toHaveLength(3);
    expect(checkboxes[0].getAttribute('aria-checked')).toBe('true');
    expect(checkboxes[0].hasAttribute('data-checked')).toBe(true);
    expect(checkboxes[1].getAttribute('aria-checked')).toBe('false');
    expect(checkboxes[2].getAttribute('aria-checked')).toBe('false');

    checkboxes[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toEqual(['email', 'sms']);
    expect(checkboxes[1].getAttribute('aria-checked')).toBe('true');

    checkboxes[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toEqual(['sms']);
    expect(checkboxes[0].getAttribute('aria-checked')).toBe('false');

    fixture.componentInstance.orientation.set('horizontal');
    fixture.componentInstance.extraClass.set(CUSTOM_GROUP_CLASS);
    fixture.detectChanges();

    expect(groupEl.className).toContain('flex-row');
    expect(groupEl.className).toContain('flex-wrap');
    expect(groupEl.className).toContain('gap-default');
    expect(groupEl.className).toContain(CUSTOM_GROUP_CLASS);
  });

  it('disables all child checkboxes when group is disabled and respects individual child disabled state', () => {
    const fixture = TestBed.createComponent(CheckboxGroupHostComponent);
    fixture.componentInstance.thirdDisabled.set(true);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('mnv-checkbox-group') as HTMLElement;
    const checkboxes = Array.from(
      groupEl.querySelectorAll('mnv-checkbox'),
    ) as HTMLElement[];

    expect(checkboxes[2].getAttribute('aria-disabled')).toBe('true');
    expect(checkboxes[2].getAttribute('tabindex')).toBe('-1');
    checkboxes[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['email']);

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(groupEl.getAttribute('aria-disabled')).toBe('true');
    expect(groupEl.hasAttribute('data-disabled')).toBe(true);
    for (const checkboxEl of checkboxes) {
      const boxEl = checkboxEl.firstElementChild as HTMLElement;
      expect(checkboxEl.getAttribute('aria-disabled')).toBe('true');
      expect(checkboxEl.getAttribute('tabindex')).toBe('-1');
      expect(boxEl.className).toContain('bg-disabled');
    }

    checkboxes[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['email']);
  });

  it('integrates mnv-checkbox-group with mnv-form-field and FormControl validation', () => {
    const fixture = TestBed.createComponent(ReactiveFormFieldCheckboxGroupHostComponent);
    fixture.detectChanges();

    const groupDebugEl = fixture.debugElement.query(By.directive(MnvCheckboxGroupComponent));
    const groupDirective = groupDebugEl.injector.get(MnvCheckboxGroupDirective);
    const providedControl = groupDebugEl.injector.get(MNV_FORM_FIELD_CONTROL);
    const groupEl = fixture.nativeElement.querySelector('mnv-checkbox-group') as HTMLElement;
    const checkboxes = Array.from(
      groupEl.querySelectorAll('mnv-checkbox'),
    ) as HTMLElement[];
    const firstBoxEl = checkboxes[0].firstElementChild as HTMLElement;
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const control = fixture.componentInstance.control;

    expect(providedControl).toBe(groupDirective);
    expect(labelEl.getAttribute('for')).toBe(groupEl.id);
    expect(labelEl.querySelector('span[aria-hidden="true"]')?.textContent?.trim()).toBe('*');
    expect(groupEl.getAttribute('aria-invalid')).toBeNull();
    expect(groupEl.getAttribute('aria-describedby')).toBe(`${groupEl.id}-description`);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    control.markAsTouched();
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent?.trim()).toBe('Campo obrigatório.');
    expect(groupEl.getAttribute('aria-invalid')).toBe('true');
    expect(groupEl.hasAttribute('data-invalid')).toBe(true);
    expect(groupEl.getAttribute('aria-describedby')).toBe(
      `${groupEl.id}-description ${groupEl.id}-error`,
    );
    expect(firstBoxEl.className).toContain('border-destructive');
    expect(checkboxes[0].className).toContain('focus-visible:focus-ring-destructive');

    checkboxes[0].click();
    fixture.detectChanges();

    expect(control.value).toEqual(['ai']);
    expect(groupEl.getAttribute('aria-invalid')).toBeNull();
    expect(groupEl.hasAttribute('data-invalid')).toBe(false);
    expect(firstBoxEl.className).not.toContain('border-destructive');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    checkboxes[0].click();
    fixture.detectChanges();

    expect(control.value).toEqual([]);
    expect(groupEl.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();

    control.disable();
    fixture.detectChanges();

    expect(groupEl.getAttribute('aria-disabled')).toBe('true');
    expect(firstBoxEl.className).toContain('bg-disabled');

    checkboxes[1].click();
    fixture.detectChanges();
    expect(control.value).toEqual([]);

    control.enable();
    fixture.detectChanges();
    expect(groupEl.getAttribute('aria-disabled')).toBeNull();
    expect(firstBoxEl.className).not.toContain('bg-disabled');
  });

  it('integrates mnv-checkbox-group with template-driven ngModel two-way binding', async () => {
    const fixture = TestBed.createComponent(NgModelCheckboxGroupHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const checkboxes = Array.from(
      fixture.nativeElement.querySelectorAll('mnv-checkbox'),
    ) as HTMLElement[];

    expect(checkboxes[0].getAttribute('aria-checked')).toBe('false');
    expect(checkboxes[1].getAttribute('aria-checked')).toBe('true');

    checkboxes[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toEqual(['b', 'a']);
    expect(checkboxes[0].getAttribute('aria-checked')).toBe('true');

    fixture.componentInstance.selected.set(['a']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(checkboxes[0].getAttribute('aria-checked')).toBe('true');
    expect(checkboxes[1].getAttribute('aria-checked')).toBe('false');
  });

  it('supports compareWith for object values in mnv-checkbox-group', () => {
    const fixture = TestBed.createComponent(CompareWithCheckboxGroupHostComponent);
    fixture.detectChanges();

    const checkboxes = Array.from(
      fixture.nativeElement.querySelectorAll('mnv-checkbox'),
    ) as HTMLElement[];

    expect(checkboxes[0].getAttribute('aria-checked')).toBe('false');
    expect(checkboxes[1].getAttribute('aria-checked')).toBe('true');
    expect(checkboxes[2].getAttribute('aria-checked')).toBe('false');

    checkboxes[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual([]);

    checkboxes[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual([COURSE_ITEMS[2]]);
  });

  it('supports headless mnvCheckboxGroup and mnvCheckboxOption directives on custom card elements via click, Space, Enter and blur', () => {
    const fixture = TestBed.createComponent(CustomCardsDirectiveHostComponent);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('[mnvCheckboxGroup]') as HTMLElement;
    const options = Array.from(
      groupEl.querySelectorAll('[mnvCheckboxOption]'),
    ) as HTMLElement[];
    const control = fixture.componentInstance.control;

    expect(groupEl.getAttribute('role')).toBe('group');
    expect(groupEl.getAttribute('aria-labelledby')).toBe(GROUP_LABELLED_BY_ID);
    expect(groupEl.getAttribute('aria-describedby')).toBe(GROUP_DESCRIBED_BY_ID);

    expect(options[0].getAttribute('role')).toBe('checkbox');
    expect(options[0].getAttribute('tabindex')).toBe('0');
    expect(options[0].getAttribute('aria-checked')).toBe('true');
    expect(options[0].hasAttribute('data-checked')).toBe(true);

    expect(options[1].getAttribute('aria-checked')).toBe('false');
    expect(options[1].hasAttribute('data-checked')).toBe(false);

    options[1].click();
    fixture.detectChanges();
    expect(control.value).toEqual([COURSE_ITEMS[0], COURSE_ITEMS[1]]);
    expect(options[1].getAttribute('aria-checked')).toBe('true');
    expect(options[1].hasAttribute('data-checked')).toBe(true);

    const spaceEvent = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    options[1].dispatchEvent(spaceEvent);
    fixture.detectChanges();
    expect(spaceEvent.defaultPrevented).toBe(true);
    expect(control.value).toEqual([COURSE_ITEMS[0]]);
    expect(options[1].getAttribute('aria-checked')).toBe('false');

    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    options[1].dispatchEvent(enterEvent);
    fixture.detectChanges();
    expect(enterEvent.defaultPrevented).toBe(true);
    expect(control.value).toEqual([COURSE_ITEMS[0], COURSE_ITEMS[1]]);

    options[0].click();
    options[1].click();
    options[1].dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(control.touched).toBe(true);
    expect(control.value).toEqual([]);
    expect(groupEl.getAttribute('aria-invalid')).toBe('true');
    expect(groupEl.hasAttribute('data-invalid')).toBe(true);

    control.disable();
    fixture.detectChanges();
    expect(groupEl.getAttribute('aria-disabled')).toBe('true');
    expect(options[0].getAttribute('tabindex')).toBe('-1');
    expect(options[0].getAttribute('aria-disabled')).toBe('true');
  });

  it('blocks interactions on disabled mnvCheckboxOption and disabled mnvCheckboxGroup', () => {
    const fixture = TestBed.createComponent(DisabledDirectiveHostComponent);
    fixture.detectChanges();

    const groupEl = fixture.nativeElement.querySelector('[mnvCheckboxGroup]') as HTMLElement;
    const options = Array.from(
      groupEl.querySelectorAll('[mnvCheckboxOption]'),
    ) as HTMLElement[];

    expect(options[1].getAttribute('tabindex')).toBe('-1');
    expect(options[1].getAttribute('aria-disabled')).toBe('true');
    expect(options[1].hasAttribute('data-disabled')).toBe(true);

    options[1].click();
    options[1].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    options[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['a']);

    fixture.componentInstance.groupDisabled.set(true);
    fixture.detectChanges();

    expect(groupEl.getAttribute('aria-disabled')).toBe('true');
    expect(groupEl.hasAttribute('data-disabled')).toBe(true);
    expect(options[0].getAttribute('tabindex')).toBe('-1');
    expect(options[0].getAttribute('aria-disabled')).toBe('true');

    options[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['a']);
  });
});
