import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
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
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { getMnvMinWidthQuery } from '../../utils/breakpoints';
import { cn } from '../../utils/cn';
import { MnvAvatarComponent, MnvAvatarShape } from '../avatar/avatar.component';
import { MnvIconButtonComponent } from '../button/button.component';
import { MnvSidebarFocusTrapDirective } from './sidebar-focus-trap.directive';
import {
  MNV_SIDEBAR_FOOTER_CONTEXT,
  MNV_SIDEBAR_STATE,
  MnvSidebarMode,
  MnvSidebarState,
} from './sidebar.tokens';

const ASIDE_DESKTOP_CLASSES =
  'flex flex-col h-full shrink-0 bg-surface border-r border-default text-foreground overflow-hidden transition-[width] duration-200 ease-in-out motion-reduce:transition-none';
const ASIDE_MOBILE_CLASSES =
  'fixed inset-y-0 left-0 z-50 flex flex-col w-64 max-w-[85vw] bg-surface border-r border-default text-foreground overflow-hidden transition-transform duration-200 ease-in-out motion-reduce:transition-none';
const MOBILE_NAVBAR_BASE_CLASSES =
  'bg-surface border-b border-default h-14 px-3 flex items-center justify-between gap-tight';

function readMinWidthMatch(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }

  return window.matchMedia(query).matches;
}

@Component({
  selector: 'mnv-sidebar-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: MNV_SIDEBAR_FOOTER_CONTEXT, useValue: true }],
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvSidebarFooterComponent {
  private readonly sidebarState = inject(MNV_SIDEBAR_STATE, { optional: true });

  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn(
      this.sidebarState?.isFooterInNavbar()
        ? 'flex flex-row items-center gap-1 p-0 border-t-0 overflow-hidden shrink-0'
        : 'flex flex-col gap-1 px-2 py-2 border-t border-default shrink-0',
      this.class(),
    ),
  );
}

@Component({
  selector: 'mnv-sidebar',
  imports: [
    MnvIconButtonComponent,
    MnvAvatarComponent,
    MnvSidebarFocusTrapDirective,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MNV_SIDEBAR_STATE,
      useFactory: () => inject(MnvSidebarComponent).sidebarState,
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.aria-label]': 'null',
    '[attr.title]': 'null',
    '(document:keydown.escape)': 'onEscapeKey($event)',
  },
  template: `
    <ng-template #brandBlock>
      <div class="flex items-center gap-tight min-w-0">
        <mnv-avatar
          size="sm"
          [src]="avatarSrc()"
          [name]="resolvedAvatarName()"
          [alt]="resolvedAvatarAlt()"
          [icon]="avatarIcon()"
          [shape]="avatarShape()"
        />
        @if (title()) {
          <span class="font-semibold text-base text-foreground truncate">{{ title() }}</span>
        }
      </div>
    </ng-template>

    <ng-template #footerSlot>
      <ng-content select="mnv-sidebar-footer" />
    </ng-template>

    @if (isMobileLayout()) {
      <header [class]="mobileNavbarClass">
        <div class="flex items-center gap-tight min-w-0 flex-1">
          <button
            #menuButton
            type="button"
            mnvIconButton="list"
            variant="ghost"
            size="md"
            class="shrink-0"
            [attr.aria-label]="openMenuLabel()"
            [attr.aria-expanded]="mobileOpen()"
            [attr.aria-controls]="drawerId"
            (click)="openMobile()"
          ></button>
          <ng-container [ngTemplateOutlet]="brandBlock" />
        </div>
        @if (isFooterInNavbar()) {
          <div
            class="flex items-center justify-end gap-1 min-w-0 max-w-[45%] overflow-hidden shrink-0"
          >
            <ng-container [ngTemplateOutlet]="footerSlot" />
          </div>
        }
      </header>

      <div [class]="backdropClass()" aria-hidden="true" (click)="closeMobile()"></div>
    }

    <aside
      [id]="drawerId"
      [class]="asideClass()"
      [attr.role]="isMobileDrawerOpen() ? 'dialog' : null"
      [attr.aria-modal]="isMobileDrawerOpen() ? 'true' : null"
      [attr.aria-label]="isMobileDrawerOpen() ? title() || resolvedAriaLabel() : null"
      [attr.aria-hidden]="isMobileHidden() ? 'true' : null"
      [attr.inert]="isMobileHidden() ? '' : null"
      [attr.data-compact]="isCompact() ? '' : null"
      [mnvSidebarFocusTrap]="isMobileDrawerOpen()"
      [fallbackFocusTarget]="menuButton()?.nativeElement"
      [attr.data-mobile-open]="mobileOpen() ? '' : null"
      (click)="onAsideClick($event)"
    >
      <div [class]="topBarClass()">
        <div class="flex items-center gap-tight min-w-0">
          @if (isCompact() && showDesktopCollapse()) {
            <div
              class="relative group/avatar inline-flex items-center justify-center w-control-sm h-control-sm shrink-0"
            >
              <mnv-avatar
                size="sm"
                [src]="avatarSrc()"
                [name]="resolvedAvatarName()"
                [alt]="resolvedAvatarAlt()"
                [icon]="avatarIcon()"
                [shape]="avatarShape()"
                class="transition-opacity duration-150 motion-reduce:transition-none group-hover/avatar:opacity-0 group-focus-within/avatar:opacity-0"
              />
              <button
                type="button"
                mnvIconButton="caret-double-right"
                variant="ghost"
                size="sm"
                class="absolute inset-0 opacity-0 group-hover/avatar:opacity-100 group-focus-within/avatar:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 motion-reduce:transition-none"
                [attr.aria-label]="expandLabel()"
                aria-expanded="false"
                (click)="toggleCollapsed()"
              ></button>
            </div>
          } @else {
            <mnv-avatar
              size="sm"
              [src]="avatarSrc()"
              [name]="resolvedAvatarName()"
              [alt]="resolvedAvatarAlt()"
              [icon]="avatarIcon()"
              [shape]="avatarShape()"
            />
          }
          @if (!isCompact() && title()) {
            <span class="font-semibold text-base text-foreground truncate">{{ title() }}</span>
          }
        </div>
        @if (!isCompact() && showDesktopCollapse()) {
          <button
            type="button"
            mnvIconButton="caret-double-left"
            variant="ghost"
            size="sm"
            class="shrink-0"
            [attr.aria-label]="collapseLabel()"
            aria-expanded="true"
            (click)="toggleCollapsed()"
          ></button>
        }
        @if (isMobileLayout()) {
          <button
            type="button"
            mnvIconButton="x"
            variant="ghost"
            size="sm"
            class="shrink-0 ml-auto"
            [attr.aria-label]="closeMenuLabel()"
            (click)="closeMobile()"
          ></button>
        }
      </div>

      <nav
        [attr.aria-label]="resolvedAriaLabel()"
        class="flex-1 overflow-y-auto scrollbar-subtle px-2 py-2 flex flex-col gap-3"
      >
        <ng-content />
      </nav>

      @if (!isFooterInNavbar()) {
        <ng-container [ngTemplateOutlet]="footerSlot" />
      }
    </aside>
  `,
})
export class MnvSidebarComponent {
  private readonly document = inject(DOCUMENT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly sidebarMediaQuery = getMnvMinWidthQuery('md', this.document);
  private readonly desktopMediaQuery = getMnvMinWidthQuery('lg', this.document);
  private readonly isSidebarViewport = signal(readMinWidthMatch(this.sidebarMediaQuery));
  private readonly isDesktopViewport = signal(readMinWidthMatch(this.desktopMediaQuery));
  private autoCollapsedForTablet = false;

  protected readonly menuButton = viewChild<string, ElementRef<HTMLElement>>('menuButton', {
    read: ElementRef,
  });

  readonly collapsed = model(false);
  readonly mobileOpen = model(false);
  readonly collapsible = input(true, { transform: booleanAttribute });
  readonly mode = input<MnvSidebarMode>('responsive');
  readonly title = input<string>('');
  readonly avatarSrc = input<string | undefined>(undefined);
  readonly avatarName = input<string | undefined>(undefined);
  readonly avatarIcon = input<string | undefined>(undefined);
  readonly avatarShape = input<MnvAvatarShape>('rounded');
  readonly ariaLabel = input<string>('Navegação principal');
  readonly ariaLabelAttr = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly collapseLabel = input<string>('Recolher barra lateral');
  readonly expandLabel = input<string>('Expandir barra lateral');
  readonly openMenuLabel = input<string>('Abrir menu');
  readonly closeMenuLabel = input<string>('Fechar menu');
  readonly class = input<string>('');

  protected readonly drawerId = uniqueId('mnv-sidebar');
  protected readonly mobileNavbarClass = MOBILE_NAVBAR_BASE_CLASSES;
  protected readonly resolvedAriaLabel = computed(() => this.ariaLabelAttr() || this.ariaLabel());
  protected readonly resolvedAvatarName = computed(() => {
    const explicitName = this.avatarName()?.trim();
    if (explicitName) {
      return explicitName;
    }
    if (this.avatarIcon()?.trim()) {
      return '';
    }
    return this.title().trim();
  });
  protected readonly resolvedAvatarAlt = computed(
    () => this.avatarName()?.trim() || this.title().trim() || undefined,
  );

  protected readonly isTabletViewport = computed(
    () => this.isSidebarViewport() && !this.isDesktopViewport(),
  );
  protected readonly isMobileLayout = computed(
    () => this.mode() === 'mobile' || (this.mode() === 'responsive' && !this.isSidebarViewport()),
  );
  protected readonly isFooterInNavbar = computed(() => this.isMobileLayout() && !this.mobileOpen());
  protected readonly isCompact = computed(() => !this.isMobileLayout() && this.collapsed());
  protected readonly showDesktopCollapse = computed(
    () => !this.isMobileLayout() && this.collapsible(),
  );
  protected readonly isMobileDrawerOpen = computed(
    () => this.isMobileLayout() && this.mobileOpen(),
  );
  protected readonly isMobileHidden = computed(() => this.isMobileLayout() && !this.mobileOpen());

  protected readonly hostClass = computed(() =>
    cn(this.isMobileLayout() ? 'block w-full shrink-0' : 'block h-full shrink-0', this.class()),
  );

  protected readonly backdropClass = computed(() =>
    cn(
      'fixed inset-0 z-40 bg-foreground/40 transition-opacity duration-200 motion-reduce:transition-none',
      this.mobileOpen() ? 'opacity-100' : 'opacity-0 pointer-events-none',
    ),
  );

  protected readonly topBarClass = computed(() =>
    cn(
      'flex items-center border-b border-default shrink-0 h-14',
      this.isCompact() ? 'justify-center px-2' : 'justify-between gap-tight px-3',
    ),
  );

  protected readonly asideClass = computed(() => {
    if (this.isMobileLayout()) {
      return cn(
        ASIDE_MOBILE_CLASSES,
        this.mobileOpen()
          ? 'translate-x-0 shadow-lg'
          : '-translate-x-full pointer-events-none shadow-none',
      );
    }

    return cn(
      ASIDE_DESKTOP_CLASSES,
      this.isCompact() ? 'w-16' : 'w-64',
      this.isCompact() && this.showDesktopCollapse() && 'cursor-e-resize',
    );
  });

  readonly sidebarState: MnvSidebarState = {
    collapsed: this.collapsed.asReadonly(),
    mobileOpen: this.mobileOpen.asReadonly(),
    isCompact: this.isCompact,
    isFooterInNavbar: this.isFooterInNavbar,
    expand: () => this.expand(),
    toggleCollapsed: () => this.toggleCollapsed(),
    closeMobile: () => this.closeMobile(),
  };

  constructor() {
    effect(() => {
      const root = this.document?.documentElement;
      if (!root) {
        return;
      }

      if (this.isMobileLayout()) {
        root.style.setProperty('--mnv-sidebar-offset', '0px');
      } else {
        root.style.setProperty('--mnv-sidebar-offset', this.isCompact() ? '4rem' : '16rem');
      }
    });

    effect(() => {
      const mode = this.mode();
      const isTablet = this.isTabletViewport();
      const isDesktop = this.isDesktopViewport();
      const collapsible = this.collapsible();

      if (mode !== 'responsive') {
        this.autoCollapsedForTablet = false;
        return;
      }

      if (isTablet && collapsible) {
        if (!untracked(() => this.collapsed())) {
          this.autoCollapsedForTablet = true;
          this.collapsed.set(true);
        }
        return;
      }

      if (isDesktop && this.autoCollapsedForTablet) {
        this.autoCollapsedForTablet = false;
        this.collapsed.set(false);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.document?.documentElement?.style.removeProperty('--mnv-sidebar-offset');
    });

    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const sidebarMedia = window.matchMedia(this.sidebarMediaQuery);
      const desktopMedia = window.matchMedia(this.desktopMediaQuery);
      this.isSidebarViewport.set(sidebarMedia.matches);
      this.isDesktopViewport.set(desktopMedia.matches);

      const onSidebarMediaChange = (event: MediaQueryListEvent) => {
        this.isSidebarViewport.set(event.matches);
      };
      const onDesktopMediaChange = (event: MediaQueryListEvent) => {
        this.isDesktopViewport.set(event.matches);
      };

      sidebarMedia.addEventListener('change', onSidebarMediaChange);
      desktopMedia.addEventListener('change', onDesktopMediaChange);
      this.destroyRef.onDestroy(() => {
        sidebarMedia.removeEventListener('change', onSidebarMediaChange);
        desktopMedia.removeEventListener('change', onDesktopMediaChange);
      });
    }
  }

  protected onAsideClick(event: MouseEvent): void {
    if (!this.isCompact() || !this.showDesktopCollapse()) {
      return;
    }

    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('button, a, input, select, textarea, [role="button"], [role="link"]')
    ) {
      return;
    }

    this.expand();
  }

  protected expand(): void {
    this.autoCollapsedForTablet = false;
    this.collapsed.set(false);
  }

  protected toggleCollapsed(): void {
    this.autoCollapsedForTablet = false;
    this.collapsed.update((value) => !value);
  }

  protected openMobile(): void {
    this.mobileOpen.set(true);
  }

  protected closeMobile(): void {
    this.mobileOpen.set(false);
  }

  protected onEscapeKey(event: Event): void {
    if (this.isMobileLayout() && this.mobileOpen() && this.isEscapeForDrawer(event.target)) {
      this.closeMobile();
    }
  }

  private isEscapeForDrawer(target: EventTarget | null): boolean {
    if (!(target instanceof Node)) {
      return true;
    }

    return (
      target === this.document || target === this.document.body || this.hostElement.contains(target)
    );
  }
}
