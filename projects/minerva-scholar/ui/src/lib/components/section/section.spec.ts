import {
  ApplicationRef,
  Component,
  inject,
  signal,
  TemplateRef,
  Type,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MnvDialogService } from '../dialog';
import { MnvDrawerService } from '../drawer';
import { MnvPageComponent } from '../page';
import { MnvBodyDirective, MnvFooterDirective, MnvHeaderComponent } from './index';

const TITLE = 'Editar disciplina';
const DESCRIPTION = 'Informe o código e o nome.';
const EXTRA_TEXT = 'Ativa';
const CUSTOM_ARIA_LABEL = 'Editar disciplina Cálculo I';
const CUSTOM_SECTION_CLASS = 'px-6';
const NESTED_TITLE = 'Excluir disciplina';
const PAGE_TITLE = 'Disciplinas';
const OVERLAY_ONLY_CLASSES = ['border-b', 'border-t', 'overflow-y-auto'];
const CLOSE_BUTTON_ALIGNMENT_CLASSES = ['min-h-control-sm', 'justify-center'];
const ACTION_SELECTOR = '[data-testid="header-action"]';
const CONFIRM_SELECTOR = '[data-testid="confirm"]';
const CLOSE_BUTTON_SELECTOR = '[mnvHeader] button[aria-label^="Fechar"]';
const DRAWER_PANEL_SELECTOR = 'mnv-drawer-shell [role="dialog"]';
const DIALOG_PANEL_SELECTOR = 'mnv-dialog-shell [role="dialog"]';

const title = signal(TITLE);
const description = signal(DESCRIPTION);
const showClose = signal(true);

@Component({
  selector: 'mnv-test-sections',
  imports: [MnvHeaderComponent, MnvBodyDirective, MnvFooterDirective],
  template: `
    <header
      mnvHeader
      [title]="title()"
      [description]="description()"
      [showClose]="showClose()"
      [class]="sectionClass"
    >
      <span>${EXTRA_TEXT}</span>
      <button type="button" mnvHeaderActions data-testid="header-action">Excluir</button>
    </header>
    <div mnvBody [class]="sectionClass">Corpo</div>
    <footer mnvFooter [class]="sectionClass">Rodapé</footer>
  `,
})
class SectionsComponent {
  readonly title = title;
  readonly description = description;
  readonly showClose = showClose;
  readonly sectionClass = CUSTOM_SECTION_CLASS;
}

@Component({
  imports: [MnvHeaderComponent],
  template: `
    <header mnvHeader title="${TITLE}"></header>
    <button type="button" data-testid="confirm" (click)="confirm()">Excluir</button>
    <ng-template #confirmation>
      <header mnvHeader title="${NESTED_TITLE}"></header>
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

@Component({
  imports: [MnvPageComponent, SectionsComponent],
  template: ` <mnv-page [title]="pageTitle()"><mnv-test-sections /></mnv-page> `,
})
class PageWithSectionsComponent {
  readonly pageTitle = signal('');
}

@Component({
  imports: [MnvHeaderComponent, MnvBodyDirective, MnvFooterDirective],
  template: `
    <div data-testid="header-wrapper"><header mnvHeader title="Título"></header></div>
    <form data-testid="body-wrapper">
      <div mnvBody>Corpo</div>
      <div data-testid="footer-wrapper"><footer mnvFooter>Rodapé</footer></div>
    </form>
  `,
})
class WrappedSectionsComponent {}

const OVERLAYS = [
  {
    name: 'Drawer',
    closeLabel: 'Fechar painel',
    selector: DRAWER_PANEL_SELECTOR,
    open: (ariaLabel?: string, content: Type<unknown> = SectionsComponent) =>
      TestBed.inject(MnvDrawerService).open(content, { ariaLabel }),
  },
  {
    name: 'Dialog',
    closeLabel: 'Fechar diálogo',
    selector: DIALOG_PANEL_SELECTOR,
    open: (ariaLabel?: string, content: Type<unknown> = SectionsComponent) =>
      TestBed.inject(MnvDialogService).open(content, { ariaLabel }),
  },
];

function flushViews(): void {
  TestBed.inject(ApplicationRef).tick();
}

function getPanel(selector: string): HTMLElement | null {
  return document.body.querySelector(selector);
}

function getHeader(container: HTMLElement): HTMLElement {
  return container.querySelector('[mnvHeader]') as HTMLElement;
}

function getAccessibleName(panel: HTMLElement | null): string | undefined {
  return document
    .getElementById(panel?.getAttribute('aria-labelledby') ?? '')
    ?.textContent?.replace(/\s+/g, ' ')
    .trim();
}

describe('MnvHeader, MnvBody and MnvFooter', () => {
  beforeEach(() => {
    title.set(TITLE);
    description.set(DESCRIPTION);
    showClose.set(true);
  });

  afterEach(() => {
    document.body
      .querySelectorAll('mnv-drawer-shell, mnv-dialog-shell')
      .forEach((shell) => shell.remove());
  });

  describe.each(OVERLAYS)('inside a $name', ({ open, selector, closeLabel }) => {
    it('stretches only the wrappers that contain the body', () => {
      open(undefined, WrappedSectionsComponent);
      flushViews();
      const panel = getPanel(selector);
      const stretched = panel?.className.match(/\[&_(:has\([^)]+\))\]:flex-1/)?.[1] ?? '';
      const isStretched = (name: string): boolean | undefined =>
        panel?.querySelector(`[data-testid="${name}-wrapper"]`)?.matches(stretched);

      expect(isStretched('body')).toBe(true);
      expect(isStretched('header')).toBe(false);
      expect(isStretched('footer')).toBe(false);
    });

    const openPanel = (ariaLabel?: string): HTMLElement => {
      open(ariaLabel);
      flushViews();
      return getPanel(selector) as HTMLElement;
    };

    it('renders the title and description and names the panel after the title only', () => {
      const panel = openPanel();
      const header = getHeader(panel);

      expect(header.querySelector('h2')?.textContent).toBe(TITLE);
      expect(header.querySelector('p')?.textContent).toBe(DESCRIPTION);
      expect(header.textContent).toContain(EXTRA_TEXT);
      expect(header.hasAttribute('title')).toBe(false);
      expect(getAccessibleName(panel)).toBe(TITLE);
    });

    it('scrolls only the body and does not expose page landmarks', () => {
      const panel = openPanel();

      expect(panel.querySelector('[mnvBody]')?.className).toContain('overflow-y-auto');
      ['[mnvHeader]', '[mnvFooter]'].forEach((section) =>
        expect(panel.querySelector(section)?.getAttribute('role')).toBe('presentation'),
      );
    });

    it('places the actions beside the close button, outside the title column', () => {
      const header = getHeader(openPanel());
      const action = header.querySelector(ACTION_SELECTOR) as HTMLElement;

      expect(header.firstElementChild?.contains(action)).toBe(false);
      expect(action.parentElement?.nextElementSibling?.getAttribute('aria-label')).toBe(closeLabel);
    });

    it('reserves the close button height for the title only when the button is visible', () => {
      const textClasses = getHeader(openPanel()).firstElementChild?.classList;
      const hasAlignment = (): boolean[] =>
        CLOSE_BUTTON_ALIGNMENT_CLASSES.map((name) => textClasses?.contains(name) ?? false);

      expect(hasAlignment()).toEqual([true, true]);

      showClose.set(false);
      flushViews();

      expect(hasAlignment()).toEqual([false, false]);
    });

    it('names the panel after the projected content, without the actions, when there is no title', () => {
      title.set('');
      description.set('');

      expect(getAccessibleName(openPanel())).toBe(EXTRA_TEXT);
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

  describe('on a page', () => {
    const renderPage = (pageTitle = ''): HTMLElement => {
      const fixture = TestBed.createComponent(PageWithSectionsComponent);
      fixture.componentInstance.pageTitle.set(pageTitle);
      fixture.detectChanges();
      return fixture.nativeElement as HTMLElement;
    };

    it('drops the close button and the panel appearance, keeping the custom classes', () => {
      const host = renderPage();

      expect(host.querySelector(CLOSE_BUTTON_SELECTOR)).toBeNull();
      CLOSE_BUTTON_ALIGNMENT_CLASSES.forEach((name) =>
        expect(getHeader(host).firstElementChild?.classList.contains(name)).toBe(false),
      );
      ['[mnvHeader]', '[mnvBody]', '[mnvFooter]'].forEach((selector) => {
        const section = host.querySelector(selector) as HTMLElement;
        expect(section.classList.contains(CUSTOM_SECTION_CLASS)).toBe(true);
        expect(section.hasAttribute('role')).toBe(false);
        OVERLAY_ONLY_CLASSES.forEach((name) =>
          expect(section.classList.contains(name)).toBe(false),
        );
      });
    });

    it('uses the header title as the page heading when the page has no title', () => {
      const headings = Array.from(renderPage().querySelectorAll('h1'), (heading) =>
        heading.textContent?.trim(),
      );

      expect(headings).toEqual([TITLE]);
    });

    it('keeps the header title below the page heading when the page has a title', () => {
      const host = renderPage(PAGE_TITLE);

      expect(host.querySelectorAll('h1').length).toBe(1);
      expect(host.querySelector('h1')?.textContent?.trim()).toBe(PAGE_TITLE);
      expect(getHeader(host).querySelector('h2')?.textContent).toBe(TITLE);
    });
  });
});
