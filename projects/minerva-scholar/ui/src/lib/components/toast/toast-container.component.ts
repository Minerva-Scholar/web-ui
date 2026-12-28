import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { cn } from '../../utils/cn';
import { createHoverPause } from '../../utils/hover-pause';
import { MnvIconButtonComponent } from '../button/button.component';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvToastService } from './toast.service';
import { MnvToastPosition, MnvToastRecord, MnvToastVariant } from './toast.tokens';

interface ToastVariantStyle {
  readonly icon: string;
  readonly iconClass: string;
  readonly borderClass: string;
}

interface ToastPositionGroup {
  readonly position: MnvToastPosition;
  readonly toasts: readonly MnvToastRecord[];
}

const TOAST_POSITIONS: readonly MnvToastPosition[] = ['top-left', 'top-center', 'top-right'];

const CONTAINER_BASE_CLASSES =
  'fixed top-4 z-60 flex flex-col gap-tight w-[calc(100vw-2rem)] max-w-sm pointer-events-none';

const CONTAINER_POSITION_CLASSES: Record<MnvToastPosition, string> = {
  'top-left': 'left-4',
  'top-center': 'left-1/2 -translate-x-1/2',
  'top-right': 'right-4',
};

const TOAST_CARD_BASE_CLASSES =
  'pointer-events-auto group relative flex items-start gap-tight p-3.5 rounded-lg border border-default shadow-md bg-surface text-foreground border-l-4';

const TOAST_VARIANT_STYLES: Record<MnvToastVariant, ToastVariantStyle> = {
  info: {
    icon: 'info',
    iconClass: 'text-info mt-0.5',
    borderClass: 'border-l-info',
  },
  success: {
    icon: 'check-circle',
    iconClass: 'text-success mt-0.5',
    borderClass: 'border-l-success',
  },
  warning: {
    icon: 'warning',
    iconClass: 'text-warning mt-0.5',
    borderClass: 'border-l-warning',
  },
  destructive: {
    icon: 'x-circle',
    iconClass: 'text-destructive mt-0.5',
    borderClass: 'border-l-destructive',
  },
};

const CLOSE_BUTTON_PERSISTENT_CLASSES = 'shrink-0 opacity-100';
const CLOSE_BUTTON_TIMED_CLASSES =
  'shrink-0 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-opacity duration-150 motion-reduce:transition-none';

@Component({
  selector: 'mnv-toast-container',
  imports: [MnvIconComponent, MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-ngp-modal-exempt': '',
    'data-ngp-toast-container': '',
  },
  template: `
    @for (group of positionGroups(); track group.position) {
      @if (group.toasts.length > 0) {
        <div [class]="containerClass(group.position)" [attr.data-toast-position]="group.position">
          @for (toast of group.toasts; track toast.id) {
            <div
              [class]="cardClass(toast)"
              [attr.data-toast-id]="toast.id"
              [attr.data-toast-variant]="toast.variant"
              [attr.role]="toast.variant === 'destructive' ? 'alert' : 'status'"
              [attr.aria-live]="toast.variant === 'destructive' ? 'assertive' : 'polite'"
              aria-atomic="true"
              (mouseenter)="hoverPause.enter(toast.id)"
              (mouseleave)="hoverPause.leave()"
            >
              <mnv-icon
                [name]="variantIcon(toast.variant)"
                weight="fill"
                size="md"
                [class]="variantIconClass(toast.variant)"
              />
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-foreground break-words">{{ toast.title }}</p>
                @if (toast.description) {
                  <p class="mt-0.5 text-sm text-muted break-words">{{ toast.description }}</p>
                }
              </div>
              <button
                type="button"
                mnvIconButton="x"
                variant="ghost"
                size="sm"
                aria-label="Fechar notificação"
                [class]="closeButtonClass(toast)"
                (click)="toastService.dismiss(toast.id)"
              ></button>
            </div>
          }
        </div>
      }
    }
  `,
})
export class MnvToastContainerComponent {
  protected readonly toastService = inject(MnvToastService);

  protected readonly positionGroups = computed<readonly ToastPositionGroup[]>(() => {
    const allToasts = this.toastService.toasts();
    return TOAST_POSITIONS.map((position) => ({
      position,
      toasts: allToasts.filter((toast) => toast.position === position),
    }));
  });

  protected readonly hoverPause = createHoverPause({
    visibleIds: computed(() => this.toastService.toasts().map((toast) => toast.id)),
    idAttribute: 'data-toast-id',
    pause: () => this.toastService.pauseAll(),
    resume: () => this.toastService.resumeAll(),
  });

  protected containerClass(position: MnvToastPosition): string {
    return cn(CONTAINER_BASE_CLASSES, CONTAINER_POSITION_CLASSES[position]);
  }

  protected cardClass(toast: MnvToastRecord): string {
    return cn(TOAST_CARD_BASE_CLASSES, TOAST_VARIANT_STYLES[toast.variant].borderClass);
  }

  protected variantIcon(variant: MnvToastVariant): string {
    return TOAST_VARIANT_STYLES[variant].icon;
  }

  protected variantIconClass(variant: MnvToastVariant): string {
    return TOAST_VARIANT_STYLES[variant].iconClass;
  }

  protected closeButtonClass(toast: MnvToastRecord): string {
    return toast.duration === null ? CLOSE_BUTTON_PERSISTENT_CLASSES : CLOSE_BUTTON_TIMED_CLASSES;
  }
}
