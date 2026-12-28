import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MnvMenuComponent, MnvMenuItemComponent, MnvMenuTriggerDirective } from '../menu';
import { MnvSidebarComponent, MnvSidebarItemComponent, MnvSidebarMode } from './index';

const OPEN_MENU_LABEL = 'Abrir menu';
const CLOSE_MENU_LABEL = 'Fechar menu';
const FIRST_ITEM_LABEL = 'Painel';
const LAST_ITEM_LABEL = 'Disciplinas';
const PAGE_BUTTON_LABEL = 'Ver navegação';
const MENU_TRIGGER_LABEL = 'Mais opções';
const MENU_ITEM_LABEL = 'Turmas arquivadas';
const TRAP_ATTRIBUTES = ['tabindex', 'data-focus-trap'];

@Component({
  imports: [
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuTriggerDirective,
    MnvSidebarComponent,
    MnvSidebarItemComponent,
  ],
  template: `
    <mnv-sidebar [mode]="mode()" [(mobileOpen)]="mobileOpen">
      <button mnvSidebarItem data-testid="first-item">${FIRST_ITEM_LABEL}</button>
      <button mnvSidebarItem [mnvMenuTrigger]="menu" data-testid="menu-trigger">
        ${MENU_TRIGGER_LABEL}
      </button>
      <button mnvSidebarItem data-testid="last-item" (click)="onLastItemClick()">
        ${LAST_ITEM_LABEL}
      </button>
    </mnv-sidebar>
    <button type="button" data-testid="page-button" (click)="mobileOpen.set(true)">
      ${PAGE_BUTTON_LABEL}
    </button>
    <ng-template #menu>
      <mnv-menu>
        <button mnvMenuItem>${MENU_ITEM_LABEL}</button>
      </mnv-menu>
    </ng-template>
  `,
})
class SidebarFocusHostComponent {
  readonly mode = signal<MnvSidebarMode>('mobile');
  readonly mobileOpen = signal(false);

  onLastItemClick: () => void = () => undefined;
}

describe('MnvSidebar focus management', () => {
  let fixture: ComponentFixture<SidebarFocusHostComponent>;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  const getAside = () => query('aside');
  const getMenuButton = () => query(`button[aria-label="${OPEN_MENU_LABEL}"]`);
  const getCloseButton = () => query(`button[aria-label="${CLOSE_MENU_LABEL}"]`);
  const getFirstItem = () => query('[data-testid="first-item"]');
  const getLastItem = () => query('[data-testid="last-item"]');
  const getPageButton = () => query('[data-testid="page-button"]');
  const getBackdrop = () => query('header + div[aria-hidden="true"]');

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function openFrom(trigger: HTMLElement): Promise<void> {
    trigger.focus();
    trigger.click();
    await settle();
  }

  function pressKey(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    document.activeElement?.dispatchEvent(event);
    return event;
  }

  beforeEach(async () => {
    // O jsdom não calcula layout, e a armadilha de foco ignora elementos sem geometria
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([
      new DOMRect(),
    ] as unknown as DOMRectList);
    fixture = TestBed.createComponent(SidebarFocusHostComponent);
    document.body.appendChild(fixture.nativeElement);
    await settle();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('moves focus into the mobile drawer when it opens', async () => {
    await openFrom(getMenuButton());

    expect(document.activeElement).toBe(getCloseButton());
  });

  it('wraps Tab and Shift+Tab inside the open drawer', async () => {
    await openFrom(getMenuButton());

    getLastItem().focus();
    expect(pressKey('Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(getCloseButton());

    expect(pressKey('Tab', { shiftKey: true }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(getLastItem());
  });

  it('pulls focus back when it leaves the open drawer', async () => {
    await openFrom(getMenuButton());

    getPageButton().focus();

    expect(getAside().contains(document.activeElement)).toBe(true);
  });

  it.each([
    { reason: 'Escape', close: () => pressKey('Escape') },
    { reason: 'the close button', close: () => getCloseButton().click() },
    { reason: 'the backdrop', close: () => getBackdrop().click() },
    { reason: 'a navigation item', close: () => getFirstItem().click() },
  ])('returns focus to the menu button when closed by $reason', async ({ close }) => {
    await openFrom(getMenuButton());
    expect(getAside().contains(document.activeElement)).toBe(true);

    close();
    await settle();

    expect(fixture.componentInstance.mobileOpen()).toBe(false);
    expect(document.activeElement).toBe(getMenuButton());
  });

  it('returns focus to the menu button when an option of a menu opened from the drawer is chosen', async () => {
    // O jsdom foca elementos dentro de um contêiner inert, e o navegador não
    const focusElement = HTMLElement.prototype.focus;
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
      this: HTMLElement,
      options?: FocusOptions,
    ) {
      if (!this.closest('[inert]')) {
        focusElement.call(this, options);
      }
    });
    await openFrom(getMenuButton());
    await openFrom(query('[data-testid="menu-trigger"]'));
    const menuItem = await vi.waitUntil(() =>
      document.querySelector<HTMLElement>('[role="menuitem"]'),
    );
    menuItem.focus();
    expect(document.activeElement).toBe(menuItem);

    menuItem.click();
    await settle();
    await vi.waitFor(() => expect(document.querySelector('[role="menu"]')).toBeNull());

    expect(fixture.componentInstance.mobileOpen()).toBe(false);
    expect(document.activeElement).toBe(getMenuButton());
  });

  it('returns focus to the page element that opened the drawer', async () => {
    await openFrom(getPageButton());
    expect(document.activeElement).toBe(getCloseButton());

    pressKey('Escape');
    await settle();

    expect(document.activeElement).toBe(getPageButton());
  });

  it('falls back to the menu button when nothing was focused before opening', async () => {
    fixture.componentInstance.mobileOpen.set(true);
    await settle();
    expect(document.activeElement).toBe(getCloseButton());

    pressKey('Escape');
    await settle();

    expect(document.activeElement).toBe(getMenuButton());
  });

  it('releases the trap once closed and leaves focus where the item action placed it', async () => {
    fixture.componentInstance.onLastItemClick = () => {
      fixture.componentInstance.mobileOpen.set(false);
      fixture.detectChanges();
      getPageButton().focus();
    };
    await openFrom(getMenuButton());
    expect(getAside().hasAttribute('data-focus-trap')).toBe(true);

    getLastItem().click();
    await settle();

    expect(document.activeElement).toBe(getPageButton());
    for (const attribute of TRAP_ATTRIBUTES) {
      expect(getAside().hasAttribute(attribute)).toBe(false);
    }
  });

  it('drops the trap without moving focus when the open drawer becomes the desktop sidebar', async () => {
    await openFrom(getMenuButton());
    getFirstItem().focus();
    expect(getAside().hasAttribute('data-focus-trap')).toBe(true);

    fixture.componentInstance.mode.set('desktop');
    await settle();

    expect(document.activeElement).toBe(getFirstItem());
    for (const attribute of TRAP_ATTRIBUTES) {
      expect(getAside().hasAttribute(attribute)).toBe(false);
    }

    getPageButton().focus();
    expect(document.activeElement).toBe(getPageButton());
  });
});
