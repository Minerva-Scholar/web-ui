import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { resolveTabItemClasses } from './tabs.styles';
import { MNV_TAB_LIST_STATE, MNV_TABS_STATE, MnvTabItemHandle } from './tabs.tokens';

@Directive({
  selector: 'button[mnvTab]',
  host: {
    type: 'button',
    role: 'tab',
    '[attr.id]': 'tabId()',
    '[attr.aria-selected]': 'isActive() ? "true" : "false"',
    '[attr.aria-controls]': 'panelId()',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.tabindex]': 'isActive() ? 0 : -1',
    '[attr.data-active]': 'isActive() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[class]': 'hostClass()',
    '(click)': 'onClick()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class MnvTabDirective implements OnInit {
  private readonly elementRef = inject<ElementRef<HTMLButtonElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly tabsState = inject(MNV_TABS_STATE);
  private readonly tabListState = inject(MNV_TAB_LIST_STATE, { optional: true });

  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');

  protected readonly tabId = computed(() => this.tabsState.getTabId(this.value()));
  protected readonly panelId = computed(() => this.tabsState.getPanelId(this.value()));
  protected readonly isActive = computed(
    () => !this.disabled() && this.tabsState.activeValue() === this.value(),
  );

  protected readonly hostClass = computed(() =>
    resolveTabItemClasses({
      variant: this.tabListState?.variant() ?? this.tabsState.variant(),
      size: this.tabListState?.size() ?? this.tabsState.size(),
      active: this.isActive(),
      disabled: this.disabled(),
      extraClass: this.class(),
    }),
  );

  private readonly handle: MnvTabItemHandle = {
    value: this.value,
    disabled: this.disabled,
    focus: () => this.elementRef.nativeElement.focus(),
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.tabsState.unregisterTab(this.handle);
    });
  }

  ngOnInit(): void {
    this.tabsState.registerTab(this.handle);
  }

  protected onClick(): void {
    if (this.disabled()) {
      return;
    }

    this.tabsState.select(this.value());
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }

    if (
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      this.tabsState.navigateByKey(this.handle, event.key);
    }
  }
}
