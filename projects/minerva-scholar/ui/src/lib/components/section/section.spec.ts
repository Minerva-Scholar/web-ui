import { ApplicationRef, Component, inject, TemplateRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { MnvDialogService } from '../dialog';
import { MnvDrawerService } from '../drawer';
import { MnvBodyDirective, MnvFooterDirective, MnvHeaderComponent } from './index';

const TITLE = 'Editar disciplina';
const CUSTOM_ARIA_LABEL = 'Editar disciplina Cálculo I';
const NESTED_TITLE = 'Excluir disciplina';
const CONFIRM_SELECTOR = '[data-testid="confirm"]';
const CLOSE_BUTTON_SELECTOR = '[mnvHeader] button[aria-label^="Fechar"]';
const DRAWER_PANEL_SELECTOR = 'mnv-drawer-shell [role="dialog"]';
const DIALOG_PANEL_SELECTOR = 'mnv-dialog-shell [role="dialog"]';

@Component({
  selector: 'mnv-test-sections',
  imports: [MnvHeaderComponent, MnvBodyDirective, MnvFooterDirective],
  template: `
    <header mnvHeader>
      <h2>${TITLE}</h2>
    </header>
    <div mnvBody>Corpo</div>
    <footer mnvFooter>Rodapé</footer>
  `,
})
class SectionsComponent {}

@Component({
  imports: [MnvHeaderComponent],
  template: `
    <header mnvHeader>
      <h2>${TITLE}</h2>
    </header>
    <button type="button" data-testid="confirm" (click)="confirm()">Excluir</button>
    <ng-template #confirmation>
      <header mnvHeader>
        <h2>${NESTED_TITLE}</h2>
      </header>
    </ng-template>
  `,
})
class DrawerWithDialogComponent {
  private readonly dialogService = inject(MnvDialogService);
  private readonly confirmation = viewChild.required<TemplateRef<unknown>>('confirmation');

  confirm(): void {
    this.dialogService.open(this.confirmation());
  }
}

const OVERLAYS = [
  {
    name: 'Drawer',
    selector: DRAWER_PANEL_SELECTOR,
    open: (ariaLabel?: string) =>
      TestBed.inject(MnvDrawerService).open(SectionsComponent, { ariaLabel }),
  },
  {
    name: 'Dialog',
    selector: DIALOG_PANEL_SELECTOR,
    open: (ariaLabel?: string) =>
      TestBed.inject(MnvDialogService).open(SectionsComponent, { ariaLabel }),
  },
];

function flushViews(): void {
  TestBed.inject(ApplicationRef).tick();
}

function getPanel(selector: string): HTMLElement | null {
  return document.body.querySelector(selector);
}

function getAccessibleName(panel: HTMLElement | null): string | undefined {
  return document
    .getElementById(panel?.getAttribute('aria-labelledby') ?? '')
    ?.textContent?.replace(/\s+/g, ' ')
    .trim();
}

describe('MnvHeader, MnvBody and MnvFooter', () => {
  afterEach(() => {
    document.body
      .querySelectorAll('mnv-drawer-shell, mnv-dialog-shell')
      .forEach((shell) => shell.remove());
  });

  describe.each(OVERLAYS)('inside a $name', ({ open, selector }) => {
    const openPanel = (ariaLabel?: string): HTMLElement => {
      open(ariaLabel);
      flushViews();
      return getPanel(selector) as HTMLElement;
    };

    it('scrolls only the body and does not expose page landmarks', () => {
      const panel = openPanel();

      expect(panel.querySelector('[mnvBody]')?.className).toContain('overflow-y-auto');
      ['[mnvHeader]', '[mnvFooter]'].forEach((section) =>
        expect(panel.querySelector(section)?.getAttribute('role')).toBe('presentation'),
      );
    });

    it('names the panel after the projected content', () => {
      expect(getAccessibleName(openPanel())).toBe(TITLE);
    });

    it('gives priority to ariaLabel over the title', () => {
      const panel = openPanel(CUSTOM_ARIA_LABEL);

      expect(panel.getAttribute('aria-label')).toBe(CUSTOM_ARIA_LABEL);
      expect(panel.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('closes the panel that contains the header', async () => {
      const ref = open();
      flushViews();

      getPanel(selector)?.querySelector<HTMLButtonElement>(CLOSE_BUTTON_SELECTOR)?.click();
      await ref.afterClosed();

      expect(ref.closed()).toBe(true);
    });
  });

  it('closes only the dialog when its template is declared inside a drawer', () => {
    const drawerRef = TestBed.inject(MnvDrawerService).open(DrawerWithDialogComponent);
    flushViews();
    const drawerPanel = getPanel(DRAWER_PANEL_SELECTOR) as HTMLElement;
    drawerPanel.querySelector<HTMLButtonElement>(CONFIRM_SELECTOR)?.click();
    flushViews();

    const dialogPanel = getPanel(DIALOG_PANEL_SELECTOR);
    expect(getAccessibleName(dialogPanel)).toBe(NESTED_TITLE);
    expect(getAccessibleName(drawerPanel)).toBe(TITLE);
    dialogPanel?.querySelector<HTMLButtonElement>(CLOSE_BUTTON_SELECTOR)?.click();

    expect(drawerRef.closed()).toBe(false);
  });
});
