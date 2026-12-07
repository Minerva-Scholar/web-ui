import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
} from '@angular/core';
import { resolveTabItemClasses } from './tabs.styles';
import { MNV_TAB_LIST_STATE, MNV_TABS_STATE } from './tabs.tokens';

@Directive({
  selector: 'a[mnvTabLink]',
  host: {
    '[class]': 'hostClass()',
    '[attr.aria-current]': 'isActive() ? "page" : null',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '[attr.tabindex]': 'disabled() ? -1 : null',
    '[attr.data-active]': 'isActive() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
})
export class MnvTabLinkDirective {
  private readonly hostElement = inject<ElementRef<HTMLAnchorElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly tabListState = inject(MNV_TAB_LIST_STATE, { optional: true });
  private readonly tabsState = inject(MNV_TABS_STATE, { optional: true });

  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');

  protected readonly isActive = computed(() => this.active() && !this.disabled());

  protected readonly hostClass = computed(() =>
    resolveTabItemClasses({
      variant: this.tabListState?.variant() ?? this.tabsState?.variant() ?? 'underline',
      size: this.tabListState?.size() ?? this.tabsState?.size() ?? 'md',
      active: this.isActive(),
      disabled: this.disabled(),
      extraClass: this.class(),
    }),
  );

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const blockDisabledClick = (event: Event) => {
        if (this.disabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      };

      this.hostElement.addEventListener('click', blockDisabledClick, { capture: true });
      this.hostElement.addEventListener('auxclick', blockDisabledClick, { capture: true });

      this.destroyRef.onDestroy(() => {
        this.hostElement.removeEventListener('click', blockDisabledClick, { capture: true });
        this.hostElement.removeEventListener('auxclick', blockDisabledClick, { capture: true });
      });
    }
  }
}
