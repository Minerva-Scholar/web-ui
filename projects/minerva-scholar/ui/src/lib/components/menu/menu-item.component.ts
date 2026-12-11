import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { NgpMenuItem, NgpMenuItemShortcut, NgpSubmenuTrigger } from 'ng-primitives/menu';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';
import { MNV_MENU_ITEM_SELECTED } from './menu.tokens';

export type MnvMenuItemVariant = 'default' | 'destructive';

const ITEM_BASE_CLASSES =
  'flex w-full items-center gap-tight min-h-control-md px-3 py-2 rounded-default font-sans text-base text-left whitespace-nowrap select-none no-underline transition-colors';

const ITEM_VARIANT_CLASSES: Record<MnvMenuItemVariant, string> = {
  default:
    'text-foreground cursor-pointer hover:bg-surface-hover focus-visible:bg-surface-hover data-[open]:bg-surface-hover focus-visible:focus-ring focus-visible:-outline-offset-2',
  destructive:
    'text-destructive cursor-pointer hover:bg-destructive-soft hover:text-destructive-soft-fg focus-visible:bg-destructive-soft focus-visible:text-destructive-soft-fg focus-visible:focus-ring-destructive focus-visible:-outline-offset-2',
};

const ITEM_DISABLED_CLASSES = 'text-disabled cursor-not-allowed';

const ICON_VARIANT_CLASSES: Record<MnvMenuItemVariant, string> = {
  default: 'shrink-0 text-muted',
  destructive: 'shrink-0',
};

const ICON_DISABLED_CLASSES = 'shrink-0 text-disabled';

const SHORTCUT_BASE_CLASSES = 'ml-auto pl-default shrink-0 font-sans text-xs';

@Component({
  selector: 'button[mnvMenuItem], a[mnvMenuItem]',
  imports: [MnvIconComponent, NgpMenuItemShortcut],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: NgpMenuItem, inputs: ['ngpMenuItemDisabled: disabled'] }],
  host: {
    '[class]': 'hostClass()',
    '[attr.type]': 'hostType',
    '[attr.data-variant]': 'variant()',
    '(click)': 'onClick()',
  },
  template: `
    @if (icon(); as iconName) {
      <mnv-icon [name]="iconName" size="md" [class]="iconClass()" />
    }
    <span class="flex-1 min-w-0 truncate"><ng-content /></span>
    @if (shortcut(); as shortcutText) {
      <span ngpMenuItemShortcut [class]="shortcutClass()">{{ shortcutText }}</span>
    }
    @if (hasSubmenu) {
      <mnv-icon name="caret-right" size="sm" [class]="caretClass()" />
    }
  `,
})
export class MnvMenuItemComponent {
  private readonly menuItem = inject(NgpMenuItem);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly notifySelected = inject(MNV_MENU_ITEM_SELECTED, { optional: true });

  readonly icon = input<string | undefined>(undefined);
  readonly shortcut = input<string | undefined>(undefined);
  readonly variant = input<MnvMenuItemVariant>('default');
  readonly class = input<string>('');

  protected readonly hasSubmenu =
    inject(NgpSubmenuTrigger, { self: true, optional: true }) !== null;
  protected readonly hostType = this.hostElement.tagName === 'BUTTON' ? 'button' : null;
  protected readonly isDisabled = computed(() => this.menuItem.disabled());

  protected readonly hostClass = computed(() =>
    cn(
      ITEM_BASE_CLASSES,
      this.isDisabled() ? ITEM_DISABLED_CLASSES : ITEM_VARIANT_CLASSES[this.variant()],
      this.class(),
    ),
  );

  protected readonly iconClass = computed(() =>
    this.isDisabled() ? ICON_DISABLED_CLASSES : ICON_VARIANT_CLASSES[this.variant()],
  );

  protected readonly caretClass = computed(() =>
    cn('ml-auto', this.isDisabled() ? ICON_DISABLED_CLASSES : ICON_VARIANT_CLASSES.default),
  );

  protected readonly shortcutClass = computed(() =>
    cn(SHORTCUT_BASE_CLASSES, this.isDisabled() ? 'text-disabled' : 'text-muted'),
  );

  constructor() {
    this.registerDisabledClickGuard();
  }

  protected onClick(): void {
    if (!this.isDisabled() && !this.hasSubmenu) {
      this.notifySelected?.();
    }
  }

  private registerDisabledClickGuard(): void {
    const blockDisabledClick = (event: Event) => {
      if (this.isDisabled()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    this.hostElement.addEventListener('click', blockDisabledClick, { capture: true });
    this.hostElement.addEventListener('auxclick', blockDisabledClick, { capture: true });

    inject(DestroyRef).onDestroy(() => {
      this.hostElement.removeEventListener('click', blockDisabledClick, { capture: true });
      this.hostElement.removeEventListener('auxclick', blockDisabledClick, { capture: true });
    });
  }
}
