import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  MNV_TABS_STATE,
  MnvTabDirective,
  MnvTabLinkDirective,
  MnvTabListComponent,
  MnvTabPanelDirective,
  MnvTabsComponent,
  MnvTabsSize,
  MnvTabsVariant,
} from './index';

const TAB_OVERVIEW_VALUE = 'overview';
const TAB_STUDENTS_VALUE = 'students';
const TAB_GRADES_VALUE = 'grades';
const TAB_SETTINGS_VALUE = 'settings';

const TAB_OVERVIEW_LABEL = 'Visão geral';
const TAB_STUDENTS_LABEL = 'Estudantes';
const TAB_GRADES_LABEL = 'Avaliações';
const TAB_SETTINGS_LABEL = 'Configurações';

const PANEL_OVERVIEW_TEXT = 'Resumo da disciplina e avisos recentes.';
const PANEL_STUDENTS_TEXT = 'Lista de estudantes matriculados.';
const PANEL_GRADES_TEXT = 'Notas e critérios de avaliação.';
const PANEL_SETTINGS_TEXT = 'Preferências avançadas da turma.';

const TAB_LIST_ARIA_LABEL = 'Seções da disciplina';
const ROUTE_NAV_ARIA_LABEL = 'Navegação entre páginas do curso';
const CUSTOM_TABS_CLASS = 'mt-4';
const CUSTOM_LIST_CLASS = 'mb-2';
const CUSTOM_TAB_CLASS = 'tracking-wide';
const CUSTOM_PANEL_CLASS = 'pt-4 flex flex-col';
const CUSTOM_LINK_CLASS = 'uppercase';

const LINK_SUMMARY_LABEL = 'Resumo';
const LINK_SYLLABUS_LABEL = 'Ementa';
const LINK_MATERIALS_LABEL = 'Materiais';

@Component({
  imports: [MnvTabsComponent, MnvTabListComponent, MnvTabDirective, MnvTabPanelDirective],
  template: `
    <mnv-tabs
      [(value)]="selectedTab"
      [variant]="variant()"
      [size]="size()"
      [class]="tabsClass()"
    >
      <mnv-tab-list [aria-label]="tabListAriaLabel()" [class]="listClass()">
        <button
          mnvTab
          [value]="overviewValue"
          [disabled]="firstDisabled()"
          [class]="tabClass()"
        >
          {{ overviewLabel }}
        </button>
        <button mnvTab [value]="studentsValue" [disabled]="secondDisabled()">
          {{ studentsLabel }}
        </button>
        <button mnvTab [value]="gradesValue" [disabled]="thirdDisabled()">
          {{ gradesLabel }}
        </button>
        <button mnvTab [value]="settingsValue">
          {{ settingsLabel }}
        </button>
      </mnv-tab-list>

      <div [mnvTabPanel]="overviewValue" [class]="panelClass()">{{ overviewPanelText }}</div>
      <div [mnvTabPanel]="studentsValue">{{ studentsPanelText }}</div>
      <div [mnvTabPanel]="gradesValue">{{ gradesPanelText }}</div>
      <div [mnvTabPanel]="settingsValue">{{ settingsPanelText }}</div>
    </mnv-tabs>
  `,
})
class TabsHostComponent {
  readonly overviewValue = TAB_OVERVIEW_VALUE;
  readonly studentsValue = TAB_STUDENTS_VALUE;
  readonly gradesValue = TAB_GRADES_VALUE;
  readonly settingsValue = TAB_SETTINGS_VALUE;

  readonly overviewLabel = TAB_OVERVIEW_LABEL;
  readonly studentsLabel = TAB_STUDENTS_LABEL;
  readonly gradesLabel = TAB_GRADES_LABEL;
  readonly settingsLabel = TAB_SETTINGS_LABEL;

  readonly overviewPanelText = PANEL_OVERVIEW_TEXT;
  readonly studentsPanelText = PANEL_STUDENTS_TEXT;
  readonly gradesPanelText = PANEL_GRADES_TEXT;
  readonly settingsPanelText = PANEL_SETTINGS_TEXT;

  readonly selectedTab = signal<string | null>(null);
  readonly variant = signal<MnvTabsVariant>('underline');
  readonly size = signal<MnvTabsSize>('md');
  readonly tabListAriaLabel = signal(TAB_LIST_ARIA_LABEL);
  readonly firstDisabled = signal(false);
  readonly secondDisabled = signal(false);
  readonly thirdDisabled = signal(false);
  readonly tabsClass = signal('');
  readonly listClass = signal('');
  readonly tabClass = signal('');
  readonly panelClass = signal('');
}

@Component({
  imports: [MnvTabListComponent, MnvTabLinkDirective],
  template: `
    <nav
      mnvTabList
      [variant]="variant()"
      [size]="size()"
      [aria-label]="ariaLabel()"
      [class]="listClass()"
    >
      <a
        mnvTabLink
        href="#resumo"
        [active]="summaryActive()"
        [class]="linkClass()"
        (click)="onSummaryClick($event)"
      >
        {{ summaryLabel }}
      </a>
      <a
        mnvTabLink
        href="#ementa"
        [active]="syllabusActive()"
        [disabled]="syllabusDisabled()"
        (click)="onSyllabusClick($event)"
      >
        {{ syllabusLabel }}
      </a>
      <a mnvTabLink href="#materiais" [disabled]="true" (click)="onMaterialsClick($event)">
        {{ materialsLabel }}
      </a>
    </nav>
  `,
})
class TabLinksHostComponent {
  readonly summaryLabel = LINK_SUMMARY_LABEL;
  readonly syllabusLabel = LINK_SYLLABUS_LABEL;
  readonly materialsLabel = LINK_MATERIALS_LABEL;

  readonly variant = signal<MnvTabsVariant>('underline');
  readonly size = signal<MnvTabsSize>('md');
  readonly ariaLabel = signal(ROUTE_NAV_ARIA_LABEL);
  readonly listClass = signal('');
  readonly linkClass = signal('');
  readonly summaryActive = signal(true);
  readonly syllabusActive = signal(false);
  readonly syllabusDisabled = signal(false);

  readonly summaryClicks = signal(0);
  readonly syllabusClicks = signal(0);
  readonly materialsClicks = signal(0);

  onSummaryClick(event: MouseEvent): void {
    event.preventDefault();
    this.summaryClicks.update((count) => count + 1);
  }

  onSyllabusClick(event: MouseEvent): void {
    event.preventDefault();
    this.syllabusClicks.update((count) => count + 1);
  }

  onMaterialsClick(event: MouseEvent): void {
    event.preventDefault();
    this.materialsClicks.update((count) => count + 1);
  }
}

function getTabButtons(rootEl: HTMLElement): HTMLButtonElement[] {
  return Array.from(rootEl.querySelectorAll('button[mnvTab]'));
}

function getTabPanels(rootEl: HTMLElement): HTMLElement[] {
  return Array.from(rootEl.querySelectorAll('[role="tabpanel"]'));
}

function getTabLinks(rootEl: HTMLElement): HTMLAnchorElement[] {
  return Array.from(rootEl.querySelectorAll('a[mnvTabLink]'));
}

function dispatchTabKey(tabButton: HTMLButtonElement, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  tabButton.dispatchEvent(event);
  return event;
}

describe('MnvTabsComponent', () => {
  it('auto-selects the first enabled tab when value starts null and wires WAI-ARIA relationships', () => {
    const fixture = TestBed.createComponent(TabsHostComponent);
    fixture.detectChanges();

    const tabsEl = fixture.nativeElement.querySelector('mnv-tabs') as HTMLElement;
    const tabListEl = fixture.nativeElement.querySelector('mnv-tab-list') as HTMLElement;
    const buttons = getTabButtons(fixture.nativeElement);
    const panels = getTabPanels(fixture.nativeElement);
    const providedState = fixture.debugElement.children[0].injector.get(MNV_TABS_STATE);

    expect(providedState.activeValue()).toBe(TAB_OVERVIEW_VALUE);
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_OVERVIEW_VALUE);
    expect(tabsEl.className).toContain('block');
    expect(tabListEl.getAttribute('role')).toBe('tablist');
    expect(tabListEl.getAttribute('aria-orientation')).toBe('horizontal');
    expect(tabListEl.getAttribute('aria-label')).toBe(TAB_LIST_ARIA_LABEL);

    expect(buttons).toHaveLength(4);
    expect(panels).toHaveLength(4);

    buttons.forEach((button, index) => {
      const panel = panels[index];
      expect(button.getAttribute('type')).toBe('button');
      expect(button.getAttribute('role')).toBe('tab');
      expect(button.getAttribute('aria-controls')).toBe(panel.getAttribute('id'));
      expect(panel.getAttribute('role')).toBe('tabpanel');
      expect(panel.getAttribute('aria-labelledby')).toBe(button.getAttribute('id'));
    });

    expect(buttons[0].getAttribute('aria-selected')).toBe('true');
    expect(buttons[0].getAttribute('tabindex')).toBe('0');
    expect(buttons[0].hasAttribute('data-active')).toBe(true);
    expect(panels[0].hidden).toBe(false);
    expect(panels[0].getAttribute('tabindex')).toBe('0');
    expect(panels[0].textContent?.trim()).toBe(PANEL_OVERVIEW_TEXT);

    expect(buttons[1].getAttribute('aria-selected')).toBe('false');
    expect(buttons[1].getAttribute('tabindex')).toBe('-1');
    expect(buttons[1].hasAttribute('data-active')).toBe(false);
    expect(panels[1].hidden).toBe(true);
    expect(panels[1].getAttribute('tabindex')).toBeNull();
    expect(panels[1].className).toContain('hidden');
  });

  it('skips initial disabled tabs during auto-selection and supports controlled [(value)]', () => {
    const firstDisabledFixture = TestBed.createComponent(TabsHostComponent);
    firstDisabledFixture.componentInstance.firstDisabled.set(true);
    firstDisabledFixture.detectChanges();

    expect(firstDisabledFixture.componentInstance.selectedTab()).toBe(TAB_STUDENTS_VALUE);
    const firstDisabledButtons = getTabButtons(firstDisabledFixture.nativeElement);
    expect(firstDisabledButtons[0].getAttribute('aria-selected')).toBe('false');
    expect(firstDisabledButtons[1].getAttribute('aria-selected')).toBe('true');

    const controlledFixture = TestBed.createComponent(TabsHostComponent);
    controlledFixture.componentInstance.selectedTab.set(TAB_GRADES_VALUE);
    controlledFixture.detectChanges();

    const controlledButtons = getTabButtons(controlledFixture.nativeElement);
    const controlledPanels = getTabPanels(controlledFixture.nativeElement);
    expect(controlledButtons[2].getAttribute('aria-selected')).toBe('true');
    expect(controlledPanels[2].hidden).toBe(false);
    expect(controlledPanels[0].hidden).toBe(true);

    controlledButtons[1].click();
    controlledFixture.detectChanges();

    expect(controlledFixture.componentInstance.selectedTab()).toBe(TAB_STUDENTS_VALUE);
    expect(controlledButtons[1].getAttribute('aria-selected')).toBe('true');
    expect(controlledPanels[1].hidden).toBe(false);
    expect(controlledPanels[2].hidden).toBe(true);
  });

  it('supports keyboard navigation (ArrowRight, ArrowLeft, Home, End) skipping disabled tabs with wrap-around', () => {
    const fixture = TestBed.createComponent(TabsHostComponent);
    fixture.componentInstance.secondDisabled.set(true);
    fixture.detectChanges();

    const buttons = getTabButtons(fixture.nativeElement);
    buttons[0].focus();

    const rightFromFirst = dispatchTabKey(buttons[0], 'ArrowRight');
    fixture.detectChanges();
    expect(rightFromFirst.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_GRADES_VALUE);
    expect(document.activeElement).toBe(buttons[2]);
    expect(buttons[2].getAttribute('tabindex')).toBe('0');

    dispatchTabKey(buttons[2], 'ArrowRight');
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_SETTINGS_VALUE);
    expect(document.activeElement).toBe(buttons[3]);

    dispatchTabKey(buttons[3], 'ArrowRight');
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_OVERVIEW_VALUE);
    expect(document.activeElement).toBe(buttons[0]);

    dispatchTabKey(buttons[0], 'ArrowLeft');
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_SETTINGS_VALUE);
    expect(document.activeElement).toBe(buttons[3]);

    dispatchTabKey(buttons[3], 'ArrowLeft');
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_GRADES_VALUE);

    dispatchTabKey(buttons[2], 'ArrowLeft');
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_OVERVIEW_VALUE);
    expect(document.activeElement).toBe(buttons[0]);

    dispatchTabKey(buttons[0], 'End');
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_SETTINGS_VALUE);
    expect(document.activeElement).toBe(buttons[3]);

    dispatchTabKey(buttons[3], 'Home');
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_OVERVIEW_VALUE);
    expect(document.activeElement).toBe(buttons[0]);
  });

  it('applies neutral disabled tokens, aria-disabled and blocks interaction on disabled tabs', () => {
    const fixture = TestBed.createComponent(TabsHostComponent);
    fixture.componentInstance.secondDisabled.set(true);
    fixture.detectChanges();

    const buttons = getTabButtons(fixture.nativeElement);
    const disabledTab = buttons[1];

    expect(disabledTab.disabled).toBe(true);
    expect(disabledTab.getAttribute('aria-disabled')).toBe('true');
    expect(disabledTab.hasAttribute('data-disabled')).toBe(true);
    expect(disabledTab.getAttribute('tabindex')).toBe('-1');
    expect(disabledTab.className).toContain('text-disabled');
    expect(disabledTab.className).toContain('cursor-not-allowed');
    expect(disabledTab.className).not.toContain('hover:text-foreground');

    disabledTab.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedTab()).toBe(TAB_OVERVIEW_VALUE);
  });

  it('renders underline and pills variants with sm and md sizes and merges custom classes via cn()', () => {
    const fixture = TestBed.createComponent(TabsHostComponent);
    fixture.componentInstance.tabsClass.set(CUSTOM_TABS_CLASS);
    fixture.componentInstance.listClass.set(CUSTOM_LIST_CLASS);
    fixture.componentInstance.tabClass.set(CUSTOM_TAB_CLASS);
    fixture.componentInstance.panelClass.set(CUSTOM_PANEL_CLASS);
    fixture.detectChanges();

    const tabsEl = fixture.nativeElement.querySelector('mnv-tabs') as HTMLElement;
    const listEl = fixture.nativeElement.querySelector('mnv-tab-list') as HTMLElement;
    const buttons = getTabButtons(fixture.nativeElement);
    const panels = getTabPanels(fixture.nativeElement);

    expect(tabsEl.className).toContain(CUSTOM_TABS_CLASS);
    expect(listEl.className).toContain('shadow-[inset_0_-1px_0_0_var(--mnv-border)]');
    expect(listEl.className).toContain('scrollbar-subtle');
    expect(listEl.className).toContain(CUSTOM_LIST_CLASS);

    expect(buttons[0].className).toContain('border-b-2');
    expect(buttons[0].className).toContain('focus-visible:-outline-offset-2');
    expect(buttons[0].className).toContain('border-primary');
    expect(buttons[0].className).toContain('text-primary');
    expect(buttons[0].className).toContain('font-medium');
    expect(buttons[0].className).toContain('h-control-md');
    expect(buttons[0].className).toContain('text-base');
    expect(buttons[0].className).toContain(CUSTOM_TAB_CLASS);
    expect(buttons[1].className).toContain('border-transparent');
    expect(buttons[1].className).toContain('text-muted');
    expect(buttons[1].className).toContain('hover:text-foreground');

    expect(panels[0].className).toContain('flex');
    expect(panels[0].className).not.toContain('hidden');

    fixture.componentInstance.variant.set('pills');
    fixture.componentInstance.size.set('sm');
    fixture.detectChanges();

    expect(listEl.className).toContain('inline-flex');
    expect(listEl.className).toContain('bg-surface-muted');
    expect(listEl.className).toContain('p-1');
    expect(listEl.className).toContain('rounded-default');

    expect(buttons[0].className).toContain('bg-surface');
    expect(buttons[0].className).toContain('text-foreground');
    expect(buttons[0].className).toContain('shadow-sm');
    expect(buttons[0].className).toContain('rounded-default');
    expect(buttons[0].className).toContain('h-control-sm');
    expect(buttons[0].className).toContain('text-sm');
    expect(buttons[1].className).toContain('text-muted');
    expect(buttons[1].className).toContain('rounded-default');
  });
});

describe('MnvTabListComponent with MnvTabLinkDirective', () => {
  it('renders isolated nav[mnvTabList] without role="tablist" and inherits own variant and size', () => {
    const fixture = TestBed.createComponent(TabLinksHostComponent);
    fixture.componentInstance.listClass.set(CUSTOM_LIST_CLASS);
    fixture.componentInstance.linkClass.set(CUSTOM_LINK_CLASS);
    fixture.detectChanges();

    const navEl = fixture.nativeElement.querySelector('nav[mnvTabList]') as HTMLElement;
    const links = getTabLinks(fixture.nativeElement);

    expect(navEl.getAttribute('role')).toBeNull();
    expect(navEl.getAttribute('aria-orientation')).toBeNull();
    expect(navEl.getAttribute('aria-label')).toBe(ROUTE_NAV_ARIA_LABEL);
    expect(navEl.className).toContain('shadow-[inset_0_-1px_0_0_var(--mnv-border)]');
    expect(navEl.className).toContain(CUSTOM_LIST_CLASS);

    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[0].hasAttribute('data-active')).toBe(true);
    expect(links[0].className).toContain('border-primary');
    expect(links[0].className).toContain('text-primary');
    expect(links[0].className).toContain('h-control-md');
    expect(links[0].className).toContain(CUSTOM_LINK_CLASS);

    expect(links[1].getAttribute('aria-current')).toBeNull();
    expect(links[1].className).toContain('text-muted');

    fixture.componentInstance.variant.set('pills');
    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.summaryActive.set(false);
    fixture.componentInstance.syllabusActive.set(true);
    fixture.detectChanges();

    expect(navEl.className).toContain('bg-surface-muted');
    expect(links[0].getAttribute('aria-current')).toBeNull();
    expect(links[1].getAttribute('aria-current')).toBe('page');
    expect(links[1].className).toContain('bg-surface');
    expect(links[1].className).toContain('shadow-sm');
    expect(links[1].className).toContain('h-control-sm');
  });

  it('blocks clicks in capture phase and applies disabled tokens on a[mnvTabLink]', () => {
    const fixture = TestBed.createComponent(TabLinksHostComponent);
    fixture.detectChanges();

    const links = getTabLinks(fixture.nativeElement);
    const activeLink = links[0];
    const disabledLink = links[2];

    expect(disabledLink.getAttribute('aria-disabled')).toBe('true');
    expect(disabledLink.getAttribute('tabindex')).toBe('-1');
    expect(disabledLink.hasAttribute('data-disabled')).toBe(true);
    expect(disabledLink.className).toContain('text-disabled');
    expect(disabledLink.className).toContain('cursor-not-allowed');
    expect(disabledLink.className).not.toContain('hover:text-foreground');

    activeLink.click();
    disabledLink.click();
    expect(fixture.componentInstance.summaryClicks()).toBe(1);
    expect(fixture.componentInstance.materialsClicks()).toBe(0);

    fixture.componentInstance.syllabusActive.set(true);
    fixture.componentInstance.syllabusDisabled.set(true);
    fixture.detectChanges();

    expect(links[1].getAttribute('aria-current')).toBeNull();
    links[1].click();
    expect(fixture.componentInstance.syllabusClicks()).toBe(0);
  });
});
