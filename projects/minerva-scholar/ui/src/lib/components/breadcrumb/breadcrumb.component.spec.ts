import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvBreadcrumbItemComponent } from './breadcrumb-item.component';
import { MnvBreadcrumbComponent } from './breadcrumb.component';
import { MNV_BREADCRUMB_STATE, MnvBreadcrumbSeparator } from './breadcrumb.tokens';

const DEFAULT_ARIA_LABEL = 'Navegação estrutural';
const CUSTOM_ARIA_LABEL = 'Trilha acadêmica';
const HOME_LABEL = 'Início';
const COURSES_LABEL = 'Disciplinas';
const SECTION_LABEL = 'Algoritmos';
const CURRENT_PAGE_LABEL = 'Turma A';
const HOME_ICON = 'house';
const SECTION_ICON = 'books';
const CUSTOM_HOST_CLASS = 'py-2 border-b border-default';
const CUSTOM_ITEM_CLASS = 'tracking-wide';

@Component({
  imports: [MnvBreadcrumbComponent, MnvBreadcrumbItemComponent],
  template: `
    <mnv-breadcrumb
      [separator]="separator()"
      [aria-label]="ariaLabel()"
      [class]="extraClass()"
    >
      <mnv-breadcrumb-item [icon]="homeIcon()">
        <a href="/">{{ homeLabel }}</a>
      </mnv-breadcrumb-item>

      @if (showMiddle()) {
        <mnv-breadcrumb-item [icon]="middleIcon()" [class]="itemClass()">
          <a href="/disciplinas">{{ coursesLabel }}</a>
        </mnv-breadcrumb-item>
      }

      <mnv-breadcrumb-item [current]="isCurrent()">
        {{ currentPageLabel }}
      </mnv-breadcrumb-item>
    </mnv-breadcrumb>
  `,
})
class BreadcrumbHostComponent {
  readonly separator = signal<MnvBreadcrumbSeparator>('chevron');
  readonly ariaLabel = signal(DEFAULT_ARIA_LABEL);
  readonly extraClass = signal('');
  readonly homeIcon = signal<string | undefined>(undefined);
  readonly middleIcon = signal<string | undefined>(undefined);
  readonly showMiddle = signal(true);
  readonly isCurrent = signal(true);
  readonly itemClass = signal('');

  readonly homeLabel = HOME_LABEL;
  readonly coursesLabel = COURSES_LABEL;
  readonly currentPageLabel = CURRENT_PAGE_LABEL;
}

@Component({
  imports: [MnvBreadcrumbItemComponent],
  template: `<mnv-breadcrumb-item [icon]="icon()">{{ label }}</mnv-breadcrumb-item>`,
})
class StandaloneBreadcrumbItemHostComponent {
  readonly icon = signal<string | undefined>(SECTION_ICON);
  readonly label = SECTION_LABEL;
}

@Component({
  imports: [MnvBreadcrumbComponent, MnvBreadcrumbItemComponent],
  template: `
    <mnv-breadcrumb aria-label="${CUSTOM_ARIA_LABEL}">
      <mnv-breadcrumb-item current>${CURRENT_PAGE_LABEL}</mnv-breadcrumb-item>
    </mnv-breadcrumb>
  `,
})
class StaticAriaLabelHostComponent {}

function getBreadcrumbHost(rootEl: HTMLElement): HTMLElement {
  return rootEl.querySelector('mnv-breadcrumb') as HTMLElement;
}

function getBreadcrumbItems(rootEl: HTMLElement): HTMLElement[] {
  return Array.from(rootEl.querySelectorAll('mnv-breadcrumb-item'));
}

function getSeparatorEl(itemEl: HTMLElement): HTMLElement {
  return itemEl.firstElementChild as HTMLElement;
}

function getContentEl(itemEl: HTMLElement): HTMLElement {
  return itemEl.children[1] as HTMLElement;
}

describe('MnvBreadcrumbComponent', () => {
  it('renders semantic navigation landmark, ordered list and listitem children with default aria-label', () => {
    const fixture = TestBed.createComponent(BreadcrumbHostComponent);
    fixture.detectChanges();

    const hostEl = getBreadcrumbHost(fixture.nativeElement);
    const navEl = hostEl.querySelector('nav');
    const listEl = navEl?.querySelector('ol');
    const directChildren = Array.from(listEl?.children ?? []);

    expect(hostEl.className).toContain('block');
    expect(hostEl.getAttribute('aria-label')).toBeNull();
    expect(navEl?.getAttribute('aria-label')).toBe(DEFAULT_ARIA_LABEL);
    expect(listEl?.getAttribute('role')).toBe('list');
    expect(listEl?.className).toContain('flex');
    expect(listEl?.className).toContain('flex-wrap');
    expect(listEl?.className).toContain('items-center');
    expect(listEl?.className).toContain('gap-1.5');
    expect(listEl?.className).toContain('text-sm');

    expect(directChildren).toHaveLength(3);
    directChildren.forEach((child) => {
      expect(child.tagName.toLowerCase()).toBe('mnv-breadcrumb-item');
      expect(child.getAttribute('role')).toBe('listitem');
      expect(child.className).toContain('group/crumb');
    });
  });

  it('updates nav aria-label reactively and strips static aria-label from host element', () => {
    const reactiveFixture = TestBed.createComponent(BreadcrumbHostComponent);
    reactiveFixture.componentInstance.ariaLabel.set(CUSTOM_ARIA_LABEL);
    reactiveFixture.detectChanges();

    const reactiveHost = getBreadcrumbHost(reactiveFixture.nativeElement);
    expect(reactiveHost.getAttribute('aria-label')).toBeNull();
    expect(reactiveHost.querySelector('nav')?.getAttribute('aria-label')).toBe(CUSTOM_ARIA_LABEL);

    reactiveFixture.componentInstance.ariaLabel.set('   ');
    reactiveFixture.detectChanges();
    expect(reactiveHost.querySelector('nav')?.getAttribute('aria-label')).toBe(DEFAULT_ARIA_LABEL);

    const staticFixture = TestBed.createComponent(StaticAriaLabelHostComponent);
    staticFixture.detectChanges();
    const staticHost = getBreadcrumbHost(staticFixture.nativeElement);
    expect(staticHost.getAttribute('aria-label')).toBeNull();
    expect(staticHost.querySelector('nav')?.getAttribute('aria-label')).toBe(CUSTOM_ARIA_LABEL);
  });

  it('renders chevron separator by default and switches to slash via MNV_BREADCRUMB_STATE', () => {
    const fixture = TestBed.createComponent(BreadcrumbHostComponent);
    fixture.detectChanges();

    const items = getBreadcrumbItems(fixture.nativeElement);
    items.forEach((item) => {
      const sep = getSeparatorEl(item);
      expect(sep.getAttribute('aria-hidden')).toBe('true');
      expect(sep.className).toContain('group-first/crumb:hidden');
      expect(sep.querySelector('mnv-icon i')?.className).toContain('ph-caret-right');
    });

    fixture.componentInstance.separator.set('slash');
    fixture.detectChanges();

    items.forEach((item) => {
      const sep = getSeparatorEl(item);
      expect(sep.querySelector('mnv-icon')).toBeNull();
      expect(sep.textContent?.trim()).toBe('/');
    });
  });

  it('provides MNV_BREADCRUMB_STATE from breadcrumb host to projected items', () => {
    const fixture = TestBed.createComponent(BreadcrumbHostComponent);
    fixture.detectChanges();

    const debugEl = fixture.debugElement.children[0];
    const providedState = debugEl.injector.get(MNV_BREADCRUMB_STATE);

    expect(providedState.separator()).toBe('chevron');
    fixture.componentInstance.separator.set('slash');
    fixture.detectChanges();
    expect(providedState.separator()).toBe('slash');
  });

  it('applies aria-current="page" and active typography only to current item', () => {
    const fixture = TestBed.createComponent(BreadcrumbHostComponent);
    fixture.detectChanges();

    const items = getBreadcrumbItems(fixture.nativeElement);
    const firstContent = getContentEl(items[0]);
    const currentContent = getContentEl(items[2]);

    expect(firstContent.getAttribute('aria-current')).toBeNull();
    expect(firstContent.className).toContain('text-muted');
    expect(firstContent.className).not.toContain('font-medium');

    expect(currentContent.getAttribute('aria-current')).toBe('page');
    expect(currentContent.className).toContain('font-medium');
    expect(currentContent.className).toContain('text-foreground');

    fixture.componentInstance.isCurrent.set(false);
    fixture.detectChanges();
    expect(currentContent.getAttribute('aria-current')).toBeNull();
    expect(currentContent.className).toContain('text-muted');
    expect(currentContent.className).not.toContain('font-medium');
  });

  it('styles projected links and applies mobile truncation classes', () => {
    const fixture = TestBed.createComponent(BreadcrumbHostComponent);
    fixture.detectChanges();

    const items = getBreadcrumbItems(fixture.nativeElement);
    const linkContent = getContentEl(items[0]);
    const textWrapper = linkContent.lastElementChild as HTMLElement;
    const anchor = textWrapper.querySelector('a') as HTMLAnchorElement;

    expect(anchor.textContent?.trim()).toBe(HOME_LABEL);
    expect(linkContent.className).toContain('[&_a]:text-muted');
    expect(linkContent.className).toContain('[&_a]:hover:text-foreground');
    expect(linkContent.className).toContain('[&_a]:transition-colors');
    expect(linkContent.className).toContain('[&_a]:focus-visible:focus-ring');
    expect(linkContent.className).toContain('[&_a]:rounded-default');

    expect(textWrapper.className).toContain('max-w-44');
    expect(textWrapper.className).toContain('sm:max-w-none');
    expect(textWrapper.className).toContain('truncate');
  });

  it('renders optional icon before item text and omits icon when unset or blank', () => {
    const fixture = TestBed.createComponent(BreadcrumbHostComponent);
    fixture.detectChanges();

    const firstContent = getContentEl(getBreadcrumbItems(fixture.nativeElement)[0]);
    expect(firstContent.querySelector('mnv-icon')).toBeNull();

    fixture.componentInstance.homeIcon.set(HOME_ICON);
    fixture.detectChanges();
    const iconEl = firstContent.querySelector('mnv-icon i');
    expect(iconEl?.className).toContain(`ph-${HOME_ICON}`);
    expect(iconEl?.className).toContain('text-[14px]');

    fixture.componentInstance.homeIcon.set('   ');
    fixture.detectChanges();
    expect(firstContent.querySelector('mnv-icon')).toBeNull();
  });

  it('merges custom classes on breadcrumb and breadcrumb-item and handles dynamic items', () => {
    const fixture = TestBed.createComponent(BreadcrumbHostComponent);
    fixture.componentInstance.extraClass.set(CUSTOM_HOST_CLASS);
    fixture.componentInstance.itemClass.set(CUSTOM_ITEM_CLASS);
    fixture.detectChanges();

    const hostEl = getBreadcrumbHost(fixture.nativeElement);
    expect(hostEl.className).toContain('block');
    expect(hostEl.className).toContain('py-2');
    expect(hostEl.className).toContain('border-b');

    const middleItem = getBreadcrumbItems(fixture.nativeElement)[1];
    expect(middleItem.className).toContain('group/crumb');
    expect(middleItem.className).toContain(CUSTOM_ITEM_CLASS);

    fixture.componentInstance.showMiddle.set(false);
    fixture.detectChanges();
    expect(getBreadcrumbItems(fixture.nativeElement)).toHaveLength(2);
  });

  it('defaults to chevron separator when mnv-breadcrumb-item is rendered standalone', () => {
    const fixture = TestBed.createComponent(StandaloneBreadcrumbItemHostComponent);
    fixture.detectChanges();

    const itemEl = fixture.nativeElement.querySelector('mnv-breadcrumb-item') as HTMLElement;
    const sepEl = getSeparatorEl(itemEl);
    const contentEl = getContentEl(itemEl);

    expect(itemEl.getAttribute('role')).toBe('listitem');
    expect(sepEl.querySelector('mnv-icon i')?.className).toContain('ph-caret-right');
    expect(contentEl.querySelector('mnv-icon i')?.className).toContain(`ph-${SECTION_ICON}`);
    expect(contentEl.textContent?.trim()).toBe(SECTION_LABEL);
  });
});
