import { Component, TemplateRef, inject, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MNV_DRAWER_DATA, MNV_DRAWER_REF, MnvDrawerService, MnvDrawerSide } from './index';
import { MnvOverlayConfig, MnvOverlayRef, MnvOverlaySize } from '../overlay';
import { MnvBodyDirective, MnvFooterDirective, MnvHeaderComponent } from '../section';

interface FilterDrawerData {
  title: string;
  selectedSemester: string;
}

interface FilterDrawerResult {
  applied: boolean;
  semester: string;
}

const INITIAL_DATA: FilterDrawerData = {
  title: 'Filtros da turma',
  selectedSemester: '2026.2',
};

const UPDATED_RESULT: FilterDrawerResult = {
  applied: true,
  semester: '2027.1',
};

const TEMPLATE_TITLE = 'Detalhes da disciplina';
const TEMPLATE_BODY_TEXT = 'Ementa e carga horária da disciplina.';
const TEMPLATE_ACTION_LABEL = 'Concluir';
const DEFAULT_CLOSE_LABEL = 'Fechar painel';
const CUSTOM_CLOSE_LABEL = 'Fechar gaveta';
const CUSTOM_ARIA_LABEL = 'Painel lateral de filtros';
const CUSTOM_PANEL_CLASS = 'bg-surface-muted';
const CUSTOM_SECTION_CLASS = 'px-6';
const REDUCED_MOTION_CLASS = 'motion-reduce:transition-none';
const PANEL_SELECTOR = 'mnv-drawer-shell [role="dialog"]';
const BACKDROP_SELECTOR = 'mnv-drawer-shell > div';
const TEMPLATE_CLOSE_SELECTOR = '[data-testid="template-close-btn"]';
const FINISH_SAVING_SELECTOR = '[data-testid="finish-saving-btn"]';

const EXPECTED_SIZE_CLASSES: Record<MnvOverlaySize, readonly string[]> = {
  sm: ['sm:w-1/4', 'sm:min-w-72'],
  md: ['sm:w-1/3', 'sm:min-w-80'],
  lg: ['sm:w-1/2'],
  xl: ['sm:w-2/3'],
};

@Component({
  imports: [MnvHeaderComponent, MnvBodyDirective, MnvFooterDirective],
  template: `
    <header mnvHeader [showClose]="showClose()" [closeLabel]="closeLabel()" [class]="headerClass()">
      <h2>{{ data.title }}</h2>
    </header>
    <div mnvBody [class]="bodyClass()">
      <p data-testid="drawer-semester">{{ data.selectedSemester }}</p>
    </div>
    <footer mnvFooter [class]="footerClass()">
      <button type="button" data-testid="apply-btn" (click)="apply()">Aplicar</button>
    </footer>
  `,
})
class FilterDrawerContentComponent {
  readonly data = inject<FilterDrawerData>(MNV_DRAWER_DATA);
  private readonly drawerRef = inject<MnvOverlayRef<FilterDrawerResult>>(MNV_DRAWER_REF);

  readonly showClose = signal(true);
  readonly closeLabel = signal(DEFAULT_CLOSE_LABEL);
  readonly headerClass = signal('');
  readonly bodyClass = signal('');
  readonly footerClass = signal('');

  apply(): void {
    this.drawerRef.close(UPDATED_RESULT);
  }
}

@Component({
  imports: [MnvHeaderComponent, MnvBodyDirective, MnvFooterDirective],
  template: `
    <button type="button" data-testid="open-component-btn" (click)="openComponentDrawer()">
      Abrir componente
    </button>
    <button type="button" data-testid="open-template-btn" (click)="openTemplateDrawer()">
      Abrir template
    </button>

    <ng-template #drawerTemplate>
      <header mnvHeader [showClose]="showClose()" [closeLabel]="closeLabel()">
        <h2>{{ templateTitle }}</h2>
      </header>
      <div mnvBody>
        <p>{{ templateBody }}</p>
      </div>
      <footer mnvFooter>
        <button type="button" data-testid="template-close-btn" (click)="closeFromTemplate()">
          {{ templateActionLabel }}
        </button>
      </footer>
    </ng-template>
  `,
})
class DrawerHostComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly drawerTemplate = viewChild.required<TemplateRef<unknown>>('drawerTemplate');

  readonly side = signal<MnvDrawerSide>('right');
  readonly size = signal<MnvOverlaySize>('md');
  readonly closeOnBackdrop = signal(true);
  readonly closeOnEscape = signal(true);
  readonly ariaLabel = signal<string | undefined>(CUSTOM_ARIA_LABEL);
  readonly extraClass = signal('');
  readonly showClose = signal(true);
  readonly closeLabel = signal(DEFAULT_CLOSE_LABEL);

  readonly templateTitle = TEMPLATE_TITLE;
  readonly templateBody = TEMPLATE_BODY_TEXT;
  readonly templateActionLabel = TEMPLATE_ACTION_LABEL;

  activeRef: MnvOverlayRef<FilterDrawerResult | string> | null = null;
  lastResult: FilterDrawerResult | string | undefined;

  openComponentDrawer(
    overrides?: MnvOverlayConfig<FilterDrawerData>,
    side: MnvDrawerSide = this.side(),
  ): MnvOverlayRef<FilterDrawerResult> {
    const ref = this.drawerService.open<FilterDrawerData, FilterDrawerResult>(
      FilterDrawerContentComponent,
      {
        data: INITIAL_DATA,
        size: this.size(),
        closeOnBackdrop: this.closeOnBackdrop(),
        closeOnEscape: this.closeOnEscape(),
        ariaLabel: this.ariaLabel(),
        class: this.extraClass(),
        ...overrides,
      },
      { side },
    );
    this.activeRef = ref;
    void ref.afterClosed().then((result) => {
      this.lastResult = result;
    });
    return ref;
  }

  openTemplateDrawer(overrides?: MnvOverlayConfig): MnvOverlayRef<string> {
    const ref = this.drawerService.open<unknown, string>(
      this.drawerTemplate(),
      {
        size: this.size(),
        closeOnBackdrop: this.closeOnBackdrop(),
        closeOnEscape: this.closeOnEscape(),
        ariaLabel: this.ariaLabel(),
        class: this.extraClass(),
        ...overrides,
      },
      { side: this.side() },
    );
    this.activeRef = ref;
    void ref.afterClosed().then((result) => {
      this.lastResult = result;
    });
    return ref;
  }

  closeFromTemplate(): void {
    this.activeRef?.close(TEMPLATE_ACTION_LABEL);
  }
}

function getPanel(): HTMLElement | null {
  return document.body.querySelector(PANEL_SELECTOR);
}

function getBackdrop(): HTMLElement | null {
  return document.body.querySelector(BACKDROP_SELECTOR);
}

function getCloseButton(): HTMLButtonElement {
  return getPanel()?.querySelector(
    `button[aria-label="${DEFAULT_CLOSE_LABEL}"]`,
  ) as HTMLButtonElement;
}

const CLOSE_ATTEMPTS: readonly { path: string; attempt: () => void }[] = [
  { path: 'the header close button', attempt: () => getCloseButton().click() },
  {
    path: 'the Escape key',
    attempt: () =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
  },
  {
    path: 'a pointer press on the backdrop',
    attempt: () => {
      getBackdrop()?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      getBackdrop()?.click();
    },
  },
  { path: 'a click on the backdrop', attempt: () => getBackdrop()?.click() },
  {
    path: 'a footer action calling close()',
    attempt: () => getPanel()?.querySelector<HTMLButtonElement>(TEMPLATE_CLOSE_SELECTOR)?.click(),
  },
];

@Component({
  imports: [MnvHeaderComponent, MnvFooterDirective],
  template: `
    <header mnvHeader>{{ title }}</header>
    <footer mnvFooter>
      <button type="button" data-testid="finish-saving-btn" (click)="finishSaving()">
        {{ actionLabel }}
      </button>
    </footer>
  `,
})
class SavingDrawerContentComponent {
  private readonly drawerRef = inject<MnvOverlayRef>(MNV_DRAWER_REF);
  private readonly saving = signal(true);

  readonly title = TEMPLATE_TITLE;
  readonly actionLabel = TEMPLATE_ACTION_LABEL;

  constructor() {
    this.drawerRef.preventCloseWhile(this.saving);
  }

  finishSaving(): void {
    this.saving.set(false);
    this.drawerRef.close();
  }
}

@Component({
  imports: [MnvHeaderComponent, MnvBodyDirective, MnvFooterDirective],
  template: `
    <header mnvHeader [class]="customClass">Cabeçalho</header>
    <div mnvBody [class]="customClass">Corpo</div>
    <footer mnvFooter [class]="customClass">Rodapé</footer>
  `,
})
class DrawerSectionsHostComponent {
  readonly customClass = CUSTOM_SECTION_CLASS;
}

describe('MnvDrawer', () => {
  afterEach(() => {
    document.body.querySelectorAll('mnv-drawer-shell').forEach((el) => el.remove());
  });

  it('opens a drawer with a standalone component receiving MNV_DRAWER_DATA and resolves afterClosed() with result', async () => {
    const fixture = TestBed.createComponent(DrawerHostComponent);
    fixture.detectChanges();

    const ref = fixture.componentInstance.openComponentDrawer();
    fixture.detectChanges();

    const panel = getPanel();
    expect(panel).not.toBeNull();
    expect(panel?.getAttribute('role')).toBe('dialog');
    expect(panel?.getAttribute('aria-modal')).toBe('true');
    expect(panel?.getAttribute('aria-label')).toBe(CUSTOM_ARIA_LABEL);
    expect(panel?.className).toContain('[&>*]:flex');
    expect(panel?.className).toContain('[&>*]:flex-col');
    expect(panel?.className).toContain('[&>*]:flex-1');
    expect(panel?.className).toContain('[&>*]:min-h-0');
    expect(panel?.className).toContain('[&>*]:h-full');
    expect(panel?.textContent).toContain(INITIAL_DATA.title);
    expect(panel?.querySelector('[data-testid="drawer-semester"]')?.textContent?.trim()).toBe(
      INITIAL_DATA.selectedSemester,
    );
    expect(ref.closed()).toBe(false);

    const applyBtn = panel?.querySelector('[data-testid="apply-btn"]') as HTMLButtonElement;
    applyBtn.click();

    const result = await ref.afterClosed();
    fixture.detectChanges();

    expect(ref.closed()).toBe(true);
    expect(result).toEqual(UPDATED_RESULT);
    expect(getPanel()).toBeNull();
  });

  it('opens a drawer with a TemplateRef containing header, body and footer sections', async () => {
    const fixture = TestBed.createComponent(DrawerHostComponent);
    fixture.detectChanges();

    const ref = fixture.componentInstance.openTemplateDrawer();
    fixture.detectChanges();

    const panel = getPanel();
    const header = panel?.querySelector('[mnvHeader]') as HTMLElement;
    const body = panel?.querySelector('[mnvBody]') as HTMLElement;
    const footer = panel?.querySelector('[mnvFooter]') as HTMLElement;

    expect(header).not.toBeNull();
    expect(header.className).toContain('border-b');
    expect(header.className).toContain('border-default');
    expect(header.textContent).toContain(TEMPLATE_TITLE);
    const headerTitleWrapper = header.firstElementChild as HTMLElement;
    expect(headerTitleWrapper.className).toContain('flex');
    expect(headerTitleWrapper.className).toContain('flex-col');
    expect(headerTitleWrapper.className).toContain('gap-0.5');

    expect(body).not.toBeNull();
    expect(body.className).toContain('overflow-y-auto');
    expect(body.className).toContain('scrollbar-subtle');
    expect(body.textContent).toContain(TEMPLATE_BODY_TEXT);

    expect(footer).not.toBeNull();
    expect(footer.className).toContain('border-t');
    expect(footer.className).toContain('justify-end');
    expect(footer.textContent).toContain(TEMPLATE_ACTION_LABEL);

    const closeBtn = header.querySelector(
      `button[aria-label="${DEFAULT_CLOSE_LABEL}"]`,
    ) as HTMLButtonElement;
    expect(closeBtn).not.toBeNull();

    closeBtn.click();
    const result = await ref.afterClosed();
    expect(ref.closed()).toBe(true);
    expect(result).toBeUndefined();
    expect(getPanel()).toBeNull();
  });

  it('adds the panel to the page already styled, so that it animates in', () => {
    TestBed.inject(MnvDrawerService).open(FilterDrawerContentComponent, { data: INITIAL_DATA });
    expect(getBackdrop()).toBeNull();

    TestBed.tick();

    expect(getBackdrop()?.className).toContain('starting:opacity-0');
    expect(getPanel()?.className).toContain('starting:translate-x-full');
    expect(getBackdrop()?.className).toContain(REDUCED_MOTION_CLASS);
    expect(getPanel()?.className).toContain(REDUCED_MOTION_CLASS);
  });

  it('applies left/right side positioning, border direction and sm/md/lg/xl width classes', async () => {
    const fixture = TestBed.createComponent(DrawerHostComponent);
    fixture.detectChanges();

    const leftSmRef = fixture.componentInstance.openComponentDrawer({ size: 'sm' }, 'left');
    fixture.detectChanges();

    expect(getBackdrop()?.className).toContain('justify-start');
    expect(getPanel()?.className).toContain('border-r');
    for (const expectedClass of EXPECTED_SIZE_CLASSES.sm) {
      expect(getPanel()?.className).toContain(expectedClass);
    }

    leftSmRef.close();
    await leftSmRef.afterClosed();

    const rightMdRef = fixture.componentInstance.openComponentDrawer({ size: 'md' }, 'right');
    fixture.detectChanges();

    expect(getBackdrop()?.className).toContain('justify-end');
    expect(getPanel()?.className).toContain('border-l');
    for (const expectedClass of EXPECTED_SIZE_CLASSES.md) {
      expect(getPanel()?.className).toContain(expectedClass);
    }

    rightMdRef.close();
    await rightMdRef.afterClosed();

    const rightLgRef = fixture.componentInstance.openComponentDrawer({ size: 'lg' }, 'right');
    fixture.detectChanges();

    for (const expectedClass of EXPECTED_SIZE_CLASSES.lg) {
      expect(getPanel()?.className).toContain(expectedClass);
    }

    rightLgRef.close();
    await rightLgRef.afterClosed();

    const rightXlRef = fixture.componentInstance.openComponentDrawer(
      { size: 'xl', class: CUSTOM_PANEL_CLASS },
      'right',
    );
    fixture.detectChanges();

    for (const expectedClass of EXPECTED_SIZE_CLASSES.xl) {
      expect(getPanel()?.className).toContain(expectedClass);
    }
    expect(getPanel()?.className).toContain(CUSTOM_PANEL_CLASS);

    rightXlRef.close();
    await rightXlRef.afterClosed();
  });

  it('closes via close button, backdrop click (respecting closeOnBackdrop) and Escape key (respecting closeOnEscape)', async () => {
    const fixture = TestBed.createComponent(DrawerHostComponent);
    fixture.detectChanges();

    // 1. Backdrop click closes when closeOnBackdrop is true
    const backdropRef = fixture.componentInstance.openTemplateDrawer({ closeOnBackdrop: true });
    fixture.detectChanges();

    // Clicking inside panel does not close
    getPanel()?.click();
    expect(backdropRef.closed()).toBe(false);

    // Dragging from panel to backdrop does not close
    const backdropEl = getBackdrop()!;
    getPanel()?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    backdropEl.click();
    expect(backdropRef.closed()).toBe(false);

    backdropEl.click();
    expect(await backdropRef.afterClosed()).toBeUndefined();
    expect(backdropRef.closed()).toBe(true);
    expect(getPanel()).toBeNull();

    // Real pointer sequence (pointerdown + click) on backdrop closes
    const pointerBackdropRef = fixture.componentInstance.openTemplateDrawer({
      closeOnBackdrop: true,
    });
    fixture.detectChanges();
    const pointerBackdrop = getBackdrop()!;
    pointerBackdrop.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    pointerBackdrop.click();
    expect(await pointerBackdropRef.afterClosed()).toBeUndefined();
    expect(pointerBackdropRef.closed()).toBe(true);

    // 2. Backdrop click does NOT close when closeOnBackdrop is false (both direct click and pointerdown+click)
    const lockedBackdropRef = fixture.componentInstance.openTemplateDrawer({
      closeOnBackdrop: false,
      closeOnEscape: false,
    });
    fixture.detectChanges();

    const lockedBackdrop = getBackdrop()!;
    lockedBackdrop.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    lockedBackdrop.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(lockedBackdropRef.closed()).toBe(false);
    expect(getPanel()).not.toBeNull();

    // Close button still closes
    const closeBtn = getPanel()?.querySelector(
      `button[aria-label="${DEFAULT_CLOSE_LABEL}"]`,
    ) as HTMLButtonElement;
    closeBtn.click();
    await lockedBackdropRef.afterClosed();
    expect(lockedBackdropRef.closed()).toBe(true);

    // 3. Escape key closes when closeOnEscape is true
    const escapeRef = fixture.componentInstance.openTemplateDrawer({ closeOnEscape: true });
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await escapeRef.afterClosed();
    expect(escapeRef.closed()).toBe(true);
    expect(getPanel()).toBeNull();
  });

  it('supports hiding header close button, custom closeLabel and custom section classes', async () => {
    const fixture = TestBed.createComponent(DrawerHostComponent);
    fixture.componentInstance.showClose.set(false);
    fixture.detectChanges();

    const hiddenCloseRef = fixture.componentInstance.openTemplateDrawer();
    fixture.detectChanges();

    expect(
      getPanel()?.querySelector(`[mnvHeader] button[aria-label="${DEFAULT_CLOSE_LABEL}"]`),
    ).toBeNull();
    hiddenCloseRef.close();
    await hiddenCloseRef.afterClosed();

    fixture.componentInstance.showClose.set(true);
    fixture.componentInstance.closeLabel.set(CUSTOM_CLOSE_LABEL);
    fixture.detectChanges();

    const customLabelRef = fixture.componentInstance.openTemplateDrawer();
    fixture.detectChanges();
    expect(
      getPanel()?.querySelector(`[mnvHeader] button[aria-label="${CUSTOM_CLOSE_LABEL}"]`),
    ).not.toBeNull();
    customLabelRef.close();
    await customLabelRef.afterClosed();

    const sectionFixture = TestBed.createComponent(DrawerSectionsHostComponent);
    sectionFixture.detectChanges();

    expect(sectionFixture.nativeElement.querySelector('[mnvHeader]').className).toContain(
      CUSTOM_SECTION_CLASS,
    );
    expect(sectionFixture.nativeElement.querySelector('[mnvBody]').className).toContain(
      CUSTOM_SECTION_CLASS,
    );
    expect(sectionFixture.nativeElement.querySelector('[mnvFooter]').className).toContain(
      CUSTOM_SECTION_CLASS,
    );
  });

  describe('preventCloseWhile', () => {
    beforeEach(() => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it.each(CLOSE_ATTEMPTS)('ignores $path while the condition is true', async ({ attempt }) => {
      const fixture = TestBed.createComponent(DrawerHostComponent);
      fixture.detectChanges();
      const saving = signal(false);
      const ref = fixture.componentInstance.openTemplateDrawer();
      ref.preventCloseWhile(saving);

      saving.set(true);
      TestBed.tick();
      attempt();

      expect(ref.closed()).toBe(false);
      expect(getPanel()).not.toBeNull();

      saving.set(false);
      TestBed.tick();
      attempt();
      await ref.afterClosed();

      expect(ref.closed()).toBe(true);
      expect(getPanel()).toBeNull();
    });

    it('disables the header close button only while the condition is true', async () => {
      const fixture = TestBed.createComponent(DrawerHostComponent);
      fixture.detectChanges();
      const saving = signal(true);
      const ref = fixture.componentInstance.openTemplateDrawer();
      ref.preventCloseWhile(saving);
      TestBed.tick();

      expect(getCloseButton().disabled).toBe(true);

      saving.set(false);
      TestBed.tick();

      expect(getCloseButton().disabled).toBe(false);
      ref.close();
      await ref.afterClosed();
    });

    it('closes with the result in the same cycle that releases the condition', async () => {
      const fixture = TestBed.createComponent(DrawerHostComponent);
      fixture.detectChanges();
      const saving = signal(true);
      const ref = fixture.componentInstance.openComponentDrawer();
      ref.preventCloseWhile(saving);
      TestBed.tick();

      saving.set(false);
      ref.close(UPDATED_RESULT);

      expect(await ref.afterClosed()).toEqual(UPDATED_RESULT);
    });

    it('lets the content component prevent its own drawer from closing', async () => {
      const ref = TestBed.inject(MnvDrawerService).open(SavingDrawerContentComponent);
      TestBed.tick();

      expect(ref.closePrevented()).toBe(true);
      expect(getCloseButton().disabled).toBe(true);

      getPanel()?.querySelector<HTMLButtonElement>(FINISH_SAVING_SELECTOR)?.click();
      await ref.afterClosed();

      expect(ref.closed()).toBe(true);
    });
  });
});
