import { isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  DestroyRef,
  DOCUMENT,
  EnvironmentInjector,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { MnvToastContainerComponent } from './toast-container.component';
import {
  MNV_TOAST_CONFIG,
  MnvToastOptions,
  MnvToastPosition,
  MnvToastRecord,
  MnvToastVariant,
} from './toast.tokens';

const DEFAULT_TOAST_POSITION: MnvToastPosition = 'top-right';
const DEFAULT_TOAST_DURATION = 5000;

interface ToastTimerEntry {
  timerId: ReturnType<typeof setTimeout> | null;
  startedAt: number;
  remainingMs: number;
}

@Injectable({ providedIn: 'root' })
export class MnvToastService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly config = inject(MNV_TOAST_CONFIG, { optional: true }) ?? {};

  private readonly timers = new Map<string, ToastTimerEntry>();
  private containerRef: ComponentRef<MnvToastContainerComponent> | null = null;

  private readonly _toasts = signal<readonly MnvToastRecord[]>([]);
  private readonly _paused = signal(false);

  readonly toasts = this._toasts.asReadonly();
  readonly paused = this._paused.asReadonly();

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.clearAllTimers();
      this.destroyContainer();
    });
  }

  show(options: MnvToastOptions): string {
    const id = uniqueId('mnv-toast');
    const variant: MnvToastVariant = options.variant ?? 'info';
    const position: MnvToastPosition =
      options.position ?? this.config.position ?? DEFAULT_TOAST_POSITION;
    const rawDuration =
      options.duration !== undefined
        ? options.duration
        : this.config.duration !== undefined
          ? this.config.duration
          : DEFAULT_TOAST_DURATION;
    const duration = rawDuration === null ? null : Math.max(0, rawDuration);

    const record: MnvToastRecord = {
      id,
      title: options.title,
      ...(options.description !== undefined ? { description: options.description } : {}),
      variant,
      duration,
      position,
    };

    this.ensureContainer();
    this._toasts.update((current) => [...current, record]);

    if (duration !== null) {
      if (this._paused()) {
        this.timers.set(id, {
          timerId: null,
          startedAt: Date.now(),
          remainingMs: duration,
        });
      } else {
        this.startTimer(id, duration);
      }
    }

    return id;
  }

  info(title: string, description?: string, options?: Partial<MnvToastOptions>): string {
    return this.showVariant('info', title, description, options);
  }

  success(title: string, description?: string, options?: Partial<MnvToastOptions>): string {
    return this.showVariant('success', title, description, options);
  }

  warning(title: string, description?: string, options?: Partial<MnvToastOptions>): string {
    return this.showVariant('warning', title, description, options);
  }

  destructive(title: string, description?: string, options?: Partial<MnvToastOptions>): string {
    return this.showVariant('destructive', title, description, options);
  }

  dismiss(id: string): void {
    this.clearTimer(id);
    this._toasts.update((current) => current.filter((toast) => toast.id !== id));
    if (this._toasts().length === 0) {
      this._paused.set(false);
    }
  }

  dismissAll(): void {
    this.clearAllTimers();
    this._toasts.set([]);
    this._paused.set(false);
  }

  pauseAll(): void {
    if (this._paused()) {
      return;
    }

    this._paused.set(true);
    const now = Date.now();

    for (const entry of this.timers.values()) {
      if (entry.timerId !== null) {
        clearTimeout(entry.timerId);
        entry.timerId = null;
        const elapsed = Math.max(0, now - entry.startedAt);
        entry.remainingMs = Math.max(0, entry.remainingMs - elapsed);
      }
    }
  }

  resumeAll(): void {
    if (!this._paused()) {
      return;
    }

    this._paused.set(false);
    const now = Date.now();

    for (const [id, entry] of Array.from(this.timers.entries())) {
      if (entry.timerId === null) {
        entry.startedAt = now;
        entry.timerId = setTimeout(() => {
          this.dismiss(id);
        }, entry.remainingMs);
      }
    }
  }

  private showVariant(
    variant: MnvToastVariant,
    title: string,
    description?: string,
    options?: Partial<MnvToastOptions>,
  ): string {
    const resolvedDescription = description ?? options?.description;
    return this.show({
      ...options,
      title,
      ...(resolvedDescription !== undefined ? { description: resolvedDescription } : {}),
      variant,
    });
  }

  private startTimer(id: string, delayMs: number): void {
    const timerId = setTimeout(() => {
      this.dismiss(id);
    }, delayMs);

    this.timers.set(id, {
      timerId,
      startedAt: Date.now(),
      remainingMs: delayMs,
    });
  }

  private clearTimer(id: string): void {
    const entry = this.timers.get(id);
    if (!entry) {
      return;
    }

    if (entry.timerId !== null) {
      clearTimeout(entry.timerId);
    }
    this.timers.delete(id);
  }

  private clearAllTimers(): void {
    for (const entry of this.timers.values()) {
      if (entry.timerId !== null) {
        clearTimeout(entry.timerId);
      }
    }
    this.timers.clear();
  }

  private ensureContainer(): void {
    if (this.containerRef || !isPlatformBrowser(this.platformId) || !this.document.body) {
      return;
    }

    const containerRef = createComponent(MnvToastContainerComponent, {
      environmentInjector: this.environmentInjector,
    });
    this.appRef.attachView(containerRef.hostView);
    this.document.body.appendChild(containerRef.location.nativeElement);
    containerRef.changeDetectorRef.detectChanges();
    this.containerRef = containerRef;
  }

  private destroyContainer(): void {
    if (!this.containerRef) {
      return;
    }

    if (!this.appRef.destroyed) {
      this.appRef.detachView(this.containerRef.hostView);
    }
    if (!this.containerRef.hostView.destroyed) {
      this.containerRef.destroy();
    }
    this.containerRef.location.nativeElement.remove();
    this.containerRef = null;
  }
}
