import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvCheckboxOptionDirective } from '../checkbox/checkbox-group.directive';
import { MNV_CHECKBOX_GROUP } from '../checkbox/checkbox-group.tokens';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvRadioOptionDirective } from '../radio/radio-group.directive';

export type MnvChipSize = 'sm' | 'md';

const CHIP_BASE_CLASSES =
  'inline-flex items-center gap-1 rounded-default border font-sans font-medium whitespace-nowrap select-none transition-colors';

const CHIP_SIZE_CLASSES: Record<MnvChipSize, string> = {
  sm: 'h-6 px-2 text-xs',
  md: 'h-7 px-2.5 text-sm',
};

const CHIP_DEFAULT_CLASSES = 'bg-surface text-foreground border-default';

const CHIP_INTERACTIVE_DEFAULT_CLASSES =
  'hover:bg-surface-hover hover:border-hover cursor-pointer focus-visible:focus-ring';

const CHIP_SELECTED_CLASSES = 'bg-primary-soft text-primary-soft-fg border-primary';

const CHIP_INTERACTIVE_SELECTED_CLASSES =
  'hover:bg-primary-soft-hover cursor-pointer focus-visible:focus-ring';

const CHIP_OPTION_DATA_CLASSES =
  'data-[checked]:bg-primary-soft data-[checked]:text-primary-soft-fg data-[checked]:border-primary data-[checked]:hover:bg-primary-soft-hover data-[disabled]:bg-disabled data-[disabled]:text-disabled data-[disabled]:border-disabled data-[disabled]:cursor-not-allowed';

const CHIP_DISABLED_CLASSES = 'bg-disabled text-disabled border-disabled cursor-not-allowed';

const CHIP_REMOVE_BUTTON_BASE_CLASSES =
  'inline-flex items-center justify-center shrink-0 rounded-default transition-colors focus-visible:focus-ring';

const CHIP_REMOVE_BUTTON_SIZE_CLASSES: Record<MnvChipSize, string> = {
  sm: 'size-4 -mr-0.5',
  md: 'size-5 -mr-1',
};

@Component({
  selector: 'mnv-chip',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'hostRole()',
    '[attr.tabindex]': 'hostTabIndex()',
    '[attr.aria-pressed]': 'hostAriaPressed()',
    '[attr.aria-disabled]': 'effectiveDisabled() ? "true" : null',
    '[attr.data-selected]': 'isStandaloneSelected() ? "" : null',
    '[attr.data-disabled]': 'effectiveDisabled() ? "" : null',
    '(click)': 'onHostClick($event)',
    '(keydown.space)': 'onHostKeydown($event)',
    '(keydown.enter)': 'onHostKeydown($event)',
  },
  template: `
    @if (resolvedIcon(); as iconName) {
      <mnv-icon [name]="iconName" size="sm" />
    }
    <span class="truncate"><ng-content /></span>
    @if (removable()) {
      <button
        #removeButton
        type="button"
        [disabled]="effectiveDisabled()"
        [attr.aria-label]="removeLabel()"
        [class]="removeButtonClass()"
        (click)="onRemoveClick($event)"
        (keydown)="onRemoveKeydown($event)"
      >
        <mnv-icon name="x" weight="bold" size="sm" />
      </button>
    }
  `,
})
export class MnvChipComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly checkboxOption = inject(MnvCheckboxOptionDirective, {
    optional: true,
    self: true,
  });
  private readonly checkboxGroup = inject(MNV_CHECKBOX_GROUP, { optional: true });
  private readonly radioOption = inject(MnvRadioOptionDirective, {
    optional: true,
    self: true,
  });
  private readonly removeButtonRef = viewChild<ElementRef<HTMLButtonElement>>('removeButton');

  readonly selected = model(false);
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabel = input('Remover');
  readonly size = input<MnvChipSize>('md');
  readonly icon = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');

  readonly removed = output<void>();

  private readonly hasOptionDirective = Boolean(this.checkboxOption || this.radioOption);

  protected readonly resolvedIcon = computed(() => this.icon()?.trim() || undefined);

  protected readonly effectiveDisabled = computed(
    () =>
      this.disabled() ||
      Boolean(this.checkboxGroup?.disabled()) ||
      Boolean(this.radioOption?.isDisabled()),
  );

  protected readonly isStandaloneSelected = computed(
    () => !this.hasOptionDirective && this.selected(),
  );

  protected readonly hostRole = computed(() => {
    if (this.checkboxOption) {
      return 'checkbox';
    }
    if (this.radioOption) {
      return 'radio';
    }
    return this.selectable() ? 'button' : null;
  });

  protected readonly hostTabIndex = computed(() => {
    if (this.radioOption) {
      return this.radioOption.isTabbable() ? 0 : -1;
    }
    if (this.checkboxOption || this.selectable()) {
      return this.effectiveDisabled() ? -1 : 0;
    }
    return null;
  });

  protected readonly hostAriaPressed = computed(() => {
    if (this.hasOptionDirective || !this.selectable()) {
      return null;
    }
    return this.selected() ? 'true' : 'false';
  });

  protected readonly hostClass = computed(() => {
    let stateClasses: string;

    if (this.effectiveDisabled()) {
      stateClasses = CHIP_DISABLED_CLASSES;
    } else if (this.hasOptionDirective) {
      stateClasses = cn(
        CHIP_DEFAULT_CLASSES,
        CHIP_INTERACTIVE_DEFAULT_CLASSES,
        CHIP_OPTION_DATA_CLASSES,
      );
    } else if (this.selected()) {
      stateClasses = this.selectable()
        ? cn(CHIP_SELECTED_CLASSES, CHIP_INTERACTIVE_SELECTED_CLASSES)
        : CHIP_SELECTED_CLASSES;
    } else {
      stateClasses = this.selectable()
        ? cn(CHIP_DEFAULT_CLASSES, CHIP_INTERACTIVE_DEFAULT_CLASSES)
        : CHIP_DEFAULT_CLASSES;
    }

    return cn(CHIP_BASE_CLASSES, CHIP_SIZE_CLASSES[this.size()], stateClasses, this.class());
  });

  protected readonly removeButtonClass = computed(() => {
    const stateClasses = this.effectiveDisabled()
      ? 'text-disabled cursor-not-allowed'
      : this.selected()
        ? 'text-primary-soft-fg hover:bg-primary-soft-hover cursor-pointer'
        : 'text-muted hover:text-foreground hover:bg-surface-hover cursor-pointer';

    return cn(
      CHIP_REMOVE_BUTTON_BASE_CLASSES,
      CHIP_REMOVE_BUTTON_SIZE_CLASSES[this.size()],
      stateClasses,
    );
  });

  protected onHostClick(event: MouseEvent): void {
    if (this.hasOptionDirective || !this.selectable()) {
      return;
    }
    if (this.effectiveDisabled()) {
      event.preventDefault();
      return;
    }
    const removeButtonEl = this.removeButtonRef()?.nativeElement;
    if (removeButtonEl && event.target instanceof Node && removeButtonEl.contains(event.target)) {
      return;
    }
    this.selected.update((value) => !value);
  }

  protected onHostKeydown(event: Event): void {
    if (this.hasOptionDirective || !this.selectable()) {
      return;
    }
    if (event.target !== this.elementRef.nativeElement) {
      return;
    }
    event.preventDefault();
    if (this.effectiveDisabled()) {
      return;
    }
    this.selected.update((value) => !value);
  }

  protected onRemoveClick(event: MouseEvent): void {
    event.stopPropagation();
    if (this.effectiveDisabled()) {
      event.preventDefault();
      return;
    }
    this.removed.emit();
  }

  protected onRemoveKeydown(event: KeyboardEvent): void {
    if (event.key === ' ' || event.key === 'Spacebar' || event.key === 'Enter') {
      event.stopPropagation();
    }
  }
}
