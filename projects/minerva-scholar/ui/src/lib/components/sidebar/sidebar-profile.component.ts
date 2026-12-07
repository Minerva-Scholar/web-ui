import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvAvatarComponent, MnvAvatarShape, MnvAvatarSize } from '../avatar/avatar.component';
import { MnvTooltipDirective, MnvTooltipPlacement } from '../tooltip/tooltip.directive';
import { MNV_SIDEBAR_FOOTER_CONTEXT, MNV_SIDEBAR_STATE } from './sidebar.tokens';

@Component({
  selector: 'mnv-sidebar-profile',
  imports: [MnvAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [MnvTooltipDirective],
  host: {
    '[class]': 'hostClass()',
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
  `,
})
export class MnvSidebarProfileComponent {
  private readonly sidebarState = inject(MNV_SIDEBAR_STATE, { optional: true });
  private readonly tooltipDirective = inject(MnvTooltipDirective, { self: true });
  private readonly inFooter = inject(MNV_SIDEBAR_FOOTER_CONTEXT, { optional: true }) ?? false;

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
  protected readonly infoClass = computed(() =>
    this.isCompact() ? 'sr-only' : 'min-w-0 flex-1 flex flex-col',
  );
  protected readonly hostTitle = computed(() => {
    if (!this.isCompact()) {
      return null;
    }

    const parts = [this.name().trim(), this.resolvedSubtitle(), this.resolvedMeta()].filter(
      (part): part is string => Boolean(part),
    );
    return parts.length > 0 ? parts.join(' — ') : null;
  });
  protected readonly tooltipPlacement = computed<MnvTooltipPlacement>(() =>
    this.isNavbarCompact() ? 'bottom' : 'right',
  );
  protected readonly hostClass = computed(() => {
    if (this.isNavbarCompact()) {
      return cn('inline-flex items-center justify-center shrink-0', this.class());
    }

    if (this.isCompact()) {
      return cn('flex items-center justify-center w-full py-1', this.class());
    }

    return cn(
      'flex items-center gap-tight w-full min-w-0 px-2 py-1.5 overflow-hidden',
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
