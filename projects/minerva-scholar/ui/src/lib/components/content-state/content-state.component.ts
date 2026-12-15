import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvButtonComponent, MnvButtonVariant } from '../button/button.component';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvContentStateKind } from './content-state.types';

interface ContentStateKindStyle {
  readonly title: string;
  readonly icon: string;
  readonly iconClasses: string;
  readonly actionVariant: MnvButtonVariant;
}

const CONTENT_STATE_KIND_STYLES: Record<MnvContentStateKind, ContentStateKindStyle> = {
  empty: {
    title: 'Nenhum registro encontrado',
    icon: 'tray',
    iconClasses: 'bg-surface-muted text-muted',
    actionVariant: 'primary',
  },
  error: {
    title: 'Não foi possível carregar os dados',
    icon: 'warning-circle',
    iconClasses: 'bg-destructive-soft text-destructive-soft-fg',
    actionVariant: 'secondary',
  },
};

const HOST_BASE_CLASSES =
  'flex flex-col items-center justify-center gap-tight px-4 py-10 text-center font-sans';
const ICON_BASE_CLASSES = 'flex items-center justify-center rounded-default p-2.5';

@Component({
  selector: 'mnv-content-state',
  imports: [MnvButtonComponent, MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'role()',
    '[attr.data-kind]': 'kind()',
    '[attr.title]': 'null',
  },
  template: `
    <div [class]="iconClass()">
      <mnv-icon [name]="resolvedIcon()" size="xl" />
    </div>
    <p class="text-sm font-medium text-foreground">{{ resolvedTitle() }}</p>
    @if (description()) {
      <p class="max-w-md text-sm text-muted">{{ description() }}</p>
    }
    <div class="mt-1 flex flex-wrap items-center justify-center gap-tight empty:hidden">
      @if (resolvedActionLabel(); as label) {
        <button
          mnvButton
          size="sm"
          [variant]="actionVariant()"
          [leadingIcon]="resolvedActionIcon()"
          [loading]="actionLoading()"
          (click)="action.emit()"
        >
          {{ label }}
        </button>
      }
      <ng-content />
    </div>
  `,
})
export class MnvContentStateComponent {
  readonly kind = input<MnvContentStateKind>('empty');
  readonly title = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly icon = input<string | undefined>(undefined);
  readonly actionLabel = input<string | undefined>(undefined);
  readonly actionIcon = input<string | undefined>(undefined);
  readonly actionLoading = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');

  readonly action = output<void>();

  protected readonly role = computed(() => (this.kind() === 'error' ? 'alert' : null));

  protected readonly resolvedTitle = computed(
    () => this.title()?.trim() || CONTENT_STATE_KIND_STYLES[this.kind()].title,
  );

  protected readonly resolvedIcon = computed(
    () => this.icon()?.trim() || CONTENT_STATE_KIND_STYLES[this.kind()].icon,
  );

  protected readonly resolvedActionLabel = computed(() => this.actionLabel()?.trim() ?? '');

  protected readonly resolvedActionIcon = computed(() => this.actionIcon()?.trim() || undefined);

  protected readonly actionVariant = computed(
    () => CONTENT_STATE_KIND_STYLES[this.kind()].actionVariant,
  );

  protected readonly iconClass = computed(() =>
    cn(ICON_BASE_CLASSES, CONTENT_STATE_KIND_STYLES[this.kind()].iconClasses),
  );

  protected readonly hostClass = computed(() => cn(HOST_BASE_CLASSES, this.class()));
}
