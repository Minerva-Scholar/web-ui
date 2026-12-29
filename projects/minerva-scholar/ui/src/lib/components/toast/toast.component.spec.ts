import { ApplicationRef, Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MnvToastOptions,
  MnvToastPosition,
  MnvToastService,
  MnvToastVariant,
  provideMnvToast,
} from './index';

const DEFAULT_DURATION_MS = 5000;
const CUSTOM_DURATION_MS = 3000;
const FIRST_TOAST_DURATION_MS = 4000;
const SECOND_TOAST_DURATION_MS = 6000;
const ELAPSED_BEFORE_PAUSE_MS = 2000;
const PAUSE_HOLD_MS = 10000;
const LONG_WAIT_MS = 60000;
const MOUSE_MOVE: PointerEventInit = { bubbles: true, pointerType: 'mouse' };

const CLOSE_BUTTON_LABEL = 'Fechar notificação';
const INFO_TITLE = 'Sincronização em andamento';
const INFO_DESCRIPTION = 'Os dados acadêmicos estão sendo atualizados.';
const SUCCESS_TITLE = 'Plano salvo';
const SUCCESS_DESCRIPTION = 'As alterações foram publicadas com sucesso.';
const WARNING_TITLE = 'Prazo próximo';
const WARNING_DESCRIPTION = 'O envio das notas encerra em breve.';
const DESTRUCTIVE_TITLE = 'Falha ao enviar';
const DESTRUCTIVE_DESCRIPTION = 'Não foi possível concluir a operação.';
const PERSISTENT_TITLE = 'Ação necessária';
const PERSISTENT_DESCRIPTION = 'Confirme seus dados antes de continuar.';

const EXPECTED_VARIANT_VISUALS: Record<
  MnvToastVariant,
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

const EXPECTED_POSITION_CLASSES: Record<MnvToastPosition, readonly string[]> = {
  'top-left': ['left-4'],
  'top-center': ['left-1/2', '-translate-x-1/2'],
  'top-right': ['right-4'],
};

@Component({
  template: `
    <button type="button" data-testid="trigger-toast" (click)="triggerToast()">Notificar</button>
  `,
})
class ToastHostComponent {
  readonly toastService = inject(MnvToastService);

  readonly title = signal(INFO_TITLE);
  readonly description = signal<string | undefined>(INFO_DESCRIPTION);
  readonly variant = signal<MnvToastVariant>('info');
  readonly position = signal<MnvToastPosition | undefined>(undefined);
  readonly duration = signal<number | null | undefined>(undefined);

  triggerToast(): string {
    const options: MnvToastOptions = {
      title: this.title(),
      ...(this.description() !== undefined ? { description: this.description() } : {}),
      variant: this.variant(),
      ...(this.position() !== undefined ? { position: this.position() } : {}),
      ...(this.duration() !== undefined ? { duration: this.duration() } : {}),
    };
    return this.toastService.show(options);
  }
}

function flushViews(): void {
  TestBed.inject(ApplicationRef).tick();
}

function getToastElements(): HTMLElement[] {
  return Array.from(document.body.querySelectorAll('mnv-toast-container [data-toast-id]'));
}

function getToastById(id: string): HTMLElement | null {
  return document.body.querySelector(`mnv-toast-container [data-toast-id="${id}"]`);
}

function getPositionContainer(position: MnvToastPosition): HTMLElement | null {
  return document.body.querySelector(`mnv-toast-container [data-toast-position="${position}"]`);
}

describe('MnvToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.querySelectorAll('mnv-toast-container').forEach((el) => el.remove());
    vi.useRealTimers();
    Reflect.deleteProperty(document, 'elementFromPoint');
  });

  it('displays toasts for info, success, warning and destructive variants and removes them automatically after duration', () => {
    const fixture = TestBed.createComponent(ToastHostComponent);
    fixture.detectChanges();

    const service = fixture.componentInstance.toastService;
    const ids = [
      service.info(INFO_TITLE, INFO_DESCRIPTION, { duration: CUSTOM_DURATION_MS }),
      service.success(SUCCESS_TITLE, SUCCESS_DESCRIPTION, { duration: CUSTOM_DURATION_MS }),
      service.warning(WARNING_TITLE, WARNING_DESCRIPTION, { duration: CUSTOM_DURATION_MS }),
      service.destructive(DESTRUCTIVE_TITLE, DESTRUCTIVE_DESCRIPTION, {
        duration: CUSTOM_DURATION_MS,
      }),
    ];
    flushViews();

    expect(getToastElements()).toHaveLength(4);

    const variants: MnvToastVariant[] = ['info', 'success', 'warning', 'destructive'];
    const titles = [INFO_TITLE, SUCCESS_TITLE, WARNING_TITLE, DESTRUCTIVE_TITLE];
    const descriptions = [
      INFO_DESCRIPTION,
      SUCCESS_DESCRIPTION,
      WARNING_DESCRIPTION,
      DESTRUCTIVE_DESCRIPTION,
    ];

    variants.forEach((variant, index) => {
      const toastEl = getToastById(ids[index]) as HTMLElement;
      const expected = EXPECTED_VARIANT_VISUALS[variant];

      expect(toastEl).not.toBeNull();
      expect(toastEl.textContent).toContain(titles[index]);
      expect(toastEl.textContent).toContain(descriptions[index]);
      const paragraphs = Array.from(toastEl.querySelectorAll('p'));
      expect(paragraphs.length).toBe(2);
      paragraphs.forEach((paragraph) => {
        expect(paragraph.className).toContain('break-words');
      });
      expect(toastEl.getAttribute('role')).toBe(expected.role);
      expect(toastEl.getAttribute('aria-live')).toBe(expected.ariaLive);
      expect(toastEl.className).toContain(expected.borderClass);

      const iconHost = toastEl.querySelector('mnv-icon') as HTMLElement;
      const iconElement = iconHost.querySelector('i') as HTMLElement;
      expect(iconHost.className).toContain(expected.iconColorClass);
      expect(iconElement.className).toContain('ph-fill');
      expect(iconElement.className).toContain(expected.iconClass);
    });

    vi.advanceTimersByTime(CUSTOM_DURATION_MS - 1);
    flushViews();
    expect(getToastElements()).toHaveLength(4);

    vi.advanceTimersByTime(1);
    flushViews();
    expect(getToastElements()).toHaveLength(0);
    expect(service.toasts()).toHaveLength(0);
  });

  it('supports top-left, top-center and top-right positions with top-right as default', () => {
    const fixture = TestBed.createComponent(ToastHostComponent);
    fixture.detectChanges();

    const defaultId = fixture.componentInstance.triggerToast();
    fixture.componentInstance.position.set('top-left');
    const leftId = fixture.componentInstance.triggerToast();
    fixture.componentInstance.position.set('top-center');
    const centerId = fixture.componentInstance.triggerToast();
    flushViews();

    expect(
      getPositionContainer('top-right')?.querySelector(`[data-toast-id="${defaultId}"]`),
    ).not.toBeNull();
    expect(
      getPositionContainer('top-left')?.querySelector(`[data-toast-id="${leftId}"]`),
    ).not.toBeNull();
    expect(
      getPositionContainer('top-center')?.querySelector(`[data-toast-id="${centerId}"]`),
    ).not.toBeNull();

    for (const [position, expectedClasses] of Object.entries(EXPECTED_POSITION_CLASSES) as [
      MnvToastPosition,
      readonly string[],
    ][]) {
      const container = getPositionContainer(position) as HTMLElement;
      expect(container).not.toBeNull();
      expect(container.className).toContain('fixed');
      expect(container.className).toContain('top-4');
      expect(container.className).toContain('z-60');
      expect(container.className).toContain('w-[calc(100vw-2rem)]');
      expect(container.className).toContain('max-w-sm');
      expect(container.className).toContain('pointer-events-none');
      for (const expectedClass of expectedClasses) {
        expect(container.className).toContain(expectedClass);
      }
    }
  });

  it('respects provideMnvToast default position and duration', () => {
    TestBed.configureTestingModule({
      providers: [provideMnvToast({ position: 'top-left', duration: CUSTOM_DURATION_MS })],
    });

    const fixture = TestBed.createComponent(ToastHostComponent);
    fixture.detectChanges();

    const id = fixture.componentInstance.triggerToast();
    flushViews();

    expect(
      getPositionContainer('top-left')?.querySelector(`[data-toast-id="${id}"]`),
    ).not.toBeNull();

    vi.advanceTimersByTime(CUSTOM_DURATION_MS);
    flushViews();
    expect(getToastElements()).toHaveLength(0);
  });

  it('keeps persistent toast (duration: null) on screen with always-visible close button', () => {
    const fixture = TestBed.createComponent(ToastHostComponent);
    fixture.componentInstance.title.set(PERSISTENT_TITLE);
    fixture.componentInstance.description.set(PERSISTENT_DESCRIPTION);
    fixture.componentInstance.duration.set(null);
    fixture.detectChanges();

    const id = fixture.componentInstance.triggerToast();
    flushViews();

    vi.advanceTimersByTime(LONG_WAIT_MS);
    flushViews();

    const toastEl = getToastById(id) as HTMLElement;
    expect(toastEl).not.toBeNull();

    const closeButton = toastEl.querySelector(
      `button[aria-label="${CLOSE_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;
    expect(closeButton).not.toBeNull();
    expect(closeButton.className).not.toContain('opacity-0');
    expect(closeButton.className).toContain('opacity-100');

    closeButton.click();
    flushViews();
    expect(getToastById(id)).toBeNull();
  });

  it('hides timed toast close button until hover and pauses/resumes all active timers on mouseenter/mouseleave', () => {
    const fixture = TestBed.createComponent(ToastHostComponent);
    fixture.detectChanges();

    const service = fixture.componentInstance.toastService;
    const firstId = service.info(INFO_TITLE, INFO_DESCRIPTION, {
      duration: FIRST_TOAST_DURATION_MS,
    });
    const secondId = service.success(SUCCESS_TITLE, SUCCESS_DESCRIPTION, {
      duration: SECOND_TOAST_DURATION_MS,
    });
    flushViews();

    const firstToastEl = getToastById(firstId) as HTMLElement;
    const secondToastEl = getToastById(secondId) as HTMLElement;
    const closeButton = firstToastEl.querySelector(
      `button[aria-label="${CLOSE_BUTTON_LABEL}"]`,
    ) as HTMLButtonElement;

    expect(closeButton.className).toContain('opacity-0');
    expect(closeButton.className).toContain('group-hover:opacity-100');
    expect(closeButton.className).toContain('motion-reduce:transition-none');

    vi.advanceTimersByTime(ELAPSED_BEFORE_PAUSE_MS);
    flushViews();
    expect(getToastElements()).toHaveLength(2);

    firstToastEl.dispatchEvent(new MouseEvent('mouseenter'));
    expect(service.paused()).toBe(true);

    vi.advanceTimersByTime(PAUSE_HOLD_MS);
    flushViews();
    expect(getToastById(firstId)).not.toBeNull();
    expect(getToastById(secondId)).not.toBeNull();

    firstToastEl.dispatchEvent(new MouseEvent('mouseleave'));
    expect(service.paused()).toBe(false);

    const firstRemainingMs = FIRST_TOAST_DURATION_MS - ELAPSED_BEFORE_PAUSE_MS;
    const secondRemainingMs = SECOND_TOAST_DURATION_MS - ELAPSED_BEFORE_PAUSE_MS;

    vi.advanceTimersByTime(firstRemainingMs - 1);
    flushViews();
    expect(getToastById(firstId)).not.toBeNull();
    expect(getToastById(secondId)).not.toBeNull();

    vi.advanceTimersByTime(1);
    flushViews();
    expect(getToastById(firstId)).toBeNull();
    expect(getToastById(secondId)).not.toBeNull();
    expect(secondToastEl.isConnected).toBe(true);

    vi.advanceTimersByTime(secondRemainingMs - firstRemainingMs);
    flushViews();
    expect(getToastById(secondId)).toBeNull();
    expect(getToastElements()).toHaveLength(0);
  });

  describe('dismissing a toast while the pointer pauses the countdown', () => {
    function showTwoToasts(): { service: MnvToastService; firstId: string; secondId: string } {
      const fixture = TestBed.createComponent(ToastHostComponent);
      fixture.detectChanges();
      const service = fixture.componentInstance.toastService;
      const firstId = service.info(INFO_TITLE, undefined, { duration: CUSTOM_DURATION_MS });
      const secondId = service.success(SUCCESS_TITLE, undefined, { duration: CUSTOM_DURATION_MS });
      flushViews();
      return { service, firstId, secondId };
    }

    it('resumes the remaining toasts when the hovered toast is closed', () => {
      const { service, firstId, secondId } = showTwoToasts();
      const firstToastEl = getToastById(firstId) as HTMLElement;

      firstToastEl.dispatchEvent(new MouseEvent('mouseenter'));
      firstToastEl
        .querySelector<HTMLButtonElement>(`button[aria-label="${CLOSE_BUTTON_LABEL}"]`)
        ?.click();
      flushViews();

      expect(getToastById(secondId)).not.toBeNull();
      expect(service.paused()).toBe(false);

      vi.advanceTimersByTime(CUSTOM_DURATION_MS);
      flushViews();
      expect(getToastElements()).toHaveLength(0);
    });

    it('stays paused when the pointer is over another toast, until that one is dismissed', () => {
      const { service, firstId, secondId } = showTwoToasts();
      const thirdId = service.warning(WARNING_TITLE, undefined, { duration: CUSTOM_DURATION_MS });
      flushViews();

      getToastById(secondId)?.dispatchEvent(new MouseEvent('mouseenter'));
      service.dismiss(firstId);
      flushViews();
      vi.advanceTimersByTime(PAUSE_HOLD_MS);
      flushViews();
      expect(getToastById(secondId)).not.toBeNull();
      expect(getToastById(thirdId)).not.toBeNull();

      service.dismiss(secondId);
      flushViews();
      vi.advanceTimersByTime(CUSTOM_DURATION_MS);
      flushViews();
      expect(getToastById(thirdId)).toBeNull();
    });

    it('stays paused while another toast takes the place of the closed one under the mouse', () => {
      const { service, firstId, secondId } = showTwoToasts();
      const firstToastEl = getToastById(firstId) as HTMLElement;
      const secondToastEl = getToastById(secondId) as HTMLElement;
      document.elementFromPoint = () => secondToastEl;

      firstToastEl.dispatchEvent(new MouseEvent('mouseenter'));
      flushViews();
      firstToastEl.dispatchEvent(new PointerEvent('pointermove', MOUSE_MOVE));
      service.dismiss(firstId);
      flushViews();
      vi.advanceTimersByTime(PAUSE_HOLD_MS);
      flushViews();
      expect(getToastById(secondId)).not.toBeNull();

      document.body.dispatchEvent(new PointerEvent('pointermove', MOUSE_MOVE));
      vi.advanceTimersByTime(CUSTOM_DURATION_MS);
      flushViews();
      expect(getToastById(secondId)).toBeNull();
    });
  });

  it('removes toasts immediately on dismiss(id) and dismissAll()', () => {
    const fixture = TestBed.createComponent(ToastHostComponent);
    fixture.detectChanges();

    const service = fixture.componentInstance.toastService;
    const firstId = service.info(INFO_TITLE, undefined, { duration: DEFAULT_DURATION_MS });
    const secondId = service.warning(WARNING_TITLE, undefined, { duration: DEFAULT_DURATION_MS });
    const thirdId = service.destructive(DESTRUCTIVE_TITLE, undefined, { duration: null });
    flushViews();

    expect(getToastElements()).toHaveLength(3);

    service.dismiss(firstId);
    flushViews();
    expect(getToastById(firstId)).toBeNull();
    expect(getToastById(secondId)).not.toBeNull();
    expect(getToastById(thirdId)).not.toBeNull();

    service.dismissAll();
    flushViews();
    expect(getToastElements()).toHaveLength(0);
    expect(service.toasts()).toHaveLength(0);
  });
});
