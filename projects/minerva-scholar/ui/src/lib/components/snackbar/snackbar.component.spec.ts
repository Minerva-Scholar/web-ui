import { ApplicationRef, Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MnvSnackbarOptions,
  MnvSnackbarPosition,
  MnvSnackbarService,
  MnvSnackbarVariant,
  provideMnvSnackbar,
} from './index';

const DEFAULT_DURATION_MS = 4000;
const CUSTOM_DURATION_MS = 2500;
const PAUSE_TEST_DURATION_MS = 4000;
const ELAPSED_BEFORE_PAUSE_MS = 1500;
const PAUSE_HOLD_MS = 10000;
const LONG_WAIT_MS = 20000;
const TOOLTIP_SHOW_DELAY_MS = 200;

const FIRST_MESSAGE = 'Disciplina salva com sucesso.';
const SECOND_MESSAGE = 'Alterações sincronizadas.';
const THIRD_MESSAGE = 'Notificação enviada aos estudantes.';
const INFO_MESSAGE = 'Atualização disponível no ambiente da turma.';
const SUCCESS_MESSAGE = 'Plano de ensino publicado.';
const WARNING_MESSAGE = 'O prazo de envio encerra hoje.';
const DESTRUCTIVE_MESSAGE = 'Não foi possível concluir a operação.';

const ACTION_LABEL = 'Desfazer';
const ACTION_ICON = 'arrow-counter-clockwise';
const ACTION_ARIA_LABEL = 'Desfazer arquivamento';
const DEFAULT_ACTION_ARIA_LABEL = 'Executar ação';
const CLOSE_ARIA_LABEL = 'Fechar aviso';
const BOTTOM_LEFT_OFFSET_STYLE = 'calc(var(--mnv-sidebar-offset, 0px) + 1rem)';

const EXPECTED_POSITION_CLASSES: Record<MnvSnackbarPosition, readonly string[]> = {
  'bottom-left': [
    'fixed',
    'bottom-4',
    'z-60',
    'transition-[left]',
    'duration-200',
    'motion-reduce:transition-none',
    'max-w-[min(28rem,calc(100vw-var(--mnv-sidebar-offset,0px)-2rem))]',
  ],
  'bottom-center': [
    'fixed',
    'bottom-4',
    'left-1/2',
    '-translate-x-1/2',
    'z-60',
    'max-w-[min(28rem,calc(100vw-2rem))]',
  ],
  'bottom-right': ['fixed', 'bottom-4', 'right-4', 'z-60', 'max-w-[min(28rem,calc(100vw-2rem))]'],
};

const EXPECTED_SEMANTIC_VARIANTS: Record<
  Exclude<MnvSnackbarVariant, 'default'>,
  {
    iconClass: string;
    iconColorClass: string;
    borderClass: string;
    role: string;
    ariaLive: string;
  }
> = {
  info: {
    iconClass: 'ph-info',
    iconColorClass: 'text-info',
    borderClass: 'border-l-info',
    role: 'status',
    ariaLive: 'polite',
  },
  success: {
    iconClass: 'ph-check-circle',
    iconColorClass: 'text-success',
    borderClass: 'border-l-success',
    role: 'status',
    ariaLive: 'polite',
  },
  warning: {
    iconClass: 'ph-warning',
    iconColorClass: 'text-warning',
    borderClass: 'border-l-warning',
    role: 'status',
    ariaLive: 'polite',
  },
  destructive: {
    iconClass: 'ph-x-circle',
    iconColorClass: 'text-destructive',
    borderClass: 'border-l-destructive',
    role: 'alert',
    ariaLive: 'assertive',
  },
};

@Component({
  template: '',
})
class SnackbarHostComponent {
  readonly snackbarService = inject(MnvSnackbarService);
  readonly position = signal<MnvSnackbarPosition | undefined>(undefined);
  readonly duration = signal<number | null | undefined>(undefined);

  open(options: MnvSnackbarOptions): string {
    return this.snackbarService.open({
      position: this.position(),
      duration: this.duration(),
      ...options,
    });
  }
}

function flushViews(): void {
  TestBed.inject(ApplicationRef).tick();
}

function getSnackbarElement(): HTMLElement | null {
  return document.body.querySelector('mnv-snackbar-container [data-snackbar-id]');
}

function getActionButton(): HTMLButtonElement | null {
  const snackbar = getSnackbarElement();
  if (!snackbar) {
    return null;
  }

  return Array.from(snackbar.querySelectorAll('button')).find(
    (button) => button.getAttribute('aria-label') !== CLOSE_ARIA_LABEL,
  ) as HTMLButtonElement | null;
}

function getCloseButton(): HTMLButtonElement | null {
  return (getSnackbarElement()?.querySelector(`button[aria-label="${CLOSE_ARIA_LABEL}"]`) ??
    null) as HTMLButtonElement | null;
}

function getQueueBadge(): HTMLElement | null {
  return (getSnackbarElement()?.querySelector('[aria-label$="na fila"]') ??
    null) as HTMLElement | null;
}

function getTooltipElement(): HTMLElement | null {
  return document.body.querySelector('[role="tooltip"]');
}

describe('MnvSnackbar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    TestBed.inject(MnvSnackbarService).clearAll();
    TestBed.resetTestingModule();
    document.body.querySelectorAll('mnv-snackbar-container').forEach((el) => el.remove());
    document.body.querySelectorAll('[role="tooltip"]').forEach((el) => el.remove());
    vi.useRealTimers();
  });

  it('opens in default bottom-left position and default variant and removes after duration', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    fixture.componentInstance.open({ message: FIRST_MESSAGE });
    flushViews();

    const snackbarEl = getSnackbarElement();
    expect(snackbarEl).not.toBeNull();
    expect(snackbarEl?.getAttribute('data-snackbar-variant')).toBe('default');
    expect(snackbarEl?.getAttribute('role')).toBe('status');
    expect(snackbarEl?.getAttribute('aria-live')).toBe('polite');
    expect(snackbarEl?.textContent).toContain(FIRST_MESSAGE);
    expect(snackbarEl?.style.left).toBe(BOTTOM_LEFT_OFFSET_STYLE);
    expect(snackbarEl?.className).toContain('bg-surface');
    expect(snackbarEl?.className).toContain('rounded-lg');
    expect(snackbarEl?.className).not.toContain('border-l-4');
    expect(snackbarEl?.querySelector('span.min-w-0')?.previousElementSibling).toBeNull();
    expect(snackbarEl?.querySelector('span.min-w-0')?.className).toContain('break-words');
    expect(getQueueBadge()).toBeNull();

    const closeButton = getCloseButton();
    expect(closeButton).not.toBeNull();
    expect(closeButton?.className).toContain('opacity-100');
    expect(closeButton?.className).not.toContain('opacity-0');

    for (const expectedClass of EXPECTED_POSITION_CLASSES['bottom-left']) {
      expect(snackbarEl?.className).toContain(expectedClass);
    }

    vi.advanceTimersByTime(DEFAULT_DURATION_MS - 1);
    flushViews();
    expect(getSnackbarElement()).not.toBeNull();

    vi.advanceTimersByTime(1);
    flushViews();
    expect(getSnackbarElement()).toBeNull();
    expect(fixture.componentInstance.snackbarService.current()).toBeNull();
  });

  it('renders semantic variants via shortcut methods with border, icon and accessibility roles', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    const service = fixture.componentInstance.snackbarService;
    const cases: readonly {
      variant: Exclude<MnvSnackbarVariant, 'default'>;
      message: string;
      open: () => string;
    }[] = [
      {
        variant: 'info',
        message: INFO_MESSAGE,
        open: () => service.info(INFO_MESSAGE, { duration: CUSTOM_DURATION_MS }),
      },
      {
        variant: 'success',
        message: SUCCESS_MESSAGE,
        open: () => service.success(SUCCESS_MESSAGE, { duration: CUSTOM_DURATION_MS }),
      },
      {
        variant: 'warning',
        message: WARNING_MESSAGE,
        open: () => service.warning(WARNING_MESSAGE, { duration: CUSTOM_DURATION_MS }),
      },
      {
        variant: 'destructive',
        message: DESTRUCTIVE_MESSAGE,
        open: () => service.destructive(DESTRUCTIVE_MESSAGE, { duration: CUSTOM_DURATION_MS }),
      },
    ];

    for (const testCase of cases) {
      testCase.open();
      flushViews();

      const snackbarEl = getSnackbarElement() as HTMLElement;
      const expected = EXPECTED_SEMANTIC_VARIANTS[testCase.variant];

      expect(snackbarEl).not.toBeNull();
      expect(snackbarEl.getAttribute('data-snackbar-variant')).toBe(testCase.variant);
      expect(snackbarEl.getAttribute('role')).toBe(expected.role);
      expect(snackbarEl.getAttribute('aria-live')).toBe(expected.ariaLive);
      expect(snackbarEl.className).toContain('border-l-4');
      expect(snackbarEl.className).toContain(expected.borderClass);
      expect(snackbarEl.textContent).toContain(testCase.message);

      const iconHost = snackbarEl.querySelector('mnv-icon') as HTMLElement;
      const iconElement = iconHost.querySelector('i') as HTMLElement;
      expect(iconHost.className).toContain(expected.iconColorClass);
      expect(iconElement.className).toContain('ph-fill');
      expect(iconElement.className).toContain(expected.iconClass);

      service.dismiss();
      flushViews();
    }
  });

  it('supports bottom-left, bottom-center and bottom-right positions', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    const positions: readonly MnvSnackbarPosition[] = [
      'bottom-left',
      'bottom-center',
      'bottom-right',
    ];

    for (const position of positions) {
      fixture.componentInstance.position.set(position);
      fixture.componentInstance.open({ message: FIRST_MESSAGE });
      flushViews();

      const snackbarEl = getSnackbarElement();
      expect(snackbarEl).not.toBeNull();

      for (const expectedClass of EXPECTED_POSITION_CLASSES[position]) {
        expect(snackbarEl?.className).toContain(expectedClass);
      }

      if (position === 'bottom-left') {
        expect(snackbarEl?.style.left).toBe(BOTTOM_LEFT_OFFSET_STYLE);
      } else {
        expect(snackbarEl?.style.left).toBe('');
      }

      fixture.componentInstance.snackbarService.dismiss();
      flushViews();
    }
  });

  it('queues multiple snackbars in FIFO order and updates the +N queue badge', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    const service = fixture.componentInstance.snackbarService;
    const firstId = service.open({
      message: FIRST_MESSAGE,
      duration: CUSTOM_DURATION_MS,
    });
    expect(service.queuedCount()).toBe(0);

    const secondId = service.open({
      message: SECOND_MESSAGE,
      duration: CUSTOM_DURATION_MS,
    });
    const thirdId = service.open({
      message: THIRD_MESSAGE,
      duration: CUSTOM_DURATION_MS,
    });
    flushViews();

    expect(service.current()?.id).toBe(firstId);
    expect(service.queuedCount()).toBe(2);
    expect(getSnackbarElement()?.textContent).toContain(FIRST_MESSAGE);
    expect(document.body.querySelectorAll('mnv-snackbar-container [data-snackbar-id]').length).toBe(
      1,
    );

    const firstBadge = getQueueBadge();
    expect(firstBadge).not.toBeNull();
    expect(firstBadge?.textContent?.trim()).toBe('+2');
    expect(firstBadge?.getAttribute('title')).toBeNull();
    expect(firstBadge?.getAttribute('aria-label')).toBe('2 na fila');

    firstBadge?.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(TOOLTIP_SHOW_DELAY_MS);
    flushViews();

    const firstBadgeTooltip = getTooltipElement();
    expect(firstBadgeTooltip).not.toBeNull();
    expect(firstBadgeTooltip?.textContent?.trim()).toBe('2 na fila');
    expect(firstBadge?.getAttribute('aria-describedby')).toBe(firstBadgeTooltip?.id ?? null);

    firstBadge?.dispatchEvent(new MouseEvent('mouseleave'));
    flushViews();
    expect(getTooltipElement()).toBeNull();

    vi.advanceTimersByTime(CUSTOM_DURATION_MS - TOOLTIP_SHOW_DELAY_MS);
    flushViews();

    expect(service.current()?.id).toBe(secondId);
    expect(service.queuedCount()).toBe(1);
    expect(getSnackbarElement()?.textContent).toContain(SECOND_MESSAGE);

    const secondBadge = getQueueBadge();
    expect(secondBadge).not.toBeNull();
    expect(secondBadge?.textContent?.trim()).toBe('+1');
    expect(secondBadge?.getAttribute('title')).toBeNull();
    expect(secondBadge?.getAttribute('aria-label')).toBe('1 na fila');

    secondBadge?.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(TOOLTIP_SHOW_DELAY_MS);
    flushViews();
    expect(getTooltipElement()?.textContent?.trim()).toBe('1 na fila');

    service.dismiss();
    flushViews();

    expect(getTooltipElement()).toBeNull();
    expect(service.current()?.id).toBe(thirdId);
    expect(service.queuedCount()).toBe(0);
    expect(getSnackbarElement()?.textContent).toContain(THIRD_MESSAGE);
    expect(getQueueBadge()).toBeNull();

    vi.advanceTimersByTime(CUSTOM_DURATION_MS);
    flushViews();

    expect(service.current()).toBeNull();
    expect(service.queuedCount()).toBe(0);
    expect(getSnackbarElement()).toBeNull();
  });

  it('keeps close button always visible on timed snackbar and pauses/resumes countdown on mouseenter/mouseleave', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    const service = fixture.componentInstance.snackbarService;
    service.open({
      message: FIRST_MESSAGE,
      duration: PAUSE_TEST_DURATION_MS,
    });
    flushViews();

    const snackbarEl = getSnackbarElement() as HTMLElement;
    const closeButton = getCloseButton() as HTMLButtonElement;
    expect(closeButton.className).toContain('opacity-100');
    expect(closeButton.className).not.toContain('opacity-0');
    expect(closeButton.className).not.toContain('pointer-events-none');

    vi.advanceTimersByTime(ELAPSED_BEFORE_PAUSE_MS);
    flushViews();
    expect(getSnackbarElement()).not.toBeNull();

    snackbarEl.dispatchEvent(new MouseEvent('mouseenter'));
    expect(service.paused()).toBe(true);

    vi.advanceTimersByTime(PAUSE_HOLD_MS);
    flushViews();
    expect(getSnackbarElement()).not.toBeNull();

    snackbarEl.dispatchEvent(new MouseEvent('mouseleave'));
    expect(service.paused()).toBe(false);

    const remainingMs = PAUSE_TEST_DURATION_MS - ELAPSED_BEFORE_PAUSE_MS;
    vi.advanceTimersByTime(remainingMs - 1);
    flushViews();
    expect(getSnackbarElement()).not.toBeNull();

    vi.advanceTimersByTime(1);
    flushViews();
    expect(getSnackbarElement()).toBeNull();
  });

  it('counts down the next snackbar when it does not appear under the pointer that closed the previous one', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    const service = fixture.componentInstance.snackbarService;
    service.open({ message: FIRST_MESSAGE, position: 'bottom-left' });
    service.open({
      message: SECOND_MESSAGE,
      position: 'bottom-right',
      duration: CUSTOM_DURATION_MS,
    });
    flushViews();

    getSnackbarElement()?.dispatchEvent(new MouseEvent('mouseenter'));
    getCloseButton()?.click();
    flushViews();
    expect(getSnackbarElement()?.textContent).toContain(SECOND_MESSAGE);

    vi.advanceTimersByTime(CUSTOM_DURATION_MS);
    flushViews();
    expect(getSnackbarElement()).toBeNull();
  });

  it('keeps persistent snackbar (duration: null) open with always-visible close button', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    fixture.componentInstance.duration.set(null);
    fixture.componentInstance.open({ message: FIRST_MESSAGE });
    flushViews();

    expect(getSnackbarElement()?.textContent).toContain(FIRST_MESSAGE);
    const closeButton = getCloseButton() as HTMLButtonElement;
    expect(closeButton).not.toBeNull();
    expect(closeButton.className).toContain('opacity-100');
    expect(closeButton.className).not.toContain('opacity-0');

    vi.advanceTimersByTime(LONG_WAIT_MS);
    flushViews();

    expect(getSnackbarElement()?.textContent).toContain(FIRST_MESSAGE);

    closeButton.click();
    flushViews();

    expect(getSnackbarElement()).toBeNull();
    expect(fixture.componentInstance.snackbarService.current()).toBeNull();
  });

  it('supports action with label only, label with icon, and icon only', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    const onLabelAction = vi.fn();
    fixture.componentInstance.open({
      message: FIRST_MESSAGE,
      actionLabel: ACTION_LABEL,
      onAction: onLabelAction,
    });
    fixture.componentInstance.open({
      message: SECOND_MESSAGE,
      actionLabel: ACTION_LABEL,
      actionIcon: ACTION_ICON,
      onAction: onLabelAction,
    });
    fixture.componentInstance.open({
      message: THIRD_MESSAGE,
      actionIcon: ACTION_ICON,
      actionAriaLabel: ACTION_ARIA_LABEL,
      onAction: onLabelAction,
    });
    fixture.componentInstance.open({
      message: INFO_MESSAGE,
      actionIcon: ACTION_ICON,
      onAction: onLabelAction,
    });
    flushViews();

    const labelButton = getActionButton() as HTMLButtonElement;
    expect(labelButton).not.toBeNull();
    expect(labelButton.textContent?.trim()).toBe(ACTION_LABEL);
    expect(labelButton.querySelector('mnv-icon')).toBeNull();
    labelButton.click();
    flushViews();

    expect(onLabelAction).toHaveBeenCalledTimes(1);
    expect(getSnackbarElement()?.textContent).toContain(SECOND_MESSAGE);

    const labelWithIconButton = getActionButton() as HTMLButtonElement;
    expect(labelWithIconButton).not.toBeNull();
    expect(labelWithIconButton.textContent?.trim()).toBe(ACTION_LABEL);
    expect(labelWithIconButton.querySelector('mnv-icon i')?.className).toContain(
      `ph-${ACTION_ICON}`,
    );
    labelWithIconButton.click();
    flushViews();

    expect(onLabelAction).toHaveBeenCalledTimes(2);
    expect(getSnackbarElement()?.textContent).toContain(THIRD_MESSAGE);

    const iconOnlyButton = getActionButton() as HTMLButtonElement;
    expect(iconOnlyButton).not.toBeNull();
    expect(iconOnlyButton.getAttribute('aria-label')).toBe(ACTION_ARIA_LABEL);
    expect(iconOnlyButton.querySelector('mnv-icon i')?.className).toContain(`ph-${ACTION_ICON}`);
    iconOnlyButton.click();
    flushViews();

    expect(onLabelAction).toHaveBeenCalledTimes(3);
    expect(getSnackbarElement()?.textContent).toContain(INFO_MESSAGE);

    const fallbackIconButton = getActionButton() as HTMLButtonElement;
    expect(fallbackIconButton.getAttribute('aria-label')).toBe(DEFAULT_ACTION_ARIA_LABEL);
    fallbackIconButton.click();
    flushViews();

    expect(onLabelAction).toHaveBeenCalledTimes(4);
    expect(getSnackbarElement()).toBeNull();
  });

  it('clears active snackbar, pending queue and queuedCount when clearAll() is called', () => {
    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    const service = fixture.componentInstance.snackbarService;
    service.open({ message: FIRST_MESSAGE });
    service.open({ message: SECOND_MESSAGE });
    service.open({ message: THIRD_MESSAGE });
    flushViews();

    expect(getSnackbarElement()?.textContent).toContain(FIRST_MESSAGE);
    expect(service.queuedCount()).toBe(2);

    service.clearAll();
    flushViews();

    expect(service.current()).toBeNull();
    expect(service.queuedCount()).toBe(0);
    expect(service.paused()).toBe(false);
    expect(getSnackbarElement()).toBeNull();

    vi.advanceTimersByTime(DEFAULT_DURATION_MS * 3);
    flushViews();

    expect(service.current()).toBeNull();
    expect(getSnackbarElement()).toBeNull();
  });

  it('applies defaults configured via provideMnvSnackbar()', () => {
    TestBed.configureTestingModule({
      providers: [provideMnvSnackbar({ position: 'bottom-right', duration: CUSTOM_DURATION_MS })],
    });

    const fixture = TestBed.createComponent(SnackbarHostComponent);
    fixture.detectChanges();

    fixture.componentInstance.open({ message: FIRST_MESSAGE });
    flushViews();

    const snackbarEl = getSnackbarElement();
    expect(snackbarEl).not.toBeNull();
    for (const expectedClass of EXPECTED_POSITION_CLASSES['bottom-right']) {
      expect(snackbarEl?.className).toContain(expectedClass);
    }

    vi.advanceTimersByTime(CUSTOM_DURATION_MS);
    flushViews();
    expect(getSnackbarElement()).toBeNull();
  });
});
