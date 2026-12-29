import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';
import { MNV_SIDEBAR_STATE } from './sidebar.tokens';

const GROUP_BUTTON_CLASSES =
  'flex items-center justify-between w-full px-2.5 py-1.5 rounded-default text-xs font-semibold uppercase tracking-wider text-muted hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer focus-visible:focus-ring';
const GROUP_LABEL_CLASSES =
  'px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted truncate';
const GROUP_DIVIDER_CLASSES = 'border-t border-default mx-2 my-1';

@Component({
  selector: 'mnv-sidebar-group',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    role: 'group',
    '[attr.aria-label]': 'label() || null',
  },
  template: `
    @if (isCompact()) {
      @if (hasLabel()) {
        <div [class]="dividerClass" aria-hidden="true"></div>
      }
    } @else if (collapsible()) {
      <button
        type="button"
        [class]="buttonClass"
        [attr.aria-expanded]="expanded()"
        [attr.aria-controls]="contentId"
        (click)="toggle()"
      >
        <span class="truncate">{{ label() }}</span>
        <mnv-icon name="caret-down" size="sm" [class]="caretClass()" />
      </button>
    } @else if (hasLabel()) {
      <div [class]="labelClass">{{ label() }}</div>
    }

    <div [id]="contentId" [class]="contentClass()" [attr.hidden]="!isItemsVisible() ? '' : null">
      <ng-content />
    </div>
  `,
})
export class MnvSidebarGroupComponent {
  private readonly sidebarState = inject(MNV_SIDEBAR_STATE, { optional: true });

  readonly label = input<string>('');
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly expanded = model(true);
  readonly class = input<string>('');

  protected readonly contentId = uniqueId('mnv-sidebar-group');
  protected readonly buttonClass = GROUP_BUTTON_CLASSES;
  protected readonly labelClass = GROUP_LABEL_CLASSES;
  protected readonly dividerClass = GROUP_DIVIDER_CLASSES;

  protected readonly isCompact = computed(() => this.sidebarState?.isCompact() ?? false);
  protected readonly hasLabel = computed(() => this.label().trim().length > 0);
  protected readonly isItemsVisible = computed(
    () => this.isCompact() || !this.collapsible() || this.expanded(),
  );

  protected readonly hostClass = computed(() => cn('flex flex-col gap-0.5', this.class()));
  protected readonly caretClass = computed(() =>
    cn(
      'transition-transform duration-150 motion-reduce:transition-none',
      !this.expanded() && '-rotate-90',
    ),
  );
  protected readonly contentClass = computed(() =>
    this.isItemsVisible() ? 'flex flex-col gap-0.5' : 'hidden',
  );

  protected toggle(): void {
    this.expanded.update((value) => !value);
  }
}
