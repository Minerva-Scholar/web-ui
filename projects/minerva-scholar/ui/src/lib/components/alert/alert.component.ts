import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';
import { MnvIconComponent } from '../icon/icon.component';

export type MnvAlertVariant = 'info' | 'success' | 'warning' | 'destructive';

type AlertRole = 'alert' | 'status';

interface AlertVariantStyle {
  readonly icon: string;
  readonly role: AlertRole;
  readonly classes: string;
}

const ALERT_BASE_CLASSES =
  'flex items-start gap-tight p-default rounded-default border font-sans text-sm';

const ALERT_VARIANT_STYLES: Record<MnvAlertVariant, AlertVariantStyle> = {
  info: {
    icon: 'info',
    role: 'status',
    classes: 'bg-info-soft text-info-soft-fg border-info/40',
  },
  success: {
    icon: 'check-circle',
    role: 'status',
    classes: 'bg-success-soft text-success-soft-fg border-success/40',
  },
  warning: {
    icon: 'warning',
    role: 'alert',
    classes: 'bg-warning-soft text-warning-soft-fg border-warning/40',
  },
  destructive: {
    icon: 'x-circle',
    role: 'alert',
    classes: 'bg-destructive-soft text-destructive-soft-fg border-destructive/40',
  },
};

@Component({
  selector: 'mnv-alert',
  imports: [MnvIconComponent, MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'role()',
    '[attr.data-variant]': 'variant()',
    '[attr.title]': 'null',
  },
  template: `
    <mnv-icon [name]="resolvedIcon()" weight="fill" size="md" />
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      @if (title()) {
        <p class="font-semibold break-words">{{ title() }}</p>
      }
      <div class="break-words empty:hidden"><ng-content /></div>
      <div class="mt-1 flex flex-wrap items-center gap-tight empty:hidden">
        <ng-content select="[mnvAlertActions]" />
      </div>
    </div>
    @if (dismissible()) {
      <button
        type="button"
        mnvIconButton="x"
        variant="ghost"
        size="sm"
        class="-my-2 -mr-2 shrink-0 text-current"
        aria-label="Fechar alerta"
        (click)="dismissed.emit()"
      ></button>
    }
  `,
})
export class MnvAlertComponent {
  readonly variant = input<MnvAlertVariant>('info');
  readonly title = input<string>('');
  readonly icon = input<string | undefined>(undefined);
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');

  readonly dismissed = output<void>();

  protected readonly role = computed(() => ALERT_VARIANT_STYLES[this.variant()].role);

  protected readonly resolvedIcon = computed(
    () => this.icon()?.trim() || ALERT_VARIANT_STYLES[this.variant()].icon,
  );

  protected readonly hostClass = computed(() =>
    cn(ALERT_BASE_CLASSES, ALERT_VARIANT_STYLES[this.variant()].classes, this.class()),
  );
}
