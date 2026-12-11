import { Component, Directive, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MnvButtonComponent, MnvIconButtonComponent } from '../button';
import {
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuItemVariant,
  MnvMenuLabelComponent,
  MnvMenuPlacement,
  MnvMenuSeparatorComponent,
  MnvMenuTriggerDirective,
  MnvSubmenuTriggerDirective,
} from './index';
import { MNV_MENU_ITEM_SELECTED } from './menu.tokens';

const TRIGGER_LABEL = 'Ações da turma';
const ICON_TRIGGER_LABEL = 'Mais ações';
const GROUP_LABEL = 'Turma';
const EDIT_LABEL = 'Editar';
const EDIT_ICON = 'pencil-simple';
const EDIT_SHORTCUT = 'Ctrl+E';
const EXPORT_LABEL = 'Exportar';
const EXPORT_PDF_LABEL = 'PDF';
const LINK_LABEL = 'Ver detalhes';
const LINK_HREF = '#detalhes';
const ARCHIVE_LABEL = 'Arquivar';
const DELETE_LABEL = 'Excluir';
const DELETE_ICON = 'trash';
const CUSTOM_MENU_CLASS = 'min-w-64';
const DEFAULT_PLACEMENT: MnvMenuPlacement = 'bottom-start';
const CUSTOM_PLACEMENT: MnvMenuPlacement = 'top-end';
const DUPLICATE_LABEL = 'Duplicar';
const SETTLE_TIMEOUT_MS = 20;

@Component({
  imports: [
    MnvButtonComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuLabelComponent,
    MnvMenuSeparatorComponent,
    MnvMenuTriggerDirective,
    MnvSubmenuTriggerDirective,
  ],
  template: `
    <button
      mnvButton
      variant="secondary"
      data-testid="trigger"
      [mnvMenuTrigger]="menuTpl"
      [placement]="placement()"
    >
      ${TRIGGER_LABEL}
    </button>

    <ng-template #menuTpl>
      <mnv-menu data-testid="menu" [class]="menuClass()">
        <mnv-menu-label data-testid="label">${GROUP_LABEL}</mnv-menu-label>
        <button
          mnvMenuItem
          data-testid="edit-item"
          icon="${EDIT_ICON}"
          shortcut="${EDIT_SHORTCUT}"
          (click)="onEdit()"
        >
          ${EDIT_LABEL}
        </button>
        <button mnvMenuItem data-testid="export-item" [mnvSubmenuTrigger]="exportTpl">
          ${EXPORT_LABEL}
        </button>
        <a
          mnvMenuItem
          data-testid="link-item"
          href="${LINK_HREF}"
          [disabled]="linkDisabled()"
          (click)="onLink()"
        >
          ${LINK_LABEL}
        </a>
        <button
          mnvMenuItem
          data-testid="archive-item"
          [disabled]="archiveDisabled()"
          (click)="onArchive()"
        >
          ${ARCHIVE_LABEL}
        </button>
        <mnv-menu-separator data-testid="separator" />
        <button
          mnvMenuItem
          data-testid="delete-item"
          icon="${DELETE_ICON}"
          [variant]="deleteVariant()"
          (click)="onDelete()"
        >
          ${DELETE_LABEL}
        </button>
      </mnv-menu>
    </ng-template>

    <ng-template #exportTpl>
      <mnv-menu data-testid="submenu">
        <button mnvMenuItem data-testid="pdf-item" (click)="onExportPdf()">
          ${EXPORT_PDF_LABEL}
        </button>
      </mnv-menu>
    </ng-template>
  `,
})
class MenuHostComponent {
  readonly placement = signal<MnvMenuPlacement>(DEFAULT_PLACEMENT);
  readonly menuClass = signal('');
  readonly linkDisabled = signal(false);
  readonly archiveDisabled = signal(true);
  readonly deleteVariant = signal<MnvMenuItemVariant>('destructive');

  readonly onEdit = vi.fn();
  readonly onLink = vi.fn();
  readonly onArchive = vi.fn();
  readonly onDelete = vi.fn();
  readonly onExportPdf = vi.fn();
}

@Component({
  imports: [
    MnvIconButtonComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuTriggerDirective,
  ],
  template: `
    <button
      mnvIconButton="dots-three-vertical"
      variant="ghost"
      aria-label="${ICON_TRIGGER_LABEL}"
      data-testid="icon-trigger"
      [mnvMenuTrigger]="rowMenu"
    ></button>

    <ng-template #rowMenu>
      <mnv-menu data-testid="row-menu">
        <button mnvMenuItem data-testid="duplicate-item" (click)="onDuplicate()">
          ${DUPLICATE_LABEL}
        </button>
      </mnv-menu>
    </ng-template>
  `,
})
class IconTriggerHostComponent {
  readonly onDuplicate = vi.fn();
}

const selectionHandler = vi.fn();

@Directive({
  selector: '[selectionProbe]',
  providers: [{ provide: MNV_MENU_ITEM_SELECTED, useValue: () => selectionHandler() }],
})
class SelectionProbeDirective {}

@Component({
  imports: [
    MnvButtonComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuTriggerDirective,
    MnvSubmenuTriggerDirective,
    SelectionProbeDirective,
  ],
  template: `
    <button
      mnvButton
      selectionProbe
      data-testid="selection-trigger"
      [mnvMenuTrigger]="selectionMenu"
    >
      ${TRIGGER_LABEL}
    </button>

    <ng-template #selectionMenu>
      <mnv-menu>
        <button mnvMenuItem data-testid="selection-item">${EDIT_LABEL}</button>
        <button mnvMenuItem data-testid="selection-disabled-item" disabled>
          ${ARCHIVE_LABEL}
        </button>
        <button
          mnvMenuItem
          data-testid="selection-submenu-item"
          [mnvSubmenuTrigger]="selectionSubmenu"
        >
          ${EXPORT_LABEL}
        </button>
      </mnv-menu>
    </ng-template>

    <ng-template #selectionSubmenu>
      <mnv-menu>
        <button mnvMenuItem data-testid="selection-nested-item">${EXPORT_PDF_LABEL}</button>
      </mnv-menu>
    </ng-template>
  `,
})
class SelectionHostComponent {}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve, SETTLE_TIMEOUT_MS));
  fixture.detectChanges();
}

function query<T extends HTMLElement>(testId: string): T | null {
  return document.body.querySelector<T>(`[data-testid="${testId}"]`);
}

function getByTestId<T extends HTMLElement>(testId: string): T {
  const element = query<T>(testId);
  if (!element) {
    throw new Error(`Element with data-testid="${testId}" not found.`);
  }
  return element;
}

async function openMenu(fixture: ComponentFixture<MenuHostComponent>): Promise<HTMLElement> {
  getByTestId<HTMLButtonElement>('trigger').click();
  await settle(fixture);
  return getByTestId('menu');
}

describe('MnvMenu', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.querySelectorAll('mnv-menu').forEach((element) => element.remove());
    selectionHandler.mockClear();
  });

  describe('trigger', () => {
    it('exposes menu button ARIA attributes and default placement while closed', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);

      const trigger = getByTestId<HTMLButtonElement>('trigger');
      expect(trigger.getAttribute('aria-haspopup')).toBe('true');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(trigger.getAttribute('data-placement')).toBe(DEFAULT_PLACEMENT);
      expect(trigger.id).not.toBe('');
      expect(query('menu')).toBeNull();
    });

    it('opens the menu in a portal on document.body and closes it on a second click', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);

      const trigger = getByTestId<HTMLButtonElement>('trigger');
      const menu = await openMenu(fixture);

      expect(menu.parentElement).toBe(document.body);
      expect(fixture.nativeElement.contains(menu)).toBe(false);
      expect(menu.getAttribute('role')).toBe('menu');
      expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(trigger.hasAttribute('data-open')).toBe(true);

      trigger.click();
      await settle(fixture);

      expect(query('menu')).toBeNull();
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    it('closes the menu on Escape', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);

      const menu = await openMenu(fixture);
      menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await settle(fixture);

      expect(query('menu')).toBeNull();
    });

    it('reflects the placement input', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      fixture.componentInstance.placement.set(CUSTOM_PLACEMENT);
      await settle(fixture);

      expect(getByTestId('trigger').getAttribute('data-placement')).toBe(CUSTOM_PLACEMENT);
    });

    it('works on an icon button trigger', async () => {
      const fixture = TestBed.createComponent(IconTriggerHostComponent);
      await settle(fixture);

      const trigger = getByTestId<HTMLButtonElement>('icon-trigger');
      expect(trigger.getAttribute('aria-haspopup')).toBe('true');
      expect(trigger.getAttribute('aria-label')).toBe(ICON_TRIGGER_LABEL);

      trigger.click();
      await settle(fixture);
      expect(query('row-menu')).not.toBeNull();

      getByTestId<HTMLButtonElement>('duplicate-item').click();
      await settle(fixture);

      expect(fixture.componentInstance.onDuplicate).toHaveBeenCalledTimes(1);
      expect(query('row-menu')).toBeNull();
    });
  });

  describe('menu surface', () => {
    it('applies the overlay surface tokens and merges custom classes', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      fixture.componentInstance.menuClass.set(CUSTOM_MENU_CLASS);
      await settle(fixture);

      const menu = await openMenu(fixture);
      const classes = menu.className;

      [
        'fixed',
        'z-50',
        'p-1',
        'rounded-lg',
        'border',
        'border-default',
        'bg-surface',
        'shadow-md',
      ].forEach((token) => expect(classes).toContain(token));
      expect(classes).toContain(CUSTOM_MENU_CLASS);
      expect(classes).not.toContain('min-w-48');
    });
  });

  describe('items', () => {
    it('renders menuitem role, icon and shortcut described by the item', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      const item = getByTestId<HTMLButtonElement>('edit-item');
      expect(item.getAttribute('role')).toBe('menuitem');
      expect(item.getAttribute('type')).toBe('button');
      expect(item.getAttribute('data-variant')).toBe('default');
      expect(item.className).toContain('text-foreground');
      expect(item.className).toContain('hover:bg-surface-hover');
      expect(item.className).toContain('focus-visible:focus-ring');
      expect(item.querySelector(`i.ph-${EDIT_ICON}`)).not.toBeNull();

      const shortcut = Array.from(item.querySelectorAll('span')).find(
        (span) => span.textContent?.trim() === EDIT_SHORTCUT,
      ) as HTMLElement;
      expect(shortcut).toBeDefined();
      expect(shortcut.getAttribute('aria-hidden')).toBe('true');
      expect(shortcut.className).toContain('text-muted');
      expect(shortcut.className).toContain('ml-auto');
      expect(item.getAttribute('aria-describedby')).toBe(shortcut.id);
    });

    it('omits icon and shortcut when not provided', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      const item = getByTestId<HTMLButtonElement>('archive-item');
      expect(item.querySelector('mnv-icon')).toBeNull();
      expect(item.hasAttribute('aria-describedby')).toBe(false);
    });

    it('invokes the item handler and closes the menu on click', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      getByTestId<HTMLButtonElement>('edit-item').click();
      await settle(fixture);

      expect(fixture.componentInstance.onEdit).toHaveBeenCalledTimes(1);
      expect(query('menu')).toBeNull();
    });

    it('applies destructive variant tokens and switches back to default', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      const item = getByTestId<HTMLButtonElement>('delete-item');
      expect(item.getAttribute('data-variant')).toBe('destructive');
      expect(item.className).toContain('text-destructive');
      expect(item.className).toContain('hover:bg-destructive-soft');
      expect(item.className).toContain('focus-visible:focus-ring-destructive');
      expect(item.querySelector(`i.ph-${DELETE_ICON}`)).not.toBeNull();

      fixture.componentInstance.deleteVariant.set('default');
      await settle(fixture);

      expect(item.getAttribute('data-variant')).toBe('default');
      expect(item.className).toContain('text-foreground');
      expect(item.className).not.toContain('text-destructive');
    });

    it('renders anchor items as menu items with their href', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      const link = getByTestId<HTMLAnchorElement>('link-item');
      expect(link.getAttribute('role')).toBe('menuitem');
      expect(link.getAttribute('href')).toBe(LINK_HREF);
      expect(link.hasAttribute('type')).toBe(false);
      expect(link.hasAttribute('aria-disabled')).toBe(false);
    });
  });

  describe('disabled items', () => {
    it('marks disabled buttons with neutral tokens and keeps the menu open', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      const item = getByTestId<HTMLButtonElement>('archive-item');
      expect(item.hasAttribute('disabled')).toBe(true);
      expect(item.hasAttribute('data-disabled')).toBe(true);
      expect(item.className).toContain('text-disabled');
      expect(item.className).toContain('cursor-not-allowed');
      expect(item.className).not.toContain('hover:bg-surface-hover');

      item.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      await settle(fixture);

      expect(fixture.componentInstance.onArchive).not.toHaveBeenCalled();
      expect(query('menu')).not.toBeNull();
    });

    it('blocks activation of disabled anchors', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      fixture.componentInstance.linkDisabled.set(true);
      await settle(fixture);
      await openMenu(fixture);

      const link = getByTestId<HTMLAnchorElement>('link-item');
      expect(link.getAttribute('aria-disabled')).toBe('true');
      expect(link.className).toContain('text-disabled');

      const click = new MouseEvent('click', { bubbles: true, cancelable: true });
      link.dispatchEvent(click);
      await settle(fixture);

      expect(click.defaultPrevented).toBe(true);
      expect(fixture.componentInstance.onLink).not.toHaveBeenCalled();
      expect(query('menu')).not.toBeNull();
    });
  });

  describe('separator and label', () => {
    it('exposes separator role and a non-interactive label', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      const separator = getByTestId('separator');
      expect(separator.getAttribute('role')).toBe('separator');
      expect(separator.getAttribute('aria-orientation')).toBe('horizontal');
      expect(separator.className).toContain('border-default');

      const label = getByTestId('label');
      expect(label.textContent?.trim()).toBe(GROUP_LABEL);
      expect(label.hasAttribute('role')).toBe(false);
      expect(label.hasAttribute('tabindex')).toBe(false);
      expect(label.className).toContain('text-muted');
      expect(label.className).toContain('text-xs');
    });
  });

  describe('submenu', () => {
    it('renders a caret, opens the nested menu and closes every menu on selection', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      const exportItem = getByTestId<HTMLButtonElement>('export-item');
      expect(exportItem.getAttribute('role')).toBe('menuitem');
      expect(exportItem.getAttribute('aria-haspopup')).toBe('true');
      expect(exportItem.getAttribute('aria-expanded')).toBe('false');
      expect(exportItem.querySelector('i.ph-caret-right')).not.toBeNull();

      exportItem.click();
      await settle(fixture);

      const submenu = getByTestId('submenu');
      expect(submenu.getAttribute('role')).toBe('menu');
      expect(submenu.parentElement).toBe(document.body);
      expect(exportItem.getAttribute('aria-expanded')).toBe('true');
      expect(query('menu')).not.toBeNull();

      getByTestId<HTMLButtonElement>('pdf-item').click();
      await settle(fixture);

      expect(fixture.componentInstance.onExportPdf).toHaveBeenCalledTimes(1);
      expect(query('submenu')).toBeNull();
      expect(query('menu')).toBeNull();
    });

    it('does not render a caret on regular items', async () => {
      const fixture = TestBed.createComponent(MenuHostComponent);
      await settle(fixture);
      await openMenu(fixture);

      expect(getByTestId('edit-item').querySelector('i.ph-caret-right')).toBeNull();
      expect(getByTestId('edit-item').hasAttribute('aria-haspopup')).toBe(false);
    });
  });

  describe('trigger integration', () => {
    function getTriggerDirective(
      fixture: ComponentFixture<SelectionHostComponent>,
    ): MnvMenuTriggerDirective {
      return fixture.debugElement
        .query(By.directive(MnvMenuTriggerDirective))
        .injector.get(MnvMenuTriggerDirective);
    }

    it('exposes the open state of the menu', async () => {
      const fixture = TestBed.createComponent(SelectionHostComponent);
      await settle(fixture);

      const directive = getTriggerDirective(fixture);
      expect(directive.open()).toBe(false);

      getByTestId<HTMLButtonElement>('selection-trigger').click();
      await settle(fixture);
      expect(directive.open()).toBe(true);

      getByTestId<HTMLButtonElement>('selection-trigger').click();
      await settle(fixture);
      expect(directive.open()).toBe(false);
    });

    it('notifies the trigger context when an item is selected, including inside submenus', async () => {
      const fixture = TestBed.createComponent(SelectionHostComponent);
      await settle(fixture);

      getByTestId<HTMLButtonElement>('selection-trigger').click();
      await settle(fixture);
      getByTestId<HTMLButtonElement>('selection-disabled-item').click();
      getByTestId<HTMLButtonElement>('selection-submenu-item').click();
      await settle(fixture);
      expect(selectionHandler).not.toHaveBeenCalled();

      getByTestId<HTMLButtonElement>('selection-nested-item').click();
      await settle(fixture);
      expect(selectionHandler).toHaveBeenCalledTimes(1);

      getByTestId<HTMLButtonElement>('selection-trigger').click();
      await settle(fixture);
      getByTestId<HTMLButtonElement>('selection-item').click();
      await settle(fixture);
      expect(selectionHandler).toHaveBeenCalledTimes(2);
    });
  });
});
