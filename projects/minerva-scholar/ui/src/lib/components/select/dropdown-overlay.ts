import { isPlatformBrowser } from '@angular/common';
import {
  computed,
  createEnvironmentInjector,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  EnvironmentInjector,
  inject,
  Injector,
  PLATFORM_ID,
  Signal,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import {
  createOverlay,
  NgpOverlay,
  NgpOverlayTemplateContext,
  NgpPlacement,
} from 'ng-primitives/portal';

const DROPDOWN_OFFSET = 4;
const VIEWPORT_SHIFT_PADDING = 8;
const OPTION_SELECTOR = '[role="option"]';

export interface DropdownOverlayConfig {
  readonly trigger: Signal<ElementRef<HTMLElement> | undefined>;
  readonly template: Signal<TemplateRef<NgpOverlayTemplateContext<unknown>> | undefined>;
  readonly dismissible: boolean;
  readonly isolatedInjector: boolean;
  readonly onDismiss: (origin: string | null) => void;
  readonly onOutsidePress: () => void;
  readonly onPageEscape?: () => void;
}

export class DropdownOverlay {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly document = inject(DOCUMENT);

  private readonly overlay = signal<NgpOverlay<unknown> | null>(null);
  private readonly placement = signal<NgpPlacement>('bottom-start').asReadonly();
  private readonly width = signal<number | null>(null);
  private overlayScope: EnvironmentInjector | null = null;
  private pageListeners: AbortController | null = null;
  private closing = false;

  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly panelWidth = this.width.asReadonly();
  readonly position = computed(() => {
    const position = this.overlay()?.position();
    return { x: position?.x ?? 0, y: position?.y ?? 0 };
  });
  readonly side = computed<'top' | 'bottom'>(() =>
    this.overlay()?.finalPlacement()?.startsWith('top') ? 'top' : 'bottom',
  );

  constructor(private readonly config: DropdownOverlayConfig) {
    inject(DestroyRef).onDestroy(() => this.close());
  }

  async show(): Promise<void> {
    if (!this.isBrowser) {
      return;
    }

    this.syncPanelWidth();
    this.listenToPage();

    const overlay = this.createOverlay();
    this.overlay.set(overlay);
    await overlay.show({ skipCooldown: true });
  }

  close(): void {
    if (this.closing) {
      return;
    }

    this.closing = true;
    try {
      const overlay = this.overlay();
      this.pageListeners?.abort();
      this.pageListeners = null;
      this.overlay.set(null);
      this.width.set(null);
      overlay?.destroy();
      this.overlayScope?.destroy();
      this.overlayScope = null;
    } finally {
      this.closing = false;
    }
  }

  reposition(): void {
    this.syncPanelWidth();
    this.overlay()?.updatePosition();
  }

  contains(target: EventTarget | null): boolean {
    return (
      target instanceof Node &&
      [this.host, ...this.panelElements()].some((element) => element.contains(target))
    );
  }

  scrollOptionIntoView(index: number): void {
    const option = this.panelElements()[0]?.querySelectorAll(OPTION_SELECTOR)[index];
    option?.scrollIntoView?.({ block: 'nearest' });
  }

  private panelElements(): HTMLElement[] {
    return this.overlay()?.getElements() ?? [];
  }

  private syncPanelWidth(): void {
    const width = this.config.trigger()?.nativeElement.getBoundingClientRect().width;
    this.width.set(width || null);
  }

  private createOverlay(): NgpOverlay<unknown> {
    if (this.config.isolatedInjector) {
      this.overlayScope = createEnvironmentInjector([], this.environmentInjector);
    }

    return createOverlay({
      content: this.config.template,
      triggerElement: this.config.trigger()?.nativeElement ?? this.host,
      injector: this.overlayScope ?? this.injector,
      viewContainerRef: this.viewContainerRef,
      container: 'body',
      placement: this.placement,
      offset: DROPDOWN_OFFSET,
      flip: true,
      shift: { padding: VIEWPORT_SHIFT_PADDING },
      strategy: 'fixed',
      scrollBehaviour: 'reposition',
      closeOnOutsideClick: this.config.dismissible,
      closeOnEscape: this.config.dismissible,
      restoreFocus: false,
      onClose: (origin) => {
        if (!this.closing) {
          this.config.onDismiss(origin);
        }
      },
    });
  }

  private listenToPage(): void {
    this.pageListeners?.abort();
    this.pageListeners = new AbortController();

    const options = { signal: this.pageListeners.signal };

    this.document.addEventListener(
      'pointerdown',
      (event) => {
        if (!this.contains(event.target)) {
          this.config.onOutsidePress();
        }
      },
      options,
    );
    this.document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape' && this.config.onPageEscape) {
          event.preventDefault();
          this.config.onPageEscape();
        }
      },
      options,
    );
    this.document.defaultView?.addEventListener('resize', () => this.reposition(), options);
  }
}
