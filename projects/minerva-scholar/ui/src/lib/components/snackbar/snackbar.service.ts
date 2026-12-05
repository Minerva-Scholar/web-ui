import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  ComponentRef,
  DestroyRef,
  EnvironmentInjector,
  Injectable,
  Injector,
  PLATFORM_ID,
  createComponent,
  inject,
  signal,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { MnvSnackbarContainerComponent } from './snackbar-container.component';
import {
  MNV_SNACKBAR_BRIDGE,
  MNV_SNACKBAR_CONFIG,
  MnvSnackbarBridge,
  MnvSnackbarOptions,
  MnvSnackbarPosition,
  MnvSnackbarRecord,
  MnvSnackbarVariant,
} from './snackbar.tokens';

const DEFAULT_SNACKBAR_VARIANT: MnvSnackbarVariant = 'default';
const DEFAULT_SNACKBAR_POSITION: MnvSnackbarPosition = 'bottom-left';
const DEFAULT_SNACKBAR_DURATION = 4000;

interface SnackbarTimerState {
  readonly recordId: string;
  timerId: ReturnType<typeof setTimeout> | null;
  startedAt: number;
  remainingMs: number;
}

@Injectable({ providedIn: 'root' })
export class MnvSnackbarService {
  private readonly applicationRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT, { optional: true });
  private readonly platformId = inject(PLATFORM_ID);
  private readonly config = inject(MNV_SNACKBAR_CONFIG, { optional: true }) ?? {};

  private readonly currentState = signal<MnvSnackbarRecord | null>(null);
  private readonly queuedCountState = signal(0);
  private readonly pausedState = signal(false);
  private readonly queue: MnvSnackbarRecord[] = [];
  private containerRef: ComponentRef<MnvSnackbarContainerComponent> | null = null;
  private activeTimer: SnackbarTimerState | null = null;

  readonly current = this.currentState.asReadonly();
  readonly queuedCount = this.queuedCountState.asReadonly();
  readonly paused = this.pausedState.asReadonly();

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.clearAll();
      if (this.containerRef) {
        if (!this.applicationRef.destroyed) {
          this.applicationRef.detachView(this.containerRef.hostView);
        }
        if (!this.containerRef.hostView.destroyed) {
          this.containerRef.destroy();
        }
        this.containerRef.location.nativeElement.remove();
        this.containerRef = null;
      }
    });
  }

  open(options: MnvSnackbarOptions): string {
    this.ensureContainerMounted();

    const variant: MnvSnackbarVariant = options.variant ?? DEFAULT_SNACKBAR_VARIANT;
    const rawDuration =
      options.duration !== undefined
        ? options.duration
        : this.config.duration !== undefined
          ? this.config.duration
          : DEFAULT_SNACKBAR_DURATION;
    const duration = rawDuration === null ? null : Math.max(0, rawDuration);
    const position = options.position ?? this.config.position ?? DEFAULT_SNACKBAR_POSITION;

    const record: MnvSnackbarRecord = {
      id: uniqueId('mnv-snackbar'),
      message: options.message,
      variant,
      ...(options.actionLabel !== undefined ? { actionLabel: options.actionLabel } : {}),
      ...(options.actionIcon !== undefined ? { actionIcon: options.actionIcon } : {}),
      ...(options.actionAriaLabel !== undefined
        ? { actionAriaLabel: options.actionAriaLabel }
        : {}),
      ...(options.onAction !== undefined ? { onAction: options.onAction } : {}),
      duration,
      position,
    };

    if (this.currentState() === null) {
      this.showRecord(record);
    } else {
      this.queue.push(record);
      this.queuedCountState.set(this.queue.length);
    }

    return record.id;
  }

  info(message: string, options?: Partial<MnvSnackbarOptions>): string {
    return this.showVariant('info', message, options);
  }

  success(message: string, options?: Partial<MnvSnackbarOptions>): string {
    return this.showVariant('success', message, options);
  }

  warning(message: string, options?: Partial<MnvSnackbarOptions>): string {
    return this.showVariant('warning', message, options);
  }

  destructive(message: string, options?: Partial<MnvSnackbarOptions>): string {
    return this.showVariant('destructive', message, options);
  }

  dismiss(): void {
    this.clearActiveTimer();

    const next = this.queue.shift() ?? null;
    this.queuedCountState.set(this.queue.length);
    if (next) {
      this.showRecord(next);
      return;
    }

    this.currentState.set(null);
    this.pausedState.set(false);
  }

  clearAll(): void {
    this.clearActiveTimer();
    this.queue.length = 0;
    this.queuedCountState.set(0);
    this.currentState.set(null);
    this.pausedState.set(false);
  }

  pause(): void {
    if (this.pausedState()) {
      return;
    }

    this.pausedState.set(true);

    if (this.activeTimer && this.activeTimer.timerId !== null) {
      clearTimeout(this.activeTimer.timerId);
      this.activeTimer.timerId = null;
      const elapsed = Math.max(0, Date.now() - this.activeTimer.startedAt);
      this.activeTimer.remainingMs = Math.max(0, this.activeTimer.remainingMs - elapsed);
    }
  }

  resume(): void {
    if (!this.pausedState()) {
      return;
    }

    this.pausedState.set(false);

    if (this.activeTimer && this.activeTimer.timerId === null) {
      this.startTimer(this.activeTimer.recordId, this.activeTimer.remainingMs);
    }
  }

  triggerAction(): void {
    const active = this.currentState();
    if (!active) {
      return;
    }

    active.onAction?.();
    if (this.currentState()?.id === active.id) {
      this.dismiss();
    }
  }

  private showVariant(
    variant: MnvSnackbarVariant,
    message: string,
    options?: Partial<MnvSnackbarOptions>,
  ): string {
    return this.open({
      ...options,
      message,
      variant,
    });
  }

  private showRecord(record: MnvSnackbarRecord): void {
    this.clearActiveTimer();
    this.currentState.set(record);

    if (record.duration !== null) {
      if (this.pausedState()) {
        this.activeTimer = {
          recordId: record.id,
          timerId: null,
          startedAt: Date.now(),
          remainingMs: record.duration,
        };
      } else {
        this.startTimer(record.id, record.duration);
      }
    }
  }

  private startTimer(recordId: string, delayMs: number): void {
    const timerId = setTimeout(() => {
      if (this.currentState()?.id === recordId) {
        this.dismiss();
      }
    }, delayMs);

    this.activeTimer = {
      recordId,
      timerId,
      startedAt: Date.now(),
      remainingMs: delayMs,
    };
  }

  private clearActiveTimer(): void {
    if (this.activeTimer?.timerId !== null && this.activeTimer?.timerId !== undefined) {
      clearTimeout(this.activeTimer.timerId);
    }
    this.activeTimer = null;
  }

  private ensureContainerMounted(): void {
    if (this.containerRef || !isPlatformBrowser(this.platformId)) {
      return;
    }

    const body = this.document?.body;
    if (!body) {
      return;
    }

    const bridge: MnvSnackbarBridge = {
      current: this.current,
      queuedCount: this.queuedCount,
      paused: this.paused,
      dismiss: () => this.dismiss(),
      triggerAction: () => this.triggerAction(),
      pause: () => this.pause(),
      resume: () => this.resume(),
    };

    const elementInjector = Injector.create({
      parent: this.environmentInjector,
      providers: [{ provide: MNV_SNACKBAR_BRIDGE, useValue: bridge }],
    });

    const componentRef = createComponent(MnvSnackbarContainerComponent, {
      environmentInjector: this.environmentInjector,
      elementInjector,
    });

    this.applicationRef.attachView(componentRef.hostView);
    body.appendChild(componentRef.location.nativeElement);
    componentRef.changeDetectorRef.detectChanges();
    this.containerRef = componentRef;
  }
}
