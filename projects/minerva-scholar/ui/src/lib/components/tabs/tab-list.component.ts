import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import {
  MNV_TAB_LIST_STATE,
  MNV_TABS_STATE,
  MnvTabListState,
  MnvTabsSize,
  MnvTabsVariant,
} from './tabs.tokens';

const TAB_LIST_VARIANT_CLASSES: Record<MnvTabsVariant, string> = {
  underline:
    'flex items-center gap-1 overflow-x-auto overflow-y-hidden scrollbar-subtle shadow-[inset_0_-1px_0_0_var(--mnv-border)]',
  pills:
    'inline-flex items-center gap-1 p-1 rounded-default bg-surface-muted overflow-x-auto overflow-y-hidden scrollbar-subtle',
};

@Component({
  selector: 'mnv-tab-list, nav[mnvTabList]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MNV_TAB_LIST_STATE,
      useFactory: () => inject(MnvTabListComponent).tabListState,
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'isInsideTabs ? "tablist" : null',
    '[attr.aria-orientation]': 'isInsideTabs ? "horizontal" : null',
    '[attr.aria-label]': 'resolvedAriaLabel()',
  },
  template: `<ng-content />`,
})
export class MnvTabListComponent {
  private readonly tabsState = inject(MNV_TABS_STATE, { optional: true });

  readonly variant = input<MnvTabsVariant | undefined>(undefined);
  readonly size = input<MnvTabsSize | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly class = input<string>('');

  protected readonly isInsideTabs = Boolean(this.tabsState);
  protected readonly resolvedVariant = computed<MnvTabsVariant>(
    () => this.tabsState?.variant() ?? this.variant() ?? 'underline',
  );
  protected readonly resolvedSize = computed<MnvTabsSize>(
    () => this.tabsState?.size() ?? this.size() ?? 'md',
  );
  protected readonly resolvedAriaLabel = computed(() => this.ariaLabel()?.trim() || null);

  protected readonly hostClass = computed(() =>
    cn(TAB_LIST_VARIANT_CLASSES[this.resolvedVariant()], this.class()),
  );

  readonly tabListState: MnvTabListState = {
    variant: this.resolvedVariant,
    size: this.resolvedSize,
  };
}
