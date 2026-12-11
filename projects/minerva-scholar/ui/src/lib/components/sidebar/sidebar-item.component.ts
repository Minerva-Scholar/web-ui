import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { injectButtonState, NgpButton } from 'ng-primitives/button';
import { cn } from '../../utils/cn';
import { MnvIconComponent, MnvIconWeight } from '../icon/icon.component';
import { MnvMenuTriggerDirective } from '../menu/menu-trigger.directive';
import { MNV_MENU_ITEM_SELECTED } from '../menu/menu.tokens';
import { MnvTooltipDirective, MnvTooltipPlacement } from '../tooltip/tooltip.directive';
import { MNV_SIDEBAR_FOOTER_CONTEXT, MNV_SIDEBAR_STATE } from './sidebar.tokens';

const ITEM_BASE_CLASSES =
  'group flex items-center h-control-md rounded-default text-base font-sans transition-colors cursor-pointer no-underline select-none text-left overflow-hidden whitespace-nowrap focus-visible:focus-ring';
const ITEM_COMPACT_LAYOUT_CLASSES = 'justify-center px-0 gap-0';
const ITEM_EXPANDED_LAYOUT_CLASSES = 'justify-start px-3 gap-tight';
const ITEM_DISABLED_CLASSES = 'bg-disabled text-disabled cursor-not-allowed';
const ITEM_ACTIVE_CLASSES =
  'bg-primary-soft text-primary-soft-fg font-medium hover:bg-primary-soft-hover';
const ITEM_DEFAULT_CLASSES = 'text-foreground hover:bg-surface-hover data-[open]:bg-surface-hover';

@Component({
  selector: 'a[mnvSidebarItem], button[mnvSidebarItem]',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpButton,
      inputs: ['disabled'],
    },
    MnvTooltipDirective,
  ],
  providers: [
    {
      provide: MNV_MENU_ITEM_SELECTED,
      useFactory: () => {
        const item = inject(MnvSidebarItemComponent);
        const sidebarState = inject(MNV_SIDEBAR_STATE, { optional: true });
        return () => {
          if (item.closeOnClick()) {
            sidebarState?.closeMobile();
          }
        };
      },
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.type]': 'hostType()',
    '[attr.aria-current]': 'hostAriaCurrent()',
    '[attr.data-active]': 'active() ? "" : null',
    '(click)': 'onClick()',
  },
  template: `
    @if (icon(); as iconName) {
      <mnv-icon [name]="iconName" [weight]="iconWeight()" size="md" class="shrink-0" />
    }
    <span #labelRef [class]="labelClass()">
      <ng-content />
    </span>
    @if (showMenuIndicator()) {
      <mnv-icon name="caret-right" size="sm" class="shrink-0 text-muted" />
    }
  `,
})
export class MnvSidebarItemComponent {
  private readonly buttonState = injectButtonState();
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly sidebarState = inject(MNV_SIDEBAR_STATE, { optional: true });
  private readonly tooltipDirective = inject(MnvTooltipDirective, { self: true });
  private readonly inFooter = inject(MNV_SIDEBAR_FOOTER_CONTEXT, { optional: true }) ?? false;
  private readonly menuTrigger = inject(MnvMenuTriggerDirective, { self: true, optional: true });
  private readonly isAnchor = this.hostElement.tagName === 'A';
  private readonly isButton = this.hostElement.tagName === 'BUTTON';

  private readonly labelRef = viewChild<ElementRef<HTMLElement>>('labelRef');
  private readonly labelText = signal('');

  readonly icon = input<string | undefined>(undefined);
  readonly iconWeight = input<MnvIconWeight>('regular');
  readonly active = input(false, { transform: booleanAttribute });
  readonly tooltip = input<string | undefined>(undefined);
  readonly closeOnClick = input(true, { transform: booleanAttribute });
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly class = input<string>('');

  protected readonly isDisabled = computed(() => this.buttonState().disabled() !== false);
  protected readonly isNavbarCompact = computed(() =>
    Boolean(this.inFooter && this.sidebarState?.isFooterInNavbar()),
  );
  protected readonly isCompact = computed(() =>
    Boolean(this.sidebarState?.isCompact() || this.isNavbarCompact()),
  );
  protected readonly hostType = computed(() => (this.isButton ? this.type() : null));
  protected readonly hostAriaCurrent = computed(() =>
    this.active() && this.isAnchor ? 'page' : null,
  );
  protected readonly showMenuIndicator = computed(
    () => this.menuTrigger !== null && !this.isCompact(),
  );
  protected readonly labelClass = computed(() => {
    if (this.isCompact()) {
      return 'sr-only';
    }

    return this.menuTrigger ? 'min-w-0 flex-1 truncate' : 'truncate';
  });
  protected readonly resolvedTooltip = computed(() => {
    if (this.menuTrigger?.open()) {
      return null;
    }

    const explicitTooltip = this.tooltip()?.trim();
    const text = this.labelText();
    return this.isCompact() ? explicitTooltip || text || null : explicitTooltip || null;
  });
  protected readonly tooltipPlacement = computed<MnvTooltipPlacement>(() =>
    this.isNavbarCompact() ? 'bottom' : 'right',
  );

  protected readonly hostClass = computed(() => {
    const widthClasses = this.isNavbarCompact() ? 'w-control-md shrink-0' : 'w-full';
    const layoutClasses = this.isCompact()
      ? ITEM_COMPACT_LAYOUT_CLASSES
      : ITEM_EXPANDED_LAYOUT_CLASSES;

    const stateClasses = this.isDisabled()
      ? ITEM_DISABLED_CLASSES
      : this.active()
        ? ITEM_ACTIVE_CLASSES
        : ITEM_DEFAULT_CLASSES;

    return cn(ITEM_BASE_CLASSES, widthClasses, layoutClasses, stateClasses, this.class());
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const blockDisabledClick = (event: Event) => {
        if (this.isDisabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      };

      this.hostElement.addEventListener('click', blockDisabledClick, { capture: true });
      this.hostElement.addEventListener('auxclick', blockDisabledClick, { capture: true });

      this.destroyRef.onDestroy(() => {
        this.hostElement.removeEventListener('click', blockDisabledClick, { capture: true });
        this.hostElement.removeEventListener('auxclick', blockDisabledClick, { capture: true });
      });
    }

    effect((onCleanup) => {
      const labelEl = this.labelRef()?.nativeElement;
      if (!labelEl) {
        return;
      }

      const syncText = () => this.labelText.set(labelEl.textContent?.trim() ?? '');
      syncText();

      if (typeof MutationObserver === 'undefined') {
        return;
      }

      const observer = new MutationObserver(syncText);
      observer.observe(labelEl, { childList: true, characterData: true, subtree: true });
      onCleanup(() => observer.disconnect());
    });

    this.tooltipDirective.setHostTooltip({
      content: this.resolvedTooltip,
      placement: this.tooltipPlacement,
    });
  }

  protected onClick(): void {
    if (!this.isDisabled() && this.closeOnClick() && !this.menuTrigger) {
      this.sidebarState?.closeMobile();
    }
  }
}
