import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';
import {
  MNV_SEGMENTED_CONTROL,
  MnvSegmentedControlContext,
  MnvSegmentedControlSize,
  MnvSegmentedItemHandle,
} from './segmented-control.tokens';

const SEGMENTED_ITEM_BASE_CLASSES =
  'inline-flex items-center justify-center gap-1.5 h-full rounded-default font-sans whitespace-nowrap select-none transition-colors focus-visible:focus-ring';

const SEGMENTED_ITEM_SIZE_CLASSES: Record<MnvSegmentedControlSize, string> = {
  sm: 'px-2.5 text-sm',
  md: 'px-3 text-base',
  lg: 'px-3.5 text-base',
};

const SEGMENTED_ITEM_ACTIVE_CLASSES =
  'bg-primary text-primary-fg shadow-sm font-medium cursor-pointer';
const SEGMENTED_ITEM_INACTIVE_CLASSES = 'text-muted hover:text-foreground cursor-pointer';
const SEGMENTED_ITEM_DISABLED_CLASSES = 'text-disabled cursor-not-allowed';
const SEGMENTED_ITEM_ACTIVE_DISABLED_CLASSES =
  'bg-disabled text-disabled shadow-none cursor-not-allowed';

@Component({
  selector: 'mnv-segmented-item',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'radio',
    '[class]': 'hostClass()',
    '[attr.tabindex]': 'isTabbable() ? 0 : -1',
    '[attr.aria-checked]': 'isChecked() ? "true" : "false"',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.aria-label]': 'ariaLabel() ?? null',
    '[attr.data-checked]': 'isChecked() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '(click)': 'onSelect()',
    '(keydown)': 'onKeydown($event)',
    '(blur)': 'onBlur()',
  },
  template: `
    @if (resolvedIcon(); as iconName) {
      <mnv-icon [name]="iconName" size="sm" />
    }
    <ng-content />
  `,
})
export class MnvSegmentedItemComponent<T = unknown> implements OnInit {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly control = inject(MNV_SEGMENTED_CONTROL) as MnvSegmentedControlContext<T>;

  readonly value = input.required<T>();
  readonly icon = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly class = input('');

  readonly isDisabled = computed(() => this.disabled() || this.control.disabled());
  readonly isChecked = computed(() => this.control.isSelected(this.value()));
  readonly isTabbable = computed(() => !this.isDisabled() && this.control.isTabbable(this.handle));
  protected readonly resolvedIcon = computed(() => this.icon()?.trim() || undefined);

  private readonly handle: MnvSegmentedItemHandle = {
    value: this.value,
    isDisabled: this.isDisabled,
    focus: () => this.elementRef.nativeElement.focus(),
  };

  protected readonly hostClass = computed(() => {
    let stateClasses: string;

    if (this.isDisabled()) {
      stateClasses = this.isChecked()
        ? SEGMENTED_ITEM_ACTIVE_DISABLED_CLASSES
        : SEGMENTED_ITEM_DISABLED_CLASSES;
    } else {
      stateClasses = this.isChecked()
        ? SEGMENTED_ITEM_ACTIVE_CLASSES
        : SEGMENTED_ITEM_INACTIVE_CLASSES;
    }

    return cn(
      SEGMENTED_ITEM_BASE_CLASSES,
      SEGMENTED_ITEM_SIZE_CLASSES[this.control.size()],
      this.control.fullWidth() ? 'flex-1' : '',
      stateClasses,
      this.class(),
    );
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.control.unregisterItem(this.handle);
    });
  }

  ngOnInit(): void {
    this.control.registerItem(this.handle);
  }

  protected onSelect(): void {
    if (this.isDisabled()) {
      return;
    }
    this.control.select(this.value());
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.control.navigateByArrow(this.handle, 1);
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.control.navigateByArrow(this.handle, -1);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      this.control.navigateToEdge('first');
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      this.control.navigateToEdge('last');
      return;
    }

    if (event.key === ' ' || event.key === 'Spacebar' || event.key === 'Enter') {
      event.preventDefault();
      this.onSelect();
    }
  }

  protected onBlur(): void {
    this.control.markAsTouched();
  }
}
