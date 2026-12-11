import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  MnvAccordionComponent,
  MnvAccordionHeadingLevel,
  MnvAccordionItemComponent,
  MnvAccordionTitleDirective,
  MnvAccordionType,
  MnvAccordionVariant,
} from './index';

const ITEM_SYLLABUS_VALUE = 'syllabus';
const ITEM_SCHEDULE_VALUE = 'schedule';
const ITEM_GRADING_VALUE = 'grading';

const ITEM_SYLLABUS_TITLE = 'Ementa da disciplina';
const ITEM_SCHEDULE_TITLE = 'Cronograma de aulas';
const ITEM_GRADING_TITLE = 'Critérios de avaliação';
const RICH_TITLE_TEXT = 'Critérios com destaque';

const ITEM_SYLLABUS_BODY = 'Tópicos abordados ao longo do semestre.';
const ITEM_SCHEDULE_BODY = 'Datas das aulas e entregas previstas.';
const ITEM_GRADING_BODY = 'Pesos das provas e trabalhos.';

const DEFAULT_HEADING_LEVEL = '3';
const CUSTOM_HEADING_LEVEL: MnvAccordionHeadingLevel = 2;
const CUSTOM_ACCORDION_CLASS = 'mt-4';
const CUSTOM_ITEM_CLASS = 'bg-surface-muted';

const TRIGGER_DISABLED_CLASSES = ['text-disabled', 'cursor-not-allowed'];
const CONTAINED_CLASSES = ['border', 'border-default', 'rounded-default'];
const DIVIDER_CLASSES = ['divide-y', 'divide-default'];

@Component({
  imports: [MnvAccordionComponent, MnvAccordionItemComponent, MnvAccordionTitleDirective],
  template: `
    <mnv-accordion
      [type]="type()"
      [collapsible]="collapsible()"
      [(value)]="value"
      [disabled]="disabled()"
      [variant]="variant()"
      [headingLevel]="headingLevel()"
      [class]="accordionClass()"
    >
      <mnv-accordion-item
        [value]="syllabusValue"
        [title]="syllabusTitle"
        [class]="itemClass()"
      >
        {{ syllabusBody }}
      </mnv-accordion-item>
      <mnv-accordion-item
        [value]="scheduleValue"
        [title]="scheduleTitle"
        [disabled]="scheduleDisabled()"
      >
        {{ scheduleBody }}
      </mnv-accordion-item>
      <mnv-accordion-item [value]="gradingValue" [title]="gradingTitle">
        <span mnvAccordionTitle>{{ richTitle }}</span>
        {{ gradingBody }}
      </mnv-accordion-item>
    </mnv-accordion>
  `,
})
class AccordionHostComponent {
  readonly syllabusValue = ITEM_SYLLABUS_VALUE;
  readonly scheduleValue = ITEM_SCHEDULE_VALUE;
  readonly gradingValue = ITEM_GRADING_VALUE;
  readonly syllabusTitle = ITEM_SYLLABUS_TITLE;
  readonly scheduleTitle = ITEM_SCHEDULE_TITLE;
  readonly gradingTitle = ITEM_GRADING_TITLE;
  readonly richTitle = RICH_TITLE_TEXT;
  readonly syllabusBody = ITEM_SYLLABUS_BODY;
  readonly scheduleBody = ITEM_SCHEDULE_BODY;
  readonly gradingBody = ITEM_GRADING_BODY;

  readonly type = signal<MnvAccordionType>('single');
  readonly collapsible = signal(false);
  readonly value = signal<string | string[] | null>(null);
  readonly disabled = signal(false);
  readonly scheduleDisabled = signal(false);
  readonly variant = signal<MnvAccordionVariant>('default');
  readonly headingLevel = signal<MnvAccordionHeadingLevel>(3);
  readonly accordionClass = signal('');
  readonly itemClass = signal('');
}

@Component({
  imports: [MnvAccordionComponent, MnvAccordionItemComponent],
  template: `
    <mnv-accordion>
      <mnv-accordion-item value="syllabus" title="Ementa da disciplina">
        Tópicos abordados ao longo do semestre.
      </mnv-accordion-item>
    </mnv-accordion>
  `,
})
class StaticAccordionHostComponent {}

function render(setup?: (host: AccordionHostComponent) => void) {
  const fixture = TestBed.createComponent(AccordionHostComponent);
  setup?.(fixture.componentInstance);
  fixture.detectChanges();
  return fixture;
}

function getAccordion(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('mnv-accordion');
}

function getItems(fixture: ComponentFixture<unknown>): HTMLElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('mnv-accordion-item'));
}

function getTriggers(fixture: ComponentFixture<unknown>): HTMLButtonElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('[role="heading"] > button'));
}

function getRegions(fixture: ComponentFixture<unknown>): HTMLElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('[role="region"]'));
}

function clickTrigger(fixture: ComponentFixture<unknown>, index: number): void {
  getTriggers(fixture)[index].click();
  fixture.detectChanges();
}

function expectOpenState(fixture: ComponentFixture<unknown>, expected: boolean[]): void {
  const triggers = getTriggers(fixture);
  const items = getItems(fixture);
  expected.forEach((open, index) => {
    expect(triggers[index].getAttribute('aria-expanded')).toBe(String(open));
    expect(items[index].hasAttribute('data-open')).toBe(open);
    expect(items[index].hasAttribute('data-closed')).toBe(!open);
  });
}

describe('MnvAccordionComponent', () => {
  it('renders closed items with default classes, headings and WAI-ARIA relationships', () => {
    const fixture = render();
    const accordion = getAccordion(fixture);
    const triggers = getTriggers(fixture);
    const regions = getRegions(fixture);

    expect(accordion.className).toContain('flex');
    DIVIDER_CLASSES.forEach((cls) => expect(accordion.classList).toContain(cls));
    expect(accordion.classList).not.toContain('rounded-default');
    expect(fixture.componentInstance.value()).toBeNull();

    expect(triggers).toHaveLength(3);
    expect(regions).toHaveLength(3);
    triggers.forEach((trigger, index) => {
      const heading = trigger.parentElement as HTMLElement;
      expect(heading.getAttribute('aria-level')).toBe(DEFAULT_HEADING_LEVEL);
      expect(trigger.getAttribute('type')).toBe('button');
      expect(trigger.getAttribute('aria-controls')).toBe(regions[index].id);
      expect(regions[index].getAttribute('aria-labelledby')).toBe(trigger.id);
    });
    expectOpenState(fixture, [false, false, false]);
  });

  it('keeps a single item open and ignores collapsing it when not collapsible', () => {
    const fixture = render();

    clickTrigger(fixture, 0);
    expect(fixture.componentInstance.value()).toBe(ITEM_SYLLABUS_VALUE);
    expectOpenState(fixture, [true, false, false]);

    clickTrigger(fixture, 1);
    expect(fixture.componentInstance.value()).toBe(ITEM_SCHEDULE_VALUE);
    expectOpenState(fixture, [false, true, false]);

    clickTrigger(fixture, 1);
    expect(fixture.componentInstance.value()).toBe(ITEM_SCHEDULE_VALUE);
    expectOpenState(fixture, [false, true, false]);
  });

  it('closes the open item in single mode when collapsible', () => {
    const fixture = render((host) => host.collapsible.set(true));

    clickTrigger(fixture, 0);
    expectOpenState(fixture, [true, false, false]);

    clickTrigger(fixture, 0);
    expect(fixture.componentInstance.value()).toBeNull();
    expectOpenState(fixture, [false, false, false]);
  });

  it('opens several items at once in multiple mode', () => {
    const fixture = render((host) => host.type.set('multiple'));

    clickTrigger(fixture, 0);
    clickTrigger(fixture, 2);
    expect(fixture.componentInstance.value()).toEqual([ITEM_SYLLABUS_VALUE, ITEM_GRADING_VALUE]);
    expectOpenState(fixture, [true, false, true]);

    clickTrigger(fixture, 0);
    expect(fixture.componentInstance.value()).toEqual([ITEM_GRADING_VALUE]);
    expectOpenState(fixture, [false, false, true]);
  });

  it('reflects value changes coming from the parent binding', () => {
    const fixture = render((host) => host.value.set(ITEM_SCHEDULE_VALUE));
    expectOpenState(fixture, [false, true, false]);

    fixture.componentInstance.value.set(ITEM_GRADING_VALUE);
    fixture.detectChanges();
    expectOpenState(fixture, [false, false, true]);

    const multipleFixture = render((host) => {
      host.type.set('multiple');
      host.value.set([ITEM_SYLLABUS_VALUE, ITEM_SCHEDULE_VALUE]);
    });
    expectOpenState(multipleFixture, [true, true, false]);
  });

  it('normalizes a value whose shape does not match the current type', () => {
    const fixture = render((host) => host.value.set(ITEM_SCHEDULE_VALUE));

    fixture.componentInstance.type.set('multiple');
    fixture.detectChanges();
    expectOpenState(fixture, [false, true, false]);

    clickTrigger(fixture, 0);
    expect(fixture.componentInstance.value()).toEqual([ITEM_SCHEDULE_VALUE, ITEM_SYLLABUS_VALUE]);

    fixture.componentInstance.type.set('single');
    fixture.detectChanges();
    expectOpenState(fixture, [false, true, false]);
  });

  it('blocks every item and applies neutral classes when the accordion is disabled', () => {
    const fixture = render((host) => host.disabled.set(true));
    const accordion = getAccordion(fixture);
    const triggers = getTriggers(fixture);

    expect(accordion.hasAttribute('data-disabled')).toBe(true);
    triggers.forEach((trigger) => {
      expect(trigger.disabled).toBe(true);
      TRIGGER_DISABLED_CLASSES.forEach((cls) => expect(trigger.classList).toContain(cls));
    });

    clickTrigger(fixture, 0);
    expect(fixture.componentInstance.value()).toBeNull();
    expectOpenState(fixture, [false, false, false]);
  });

  it('blocks only the disabled item', () => {
    const fixture = render((host) => host.scheduleDisabled.set(true));
    const items = getItems(fixture);
    const triggers = getTriggers(fixture);

    expect(items[1].hasAttribute('data-disabled')).toBe(true);
    expect(items[0].hasAttribute('data-disabled')).toBe(false);
    expect(triggers[1].disabled).toBe(true);
    expect(triggers[0].disabled).toBe(false);
    TRIGGER_DISABLED_CLASSES.forEach((cls) => expect(triggers[1].classList).toContain(cls));
    expect(triggers[0].classList).toContain('hover:bg-surface-hover');

    clickTrigger(fixture, 1);
    expect(fixture.componentInstance.value()).toBeNull();

    clickTrigger(fixture, 0);
    expect(fixture.componentInstance.value()).toBe(ITEM_SYLLABUS_VALUE);
  });

  it('renders the plain title or the [mnvAccordionTitle] slot and projects the body', () => {
    const fixture = render();
    const triggers = getTriggers(fixture);
    const regions = getRegions(fixture);

    expect(triggers[0].textContent?.trim()).toBe(ITEM_SYLLABUS_TITLE);
    expect(triggers[2].querySelector('[mnvAccordionTitle]')?.textContent?.trim()).toBe(
      RICH_TITLE_TEXT,
    );
    expect(triggers[2].textContent).not.toContain(ITEM_GRADING_TITLE);

    expect(regions[0].textContent?.trim()).toBe(ITEM_SYLLABUS_BODY);
    expect(regions[2].textContent?.trim()).toBe(ITEM_GRADING_BODY);
    expect(regions[2].textContent).not.toContain(RICH_TITLE_TEXT);
  });

  it('rotates the chevron and expands the content grid when open', () => {
    const fixture = render();
    const chevron = getTriggers(fixture)[0].querySelector('mnv-icon') as HTMLElement;
    const region = getRegions(fixture)[0];

    expect(chevron.classList).not.toContain('rotate-180');
    expect(region.classList).toContain('grid-rows-[0fr]');

    clickTrigger(fixture, 0);
    expect(chevron.classList).toContain('rotate-180');
    expect(region.classList).toContain('grid-rows-[1fr]');
  });

  it('applies the contained variant, heading level and custom classes', () => {
    const fixture = render((host) => {
      host.variant.set('contained');
      host.headingLevel.set(CUSTOM_HEADING_LEVEL);
      host.accordionClass.set(CUSTOM_ACCORDION_CLASS);
      host.itemClass.set(CUSTOM_ITEM_CLASS);
    });
    const accordion = getAccordion(fixture);

    CONTAINED_CLASSES.forEach((cls) => expect(accordion.classList).toContain(cls));
    DIVIDER_CLASSES.forEach((cls) => expect(accordion.classList).toContain(cls));
    expect(accordion.classList).toContain(CUSTOM_ACCORDION_CLASS);
    expect(getItems(fixture)[0].classList).toContain(CUSTOM_ITEM_CLASS);
    getTriggers(fixture).forEach((trigger) =>
      expect(trigger.parentElement?.getAttribute('aria-level')).toBe(String(CUSTOM_HEADING_LEVEL)),
    );
  });

  it('removes the native title attribute from the item host', () => {
    const fixture = TestBed.createComponent(StaticAccordionHostComponent);
    fixture.detectChanges();
    const item = getItems(fixture)[0];

    expect(item.hasAttribute('title')).toBe(false);
    expect(getTriggers(fixture)[0].textContent?.trim()).toBe(ITEM_SYLLABUS_TITLE);
  });
});
