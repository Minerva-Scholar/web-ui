import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgpMenu } from 'ng-primitives/menu';
import { cn } from '../../utils/cn';

const MENU_PANEL_CLASSES =
  'fixed top-0 left-0 z-50 flex flex-col min-w-48 max-w-xs max-h-[var(--ngp-menu-available-height)] overflow-y-auto scrollbar-subtle p-1 rounded-lg border border-default bg-surface text-foreground shadow-md outline-none';

@Component({
  selector: 'mnv-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [NgpMenu],
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvMenuComponent {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn(MENU_PANEL_CLASSES, this.class()));
}
