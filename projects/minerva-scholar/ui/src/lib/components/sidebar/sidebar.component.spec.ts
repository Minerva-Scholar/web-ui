import { ApplicationRef, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMnvMinWidthQuery } from '../../utils/breakpoints';
import { MnvAvatarShape } from '../avatar/avatar.component';
import { MnvInputDirective } from '../input';
import { MnvMenuComponent, MnvMenuItemComponent, MnvMenuTriggerDirective } from '../menu';
import {
  MnvSidebarComponent,
  MnvSidebarControlComponent,
  MnvSidebarFooterComponent,
  MnvSidebarGroupComponent,
  MnvSidebarItemComponent,
  MnvSidebarMode,
  MnvSidebarProfileComponent,
} from './index';

const SIDEBAR_TITLE = 'Minerva';
const AVATAR_CUSTOM_NAME = 'Minerva Scholar';
const AVATAR_ICON_NAME = 'graduation-cap';
const AVATAR_PHOTO_SRC =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32"/></svg>';
const INVALID_PHOTO_SRC = 'https://invalid.local/avatar.png';
const PROFILE_NAME = 'Ana Clara Souza';
const PROFILE_INITIALS = 'AS';
const PROFILE_SUBTITLE = 'ana.souza@minerva.edu.br';
const PROFILE_META = 'Coordenadora Acadêmica';
const PROFILE_FULL_TITLE = `${PROFILE_NAME} <${PROFILE_SUBTITLE}> [${PROFILE_META}]`;
const PROFILE_TITLE_WITHOUT_SUBTITLE = `${PROFILE_NAME} [${PROFILE_META}]`;
const PROFILE_TITLE_WITHOUT_META = `${PROFILE_NAME} <${PROFILE_SUBTITLE}>`;
const SEARCH_LABEL = 'Buscar';
const SEARCH_PLACEHOLDER = 'Buscar...';
const CAMPUS_LABEL = 'Selecionar campus';
const CAMPUS_OPTION_MAIN = 'Campus Central';
const CAMPUS_OPTION_NORTH = 'Campus Norte';
const FOOTER_SIGN_OUT_LABEL = 'Sair';
const NAV_ARIA_LABEL = 'Menu acadêmico';
const GROUP_MAIN_LABEL = 'Principal';
const GROUP_ADMIN_LABEL = 'Administração';
const ITEM_DASHBOARD_LABEL = 'Painel';
const ITEM_COURSES_LABEL = 'Disciplinas';
const ITEM_ACTION_LABEL = 'Novo curso';
const ITEM_DISABLED_LABEL = 'Configurações';
const ITEM_CUSTOM_TOOLTIP = 'Acessar painel inicial';
const COLLAPSE_BUTTON_LABEL = 'Recolher barra lateral';
const EXPAND_BUTTON_LABEL = 'Expandir barra lateral';
const OPEN_MENU_LABEL = 'Abrir menu';
const CLOSE_MENU_LABEL = 'Fechar menu';
const CUSTOM_SIDEBAR_CLASS = 'shadow-sm';
const CUSTOM_ITEM_CLASS = 'tracking-wide';
const REDUCED_MOTION_CLASS = 'motion-reduce:transition-none';
const SIDEBAR_MEDIA_QUERY = getMnvMinWidthQuery('md');
const DESKTOP_MEDIA_QUERY = getMnvMinWidthQuery('lg');
const TOOLTIP_SHOW_DELAY_MS = 200;
const TOOLTIP_PLACEMENT_RIGHT = 'right';
const TOOLTIP_PLACEMENT_BOTTOM = 'bottom';
const MORE_ITEM_LABEL = 'Mais opções';
const HELP_MENU_LABEL = 'Central de ajuda';
const MENU_SETTLE_TIMEOUT_MS = 20;
const TOOLTIP_WAIT_MS = TOOLTIP_SHOW_DELAY_MS + 50;

function flushViews(): void {
  TestBed.inject(ApplicationRef).tick();
}

function getTooltipElement(): HTMLElement | null {
  return document.body.querySelector('[role="tooltip"]');
}

function expectTooltipOnEvent(
  target: HTMLElement,
  eventType: 'mouseenter' | 'focus',
  expectedText: string,
  expectedPlacement: typeof TOOLTIP_PLACEMENT_RIGHT | typeof TOOLTIP_PLACEMENT_BOTTOM,
): void {
  const showEvent = eventType === 'focus' ? new FocusEvent('focus') : new MouseEvent('mouseenter');
  const hideEvent = eventType === 'focus' ? new FocusEvent('blur') : new MouseEvent('mouseleave');

  target.dispatchEvent(showEvent);
  vi.advanceTimersByTime(TOOLTIP_SHOW_DELAY_MS);
  flushViews();

  const tooltip = getTooltipElement();
  expect(tooltip).not.toBeNull();
  expect(tooltip?.textContent?.trim()).toBe(expectedText);
  expect(tooltip?.getAttribute('data-placement')).toBe(expectedPlacement);
  expect(target.getAttribute('aria-describedby')).toBe(tooltip?.id ?? null);

  target.dispatchEvent(hideEvent);
  flushViews();

  expect(getTooltipElement()).toBeNull();
  expect(target.getAttribute('aria-describedby')).toBeNull();
}

function expectNoTooltipOnHover(target: HTMLElement): void {
  target.dispatchEvent(new MouseEvent('mouseenter'));
  vi.advanceTimersByTime(TOOLTIP_SHOW_DELAY_MS);
  flushViews();

  expect(getTooltipElement()).toBeNull();
  expect(target.getAttribute('aria-describedby')).toBeNull();

  target.dispatchEvent(new MouseEvent('mouseleave'));
  flushViews();
}

@Component({
  imports: [
    MnvSidebarComponent,
    MnvSidebarControlComponent,
    MnvSidebarGroupComponent,
    MnvSidebarItemComponent,
    MnvSidebarFooterComponent,
    MnvSidebarProfileComponent,
    MnvInputDirective,
  ],
  template: `
    <mnv-sidebar
      [(collapsed)]="collapsed"
      [(mobileOpen)]="mobileOpen"
      [collapsible]="collapsible()"
      [mode]="mode()"
      [title]="title()"
      [avatarSrc]="avatarSrc()"
      [avatarName]="avatarName()"
      [avatarIcon]="avatarIcon()"
      [avatarShape]="avatarShape()"
      [ariaLabel]="ariaLabel()"
      [class]="extraSidebarClass()"
    >
      <mnv-sidebar-control icon="magnifying-glass" [label]="searchLabel">
        <input mnvInput type="search" size="sm" [placeholder]="searchPlaceholder" />
      </mnv-sidebar-control>

      <mnv-sidebar-control icon="buildings" [label]="campusLabel">
        <select
          class="w-full h-control-sm px-2.5 rounded-default border border-default bg-surface text-sm text-foreground"
        >
          <option value="central">{{ campusOptionMain }}</option>
          <option value="norte">{{ campusOptionNorth }}</option>
        </select>
      </mnv-sidebar-control>

      <mnv-sidebar-group [label]="groupMainLabel">
        <a
          mnvSidebarItem
          href="#dashboard"
          icon="house"
          [active]="dashboardActive()"
          [tooltip]="dashboardTooltip()"
          [closeOnClick]="closeOnClick()"
          [class]="extraItemClass()"
          (click)="handleDashboardClick()"
        >
          {{ dashboardLabel() }}
        </a>
        <button
          mnvSidebarItem
          icon="plus"
          [active]="actionActive()"
          [disabled]="actionDisabled()"
          (click)="handleActionClick()"
        >
          {{ actionLabel }}
        </button>
      </mnv-sidebar-group>

      <mnv-sidebar-group [label]="groupAdminLabel" collapsible [(expanded)]="adminGroupExpanded">
        <a
          mnvSidebarItem
          href="#courses"
          icon="books"
          [disabled]="coursesDisabled()"
          (click)="handleCoursesClick()"
        >
          {{ coursesLabel }}
        </a>
        <button mnvSidebarItem icon="gear" disabled (click)="handleDisabledClick()">
          {{ disabledLabel }}
        </button>
      </mnv-sidebar-group>

      <mnv-sidebar-footer>
        <mnv-sidebar-profile
          [name]="profileName"
          [src]="profileSrc()"
          [subtitle]="profileSubtitle()"
          [meta]="profileMeta()"
        />
        <button mnvSidebarItem icon="sign-out">{{ signOutLabel }}</button>
      </mnv-sidebar-footer>
    </mnv-sidebar>
  `,
})
class SidebarHostComponent {
  readonly searchLabel = SEARCH_LABEL;
  readonly searchPlaceholder = SEARCH_PLACEHOLDER;
  readonly campusLabel = CAMPUS_LABEL;
  readonly campusOptionMain = CAMPUS_OPTION_MAIN;
  readonly campusOptionNorth = CAMPUS_OPTION_NORTH;
  readonly groupMainLabel = GROUP_MAIN_LABEL;
  readonly groupAdminLabel = GROUP_ADMIN_LABEL;
  readonly actionLabel = ITEM_ACTION_LABEL;
  readonly coursesLabel = ITEM_COURSES_LABEL;
  readonly disabledLabel = ITEM_DISABLED_LABEL;
  readonly profileName = PROFILE_NAME;
  readonly signOutLabel = FOOTER_SIGN_OUT_LABEL;

  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly collapsible = signal(true);
  readonly mode = signal<MnvSidebarMode>('desktop');
  readonly title = signal(SIDEBAR_TITLE);
  readonly avatarSrc = signal<string | undefined>(undefined);
  readonly avatarName = signal<string | undefined>(undefined);
  readonly avatarIcon = signal<string | undefined>(AVATAR_ICON_NAME);
  readonly avatarShape = signal<MnvAvatarShape>('rounded');
  readonly ariaLabel = signal(NAV_ARIA_LABEL);
  readonly dashboardActive = signal(true);
  readonly actionActive = signal(false);
  readonly actionDisabled = signal(false);
  readonly coursesDisabled = signal(false);
  readonly dashboardTooltip = signal<string | undefined>(undefined);
  readonly dashboardLabel = signal(ITEM_DASHBOARD_LABEL);
  readonly closeOnClick = signal(true);
  readonly adminGroupExpanded = signal(true);
  readonly profileSrc = signal<string | undefined>(undefined);
  readonly profileSubtitle = signal<string | undefined>(PROFILE_SUBTITLE);
  readonly profileMeta = signal<string | undefined>(PROFILE_META);
  readonly extraSidebarClass = signal('');
  readonly extraItemClass = signal('');

  readonly dashboardClicks = signal(0);
  readonly actionClicks = signal(0);
  readonly coursesClicks = signal(0);
  readonly disabledClicks = signal(0);

  handleDashboardClick(): void {
    this.dashboardClicks.update((count) => count + 1);
  }

  handleActionClick(): void {
    this.actionClicks.update((count) => count + 1);
  }

  handleCoursesClick(): void {
    this.coursesClicks.update((count) => count + 1);
  }

  handleDisabledClick(): void {
    this.disabledClicks.update((count) => count + 1);
  }
}

@Component({
  imports: [MnvSidebarComponent, MnvSidebarItemComponent],
  template: `
    <mnv-sidebar mode="desktop" [collapsible]="false" [title]="title">
      <button mnvSidebarItem type="submit" icon="check">Enviar</button>
    </mnv-sidebar>
  `,
})
class SubmitItemHostComponent {
  readonly title = SIDEBAR_TITLE;
}

describe('MnvSidebarComponent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.querySelectorAll('[role="tooltip"]').forEach((el) => el.remove());
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders unified header, groups, items, profile footer and nav aria-label with animation classes', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.detectChanges();

    const sidebarEl = fixture.nativeElement.querySelector('mnv-sidebar') as HTMLElement;
    const asideEl = sidebarEl.querySelector('aside') as HTMLElement;
    const navEl = sidebarEl.querySelector('nav') as HTMLElement;
    const topBarEl = asideEl.firstElementChild as HTMLElement;
    const brandAvatar = topBarEl.querySelector('mnv-avatar') as HTMLElement;
    const brandIcon = brandAvatar.querySelector('mnv-icon i') as HTMLElement;
    const footerEl = sidebarEl.querySelector('mnv-sidebar-footer') as HTMLElement;
    const groups = sidebarEl.querySelectorAll('mnv-sidebar-group');

    expect(sidebarEl.getAttribute('aria-label')).toBeNull();
    expect(navEl.getAttribute('aria-label')).toBe(NAV_ARIA_LABEL);
    expect(asideEl.className).toContain('bg-surface');
    expect(asideEl.className).toContain('border-default');
    expect(asideEl.className).toContain('w-64');
    expect(asideEl.className).toContain('overflow-hidden');
    expect(asideEl.className).toContain('transition-[width]');
    expect(topBarEl.className).toContain('h-14');
    expect(topBarEl.textContent).toContain(SIDEBAR_TITLE);
    expect(brandAvatar.className).toContain('rounded-default');
    expect(brandIcon.className).toContain(`ph-${AVATAR_ICON_NAME}`);
    expect(footerEl.className).toContain('flex-col');
    expect(groups.length).toBe(2);
  });

  it('supports avatarName fallback to title and avatarSrc in unified header', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.avatarIcon.set(undefined);
    fixture.detectChanges();

    const topBarEl = fixture.nativeElement.querySelector('aside > div') as HTMLElement;
    expect(topBarEl.querySelector('mnv-avatar')?.textContent?.trim()).toBe('MI');

    fixture.componentInstance.avatarName.set(AVATAR_CUSTOM_NAME);
    fixture.detectChanges();
    expect(topBarEl.querySelector('mnv-avatar')?.textContent?.trim()).toBe('MS');

    fixture.componentInstance.avatarSrc.set(AVATAR_PHOTO_SRC);
    fixture.detectChanges();
    const headerImg = topBarEl.querySelector('mnv-avatar img') as HTMLImageElement;
    expect(headerImg).not.toBeNull();
    expect(headerImg.getAttribute('src')).toBe(AVATAR_PHOTO_SRC);
  });

  it('renders mnv-sidebar-profile with 3 info lines, photo/initials fallback and compact sr-only + tooltip', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.profileSrc.set(AVATAR_PHOTO_SRC);
    fixture.detectChanges();

    const profileEl = fixture.nativeElement.querySelector('mnv-sidebar-profile') as HTMLElement;
    const profileImg = profileEl.querySelector('mnv-avatar img') as HTMLImageElement;
    const monoLines = profileEl.querySelectorAll('.font-mono');

    expect(profileImg).not.toBeNull();
    expect(profileEl.textContent).toContain(PROFILE_NAME);
    expect(monoLines.length).toBe(2);
    expect(monoLines[0].textContent?.trim()).toBe(PROFILE_SUBTITLE);
    expect(monoLines[1].textContent?.trim()).toBe(PROFILE_META);
    expect(profileEl.getAttribute('title')).toBeNull();
    expectNoTooltipOnHover(profileEl);

    fixture.componentInstance.profileSrc.set(INVALID_PHOTO_SRC);
    fixture.detectChanges();
    const failingImg = profileEl.querySelector('mnv-avatar img') as HTMLImageElement;
    failingImg.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(profileEl.querySelector('mnv-avatar')?.textContent?.trim()).toBe(PROFILE_INITIALS);

    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();
    const infoContainer = profileEl.querySelector('div') as HTMLElement;
    expect(infoContainer.className).toContain('sr-only');
    expect(profileEl.getAttribute('title')).toBeNull();
    expectTooltipOnEvent(profileEl, 'mouseenter', PROFILE_FULL_TITLE, TOOLTIP_PLACEMENT_RIGHT);
  });

  it.each([
    {
      omitted: 'subtitle',
      subtitle: undefined,
      meta: PROFILE_META,
      expected: PROFILE_TITLE_WITHOUT_SUBTITLE,
    },
    {
      omitted: 'meta',
      subtitle: PROFILE_SUBTITLE,
      meta: undefined,
      expected: PROFILE_TITLE_WITHOUT_META,
    },
    { omitted: 'subtitle and meta', subtitle: undefined, meta: undefined, expected: PROFILE_NAME },
  ])('omits $omitted from the compact profile tooltip', ({ subtitle, meta, expected }) => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.collapsed.set(true);
    fixture.componentInstance.profileSubtitle.set(subtitle);
    fixture.componentInstance.profileMeta.set(meta);
    fixture.detectChanges();

    const profileEl = fixture.nativeElement.querySelector('mnv-sidebar-profile') as HTMLElement;
    expectTooltipOnEvent(profileEl, 'mouseenter', expected, TOOLTIP_PLACEMENT_RIGHT);
  });

  it('renders mnv-sidebar-control expanded with search input and select, hides when collapsed and expands on icon click', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.detectChanges();

    const controls = fixture.nativeElement.querySelectorAll('mnv-sidebar-control');
    const searchControl = controls[0] as HTMLElement;
    const selectControl = controls[1] as HTMLElement;

    expect(searchControl.querySelector('input[type="search"]')).not.toBeNull();
    expect(selectControl.querySelector('select')).not.toBeNull();
    expect((searchControl.firstElementChild as HTMLElement).className).not.toContain('hidden');
    expect(searchControl.querySelector('button')).toBeNull();

    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();

    expect((searchControl.firstElementChild as HTMLElement).className).toContain('hidden');
    expect((selectControl.firstElementChild as HTMLElement).className).toContain('hidden');

    const expandSearchBtn = searchControl.querySelector(
      `button[aria-label="${SEARCH_LABEL}"]`,
    ) as HTMLButtonElement;
    expect(expandSearchBtn).not.toBeNull();
    expect(expandSearchBtn.getAttribute('title')).toBeNull();
    expectTooltipOnEvent(expandSearchBtn, 'mouseenter', SEARCH_LABEL, TOOLTIP_PLACEMENT_RIGHT);

    expandSearchBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect((searchControl.firstElementChild as HTMLElement).className).not.toContain('hidden');
  });

  it('applies active state with aria-current="page" on anchor, data-active and primary-soft tokens', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.detectChanges();

    const anchorItem = fixture.nativeElement.querySelector(
      'a[mnvSidebarItem]',
    ) as HTMLAnchorElement;
    const buttonItem = fixture.nativeElement.querySelector(
      'nav button[mnvSidebarItem]',
    ) as HTMLButtonElement;

    expect(anchorItem.getAttribute('aria-current')).toBe('page');
    expect(anchorItem.hasAttribute('data-active')).toBe(true);
    expect(anchorItem.className).toContain('bg-primary-soft');
    expect(anchorItem.className).toContain('text-primary-soft-fg');
    expect(anchorItem.className).toContain('font-medium');
    expect(anchorItem.className).toContain('hover:bg-primary-soft-hover');
    expect(anchorItem.className).toContain('overflow-hidden');
    expect(anchorItem.className).toContain('whitespace-nowrap');

    expect(buttonItem.getAttribute('aria-current')).toBeNull();
    expect(buttonItem.hasAttribute('data-active')).toBe(false);
    expect(buttonItem.className).toContain('hover:bg-surface-hover');

    fixture.componentInstance.actionActive.set(true);
    fixture.detectChanges();

    expect(buttonItem.getAttribute('aria-current')).toBeNull();
    expect(buttonItem.hasAttribute('data-active')).toBe(true);
    expect(buttonItem.className).toContain('bg-primary-soft');
  });

  it('applies neutral gray disabled tokens and blocks clicks on button and anchor items', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.coursesDisabled.set(true);
    fixture.detectChanges();

    const anchors = fixture.nativeElement.querySelectorAll('a[mnvSidebarItem]');
    const disabledAnchor = anchors[1] as HTMLAnchorElement;
    const buttons = fixture.nativeElement.querySelectorAll('nav button[mnvSidebarItem]');
    const disabledButton = buttons[1] as HTMLButtonElement;

    for (const el of [disabledAnchor, disabledButton]) {
      expect(el.className).toContain('bg-disabled');
      expect(el.className).toContain('text-disabled');
      expect(el.className).toContain('cursor-not-allowed');
      expect(el.hasAttribute('data-disabled')).toBe(true);
    }

    expect(disabledButton.disabled).toBe(true);
    expect(disabledAnchor.getAttribute('aria-disabled')).toBe('true');

    disabledAnchor.click();
    disabledButton.click();
    expect(fixture.componentInstance.coursesClicks()).toBe(0);
    expect(fixture.componentInstance.disabledClicks()).toBe(0);
  });

  it('toggles desktop collapse via button and [(collapsed)], keeping h-14 top bar and showing avatar when non-collapsible', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.detectChanges();

    const asideEl = fixture.nativeElement.querySelector('aside') as HTMLElement;
    const topBarEl = asideEl.firstElementChild as HTMLElement;
    const toggleButton = fixture.nativeElement.querySelector(
      `button[aria-label="${COLLAPSE_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    const anchorItem = fixture.nativeElement.querySelector(
      'a[mnvSidebarItem]',
    ) as HTMLAnchorElement;
    const labelSpan = anchorItem.querySelector('span') as HTMLSpanElement;

    expect(asideEl.className).toContain('w-64');
    expect(topBarEl.className).toContain('h-14');
    expect(toggleButton.getAttribute('aria-expanded')).toBe('true');
    expect(labelSpan.className).not.toContain('sr-only');
    expect(anchorItem.getAttribute('title')).toBeNull();
    expectNoTooltipOnHover(anchorItem);

    fixture.componentInstance.dashboardTooltip.set(ITEM_CUSTOM_TOOLTIP);
    fixture.detectChanges();
    expectTooltipOnEvent(anchorItem, 'mouseenter', ITEM_CUSTOM_TOOLTIP, TOOLTIP_PLACEMENT_RIGHT);
    fixture.componentInstance.dashboardTooltip.set(undefined);
    fixture.detectChanges();

    toggleButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(asideEl.className).toContain('w-16');
    expect(topBarEl.className).toContain('h-14');
    expect(asideEl.hasAttribute('data-compact')).toBe(true);

    const expandButton = fixture.nativeElement.querySelector(
      `button[aria-label="${EXPAND_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    expect(expandButton).not.toBeNull();
    expect(expandButton.getAttribute('aria-expanded')).toBe('false');
    expect(expandButton.className).toContain('opacity-0');
    expect(expandButton.className).toContain('group-hover/avatar:opacity-100');
    expect(topBarEl.querySelector('mnv-avatar')).not.toBeNull();
    expect(labelSpan.className).toContain('sr-only');
    expect(anchorItem.getAttribute('title')).toBeNull();
    expectTooltipOnEvent(anchorItem, 'mouseenter', ITEM_DASHBOARD_LABEL, TOOLTIP_PLACEMENT_RIGHT);
    expectTooltipOnEvent(anchorItem, 'focus', ITEM_DASHBOARD_LABEL, TOOLTIP_PLACEMENT_RIGHT);

    const groupDividers = fixture.nativeElement.querySelectorAll(
      'mnv-sidebar-group .border-t.border-default',
    );
    expect(groupDividers.length).toBe(2);

    fixture.componentInstance.dashboardTooltip.set(ITEM_CUSTOM_TOOLTIP);
    fixture.detectChanges();
    expect(anchorItem.getAttribute('title')).toBeNull();
    expectTooltipOnEvent(anchorItem, 'mouseenter', ITEM_CUSTOM_TOOLTIP, TOOLTIP_PLACEMENT_RIGHT);

    fixture.componentInstance.collapsible.set(false);
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector(`button[aria-label="${EXPAND_BUTTON_LABEL}"]`),
    ).toBeNull();
    expect(topBarEl.querySelector('mnv-avatar')).not.toBeNull();
  });

  it('supports collapsible groups with aria-expanded, aria-controls and item hiding', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.detectChanges();

    const groups = fixture.nativeElement.querySelectorAll('mnv-sidebar-group');
    const adminGroup = groups[1] as HTMLElement;
    const toggleBtn = adminGroup.querySelector('button[aria-controls]') as HTMLButtonElement;
    const controlsId = toggleBtn.getAttribute('aria-controls') as string;
    const contentEl = adminGroup.querySelector(`#${controlsId}`) as HTMLElement;
    const caretIcon = toggleBtn.querySelector('mnv-icon') as HTMLElement;

    expect(controlsId).toMatch(/^mnv-sidebar-group/);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    expect(contentEl.className).not.toContain('hidden');
    expect(caretIcon.className).not.toContain('-rotate-90');

    toggleBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.adminGroupExpanded()).toBe(false);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(contentEl.className).toContain('hidden');
    expect(contentEl.hasAttribute('hidden')).toBe(true);
    expect(caretIcon.className).toContain('-rotate-90');

    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();
    expect(contentEl.className).not.toContain('hidden');
  });

  it('renders mobile navbar with menu, brand and compact footer on the right, animating drawer without hidden', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.mode.set('mobile');
    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();

    const navbarEl = fixture.nativeElement.querySelector('header') as HTMLElement;
    const openBtn = navbarEl.querySelector(
      `button[aria-label="${OPEN_MENU_LABEL}"]`,
    ) as HTMLButtonElement;
    const asideEl = fixture.nativeElement.querySelector('aside') as HTMLElement;
    const backdropEl = fixture.nativeElement.querySelector('.bg-foreground\\/40') as HTMLElement;

    expect(navbarEl.className).toContain('bg-surface');
    expect(navbarEl.className).toContain('border-b');
    expect(navbarEl.className).toContain('border-default');
    expect(navbarEl.className).toContain('h-14');
    expect(navbarEl.textContent).toContain(SIDEBAR_TITLE);
    expect(navbarEl.querySelector('mnv-avatar')).not.toBeNull();
    expect(openBtn.getAttribute('aria-expanded')).toBe('false');

    const navbarFooter = navbarEl.querySelector('mnv-sidebar-footer') as HTMLElement;
    const navbarProfile = navbarFooter.querySelector('mnv-sidebar-profile') as HTMLElement;
    const navbarFooterBtn = navbarFooter.querySelector(
      'button[mnvSidebarItem]',
    ) as HTMLButtonElement;
    expect(navbarFooter).not.toBeNull();
    expect(navbarFooter.className).toContain('flex-row');
    expect(navbarProfile.getAttribute('title')).toBeNull();
    expectTooltipOnEvent(navbarProfile, 'mouseenter', PROFILE_FULL_TITLE, TOOLTIP_PLACEMENT_BOTTOM);
    expect(navbarProfile.querySelector('div')?.className).toContain('sr-only');
    expect(navbarFooterBtn.className).toContain('w-control-md');
    expect(navbarFooterBtn.getAttribute('title')).toBeNull();
    expectTooltipOnEvent(
      navbarFooterBtn,
      'mouseenter',
      FOOTER_SIGN_OUT_LABEL,
      TOOLTIP_PLACEMENT_BOTTOM,
    );
    expect(asideEl.querySelector('mnv-sidebar-footer')).toBeNull();

    expect(asideEl.classList.contains('hidden')).toBe(false);
    expect(asideEl.className).toContain('overflow-hidden');
    expect(asideEl.className).toContain('transition-transform');
    expect(asideEl.className).toContain('-translate-x-full');
    expect(asideEl.hasAttribute('inert')).toBe(true);
    expect(asideEl.getAttribute('aria-hidden')).toBe('true');
    expect(backdropEl.className).toContain('opacity-0');
    expect(backdropEl.className).toContain('pointer-events-none');

    openBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mobileOpen()).toBe(true);
    expect(openBtn.getAttribute('aria-expanded')).toBe('true');
    expect(asideEl.className).toContain('translate-x-0');
    expect(asideEl.className).not.toContain('-translate-x-full');
    expect(asideEl.hasAttribute('inert')).toBe(false);
    expect(asideEl.getAttribute('aria-hidden')).toBeNull();
    expect(asideEl.hasAttribute('data-compact')).toBe(false);
    expect(asideEl.getAttribute('role')).toBe('dialog');
    expect(asideEl.getAttribute('aria-modal')).toBe('true');
    expect(backdropEl.className).toContain('opacity-100');

    expect(navbarEl.querySelector('mnv-sidebar-footer')).toBeNull();
    const drawerFooter = asideEl.querySelector('mnv-sidebar-footer') as HTMLElement;
    const drawerProfile = drawerFooter.querySelector('mnv-sidebar-profile') as HTMLElement;
    const drawerFooterBtn = drawerFooter.querySelector(
      'button[mnvSidebarItem]',
    ) as HTMLButtonElement;
    expect(drawerFooter.className).toContain('flex-col');
    expect(drawerProfile.querySelector('div')?.className).not.toContain('sr-only');
    expect(drawerProfile.getAttribute('title')).toBeNull();
    expectNoTooltipOnHover(drawerProfile);
    expectNoTooltipOnHover(drawerFooterBtn);
    expect(drawerFooterBtn.className).toContain('w-full');

    const closeBtn = asideEl.querySelector(
      `button[aria-label="${CLOSE_MENU_LABEL}"]`,
    ) as HTMLButtonElement;
    expect(closeBtn).not.toBeNull();

    const anchorItem = asideEl.querySelector('a[mnvSidebarItem]') as HTMLAnchorElement;
    expect(anchorItem.querySelector('span')?.className).not.toContain('sr-only');
    anchorItem.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mobileOpen()).toBe(false);
    expect(fixture.componentInstance.dashboardClicks()).toBe(1);
    expect(navbarEl.querySelector('mnv-sidebar-footer')).not.toBeNull();

    fixture.componentInstance.closeOnClick.set(false);
    openBtn.click();
    fixture.detectChanges();
    anchorItem.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.mobileOpen()).toBe(true);

    closeBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.mobileOpen()).toBe(false);

    openBtn.click();
    fixture.detectChanges();
    backdropEl.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.mobileOpen()).toBe(false);

    openBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.mobileOpen()).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.mobileOpen()).toBe(false);
  });

  it('applies type="button" by default on button items, omits type on anchors and allows submit override', () => {
    const defaultFixture = TestBed.createComponent(SidebarHostComponent);
    defaultFixture.detectChanges();

    const anchorItem = defaultFixture.nativeElement.querySelector(
      'a[mnvSidebarItem]',
    ) as HTMLAnchorElement;
    const buttonItem = defaultFixture.nativeElement.querySelector(
      'nav button[mnvSidebarItem]',
    ) as HTMLButtonElement;
    expect(anchorItem.getAttribute('type')).toBeNull();
    expect(buttonItem.getAttribute('type')).toBe('button');

    const submitFixture = TestBed.createComponent(SubmitItemHostComponent);
    submitFixture.detectChanges();
    const submitButton = submitFixture.nativeElement.querySelector(
      'button[mnvSidebarItem]',
    ) as HTMLButtonElement;
    expect(submitButton.getAttribute('type')).toBe('submit');
  });

  it('turns off position, size and opacity transitions under reduced motion', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.detectChanges();
    const expectReducedMotion = (selector: string) => {
      const element = fixture.nativeElement.querySelector(selector) as HTMLElement;
      expect(element.className, selector).toContain(REDUCED_MOTION_CLASS);
    };

    expectReducedMotion('aside');
    expectReducedMotion('mnv-sidebar-group button[aria-controls] mnv-icon');

    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();
    expectReducedMotion('aside mnv-avatar');
    expectReducedMotion(`button[aria-label="${EXPAND_BUTTON_LABEL}"]`);

    fixture.componentInstance.mode.set('mobile');
    fixture.detectChanges();
    expectReducedMotion('aside');
    expectReducedMotion('.bg-foreground\\/40');
  });

  it('merges custom classes via cn()', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.extraSidebarClass.set(CUSTOM_SIDEBAR_CLASS);
    fixture.componentInstance.extraItemClass.set(CUSTOM_ITEM_CLASS);
    fixture.detectChanges();

    const sidebarEl = fixture.nativeElement.querySelector('mnv-sidebar') as HTMLElement;
    const anchorItem = fixture.nativeElement.querySelector(
      'a[mnvSidebarItem]',
    ) as HTMLAnchorElement;

    expect(sidebarEl.className).toContain(CUSTOM_SIDEBAR_CLASS);
    expect(anchorItem.className).toContain(CUSTOM_ITEM_CLASS);
  });

  it('switches between desktop, tablet (auto-collapsed) and mobile layouts in responsive mode via matchMedia and cleans up listeners', () => {
    const listeners = new Map<string, (event: MediaQueryListEvent) => void>();
    const removeEventListener = vi.fn();

    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === SIDEBAR_MEDIA_QUERY || query === DESKTOP_MEDIA_QUERY,
        media: query,
        addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
          listeners.set(query, listener);
        },
        removeEventListener,
      })),
    );

    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.mode.set('responsive');
    fixture.detectChanges();

    let navbarEl = fixture.nativeElement.querySelector('header') as HTMLElement | null;
    const asideEl = fixture.nativeElement.querySelector('aside') as HTMLElement;
    const anchorItem = fixture.nativeElement.querySelector(
      'a[mnvSidebarItem]',
    ) as HTMLAnchorElement;

    expect(navbarEl).toBeNull();
    expect(asideEl.className).toContain('h-full');
    expect(asideEl.className).toContain('w-64');
    expect(fixture.componentInstance.collapsed()).toBe(false);

    // Transita de desktop para tablet (md ativo, lg inativo): mantém sidebar lateral e recolhe automaticamente
    listeners.get(DESKTOP_MEDIA_QUERY)?.({ matches: false } as MediaQueryListEvent);
    fixture.detectChanges();

    navbarEl = fixture.nativeElement.querySelector('header') as HTMLElement | null;
    expect(navbarEl).toBeNull();
    expect(asideEl.className).toContain('h-full');
    expect(asideEl.className).toContain('w-16');
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(anchorItem.getAttribute('title')).toBeNull();
    expectTooltipOnEvent(anchorItem, 'mouseenter', ITEM_DASHBOARD_LABEL, TOOLTIP_PLACEMENT_RIGHT);

    // Transita de tablet para mobile (md inativo): vira navbar superior + drawer
    listeners.get(SIDEBAR_MEDIA_QUERY)?.({ matches: false } as MediaQueryListEvent);
    fixture.detectChanges();

    navbarEl = fixture.nativeElement.querySelector('header') as HTMLElement | null;
    expect(navbarEl).not.toBeNull();
    expect(asideEl.className).toContain('fixed');
    expect(asideEl.className).toContain('-translate-x-full');

    // Retorna para desktop (md e lg ativos): restaura sidebar expandida
    listeners.get(SIDEBAR_MEDIA_QUERY)?.({ matches: true } as MediaQueryListEvent);
    listeners.get(DESKTOP_MEDIA_QUERY)?.({ matches: true } as MediaQueryListEvent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('header')).toBeNull();
    expect(asideEl.className).toContain('w-64');
    expect(fixture.componentInstance.collapsed()).toBe(false);

    fixture.destroy();
    expect(removeEventListener).toHaveBeenCalledTimes(2);
  });

  it('starts collapsed on tablet viewport and allows manual expansion without re-collapsing', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === SIDEBAR_MEDIA_QUERY,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.mode.set('responsive');
    fixture.detectChanges();

    const asideEl = fixture.nativeElement.querySelector('aside') as HTMLElement;
    expect(fixture.nativeElement.querySelector('header')).toBeNull();
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(asideEl.className).toContain('w-16');

    const expandButton = fixture.nativeElement.querySelector(
      `button[aria-label="${EXPAND_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    expandButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect(asideEl.className).toContain('w-64');
  });

  it('expands collapsed desktop sidebar when clicking empty space, but not when clicking interactive items', () => {
    const fixture = TestBed.createComponent(SidebarHostComponent);
    fixture.componentInstance.mode.set('desktop');
    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();

    const asideEl = fixture.nativeElement.querySelector('aside') as HTMLElement;
    const navEl = fixture.nativeElement.querySelector('nav') as HTMLElement;
    const anchorItem = fixture.nativeElement.querySelector(
      'a[mnvSidebarItem]',
    ) as HTMLAnchorElement;
    const logoutButton = fixture.nativeElement.querySelector(
      'mnv-sidebar-footer button[mnvSidebarItem]',
    ) as HTMLButtonElement;

    expect(asideEl.className).toContain('cursor-e-resize');

    anchorItem.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(true);

    logoutButton.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(true);

    navEl.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect(asideEl.className).not.toContain('cursor-e-resize');
  });
});

@Component({
  imports: [
    MnvSidebarComponent,
    MnvSidebarItemComponent,
    MnvSidebarFooterComponent,
    MnvSidebarProfileComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuTriggerDirective,
  ],
  template: `
    <mnv-sidebar
      [mode]="mode()"
      [(collapsed)]="collapsed"
      [(mobileOpen)]="mobileOpen"
      [title]="title"
    >
      <button
        mnvSidebarItem
        icon="dots-three"
        data-testid="more-item"
        placement="right-start"
        [closeOnClick]="closeOnClick()"
        [mnvMenuTrigger]="moreMenu"
      >
        {{ moreLabel }}
      </button>

      <mnv-sidebar-footer>
        <button
          mnvSidebarProfile
          data-testid="profile-trigger"
          placement="right-end"
          [name]="profileName"
          [subtitle]="profileSubtitle"
          [mnvMenuTrigger]="accountMenu"
        ></button>
      </mnv-sidebar-footer>
    </mnv-sidebar>

    <ng-template #moreMenu>
      <mnv-menu data-testid="more-menu">
        <button mnvMenuItem data-testid="help-menu-item">{{ helpLabel }}</button>
      </mnv-menu>
    </ng-template>

    <ng-template #accountMenu>
      <mnv-menu data-testid="account-menu">
        <button mnvMenuItem data-testid="sign-out-menu-item">{{ signOutLabel }}</button>
      </mnv-menu>
    </ng-template>
  `,
})
class SidebarMenuHostComponent {
  readonly title = SIDEBAR_TITLE;
  readonly moreLabel = MORE_ITEM_LABEL;
  readonly helpLabel = HELP_MENU_LABEL;
  readonly signOutLabel = FOOTER_SIGN_OUT_LABEL;
  readonly profileName = PROFILE_NAME;
  readonly profileSubtitle = PROFILE_SUBTITLE;

  readonly mode = signal<MnvSidebarMode>('mobile');
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(true);
  readonly closeOnClick = signal(true);
}

async function settleMenu(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve, MENU_SETTLE_TIMEOUT_MS));
  fixture.detectChanges();
}

function queryByTestId<T extends HTMLElement>(testId: string): T | null {
  return document.body.querySelector<T>(`[data-testid="${testId}"]`);
}

async function clickAndSettle(fixture: ComponentFixture<unknown>, testId: string): Promise<void> {
  queryByTestId<HTMLButtonElement>(testId)?.click();
  await settleMenu(fixture);
}

describe('MnvSidebar with floating menus', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.querySelectorAll('mnv-menu, [role="tooltip"]').forEach((el) => el.remove());
    vi.restoreAllMocks();
  });

  it('keeps the mobile drawer open while an item opens its menu and closes it after a selection', async () => {
    const fixture = TestBed.createComponent(SidebarMenuHostComponent);
    await settleMenu(fixture);

    await clickAndSettle(fixture, 'more-item');
    expect(queryByTestId('more-menu')).not.toBeNull();
    expect(fixture.componentInstance.mobileOpen()).toBe(true);

    await clickAndSettle(fixture, 'help-menu-item');
    expect(queryByTestId('more-menu')).toBeNull();
    expect(fixture.componentInstance.mobileOpen()).toBe(false);
  });

  it('respects closeOnClick of the trigger item when a menu item is selected', async () => {
    const fixture = TestBed.createComponent(SidebarMenuHostComponent);
    fixture.componentInstance.closeOnClick.set(false);
    await settleMenu(fixture);

    await clickAndSettle(fixture, 'more-item');
    await clickAndSettle(fixture, 'help-menu-item');

    expect(queryByTestId('more-menu')).toBeNull();
    expect(fixture.componentInstance.mobileOpen()).toBe(true);
  });

  it('closes only the menu on Escape pressed inside it and the drawer on Escape from the page', async () => {
    const fixture = TestBed.createComponent(SidebarMenuHostComponent);
    await settleMenu(fixture);

    await clickAndSettle(fixture, 'more-item');
    queryByTestId('help-menu-item')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await settleMenu(fixture);

    expect(queryByTestId('more-menu')).toBeNull();
    expect(fixture.componentInstance.mobileOpen()).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settleMenu(fixture);
    expect(fixture.componentInstance.mobileOpen()).toBe(false);
  });

  it('closes the mobile drawer when an account menu item is selected from the profile', async () => {
    const fixture = TestBed.createComponent(SidebarMenuHostComponent);
    await settleMenu(fixture);

    await clickAndSettle(fixture, 'profile-trigger');
    expect(queryByTestId('account-menu')).not.toBeNull();
    expect(fixture.componentInstance.mobileOpen()).toBe(true);

    await clickAndSettle(fixture, 'sign-out-menu-item');
    expect(fixture.componentInstance.mobileOpen()).toBe(false);
  });

  it('renders button[mnvSidebarProfile] and menu items with a caret only when expanded', async () => {
    const fixture = TestBed.createComponent(SidebarMenuHostComponent);
    fixture.componentInstance.mode.set('desktop');
    await settleMenu(fixture);

    const profile = queryByTestId<HTMLButtonElement>('profile-trigger') as HTMLButtonElement;
    expect(profile.getAttribute('type')).toBe('button');
    expect(profile.getAttribute('aria-haspopup')).toBe('true');
    expect(profile.className).toContain('hover:bg-surface-hover');
    expect(profile.className).toContain('focus-visible:focus-ring');
    expect(profile.querySelector('i.ph-caret-right')).not.toBeNull();

    const moreItem = queryByTestId<HTMLButtonElement>('more-item') as HTMLButtonElement;
    expect(moreItem.querySelector('i.ph-caret-right')).not.toBeNull();

    fixture.componentInstance.collapsed.set(true);
    await settleMenu(fixture);
    expect(profile.querySelector('i.ph-caret-right')).toBeNull();
    expect(moreItem.querySelector('i.ph-caret-right')).toBeNull();

    const staticFixture = TestBed.createComponent(SidebarHostComponent);
    staticFixture.detectChanges();
    const staticProfile = staticFixture.nativeElement.querySelector(
      'mnv-sidebar-profile',
    ) as HTMLElement;
    expect(staticProfile.className).not.toContain('cursor-pointer');
    expect(staticProfile.hasAttribute('type')).toBe(false);
    expect(staticProfile.querySelector('i.ph-caret-right')).toBeNull();
    expect(
      staticFixture.nativeElement.querySelector('button[mnvSidebarItem] i.ph-caret-right'),
    ).toBeNull();
  });

  it('hides the compact tooltip of an item while its menu is open', async () => {
    const fixture = TestBed.createComponent(SidebarMenuHostComponent);
    fixture.componentInstance.mode.set('desktop');
    fixture.componentInstance.collapsed.set(true);
    await settleMenu(fixture);

    const moreItem = queryByTestId<HTMLButtonElement>('more-item') as HTMLButtonElement;
    moreItem.dispatchEvent(new MouseEvent('mouseenter'));
    await new Promise((resolve) => setTimeout(resolve, TOOLTIP_WAIT_MS));
    await settleMenu(fixture);
    expect(getTooltipElement()?.textContent?.trim()).toBe(MORE_ITEM_LABEL);

    await clickAndSettle(fixture, 'more-item');
    expect(queryByTestId('more-menu')).not.toBeNull();
    expect(getTooltipElement()).toBeNull();
  });
});
