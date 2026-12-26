import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvAvatarComponent, MnvAvatarShape, MnvAvatarSize } from '../avatar/avatar.component';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvMenuTriggerDirective } from '../menu/menu-trigger.directive';
import { MNV_MENU_ITEM_SELECTED } from '../menu/menu.tokens';
import { MnvTooltipDirective, MnvTooltipPlacement } from '../tooltip/tooltip.directive';
import { MNV_SIDEBAR_FOOTER_CONTEXT, MNV_SIDEBAR_STATE } from './sidebar.tokens';

const INTERACTIVE_CLASSES =
  'rounded-default text-left cursor-pointer transition-colors hover:bg-surface-hover data-[open]:bg-surface-hover focus-visible:focus-ring';

@Component({
  selector: 'mnv-sidebar-profile, button[mnvSidebarProfile]',
  imports: [MnvAvatarComponent, MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [MnvTooltipDirective],
  providers: [
    {
      provide: MNV_MENU_ITEM_SELECTED,
      useFactory: () => {
        const sidebarState = inject(MNV_SIDEBAR_STATE, { optional: true });
        return () => sidebarState?.closeMobile();
      },
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.type]': 'isButton ? "button" : null',
  },
  template: `
    <mnv-avatar
      [src]="src()"
      [name]="name()"
      [size]="isCompact() ? 'sm' : size()"
      [shape]="shape()"
    />
    <div [class]="infoClass()">
      <span class="text-sm font-medium text-foreground truncate leading-tight">
        {{ name() }}
      </span>
      @if (resolvedSubtitle(); as subtitleText) {
        <span class="font-mono text-xs text-muted truncate leading-tight">
          {{ subtitleText }}
        </span>
      }
      @if (resolvedMeta(); as metaText) {
        <span class="font-mono text-xs text-muted truncate leading-tight">
          {{ metaText }}
        </span>
      }
    </div>
    @if (showMenuIndicator()) {
      <mnv-icon name="caret-right" size="sm" class="shrink-0 text-muted" />
    }
  `,
})
export class MnvSidebarProfileComponent {
  private readonly sidebarState = inject(MNV_SIDEBAR_STATE, { optional: true });
  private readonly tooltipDirective = inject(MnvTooltipDirective, { self: true });
  private readonly inFooter = inject(MNV_SIDEBAR_FOOTER_CONTEXT, { optional: true }) ?? false;
  private readonly menuTrigger = inject(MnvMenuTriggerDirective, { self: true, optional: true });

  protected readonly isButton =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';

  readonly name = input.required<string>();
  readonly src = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly meta = input<string | undefined>(undefined);
  readonly size = input<MnvAvatarSize>('md');
  readonly shape = input<MnvAvatarShape>('circle');
  readonly class = input<string>('');

  protected readonly resolvedSubtitle = computed(() => this.subtitle()?.trim() || undefined);
  protected readonly resolvedMeta = computed(() => this.meta()?.trim() || undefined);
  protected readonly isNavbarCompact = computed(() =>
    Boolean(this.inFooter && this.sidebarState?.isFooterInNavbar()),
  );
  protected readonly isCompact = computed(() =>
    Boolean(this.sidebarState?.isCompact() || this.isNavbarCompact()),
  );
  protected readonly showMenuIndicator = computed(
    () => this.menuTrigger !== null && !this.isCompact(),
  );
  protected readonly infoClass = computed(() =>
    this.isCompact() ? 'sr-only' : 'min-w-0 flex-1 flex flex-col',
  );
  protected readonly hostTitle = computed(() => {
    if (!this.isCompact() || this.menuTrigger?.open()) {
      return null;
    }

    const subtitle = this.resolvedSubtitle();
    const meta = this.resolvedMeta();
    const parts = [this.name().trim(), subtitle && `<${subtitle}>`, meta && `[${meta}]`];
    return parts.filter(Boolean).join(' ') || null;
  });
  protected readonly tooltipPlacement = computed<MnvTooltipPlacement>(() =>
    this.isNavbarCompact() ? 'bottom' : 'right',
  );
  protected readonly hostClass = computed(() => {
    const interactiveClasses = this.isButton && INTERACTIVE_CLASSES;

    if (this.isNavbarCompact()) {
      return cn(
        'inline-flex items-center justify-center shrink-0',
        interactiveClasses,
        this.isButton && 'p-1',
        this.class(),
      );
    }

    if (this.isCompact()) {
      return cn('flex items-center justify-center w-full py-1', interactiveClasses, this.class());
    }

    return cn(
      'flex items-center gap-tight w-full min-w-0 px-2 py-1.5 overflow-hidden',
      interactiveClasses,
      this.class(),
    );
  });

  constructor() {
    this.tooltipDirective.setHostTooltip({
      content: this.hostTitle,
      placement: this.tooltipPlacement,
    });
  }
}
