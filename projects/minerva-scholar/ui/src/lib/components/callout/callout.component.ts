import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';

export type MnvCalloutVariant =
  'neutral' | 'primary' | 'accent' | 'info' | 'success' | 'warning' | 'destructive';

interface CalloutVariantStyle {
  readonly defaultIcon: string | undefined;
  readonly iconClass: string;
  readonly borderClass: string;
}

const CALLOUT_BASE_CLASSES =
  'flex items-start gap-tight p-default rounded-default border border-default border-l-4 bg-surface text-sm text-foreground';

const CALLOUT_VARIANT_STYLES: Record<MnvCalloutVariant, CalloutVariantStyle> = {
  neutral: { defaultIcon: undefined, iconClass: 'text-muted', borderClass: 'border-l-hover' },
  primary: { defaultIcon: undefined, iconClass: 'text-primary', borderClass: 'border-l-primary' },
  accent: { defaultIcon: undefined, iconClass: 'text-accent', borderClass: 'border-l-accent' },
  info: { defaultIcon: 'info', iconClass: 'text-info', borderClass: 'border-l-info' },
  success: {
    defaultIcon: 'check-circle',
    iconClass: 'text-success',
    borderClass: 'border-l-success',
  },
  warning: { defaultIcon: 'warning', iconClass: 'text-warning', borderClass: 'border-l-warning' },
  destructive: {
    defaultIcon: 'x-circle',
    iconClass: 'text-destructive',
    borderClass: 'border-l-destructive',
  },
};

@Component({
  selector: 'mnv-callout',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'note',
    '[class]': 'hostClass()',
    '[attr.data-variant]': 'variant()',
    '[attr.title]': 'null',
  },
  template: `
    @if (resolvedIcon(); as iconName) {
      <mnv-icon [name]="iconName" weight="fill" size="md" [class]="iconClass()" />
    }
    <div class="min-w-0 flex-1 space-y-1">
      @if (title()) {
        <p class="font-semibold text-foreground">{{ title() }}</p>
      }
      <div class="break-words"><ng-content /></div>
    </div>
  `,
})
export class MnvCalloutComponent {
  readonly variant = input<MnvCalloutVariant>('neutral');
  readonly title = input<string>('');
  readonly icon = input<string | undefined>(undefined);
  readonly class = input<string>('');

  private readonly variantStyle = computed(() => CALLOUT_VARIANT_STYLES[this.variant()]);

  protected readonly resolvedIcon = computed(
    () => this.icon()?.trim() || this.variantStyle().defaultIcon,
  );

  protected readonly iconClass = computed(() => this.variantStyle().iconClass);

  protected readonly hostClass = computed(() =>
    cn(CALLOUT_BASE_CLASSES, this.variantStyle().borderClass, this.class()),
  );
}
