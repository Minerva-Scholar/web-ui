import { computed, Directive, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MNV_TABS_STATE } from './tabs.tokens';

@Directive({
  selector: '[mnvTabPanel]',
  host: {
    role: 'tabpanel',
    '[attr.id]': 'panelId()',
    '[attr.aria-labelledby]': 'tabId()',
    '[hidden]': '!isActive()',
    '[attr.tabindex]': 'isActive() ? 0 : null',
    '[attr.data-active]': 'isActive() ? "" : null',
    '[class]': 'hostClass()',
  },
})
export class MnvTabPanelDirective {
  private readonly tabsState = inject(MNV_TABS_STATE);

  readonly value = input.required<string>({ alias: 'mnvTabPanel' });
  readonly class = input<string>('');

  protected readonly panelId = computed(() => this.tabsState.getPanelId(this.value()));
  protected readonly tabId = computed(() => this.tabsState.getTabId(this.value()));
  protected readonly isActive = computed(() => this.tabsState.activeValue() === this.value());

  protected readonly hostClass = computed(() =>
    cn('focus-visible:focus-ring rounded-default', this.class(), !this.isActive() && 'hidden'),
  );
}
