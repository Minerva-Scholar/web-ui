import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { cn } from '../../utils/cn';
import { createHoverPause } from '../../utils/hover-pause';
import { MnvIconButtonComponent } from '../button/button.component';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvTooltipDirective } from '../tooltip/tooltip.directive';
import {
  MNV_SNACKBAR_BRIDGE,
  MnvSnackbarPosition,
  MnvSnackbarRecord,
  MnvSnackbarVariant,
} from './snackbar.tokens';

interface SnackbarVariantStyle {
  readonly icon: string | null;
  readonly iconClass: string;
  readonly borderClass: string;
}

const SNACKBAR_BASE_CLASSES =
  'flex items-center gap-tight px-4 py-3 rounded-lg bg-surface text-foreground border border-default shadow-md text-sm font-sans';

const SNACKBAR_VARIANT_STYLES: Record<MnvSnackbarVariant, SnackbarVariantStyle> = {
  default: {
    icon: null,
    iconClass: '',
    borderClass: '',
  },
  info: {
    icon: 'info',
    iconClass: 'text-info shrink-0',
    borderClass: 'border-l-4 border-l-info',
  },
  success: {
    icon: 'check-circle',
    iconClass: 'text-success shrink-0',
    borderClass: 'border-l-4 border-l-success',
  },
  warning: {
    icon: 'warning',
    iconClass: 'text-warning shrink-0',
    borderClass: 'border-l-4 border-l-warning',
  },
  destructive: {
    icon: 'x-circle',
    iconClass: 'text-destructive shrink-0',
    borderClass: 'border-l-4 border-l-destructive',
  },
};

const SNACKBAR_POSITION_CLASSES: Record<MnvSnackbarPosition, string> = {
  'bottom-left':
    'fixed bottom-4 z-60 transition-[left] duration-200 motion-reduce:transition-none max-w-[min(28rem,calc(100vw-var(--mnv-sidebar-offset,0px)-2rem))]',
  'bottom-center':
    'fixed bottom-4 left-1/2 -translate-x-1/2 z-60 max-w-[min(28rem,calc(100vw-2rem))]',
  'bottom-right': 'fixed bottom-4 right-4 z-60 max-w-[min(28rem,calc(100vw-2rem))]',
};

const CLOSE_BUTTON_CLASSES = 'shrink-0 opacity-100';

const BOTTOM_LEFT_OFFSET = 'calc(var(--mnv-sidebar-offset, 0px) + 1rem)';

@Component({
  selector: 'mnv-snackbar-container',
  imports: [MnvIconComponent, MnvIconButtonComponent, MnvTooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-ngp-modal-exempt': '',
    'data-ngp-toast-container': '',
  },
  template: `
    @if (current(); as snackbar) {
      <div
        [attr.data-snackbar-id]="snackbar.id"
        [attr.data-snackbar-variant]="snackbar.variant"
        [attr.role]="snackbar.variant === 'destructive' ? 'alert' : 'status'"
        [attr.aria-live]="snackbar.variant === 'destructive' ? 'assertive' : 'polite'"
        aria-atomic="true"
        [class]="snackbarClass(snackbar)"
        [style.left]="snackbar.position === 'bottom-left' ? bottomLeftOffset : null"
        (mouseenter)="hoverPause.enter(snackbar.id)"
        (mouseleave)="hoverPause.leave()"
      >
        @if (variantIcon(snackbar.variant); as iconName) {
          <mnv-icon
            [name]="iconName"
            weight="fill"
            size="md"
            [class]="variantIconClass(snackbar.variant)"
          />
        }
        <span class="min-w-0 flex-1 break-words">{{ snackbar.message }}</span>
        @if (queuedCount() > 0) {
          <span
            class="font-mono text-xs font-medium px-1.5 py-0.5 rounded-default bg-surface-muted text-muted border border-default shrink-0"
            [mnvTooltip]="queueLabel(queuedCount())"
            [attr.aria-label]="queueLabel(queuedCount())"
            >+{{ queuedCount() }}</span
          >
        }
        @if (snackbar.actionLabel) {
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2 py-1 rounded-default text-sm font-semibold text-primary-soft-fg hover:bg-surface-hover focus-visible:focus-ring cursor-pointer shrink-0 transition-colors"
            [attr.aria-label]="snackbar.actionAriaLabel || null"
            (click)="bridge.triggerAction()"
          >
            @if (snackbar.actionIcon) {
              <mnv-icon [name]="snackbar.actionIcon" size="sm" />
            }
            <span>{{ snackbar.actionLabel }}</span>
          </button>
        } @else if (snackbar.actionIcon; as icon) {
          <button
            type="button"
            [mnvIconButton]="icon"
            variant="ghost"
            size="sm"
            [attr.aria-label]="snackbar.actionAriaLabel || 'Executar ação'"
            (click)="bridge.triggerAction()"
          ></button>
        }
        <button
          type="button"
          mnvIconButton="x"
          variant="ghost"
          size="sm"
          aria-label="Fechar aviso"
          [class]="closeButtonClasses"
          (click)="bridge.dismiss()"
        ></button>
      </div>
    }
  `,
})
export class MnvSnackbarContainerComponent {
  protected readonly bridge = inject(MNV_SNACKBAR_BRIDGE);

  protected readonly current = this.bridge.current;
  protected readonly queuedCount = this.bridge.queuedCount;
  protected readonly bottomLeftOffset = BOTTOM_LEFT_OFFSET;
  protected readonly closeButtonClasses = CLOSE_BUTTON_CLASSES;

  protected readonly hoverPause = createHoverPause({
    visibleIds: computed(() => {
      const snackbar = this.current();
      return snackbar ? [snackbar.id] : [];
    }),
    idAttribute: 'data-snackbar-id',
    pause: () => this.bridge.pause(),
    resume: () => this.bridge.resume(),
  });

  protected snackbarClass(snackbar: MnvSnackbarRecord): string {
    return cn(
      SNACKBAR_BASE_CLASSES,
      SNACKBAR_VARIANT_STYLES[snackbar.variant].borderClass,
      SNACKBAR_POSITION_CLASSES[snackbar.position],
    );
  }

  protected variantIcon(variant: MnvSnackbarVariant): string | null {
    return SNACKBAR_VARIANT_STYLES[variant].icon;
  }

  protected variantIconClass(variant: MnvSnackbarVariant): string {
    return SNACKBAR_VARIANT_STYLES[variant].iconClass;
  }

  protected queueLabel(count: number): string {
    return `${count} na fila`;
  }
}
