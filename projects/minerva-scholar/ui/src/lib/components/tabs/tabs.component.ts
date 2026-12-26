import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import {
  MNV_TABS_STATE,
  MnvTabItemHandle,
  MnvTabsNavigationKey,
  MnvTabsSize,
  MnvTabsState,
  MnvTabsVariant,
} from './tabs.tokens';

function encodeIdSegment(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, (char) => `_${char.codePointAt(0)?.toString(16) ?? ''}_`);
}

@Component({
  selector: 'mnv-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MNV_TABS_STATE,
      useFactory: () => inject(MnvTabsComponent).tabsState,
    },
  ],
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvTabsComponent {
  private readonly baseId = uniqueId('mnv-tabs');
  private readonly tabs = signal<readonly MnvTabItemHandle[]>([]);

  readonly value = model<string | null>(null);
  readonly variant = input<MnvTabsVariant>('underline');
  readonly size = input<MnvTabsSize>('md');
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn('block', this.class()));

  readonly activeValue = computed<string | null>(() => {
    const currentValue = this.value();
    if (currentValue !== null && currentValue !== undefined) {
      return currentValue;
    }

    return (
      this.tabs()
        .find((tab) => !tab.disabled())
        ?.value() ?? null
    );
  });

  readonly tabsState: MnvTabsState = {
    id: this.baseId,
    value: this.value.asReadonly(),
    activeValue: this.activeValue,
    variant: this.variant,
    size: this.size,
    getTabId: (tabValue: string) => `${this.baseId}-tab-${encodeIdSegment(tabValue)}`,
    getPanelId: (tabValue: string) => `${this.baseId}-panel-${encodeIdSegment(tabValue)}`,
    select: (tabValue: string) => this.select(tabValue),
    registerTab: (tab: MnvTabItemHandle) => this.registerTab(tab),
    unregisterTab: (tab: MnvTabItemHandle) => this.unregisterTab(tab),
    navigateByKey: (current: MnvTabItemHandle, key: MnvTabsNavigationKey) =>
      this.navigateByKey(current, key),
  };

  constructor() {
    effect(() => {
      const currentValue = this.value();
      if (currentValue !== null && currentValue !== undefined) {
        return;
      }

      const firstEnabled = this.tabs().find((tab) => !tab.disabled());
      if (firstEnabled) {
        this.value.set(firstEnabled.value());
      }
    });
  }

  private select(tabValue: string): void {
    const matchingTab = this.tabs().find((tab) => tab.value() === tabValue);
    if (matchingTab?.disabled()) {
      return;
    }

    if (this.value() !== tabValue) {
      this.value.set(tabValue);
    }
  }

  private registerTab(tab: MnvTabItemHandle): void {
    this.tabs.update((current) => (current.includes(tab) ? current : [...current, tab]));
  }

  private unregisterTab(tab: MnvTabItemHandle): void {
    this.tabs.update((current) => current.filter((item) => item !== tab));
  }

  private navigateByKey(current: MnvTabItemHandle, key: MnvTabsNavigationKey): void {
    const allTabs = this.tabs();
    if (allTabs.length === 0) {
      return;
    }

    if (key === 'Home') {
      const firstEnabled = allTabs.find((tab) => !tab.disabled());
      if (firstEnabled) {
        this.select(firstEnabled.value());
        firstEnabled.focus();
      }
      return;
    }

    if (key === 'End') {
      const lastEnabled = [...allTabs].reverse().find((tab) => !tab.disabled());
      if (lastEnabled) {
        this.select(lastEnabled.value());
        lastEnabled.focus();
      }
      return;
    }

    const currentIndex = allTabs.indexOf(current);
    if (currentIndex === -1) {
      return;
    }

    const direction = key === 'ArrowRight' ? 1 : -1;
    for (let step = 1; step <= allTabs.length; step++) {
      const nextIndex = (currentIndex + direction * step + allTabs.length) % allTabs.length;
      const candidate = allTabs[nextIndex];
      if (!candidate.disabled()) {
        this.select(candidate.value());
        candidate.focus();
        return;
      }
    }
  }
}
