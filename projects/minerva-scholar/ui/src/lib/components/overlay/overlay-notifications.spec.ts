import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MnvDialogService } from '../dialog';
import { MnvDrawerService } from '../drawer';
import { MnvSnackbarService } from '../snackbar';
import { MnvToastService } from '../toast';
import { MnvOverlayRef } from './index';

const NOTIFICATION_TEXT = 'Rascunho salvo';
const PAGE_BUTTON_SELECTOR = '[data-testid="page-button"]';
const PANEL_SELECTOR = '[role="dialog"]';
const NOTIFICATION_CONTAINER_SELECTOR = 'mnv-toast-container, mnv-snackbar-container';

@Component({
  template: `
    <button type="button" data-testid="page-button" (click)="notify()()">Salvar rascunho</button>
  `,
})
class PageHostComponent {
  readonly notify = input.required<() => void>();
}

@Component({ template: `<button type="button">Continuar editando</button>` })
class EditorComponent {}

const PANELS: { panel: string; open: () => MnvOverlayRef }[] = [
  { panel: 'Drawer', open: () => TestBed.inject(MnvDrawerService).open(EditorComponent) },
  { panel: 'Dialog', open: () => TestBed.inject(MnvDialogService).open(EditorComponent) },
];

const NOTIFICATIONS: { notification: string; closeSelector: string; notify: () => void }[] = [
  {
    notification: 'Toast',
    closeSelector: 'button[aria-label="Fechar notificação"]',
    notify: () =>
      TestBed.inject(MnvToastService).show({ title: NOTIFICATION_TEXT, duration: null }),
  },
  {
    notification: 'Snackbar',
    closeSelector: 'button[aria-label="Fechar aviso"]',
    notify: () =>
      TestBed.inject(MnvSnackbarService).open({ message: NOTIFICATION_TEXT, duration: null }),
  },
];

const SCENARIOS = PANELS.flatMap((panel) =>
  NOTIFICATIONS.map((notification) => ({ ...panel, ...notification })),
);

function pressEscape(target: Element | null): void {
  target?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
}

describe.each(SCENARIOS)(
  '$notification shown before a $panel opens',
  ({ open, notify, closeSelector }) => {
    let panelRef: MnvOverlayRef;

    beforeEach(() => {
      const fixture = TestBed.createComponent(PageHostComponent);
      fixture.componentRef.setInput('notify', notify);
      fixture.detectChanges();
      document.body.querySelector<HTMLButtonElement>(PAGE_BUTTON_SELECTOR)?.click();
      TestBed.tick();
      panelRef = open();
      TestBed.tick();
    });

    afterEach(async () => {
      panelRef.close();
      await panelRef.afterClosed();
      TestBed.resetTestingModule();
      document.body
        .querySelectorAll(NOTIFICATION_CONTAINER_SELECTOR)
        .forEach((container) => container.remove());
    });

    function getCloseButton(): HTMLButtonElement {
      return document.body.querySelector<HTMLButtonElement>(closeSelector) as HTMLButtonElement;
    }

    it('stays exposed to assistive technologies while the page is hidden', () => {
      const pageButton = document.body.querySelector(PAGE_BUTTON_SELECTOR);

      expect(pageButton?.closest('[aria-hidden]')).not.toBeNull();
      expect(getCloseButton().closest('[aria-hidden], [inert]')).toBeNull();
    });

    it('receives the focus and can be closed without closing the panel', () => {
      const closeButton = getCloseButton();
      closeButton.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      closeButton.focus();
      expect(document.activeElement).toBe(closeButton);

      closeButton.click();
      TestBed.tick();

      expect(getCloseButton()).toBeNull();
      expect(panelRef.closed()).toBe(false);
    });

    it('leaves the panel open when Escape is pressed inside it', () => {
      pressEscape(getCloseButton());
      expect(panelRef.closed()).toBe(false);

      pressEscape(document.body.querySelector(PANEL_SELECTOR));
      expect(panelRef.closed()).toBe(true);
    });
  },
);
