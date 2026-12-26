import { ApplicationRef, Component, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MnvButtonComponent } from '../button/button.component';
import { MNV_DIALOG_DATA, MNV_DIALOG_REF, MnvDialogService } from './index';
import { MnvOverlayConfig, MnvOverlayRef, MnvOverlaySize } from '../overlay';
import { MnvBodyDirective, MnvFooterDirective, MnvHeaderComponent } from '../section';

interface ConfirmDialogData {
  title: string;
  message: string;
}

interface ConfirmDialogResult {
  confirmed: boolean;
  reason: string;
}

const DIALOG_TITLE = 'Confirmar exclusão';
const DIALOG_MESSAGE = 'Deseja remover este registro permanentemente?';
const TEMPLATE_TITLE = 'Detalhes da disciplina';
const TEMPLATE_BODY = 'Conteúdo renderizado via TemplateRef.';
const TEMPLATE_FOOTER_ACTION = 'Concluir';
const TEMPLATE_RESULT = 'template-done';
const CONFIRM_LABEL = 'Confirmar';
const CANCEL_LABEL = 'Cancelar';
const CONFIRM_REASON = 'user-accepted';
const DEFAULT_CLOSE_LABEL = 'Fechar diálogo';
const CUSTOM_CLOSE_LABEL = 'Encerrar janela';
const CUSTOM_ARIA_LABEL = 'Janela de confirmação';
const CUSTOM_PANEL_CLASS = 'ring-1';
const FOOTER_BUTTON_SELECTOR = '[mnvFooter] button';

const EXPECTED_SIZE_CLASSES: Record<MnvOverlaySize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
};

@Component({
  imports: [
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
    MnvButtonComponent,
  ],
  template: `
    <header mnvHeader [showClose]="showClose()" [closeLabel]="closeLabel()">
      <h2 class="text-base font-semibold">{{ data.title }}</h2>
    </header>
    <div mnvBody>
      <p>{{ data.message }}</p>
    </div>
    <footer mnvFooter>
      <button mnvButton variant="secondary" size="sm" (click)="cancel()">
        ${CANCEL_LABEL}
      </button>
      <button mnvButton size="sm" (click)="confirm()">
        ${CONFIRM_LABEL}
      </button>
    </footer>
  `,
})
class ConfirmDialogContentComponent {
  readonly data = inject<ConfirmDialogData>(MNV_DIALOG_DATA);
  private readonly dialogRef = inject<MnvOverlayRef<ConfirmDialogResult>>(MNV_DIALOG_REF);

  readonly showClose = signal(true);
  readonly closeLabel = signal(DEFAULT_CLOSE_LABEL);

  cancel(): void {
    this.dialogRef.close({ confirmed: false, reason: 'cancelled' });
  }

  confirm(): void {
    this.dialogRef.close({ confirmed: true, reason: CONFIRM_REASON });
  }
}

@Component({
  imports: [
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
    MnvButtonComponent,
  ],
  template: `
    <ng-template #dialogTemplate let-data let-dialogRef="dialogRef">
      <header mnvHeader [showClose]="showClose()" [closeLabel]="closeLabel()">
        <h2 class="text-base font-semibold">{{ data.title }}</h2>
      </header>
      <div mnvBody>
        <p>{{ data.message }}</p>
      </div>
      <footer mnvFooter>
        <button mnvButton size="sm" (click)="dialogRef.close(templateResult)">
          ${TEMPLATE_FOOTER_ACTION}
        </button>
      </footer>
    </ng-template>
  `,
})
class DialogHostComponent {
  readonly dialogService = inject(MnvDialogService);
  readonly dialogTemplate = viewChild.required<TemplateRef<unknown>>('dialogTemplate');

  readonly showClose = signal(true);
  readonly closeLabel = signal(DEFAULT_CLOSE_LABEL);
  readonly templateResult = TEMPLATE_RESULT;

  openComponent(
    config: MnvOverlayConfig<ConfirmDialogData> = {},
  ): MnvOverlayRef<ConfirmDialogResult> {
    return this.dialogService.open<ConfirmDialogData, ConfirmDialogResult>(
      ConfirmDialogContentComponent,
      {
        data: { title: DIALOG_TITLE, message: DIALOG_MESSAGE },
        ...config,
      },
    );
  }

  openTemplate(config: MnvOverlayConfig<ConfirmDialogData> = {}): MnvOverlayRef<string> {
    return this.dialogService.open<ConfirmDialogData, string>(this.dialogTemplate(), {
      data: { title: TEMPLATE_TITLE, message: TEMPLATE_BODY },
      ...config,
    });
  }
}

function flushViews(): void {
  TestBed.inject(ApplicationRef).tick();
}

function getDialogElement(): HTMLElement | null {
  return document.body.querySelector('mnv-dialog-shell [role="dialog"]');
}

function getBackdropElement(): HTMLElement | null {
  return document.body.querySelector('mnv-dialog-shell [ngpDialogOverlay]');
}

function clickBackdrop(backdrop: HTMLElement): void {
  backdrop.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  backdrop.click();
}

function getCloseButton(): HTMLButtonElement {
  return getDialogElement()?.querySelector(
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
    attempt: () => clickBackdrop(getBackdropElement() as HTMLElement),
  },
  {
    path: 'a footer action calling close()',
    attempt: () =>
      getDialogElement()?.querySelector<HTMLButtonElement>(FOOTER_BUTTON_SELECTOR)?.click(),
  },
];

@Component({
  imports: [MnvHeaderComponent, MnvFooterDirective],
  template: `
    <header mnvHeader>{{ title }}</header>
    <footer mnvFooter>
      <button type="button" (click)="finishSaving()">{{ actionLabel }}</button>
    </footer>
  `,
})
class SavingDialogContentComponent {
  private readonly dialogRef = inject<MnvOverlayRef>(MNV_DIALOG_REF);
  private readonly saving = signal(true);

  readonly title = TEMPLATE_TITLE;
  readonly actionLabel = TEMPLATE_FOOTER_ACTION;

  constructor() {
    this.dialogRef.preventCloseWhile(this.saving);
  }

  finishSaving(): void {
    this.saving.set(false);
    this.dialogRef.close();
  }
}

describe('MnvDialog', () => {
  const openRefs: Array<{
    closed: () => boolean;
    close: () => void;
    afterClosed: () => Promise<unknown>;
  }> = [];

  afterEach(async () => {
    for (const ref of openRefs.splice(0)) {
      if (!ref.closed()) {
        ref.close();
        await ref.afterClosed();
      }
    }
    flushViews();
  });

  it('opens a standalone component, injects MNV_DIALOG_DATA and resolves afterClosed() with typed result', async () => {
    const fixture = TestBed.createComponent(DialogHostComponent);
    fixture.detectChanges();

    const ref = fixture.componentInstance.openComponent();
    openRefs.push(ref);
    flushViews();

    const dialogEl = getDialogElement() as HTMLElement;
    expect(dialogEl).not.toBeNull();
    expect(dialogEl.getAttribute('role')).toBe('dialog');
    expect(dialogEl.getAttribute('aria-modal')).toBe('true');
    expect(dialogEl.textContent).toContain(DIALOG_TITLE);
    expect(dialogEl.textContent).toContain(DIALOG_MESSAGE);
    expect(ref.closed()).toBe(false);

    const buttons = Array.from(dialogEl.querySelectorAll('[mnvFooter] button'));
    const confirmButton = buttons.find((button) => button.textContent?.trim() === CONFIRM_LABEL) as
      | HTMLButtonElement
      | undefined;
    expect(confirmButton).toBeDefined();
    confirmButton?.click();

    expect(ref.closed()).toBe(true);
    const result = await ref.afterClosed();
    flushViews();

    expect(result).toEqual({ confirmed: true, reason: CONFIRM_REASON });
    expect(getDialogElement()).toBeNull();
  });

  it('opens a TemplateRef with $implicit data, dialogRef context and structural sections', async () => {
    const fixture = TestBed.createComponent(DialogHostComponent);
    fixture.detectChanges();

    const ref = fixture.componentInstance.openTemplate();
    openRefs.push(ref);
    flushViews();

    const dialogEl = getDialogElement() as HTMLElement;
    expect(dialogEl).not.toBeNull();

    const headerEl = dialogEl.querySelector('[mnvHeader]') as HTMLElement;
    const bodyEl = dialogEl.querySelector('[mnvBody]') as HTMLElement;
    const footerEl = dialogEl.querySelector('[mnvFooter]') as HTMLElement;

    expect(headerEl).not.toBeNull();
    expect(bodyEl).not.toBeNull();
    expect(footerEl).not.toBeNull();
    expect(headerEl.textContent).toContain(TEMPLATE_TITLE);
    const headerTitleWrapper = headerEl.firstElementChild as HTMLElement;
    expect(headerTitleWrapper.className).toContain('flex');
    expect(headerTitleWrapper.className).toContain('flex-col');
    expect(headerTitleWrapper.className).toContain('gap-0.5');
    expect(bodyEl.textContent).toContain(TEMPLATE_BODY);
    expect(bodyEl.className).toContain('overflow-y-auto');
    expect(bodyEl.className).toContain('scrollbar-subtle');
    expect(footerEl.className).toContain('justify-end');

    const actionButton = footerEl.querySelector('button') as HTMLButtonElement;
    actionButton.click();

    const result = await ref.afterClosed();
    expect(result).toBe(TEMPLATE_RESULT);
  });

  it('closes dialog via header close button and hides button when showClose is false', async () => {
    const fixture = TestBed.createComponent(DialogHostComponent);
    fixture.detectChanges();

    const refWithClose = fixture.componentInstance.openTemplate();
    openRefs.push(refWithClose);
    flushViews();

    const closeButton = getDialogElement()?.querySelector(
      `[mnvHeader] button[aria-label="${DEFAULT_CLOSE_LABEL}"]`,
    ) as HTMLButtonElement | null;
    expect(closeButton).not.toBeNull();
    closeButton?.click();

    expect(await refWithClose.afterClosed()).toBeUndefined();
    expect(refWithClose.closed()).toBe(true);

    fixture.componentInstance.showClose.set(false);
    fixture.componentInstance.closeLabel.set(CUSTOM_CLOSE_LABEL);
    const refWithoutClose = fixture.componentInstance.openTemplate();
    openRefs.push(refWithoutClose);
    flushViews();

    const hiddenCloseButton = getDialogElement()?.querySelector('[mnvHeader] button');
    expect(hiddenCloseButton).toBeNull();
  });

  it('closes on backdrop click when closeOnBackdrop is true and blocks when false', async () => {
    const fixture = TestBed.createComponent(DialogHostComponent);
    fixture.detectChanges();

    const closableRef = fixture.componentInstance.openComponent({ closeOnBackdrop: true });
    openRefs.push(closableRef);
    flushViews();

    const closableBackdrop = getBackdropElement() as HTMLElement;
    clickBackdrop(closableBackdrop);

    expect(closableRef.closed()).toBe(true);
    expect(await closableRef.afterClosed()).toBeUndefined();

    const lockedRef = fixture.componentInstance.openComponent({ closeOnBackdrop: false });
    openRefs.push(lockedRef);
    flushViews();

    const lockedBackdrop = getBackdropElement() as HTMLElement;
    clickBackdrop(lockedBackdrop);
    flushViews();

    expect(lockedRef.closed()).toBe(false);
    expect(getDialogElement()).not.toBeNull();
  });

  it('closes on Escape key when closeOnEscape is true and blocks when false', async () => {
    const fixture = TestBed.createComponent(DialogHostComponent);
    fixture.detectChanges();

    const closableRef = fixture.componentInstance.openComponent({ closeOnEscape: true });
    openRefs.push(closableRef);
    flushViews();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(closableRef.closed()).toBe(true);
    expect(await closableRef.afterClosed()).toBeUndefined();

    const lockedRef = fixture.componentInstance.openComponent({ closeOnEscape: false });
    openRefs.push(lockedRef);
    flushViews();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flushViews();

    expect(lockedRef.closed()).toBe(false);
    expect(getDialogElement()).not.toBeNull();
  });

  it('applies size classes, rounded-lg, aria-label and custom panel class', async () => {
    const fixture = TestBed.createComponent(DialogHostComponent);
    fixture.detectChanges();

    for (const [size, expectedClass] of Object.entries(EXPECTED_SIZE_CLASSES) as [
      MnvOverlaySize,
      string,
    ][]) {
      const ref = fixture.componentInstance.openComponent({
        size,
        ariaLabel: CUSTOM_ARIA_LABEL,
        class: CUSTOM_PANEL_CLASS,
      });
      openRefs.push(ref);
      flushViews();

      const dialogEl = getDialogElement() as HTMLElement;
      expect(dialogEl.getAttribute('role')).toBe('dialog');
      expect(dialogEl.getAttribute('aria-modal')).toBe('true');
      expect(dialogEl.getAttribute('aria-label')).toBe(CUSTOM_ARIA_LABEL);
      expect(dialogEl.className).toContain(expectedClass);
      expect(dialogEl.className).toContain('rounded-lg');
      expect(dialogEl.className).toContain(CUSTOM_PANEL_CLASS);

      ref.close();
      await ref.afterClosed();
      flushViews();
    }
  });

  describe('preventCloseWhile', () => {
    beforeEach(() => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it.each(CLOSE_ATTEMPTS)('ignores $path while the condition is true', async ({ attempt }) => {
      const fixture = TestBed.createComponent(DialogHostComponent);
      fixture.detectChanges();
      const saving = signal(false);
      const ref = fixture.componentInstance.openTemplate();
      openRefs.push(ref);
      ref.preventCloseWhile(saving);

      saving.set(true);
      flushViews();
      attempt();
      const closedWhileSaving = ref.closed();

      saving.set(false);
      flushViews();
      expect(closedWhileSaving).toBe(false);
      expect(getDialogElement()).not.toBeNull();

      attempt();
      await ref.afterClosed();

      expect(ref.closed()).toBe(true);
    });

    it('disables the header close button only while the condition is true', () => {
      const fixture = TestBed.createComponent(DialogHostComponent);
      fixture.detectChanges();
      const saving = signal(true);
      const ref = fixture.componentInstance.openTemplate();
      openRefs.push(ref);
      ref.preventCloseWhile(saving);
      flushViews();
      const disabledWhileSaving = getCloseButton().disabled;

      saving.set(false);
      flushViews();

      expect(disabledWhileSaving).toBe(true);
      expect(getCloseButton().disabled).toBe(false);
    });

    it('closes with the result in the same cycle that releases the condition', async () => {
      const fixture = TestBed.createComponent(DialogHostComponent);
      fixture.detectChanges();
      const saving = signal(true);
      const ref = fixture.componentInstance.openTemplate();
      openRefs.push(ref);
      ref.preventCloseWhile(saving);
      flushViews();

      saving.set(false);
      ref.close(TEMPLATE_RESULT);

      expect(await ref.afterClosed()).toBe(TEMPLATE_RESULT);
    });

    it('lets the content component prevent its own dialog from closing', async () => {
      const ref = TestBed.inject(MnvDialogService).open(SavingDialogContentComponent);
      flushViews();

      expect(ref.closePrevented()).toBe(true);
      expect(getCloseButton().disabled).toBe(true);

      getDialogElement()?.querySelector<HTMLButtonElement>(FOOTER_BUTTON_SELECTOR)?.click();
      await ref.afterClosed();

      expect(ref.closed()).toBe(true);
    });
  });
});
