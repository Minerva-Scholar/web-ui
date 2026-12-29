import {
  AfterContentChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgpOverlayTemplateContext } from 'ng-primitives/portal';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';
import { MNV_FORM_FIELD_CONTROL, MNV_FORM_FIELD_STATE, MnvFormFieldControl } from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvLoaderComponent } from '../loader/loader.component';
import { DropdownOverlay } from '../select/dropdown-overlay';
import {
  filterOptions,
  handleListKeydown,
  keepFocusOutsideInputs,
  ListKeyboardActions,
  OptionNavigator,
} from '../select/option-list';
import {
  MnvMultiSelectCompareFn,
  MnvMultiSelectOption,
  MnvMultiSelectSize,
} from './multi-select.types';

const TRIGGER_SIZE_CLASSES: Record<MnvMultiSelectSize, string> = {
  sm: 'h-control-sm pl-2.5 text-sm',
  md: 'h-control-md pl-3 text-base',
  lg: 'h-control-lg pl-3.5 text-base',
};

const TRIGGER_BASE_CLASSES =
  'relative flex items-center w-full text-left rounded-default border transition-colors select-none';

const TRIGGER_DEFAULT_CLASSES =
  'bg-surface text-foreground border-control hover:border-hover focus-visible:focus-ring cursor-pointer';

const TRIGGER_INVALID_CLASSES =
  'bg-surface text-foreground border-destructive ring-1 ring-inset ring-destructive focus-visible:focus-ring-destructive cursor-pointer';

const TRIGGER_DISABLED_CLASSES = 'bg-disabled text-disabled border-disabled cursor-not-allowed';

const DROPDOWN_PANEL_BASE_CLASSES =
  'fixed top-0 left-0 rounded-lg border border-default bg-surface shadow-md z-50 overflow-hidden';

const LISTBOX_CLASSES = 'max-h-64 overflow-y-auto scrollbar-subtle py-1';

const SEARCH_INPUT_CLASSES =
  'w-full h-control-sm pl-8 pr-2.5 text-sm rounded-default border border-control bg-surface text-foreground placeholder:text-muted focus-visible:focus-ring transition-colors';

const OPTION_BASE_CLASSES =
  'min-h-control-md px-3 py-2 flex items-start gap-tight transition-colors';

const OPTION_BOX_BASE_CLASSES =
  'size-4 mt-0.5 rounded-default border transition-colors flex items-center justify-center shrink-0';

@Component({
  selector: 'mnv-multi-select',
  imports: [MnvIconComponent, MnvIconButtonComponent, MnvLoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvMultiSelectComponent),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvMultiSelectComponent),
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.data-open]': 'open() ? "" : null',
    '[attr.data-empty]': 'value().length === 0 ? "" : null',
    '[attr.data-invalid]': 'hasAnyError() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-loading]': 'loading() ? "" : null',
    '(focusout)': 'onFocusOut($event)',
  },
  template: `
    <div class="relative w-full">
      <div class="relative flex items-center w-full">
        <button
          #triggerButton
          type="button"
          role="combobox"
          [class]="triggerClass()"
          [disabled]="isDisabled()"
          [attr.id]="id()"
          [attr.aria-expanded]="open()"
          [attr.aria-controls]="listboxId()"
          aria-haspopup="listbox"
          [attr.aria-activedescendant]="activeOptionId()"
          [attr.aria-label]="ariaLabel() || null"
          [attr.aria-labelledby]="ariaLabelledby() || null"
          [attr.aria-describedby]="resolvedDescribedBy()"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="isRequired() ? 'true' : null"
          [attr.aria-busy]="loading() ? 'true' : null"
          [attr.data-invalid]="hasAnyError() ? '' : null"
          [attr.data-disabled]="isDisabled() ? '' : null"
          (click)="toggleDropdown()"
          (keydown)="onTriggerKeydown($event)"
          (blur)="onTriggerBlur()"
        >
          <span [class]="summaryTextClass()">{{ summaryText() }}</span>
        </button>

        @if (showClear()) {
          <button
            type="button"
            mnvIconButton="x"
            variant="ghost"
            size="sm"
            class="absolute right-8"
            aria-label="Limpar seleção"
            (click)="clear($event)"
          ></button>
        }

        <span [class]="trailingIconClass()" aria-hidden="true">
          @if (loading()) {
            <mnv-loader decorative variant="current" size="sm" class="shrink-0 [&>svg]:size-3.5" />
          } @else {
            <mnv-icon [name]="open() ? 'caret-up' : 'caret-down'" size="sm" />
          }
        </span>
      </div>

      <ng-template #dropdownTemplate>
        <div
          data-overlay
          [class]="dropdownPanelClass"
          [attr.data-placement]="dropdown.side()"
          [style.left.px]="dropdown.position().x"
          [style.top.px]="dropdown.position().y"
          [style.width.px]="dropdown.panelWidth()"
          (mousedown)="keepFocus($event)"
          (focusout)="onFocusOut($event)"
        >
          @if (searchable()) {
            <div class="border-b border-default p-2">
              <div class="relative flex items-center">
                <mnv-icon
                  name="magnifying-glass"
                  size="sm"
                  class="pointer-events-none absolute left-2.5 text-muted"
                />
                <input
                  #searchInput
                  type="text"
                  [class]="searchInputClass"
                  [value]="searchQuery()"
                  [placeholder]="searchPlaceholder()"
                  [attr.aria-label]="searchPlaceholder()"
                  [attr.aria-controls]="listboxId()"
                  [attr.aria-activedescendant]="activeOptionId()"
                  (input)="onSearchInput($event)"
                  (keydown)="onListKeydown($event)"
                />
              </div>
            </div>
          }

          <div
            [id]="listboxId()"
            role="listbox"
            aria-multiselectable="true"
            [attr.aria-label]="ariaLabel() || null"
            [attr.aria-labelledby]="ariaLabelledby() || null"
            [class]="listboxClass"
          >
            @for (option of filteredOptions(); track option; let index = $index) {
              <div
                [id]="optionId(index)"
                role="option"
                [class]="optionClass(option, index)"
                [attr.aria-selected]="isSelected(option.value) ? 'true' : 'false'"
                [attr.aria-disabled]="option.disabled ? 'true' : null"
                [attr.data-selected]="isSelected(option.value) ? '' : null"
                [attr.data-active]="activeIndex() === index ? '' : null"
                [attr.data-disabled]="option.disabled ? '' : null"
                (click)="onOptionClick(option, index)"
                (pointerenter)="onOptionPointerEnter(option, index)"
              >
                <span [class]="optionCheckboxClass(option)" aria-hidden="true">
                  @if (isSelected(option.value)) {
                    <mnv-icon name="check" weight="bold" size="sm" />
                  }
                </span>

                @if (option.icon; as iconName) {
                  <mnv-icon [name]="iconName" size="sm" [class]="optionIconClass(option)" />
                }

                <span class="flex flex-col min-w-0 flex-1">
                  <span [class]="optionLabelClass(option)">{{ option.label }}</span>
                  @if (option.description; as descriptionText) {
                    <span [class]="optionDescriptionClass(option)">{{ descriptionText }}</span>
                  }
                </span>
              </div>
            }
          </div>

          @if (filteredOptions().length === 0) {
            <p class="px-3 py-4 text-center text-sm text-muted" role="status">
              {{ emptyStateText() }}
            </p>
          }
        </div>
      </ng-template>
    </div>
  `,
})
export class MnvMultiSelectComponent<T = unknown>
  implements AfterContentChecked, ControlValueAccessor, MnvFormFieldControl
{
  protected readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });

  private readonly triggerButton = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly dropdownTemplate =
    viewChild<TemplateRef<NgpOverlayTemplateContext<unknown>>>('dropdownTemplate');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  private readonly fallbackId = uniqueId('mnv-multi-select');
  private onChangeFn?: (value: readonly T[]) => void;
  private onTouchedFn?: () => void;
  private wasOpenForFocus = false;

  readonly options = input.required<readonly MnvMultiSelectOption<T>[]>();
  readonly value = model<readonly T[]>([]);
  readonly size = input<MnvMultiSelectSize>('lg');
  readonly placeholder = input<string>('Selecione...');
  readonly maxSummaryLabels = input(2, { transform: numberAttribute });
  readonly searchable = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input<string>('Filtrar opções...');
  readonly clearable = input(true, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly compareWith = input<MnvMultiSelectCompareFn<T>>((a, b) => Object.is(a, b));
  readonly emptyMessage = input<string>('Nenhuma opção encontrada.');
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' });
  readonly class = input<string>('');

  protected readonly open = signal(false);
  protected readonly searchQuery = signal('');

  private readonly controlSync = createFormControlSync();
  private readonly emptyNativeMaxLength = signal<number | undefined>(undefined);

  readonly errors = this.controlSync.errors;
  readonly nativeMaxLength = this.emptyNativeMaxLength.asReadonly();
  readonly currentLength = computed(() => this.value().length);
  readonly isDisabled = computed(() => this.disabled() || this.controlSync.disabled());
  readonly isRequired = computed(() => this.required() || this.controlSync.required());
  readonly isInvalid = computed(
    () => this.controlSync.invalid() && (this.controlSync.touched() || this.controlSync.dirty()),
  );

  protected readonly hasAnyError = this.controlSync.invalid;
  protected readonly listboxId = computed(() => `${this.id()}-listbox`);
  protected readonly showClear = computed(
    () => this.clearable() && this.value().length > 0 && !this.isDisabled(),
  );

  protected readonly resolvedDescribedBy = computed(() => {
    const ids = [this.ariaDescribedby(), this.formFieldState?.describedBy()].filter(
      (entry): entry is string => Boolean(entry),
    );
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly filteredOptions = computed(() =>
    filterOptions(this.options(), this.searchQuery()),
  );

  private readonly navigator = new OptionNavigator(this.filteredOptions);
  private readonly keyboardActions: ListKeyboardActions = {
    revealActive: () => this.dropdown.scrollOptionIntoView(this.activeIndex()),
    chooseActive: () => this.toggleActiveOption(),
    close: () => this.closeDropdown(true),
  };
  protected readonly activeIndex = this.navigator.activeIndex;
  protected readonly keepFocus = keepFocusOutsideInputs;

  protected readonly dropdown = new DropdownOverlay({
    trigger: this.triggerButton,
    template: this.dropdownTemplate,
    dismissible: true,
    isolatedInjector: true,
    onDismiss: (origin) => this.closeDropdown(origin === 'keyboard'),
    onOutsidePress: () => this.closeDropdown(false),
  });

  protected readonly selectedLabels = computed(() => {
    const selected = this.value();
    if (selected.length === 0) {
      return [];
    }

    const compare = this.compareWith();
    const allOptions = this.options();

    return selected
      .map((entry) => allOptions.find((option) => compare(option.value, entry))?.label)
      .filter((label) => label !== undefined);
  });

  private readonly showsCount = computed(() => {
    const total = this.value().length;
    return total > this.maxSummaryLabels() || this.selectedLabels().length < total;
  });

  private readonly showsPlaceholder = computed(() => this.value().length === 0);

  protected readonly summaryText = computed(() => {
    if (this.showsPlaceholder()) {
      return this.placeholder();
    }
    if (!this.showsCount()) {
      return this.selectedLabels().join(', ');
    }
    const total = this.value().length;
    return `${total} ${total === 1 ? 'selecionado' : 'selecionados'}`;
  });

  protected readonly emptyStateText = computed(() =>
    this.loading() && this.options().length === 0 ? 'Carregando opções...' : this.emptyMessage(),
  );

  protected readonly activeOptionId = computed(() => {
    const index = this.activeIndex();
    const filtered = this.filteredOptions();
    if (!this.open() || index < 0 || index >= filtered.length || filtered[index]?.disabled) {
      return null;
    }
    return this.optionId(index);
  });

  protected readonly hostClass = computed(() => cn('block w-full', this.class()));

  protected readonly triggerClass = computed(() => {
    const stateClasses = this.isDisabled()
      ? TRIGGER_DISABLED_CLASSES
      : this.isInvalid()
        ? TRIGGER_INVALID_CLASSES
        : TRIGGER_DEFAULT_CLASSES;

    return cn(
      TRIGGER_BASE_CLASSES,
      TRIGGER_SIZE_CLASSES[this.size()],
      this.showClear() ? 'pr-16' : 'pr-9',
      stateClasses,
      !this.isDisabled() && this.loading() ? 'cursor-wait' : '',
    );
  });

  protected readonly summaryTextClass = computed(() =>
    cn(
      'block w-full truncate',
      this.isDisabled()
        ? 'text-disabled'
        : this.showsPlaceholder()
          ? 'text-muted'
          : 'text-foreground',
    ),
  );

  protected readonly trailingIconClass = computed(() =>
    cn(
      'pointer-events-none absolute right-2.5 inline-flex items-center justify-center',
      this.isDisabled() ? 'text-disabled' : 'text-muted',
    ),
  );

  protected readonly dropdownPanelClass = DROPDOWN_PANEL_BASE_CLASSES;
  protected readonly listboxClass = LISTBOX_CLASSES;
  protected readonly searchInputClass = SEARCH_INPUT_CLASSES;

  constructor() {
    effect(() => {
      if (this.isDisabled() && this.open()) {
        this.resetDropdown();
      }
    });

    effect(() => {
      const isOpen = this.open();
      const inputEl = this.searchInput()?.nativeElement;

      if (isOpen && this.searchable() && inputEl && !this.wasOpenForFocus) {
        this.wasOpenForFocus = true;
        inputEl.focus();
      } else if (!isOpen) {
        this.wasOpenForFocus = false;
      }
    });
  }

  ngAfterContentChecked(): void {
    this.controlSync.connect();
  }

  writeValue(value: readonly T[] | null | undefined): void {
    this.value.set(Array.isArray(value) ? [...value] : []);
  }

  registerOnChange(fn: (value: readonly T[]) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.controlSync.setDisabled(isDisabled);
  }

  isSelected(item: T): boolean {
    const compare = this.compareWith();
    return this.value().some((entry) => compare(entry, item));
  }

  clear(event?: Event): void {
    event?.stopPropagation();
    if (this.isDisabled() || !this.clearable() || this.value().length === 0) {
      return;
    }

    this.value.set([]);
    this.onChangeFn?.([]);
    this.controlSync.sync();
    this.triggerButton()?.nativeElement.focus();
  }

  protected toggleDropdown(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.open()) {
      this.closeDropdown(false);
    } else {
      this.openDropdown('first');
    }
  }

  protected onOptionClick(option: MnvMultiSelectOption<T>, index: number): void {
    if (this.isDisabled() || option.disabled) {
      return;
    }

    this.navigator.activate(index);
    this.toggleOption(option.value);
  }

  protected onOptionPointerEnter(option: MnvMultiSelectOption<T>, index: number): void {
    if (!option.disabled) {
      this.navigator.activate(index);
    }
  }

  protected onSearchInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.searchQuery.set(query);
    this.navigator.activateEdge('first');
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.open()) {
      this.onListKeydown(event);
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.openDropdown('first');
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.openDropdown('last');
        break;
    }
  }

  protected onListKeydown(event: KeyboardEvent): void {
    handleListKeydown(event, this.navigator, this.keyboardActions);
  }

  protected onTriggerBlur(): void {
    if (!this.open()) {
      this.markAsTouched();
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!event.relatedTarget || this.dropdown.contains(event.relatedTarget)) {
      return;
    }

    if (this.open()) {
      this.closeDropdown(false);
    } else {
      this.markAsTouched();
    }
  }

  protected optionId(index: number): string {
    return `${this.listboxId()}-option-${index}`;
  }

  protected optionClass(option: MnvMultiSelectOption<T>, index: number): string {
    const selected = this.isSelected(option.value);
    const active = this.activeIndex() === index;

    if (option.disabled) {
      return cn(OPTION_BASE_CLASSES, 'text-disabled cursor-not-allowed');
    }

    return cn(
      OPTION_BASE_CLASSES,
      'cursor-pointer text-foreground',
      active
        ? 'bg-surface-hover'
        : selected
          ? 'bg-surface-muted hover:bg-surface-hover'
          : 'hover:bg-surface-hover',
    );
  }

  protected optionCheckboxClass(option: MnvMultiSelectOption<T>): string {
    const selected = this.isSelected(option.value);

    if (option.disabled) {
      return cn(OPTION_BOX_BASE_CLASSES, 'bg-disabled text-disabled border-disabled');
    }

    return cn(
      OPTION_BOX_BASE_CLASSES,
      selected ? 'bg-primary border-primary text-primary-fg' : 'bg-surface border-control',
    );
  }

  protected optionIconClass(option: MnvMultiSelectOption<T>): string {
    return cn('mt-0.5 shrink-0', option.disabled ? 'text-disabled' : 'text-muted');
  }

  protected optionLabelClass(option: MnvMultiSelectOption<T>): string {
    return cn('text-base leading-snug', option.disabled ? 'text-disabled' : 'text-foreground');
  }

  protected optionDescriptionClass(option: MnvMultiSelectOption<T>): string {
    return cn('text-xs leading-snug', option.disabled ? 'text-disabled' : 'text-muted');
  }

  private openDropdown(initialEdge: 'first' | 'last'): void {
    this.searchQuery.set('');
    this.open.set(true);
    this.navigator.activateEdge(initialEdge);
    void this.dropdown.show();
  }

  private closeDropdown(restoreFocus: boolean): void {
    if (!this.open()) {
      return;
    }

    this.resetDropdown();
    this.markAsTouched();

    if (restoreFocus) {
      this.triggerButton()?.nativeElement.focus();
    }
  }

  private resetDropdown(): void {
    this.open.set(false);
    this.searchQuery.set('');
    this.navigator.reset();
    this.dropdown.close();
  }

  private toggleOption(item: T): void {
    const compare = this.compareWith();
    const current = this.value();
    const exists = current.some((entry) => compare(entry, item));
    const next = exists ? current.filter((entry) => !compare(entry, item)) : [...current, item];

    this.value.set(next);
    this.onChangeFn?.(next);
    this.controlSync.sync();
  }

  private toggleActiveOption(): void {
    const index = this.activeIndex();
    const option = this.filteredOptions()[index];
    if (!option || option.disabled) {
      return;
    }
    this.toggleOption(option.value);
  }

  private markAsTouched(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
  }
}
