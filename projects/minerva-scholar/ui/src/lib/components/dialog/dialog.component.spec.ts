import { ApplicationRef, Component, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { MnvButtonComponent } from '../button/button.component';
import {
  MNV_DIALOG_DATA,
  MNV_DIALOG_REF,
  MnvDialogBodyComponent,
  MnvDialogConfig,
  MnvDialogFooterComponent,
  MnvDialogHeaderComponent,
  MnvDialogRef,
  MnvDialogService,
  MnvDialogSize,
} from './index';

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

const EXPECTED_SIZE_CLASSES: Record<MnvDialogSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
};

@Component({
  imports: [
    MnvDialogHeaderComponent,
    MnvDialogBodyComponent,
    MnvDialogFooterComponent,
    MnvButtonComponent,
  ],
  template: `
    <mnv-dialog-header [showClose]="showClose()" [closeLabel]="closeLabel()">
      <h2 class="text-base font-semibold">{{ data.title }}</h2>
    </mnv-dialog-header>
    <mnv-dialog-body>
      <p>{{ data.message }}</p>
    </mnv-dialog-body>
    <mnv-dialog-footer>
      <button mnvButton variant="secondary" size="sm" (click)="cancel()">
        ${CANCEL_LABEL}
      </button>
      <button mnvButton size="sm" (click)="confirm()">
        ${CONFIRM_LABEL}
      </button>
    </mnv-dialog-footer>
  `,
})
class ConfirmDialogContentComponent {
  readonly data = inject<ConfirmDialogData>(MNV_DIALOG_DATA);
  private readonly dialogRef = inject<MnvDialogRef<ConfirmDialogResult>>(MNV_DIALOG_REF);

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
    MnvDialogHeaderComponent,
    MnvDialogBodyComponent,
    MnvDialogFooterComponent,
    MnvButtonComponent,
  ],
  template: `
    <ng-template #dialogTemplate let-data let-dialogRef="dialogRef">
      <mnv-dialog-header [showClose]="showClose()" [closeLabel]="closeLabel()">
        <h2 class="text-base font-semibold">{{ data.title }}</h2>
      </mnv-dialog-header>
      <mnv-dialog-body>
        <p>{{ data.message }}</p>
      </mnv-dialog-body>
      <mnv-dialog-footer>
        <button mnvButton size="sm" (click)="dialogRef.close(templateResult)">
          ${TEMPLATE_FOOTER_ACTION}
        </button>
      </mnv-dialog-footer>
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
    config: MnvDialogConfig<ConfirmDialogData> = {},
  ): MnvDialogRef<ConfirmDialogResult> {
    return this.dialogService.open<ConfirmDialogData, ConfirmDialogResult>(
      ConfirmDialogContentComponent,
      {
        data: { title: DIALOG_TITLE, message: DIALOG_MESSAGE },
        ...config,
      },
    );
  }

  openTemplate(config: MnvDialogConfig<ConfirmDialogData> = {}): MnvDialogRef<string> {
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

    const buttons = Array.from(dialogEl.querySelectorAll('mnv-dialog-footer button'));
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

    const headerEl = dialogEl.querySelector('mnv-dialog-header') as HTMLElement;
    const bodyEl = dialogEl.querySelector('mnv-dialog-body') as HTMLElement;
    const footerEl = dialogEl.querySelector('mnv-dialog-footer') as HTMLElement;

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
      `mnv-dialog-header button[aria-label="${DEFAULT_CLOSE_LABEL}"]`,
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

    const hiddenCloseButton = getDialogElement()?.querySelector('mnv-dialog-header button');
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
      MnvDialogSize,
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
});
