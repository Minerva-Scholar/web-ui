import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvContentStateKind } from './content-state.types';

interface ContentStateKindStyle {
  readonly title: string;
  readonly icon: string;
  readonly iconClasses: string;
}

const CONTENT_STATE_KIND_STYLES: Record<MnvContentStateKind, ContentStateKindStyle> = {
  empty: {
    title: 'Nenhum registro encontrado',
    icon: 'tray',
    iconClasses: 'bg-surface-muted text-muted',
  },
  error: {
    title: 'Não foi possível carregar os dados',
    icon: 'warning-circle',
    iconClasses: 'bg-destructive-soft text-destructive-soft-fg',
  },
};

const HOST_BASE_CLASSES =
  'flex flex-col items-center justify-center gap-tight px-4 py-10 text-center font-sans';
const ICON_BASE_CLASSES = 'flex items-center justify-center rounded-default p-2.5';

@Component({
  selector: 'mnv-content-state',
  imports: [MnvIconComponent],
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
      <ng-content />
    </div>
  `,
})
export class MnvContentStateComponent {
  readonly kind = input<MnvContentStateKind>('empty');
  readonly title = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly icon = input<string | undefined>(undefined);
  readonly class = input<string>('');

  protected readonly role = computed(() => (this.kind() === 'error' ? 'alert' : null));

  protected readonly resolvedTitle = computed(
    () => this.title()?.trim() || CONTENT_STATE_KIND_STYLES[this.kind()].title,
  );

  protected readonly resolvedIcon = computed(
    () => this.icon()?.trim() || CONTENT_STATE_KIND_STYLES[this.kind()].icon,
  );

  protected readonly iconClass = computed(() =>
    cn(ICON_BASE_CLASSES, CONTENT_STATE_KIND_STYLES[this.kind()].iconClasses),
  );

  protected readonly hostClass = computed(() => cn(HOST_BASE_CLASSES, this.class()));
}
