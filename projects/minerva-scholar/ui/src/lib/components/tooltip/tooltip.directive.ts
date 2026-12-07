import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  computed,
  createEnvironmentInjector,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  EnvironmentInjector,
  inject,
  input,
  numberAttribute,
  PLATFORM_ID,
  Signal,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { createOverlay, NgpOverlay } from 'ng-primitives/portal';
import { uniqueId } from 'ng-primitives/utils';
import {
  MNV_TOOLTIP_BRIDGE,
  MnvTooltipBridge,
  MnvTooltipOverlayComponent,
  MnvTooltipPlacement,
} from './tooltip-overlay.component';

export type { MnvTooltipPlacement } from './tooltip-overlay.component';

export interface MnvHostTooltipConfig {
  readonly content?: Signal<string | TemplateRef<unknown> | null | undefined>;
  readonly placement?: Signal<MnvTooltipPlacement>;
}

const DEFAULT_SHOW_DELAY = 200;
const DEFAULT_HIDE_DELAY = 0;
const DEFAULT_OFFSET = 8;
const VIEWPORT_SHIFT_PADDING = 8;

@Directive({
  selector: '[mnvTooltip]',
  exportAs: 'mnvTooltip',
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '(focus)': 'onFocus()',
    '(blur)': 'onBlur()',
    '(keydown.escape)': 'onEscape()',
  },
})
export class MnvTooltipDirective {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly tooltipId = uniqueId('mnv-tooltip');
  private readonly visible = signal(false);

  private overlay: NgpOverlay<unknown> | null = null;
  private overlayInjector: EnvironmentInjector | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private closingOverlay = false;
  private appliedDescribedBy = false;

  readonly mnvTooltip = input<string | TemplateRef<unknown> | null | undefined>(undefined);
  readonly mnvTooltipPlacement = input<MnvTooltipPlacement>('top');
  readonly mnvTooltipShowDelay = input(DEFAULT_SHOW_DELAY, { transform: numberAttribute });
  readonly mnvTooltipHideDelay = input(DEFAULT_HIDE_DELAY, { transform: numberAttribute });
  readonly mnvTooltipDisabled = input(false, { transform: booleanAttribute });
  readonly mnvTooltipOffset = input(DEFAULT_OFFSET, { transform: numberAttribute });
  readonly mnvTooltipClass = input('');

  private readonly hostTooltipConfig = signal<MnvHostTooltipConfig | null>(null);

  private readonly resolvedContent = computed(
    () => this.hostTooltipConfig()?.content?.() ?? this.mnvTooltip(),
  );

  private readonly resolvedPlacement = computed(
    () => this.hostTooltipConfig()?.placement?.() ?? this.mnvTooltipPlacement(),
  );

  private readonly tooltipText = computed(() => {
    const value = this.resolvedContent();
    return typeof value === 'string' && value.trim().length > 0 ? value : null;
  });

  private readonly tooltipTemplate = computed(() => {
    const value = this.resolvedContent();
    return value instanceof TemplateRef ? value : null;
  });

  private readonly hasContent = computed(
    () => this.tooltipText() !== null || this.tooltipTemplate() !== null,
  );

  private readonly overlayContent = computed(() =>
    this.hasContent() ? MnvTooltipOverlayComponent : null,
  );

  constructor() {
    if (this.isBrowser) {
      effect(() => {
        if (this.mnvTooltipDisabled() || !this.hasContent()) {
          this.closeImmediate();
        }
      });

      effect(() => {
        const offset = this.normalizeOffset(this.mnvTooltipOffset());
        this.overlay?.updateConfig({ offset });
      });
    }

    this.destroyRef.onDestroy(() => {
      this.closeImmediate();
    });
  }

  setHostTooltip(config: MnvHostTooltipConfig | null): void {
    this.hostTooltipConfig.set(config);
  }

  protected onMouseEnter(): void {
    this.scheduleShow();
  }

  protected onMouseLeave(): void {
    this.scheduleHide();
  }

  protected onFocus(): void {
    this.scheduleShow();
  }

  protected onBlur(): void {
    this.scheduleHide();
  }

  protected onEscape(): void {
    this.closeImmediate();
  }

  private scheduleShow(): void {
    if (!this.isBrowser || this.mnvTooltipDisabled() || !this.hasContent()) {
      return;
    }

    this.clearHideTimer();
    if (this.visible()) {
      return;
    }

    const overlay = this.ensureOverlay();
    const showDelay = this.normalizeDelay(this.mnvTooltipShowDelay(), DEFAULT_SHOW_DELAY);
    const offset = this.normalizeOffset(this.mnvTooltipOffset());
    overlay.updateConfig({ showDelay, offset });
    void overlay.show({ skipCooldown: true });
  }

  private scheduleHide(): void {
    if (!this.isBrowser || !this.overlay) {
      return;
    }

    if (!this.visible()) {
      this.closeImmediate();
      return;
    }

    const hideDelay = this.normalizeDelay(this.mnvTooltipHideDelay(), DEFAULT_HIDE_DELAY);
    this.clearHideTimer();

    if (hideDelay <= 0) {
      this.closeImmediate();
      return;
    }

    this.hideTimer = setTimeout(() => {
      this.hideTimer = null;
      this.closeImmediate();
    }, hideDelay);
  }

  private ensureOverlay(): NgpOverlay<unknown> {
    if (this.overlay) {
      return this.overlay;
    }

    const bridge: MnvTooltipBridge = {
      id: this.tooltipId,
      text: this.tooltipText,
      template: this.tooltipTemplate,
      placement: this.resolvedPlacement,
      tooltipClass: this.mnvTooltipClass,
      onMount: () => this.setVisible(true),
    };

    const overlayInjector = createEnvironmentInjector([], this.environmentInjector);
    this.overlayInjector = overlayInjector;

    this.overlay = createOverlay({
      content: this.overlayContent,
      triggerElement: this.elementRef.nativeElement,
      injector: overlayInjector,
      viewContainerRef: this.viewContainerRef,
      container: 'body',
      placement: this.resolvedPlacement,
      offset: this.normalizeOffset(this.mnvTooltipOffset()),
      flip: true,
      shift: { padding: VIEWPORT_SHIFT_PADDING },
      strategy: 'fixed',
      scrollBehaviour: 'reposition',
      closeOnOutsideClick: true,
      closeOnEscape: true,
      restoreFocus: false,
      passive: true,
      cooldown: 0,
      onClose: () => this.closeImmediate(),
      providers: [{ provide: MNV_TOOLTIP_BRIDGE, useValue: bridge }],
    });

    return this.overlay;
  }

  private closeImmediate(): void {
    this.clearHideTimer();
    if (this.closingOverlay) {
      return;
    }

    this.closingOverlay = true;
    try {
      const overlay = this.overlay;
      const overlayInjector = this.overlayInjector;
      this.overlay = null;
      this.overlayInjector = null;

      overlay?.destroy();
      overlayInjector?.destroy();
      this.setVisible(false);
    } finally {
      this.closingOverlay = false;
    }
  }

  private clearHideTimer(): void {
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  private setVisible(isVisible: boolean): void {
    this.visible.set(isVisible);
    this.syncAriaDescribedBy(isVisible);
  }

  private syncAriaDescribedBy(isVisible: boolean): void {
    if (!this.isBrowser) {
      return;
    }

    const element = this.elementRef.nativeElement;
    const currentTokens = (element.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter(Boolean);

    if (isVisible) {
      if (!currentTokens.includes(this.tooltipId)) {
        currentTokens.push(this.tooltipId);
        element.setAttribute('aria-describedby', currentTokens.join(' '));
      }
      this.appliedDescribedBy = true;
      return;
    }

    if (this.appliedDescribedBy || currentTokens.includes(this.tooltipId)) {
      const nextTokens = currentTokens.filter((token) => token !== this.tooltipId);
      if (nextTokens.length > 0) {
        element.setAttribute('aria-describedby', nextTokens.join(' '));
      } else {
        element.removeAttribute('aria-describedby');
      }
      this.appliedDescribedBy = false;
    }
  }

  private normalizeDelay(value: number, fallback: number): number {
    return Number.isFinite(value) ? Math.max(0, value) : fallback;
  }

  private normalizeOffset(value: number): number {
    return Number.isFinite(value) ? value : DEFAULT_OFFSET;
  }
}
