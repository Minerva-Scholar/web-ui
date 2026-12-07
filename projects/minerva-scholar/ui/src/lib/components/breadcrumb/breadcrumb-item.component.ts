import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';
import { MNV_BREADCRUMB_STATE, MnvBreadcrumbSeparator } from './breadcrumb.tokens';

const HOST_BASE_CLASSES = 'group/crumb inline-flex items-center gap-1.5 min-w-0';
const SEPARATOR_BASE_CLASSES =
  'group-first/crumb:hidden inline-flex items-center text-muted select-none shrink-0';
const CONTENT_BASE_CLASSES =
  'inline-flex items-center gap-1 min-w-0 [&_a]:transition-colors [&_a]:focus-visible:focus-ring [&_a]:rounded-default';
const CONTENT_LINK_CLASSES = 'text-muted [&_a]:text-muted [&_a]:hover:text-foreground';
const CONTENT_CURRENT_CLASSES = 'font-medium text-foreground [&_a]:text-foreground';
const TEXT_TRUNCATE_CLASSES = 'max-w-44 sm:max-w-none truncate p-1 -m-1';

@Component({
  selector: 'mnv-breadcrumb-item',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    role: 'listitem',
  },
  template: `
    <span class="${SEPARATOR_BASE_CLASSES}" aria-hidden="true">
      @if (separator() === 'slash') {
        /
      } @else {
        <mnv-icon name="caret-right" size="sm" />
      }
    </span>
    <span [attr.aria-current]="current() ? 'page' : null" [class]="contentClass()">
      @if (resolvedIcon(); as iconName) {
        <mnv-icon [name]="iconName" size="sm" class="shrink-0" />
      }
      <span class="${TEXT_TRUNCATE_CLASSES}">
        <ng-content />
      </span>
    </span>
  `,
})
export class MnvBreadcrumbItemComponent {
  private readonly breadcrumbState = inject(MNV_BREADCRUMB_STATE, { optional: true });

  readonly current = input(false, { transform: booleanAttribute });
  readonly icon = input<string | undefined>(undefined);
  readonly class = input<string>('');

  protected readonly separator = computed<MnvBreadcrumbSeparator>(
    () => this.breadcrumbState?.separator() ?? 'chevron',
  );
  protected readonly resolvedIcon = computed(() => this.icon()?.trim() || undefined);
  protected readonly hostClass = computed(() => cn(HOST_BASE_CLASSES, this.class()));
  protected readonly contentClass = computed(() =>
    cn(
      CONTENT_BASE_CLASSES,
      this.current() ? CONTENT_CURRENT_CLASSES : CONTENT_LINK_CLASSES,
    ),
  );
}
