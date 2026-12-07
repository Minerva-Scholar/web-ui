import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';
import { MnvTooltipDirective } from '../tooltip/tooltip.directive';
import { MNV_SIDEBAR_STATE } from './sidebar.tokens';

@Component({
  selector: 'mnv-sidebar-control',
  imports: [MnvIconButtonComponent, MnvTooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `
    <div [class]="contentClass()">
      <ng-content />
    </div>
    @if (isCompact()) {
      @if (resolvedIcon(); as iconName) {
        <button
          type="button"
          [mnvIconButton]="iconName"
          variant="ghost"
          size="md"
          [attr.aria-label]="label()"
          [mnvTooltip]="label()"
          mnvTooltipPlacement="right"
          (click)="expandSidebar()"
        ></button>
      }
    }
  `,
})
export class MnvSidebarControlComponent {
  private readonly sidebarState = inject(MNV_SIDEBAR_STATE, { optional: true });

  readonly icon = input<string | undefined>(undefined);
  readonly label = input<string>('Expandir barra lateral');
  readonly class = input<string>('');

  protected readonly isCompact = computed(() => this.sidebarState?.isCompact() ?? false);
  protected readonly resolvedIcon = computed(() => this.icon()?.trim() || undefined);
  protected readonly contentClass = computed(() => (this.isCompact() ? 'hidden' : 'w-full'));
  protected readonly hostClass = computed(() => {
    if (this.isCompact() && !this.resolvedIcon()) {
      return cn('hidden', this.class());
    }

    return cn(
      'flex items-center w-full',
      this.isCompact() ? 'justify-center' : 'justify-start',
      this.class(),
    );
  });

  protected expandSidebar(): void {
    this.sidebarState?.expand();
  }
}
