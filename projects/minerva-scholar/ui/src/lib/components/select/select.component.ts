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
import { DropdownOverlay } from './dropdown-overlay';
import {
  filterOptions,
  handleListKeydown,
  keepFocusOutsideInputs,
  ListKeyboardActions,
  OptionNavigator,
} from './option-list';
import { MnvSelectCompareFn, MnvSelectOption, MnvSelectSize } from './select.types';

const SELECT_SIZE_CLASSES: Record<MnvSelectSize, string> = {
  sm: 'h-control-sm px-2.5 text-sm',
  md: 'h-control-md px-3 text-base',
  lg: 'h-control-lg px-3.5 text-base',
};

const BASE_TRIGGER_CLASSES =
  'relative w-full rounded-default border transition-colors flex items-center gap-tight text-left';

const DEFAULT_STATE_CLASSES =
  'bg-surface text-foreground border-control hover:border-hover cursor-pointer focus-visible:focus-ring';

const INVALID_STATE_CLASSES =
  'bg-surface text-foreground border-destructive ring-1 ring-inset ring-destructive cursor-pointer focus-visible:focus-ring-destructive';

const DISABLED_STATE_CLASSES = 'bg-disabled text-disabled border-disabled cursor-not-allowed';

const SEARCH_INPUT_CLASSES =
  'w-full h-control-sm pl-8 pr-2.5 rounded-default border border-control bg-surface text-sm text-foreground placeholder:text-muted focus-visible:focus-ring [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none';

const OPTION_BASE_CLASSES =
  'min-h-control-md px-3 py-2 rounded-default flex items-center justify-between gap-tight text-left transition-colors select-none';

const DROPDOWN_PANEL_CLASSES =
  'fixed top-0 left-0 rounded-lg border border-default bg-surface shadow-md z-50 overflow-hidden';

@Component({
  selector: 'mnv-select',
  imports: [MnvIconComponent, MnvIconButtonComponent, MnvLoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvSelectComponent),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvSelectComponent),
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.data-open]': 'open() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-invalid]': 'hasAnyError() ? "" : null',
    '[attr.data-loading]': 'loading() ? "" : null',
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
          [attr.aria-controls]="listboxId"
          aria-haspopup="listbox"
          [attr.aria-label]="ariaLabel() || null"
          [attr.aria-describedby]="resolvedDescribedBy()"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="isRequired() ? 'true' : null"
          [attr.aria-busy]="loading() ? 'true' : null"
          [attr.aria-activedescendant]="activeOptionId()"
          [attr.data-invalid]="hasAnyError() ? '' : null"
          [attr.data-disabled]="isDisabled() ? '' : null"
          (click)="toggleDropdown()"
          (keydown)="onTriggerKeydown($event)"
          (keyup.space)="$event.preventDefault()"
          (blur)="onControlBlur($event)"
        >
          <span class="flex items-center gap-tight min-w-0 flex-1">
            @if (selectedOption(); as selected) {
              @if (selected.icon; as iconName) {
                <mnv-icon [name]="iconName" size="sm" [class]="triggerIconClass()" />
              }
              <span class="truncate">{{ selected.label }}</span>
            } @else {
              <span [class]="placeholderClass()">{{ placeholder() }}</span>
            }
          </span>

          <span [class]="trailingIconClass()" aria-hidden="true">
            @if (loading()) {
              <mnv-loader
                decorative
                variant="current"
                size="sm"
                class="shrink-0 [&>svg]:size-3.5"
              />
            } @else {
              <mnv-icon name="caret-down" size="sm" [class]="chevronClass()" />
            }
          </span>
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
        >
          @if (searchable()) {
            <div class="p-1.5 border-b border-default bg-surface">
              <div class="relative flex items-center">
                <mnv-icon
                  name="magnifying-glass"
                  size="sm"
                  class="pointer-events-none absolute left-2.5 text-muted"
                />
                <input
                  #searchInput
                  type="search"
                  [class]="searchInputClass"
                  [value]="searchQuery()"
                  [placeholder]="searchPlaceholder()"
                  [attr.aria-label]="searchPlaceholder()"
                  [attr.aria-controls]="listboxId"
                  [attr.aria-activedescendant]="activeOptionId()"
                  (input)="onSearchInput($event)"
                  (keydown)="onSearchKeydown($event)"
                  (blur)="onControlBlur($event)"
                />
              </div>
            </div>
          }

          <div
            [id]="listboxId"
            role="listbox"
            [attr.aria-label]="ariaLabel() || null"
            class="w-full max-h-64 overflow-y-auto scrollbar-subtle p-1"
          >
            @for (option of filteredOptions(); track $index; let index = $index) {
              <div
                role="option"
                [id]="getOptionId(index)"
                [class]="optionClass(option, index)"
                [attr.aria-selected]="isOptionSelected(option) ? 'true' : 'false'"
                [attr.aria-disabled]="option.disabled ? 'true' : null"
                [attr.data-selected]="isOptionSelected(option) ? '' : null"
                [attr.data-active]="activeIndex() === index ? '' : null"
                [attr.data-disabled]="option.disabled ? '' : null"
                (click)="selectOption(option)"
                (mouseenter)="onOptionMouseEnter(option, index)"
              >
                <div class="flex items-center gap-tight min-w-0 flex-1">
                  @if (option.icon; as iconName) {
                    <mnv-icon [name]="iconName" size="sm" [class]="optionIconClass(option)" />
                  }
                  <div class="flex flex-col min-w-0">
                    <span class="text-base truncate">{{ option.label }}</span>
                    @if (option.description; as descriptionText) {
                      <span [class]="optionDescriptionClass(option)">{{ descriptionText }}</span>
                    }
                  </div>
                </div>

                @if (isOptionSelected(option)) {
                  <mnv-icon name="check" weight="bold" size="sm" class="text-primary shrink-0" />
                }
              </div>
            } @empty {
              <div class="px-3 py-4 text-center text-sm text-muted">
                {{ emptyMessage() }}
              </div>
            }
          </div>
        </div>
      </ng-template>
    </div>
  `,
})
export class MnvSelectComponent<T = unknown>
  implements ControlValueAccessor, AfterContentChecked, MnvFormFieldControl
{
  protected readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });

  private readonly triggerButton = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly dropdownTemplate =
    viewChild.required<TemplateRef<NgpOverlayTemplateContext<unknown>>>('dropdownTemplate');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  private readonly fallbackId = uniqueId('mnv-select');
  protected readonly listboxId = uniqueId('mnv-select-listbox');

  private onChangeFn?: (value: T | null) => void;
  private onTouchedFn?: () => void;

  readonly options = input.required<readonly MnvSelectOption<T>[]>();
  readonly value = model<T | null>(null);
  readonly size = input<MnvSelectSize>('lg');
  readonly placeholder = input<string>('Selecione...');
  readonly searchable = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input<string>('Filtrar opções...');
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly compareWith = input<MnvSelectCompareFn<T>>((a, b) => Object.is(a, b));
  readonly emptyMessage = input<string>('Nenhuma opção encontrada.');
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' });
  readonly class = input<string>('');

  protected readonly open = signal(false);
  protected readonly searchQuery = signal('');

  private readonly controlSync = createFormControlSync();

  readonly errors = this.controlSync.errors;
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  readonly isDisabled = computed(() => this.disabled() || this.controlSync.disabled());
  readonly isRequired = computed(() => this.required() || this.controlSync.required());
  readonly isInvalid = computed(
    () => this.controlSync.invalid() && (this.controlSync.touched() || this.controlSync.dirty()),
  );

  protected readonly hasAnyError = this.controlSync.invalid;
  protected readonly searchInputClass = SEARCH_INPUT_CLASSES;

  protected readonly hasValue = computed(() => {
    const current = this.value();
    return current !== null && current !== undefined;
  });

  protected readonly selectedOption = computed<MnvSelectOption<T> | null>(() => {
    const current = this.value();
    if (current === null || current === undefined) {
      return null;
    }
    const compare = this.compareWith();
    return this.options().find((option) => compare(current, option.value)) ?? null;
  });

  protected readonly showClear = computed(
    () => this.clearable() && this.hasValue() && !this.isDisabled(),
  );

  protected readonly filteredOptions = computed(() =>
    filterOptions(this.options(), this.searchable() ? this.searchQuery() : ''),
  );

  private readonly navigator = new OptionNavigator(this.filteredOptions);
  private readonly keyboardActions: ListKeyboardActions = {
    revealActive: () => this.dropdown.scrollOptionIntoView(this.activeIndex()),
    chooseActive: () => this.selectActiveOption(),
    close: () => this.closeDropdown(true),
  };
  protected readonly activeIndex = this.navigator.activeIndex;
  protected readonly keepFocus = keepFocusOutsideInputs;

  protected readonly dropdown = new DropdownOverlay({
    trigger: this.triggerButton,
    template: this.dropdownTemplate,
    dismissible: false,
    isolatedInjector: false,
    onDismiss: () => this.closeDropdown(false),
    onOutsidePress: () => {
      this.closeDropdown(false);
      this.markAsTouched();
    },
    onPageEscape: () => this.closeDropdown(true),
  });

  protected readonly activeOptionId = computed(() => {
    const index = this.activeIndex();
    const opts = this.filteredOptions();
    if (!this.open() || index < 0 || index >= opts.length) {
      return null;
    }
    return this.getOptionId(index);
  });

  protected readonly resolvedDescribedBy = computed(() => {
    const ids = [this.ariaDescribedby(), this.formFieldState?.describedBy()].filter(
      (entry): entry is string => Boolean(entry),
    );
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly hostClass = computed(() => cn('block w-full', this.class()));

  protected readonly triggerClass = computed(() => {
    const stateClasses = this.isDisabled()
      ? DISABLED_STATE_CLASSES
      : this.isInvalid()
        ? INVALID_STATE_CLASSES
        : DEFAULT_STATE_CLASSES;

    return cn(
      BASE_TRIGGER_CLASSES,
      SELECT_SIZE_CLASSES[this.size()],
      this.showClear() ? 'pr-16' : 'pr-9',
      stateClasses,
    );
  });

  protected readonly placeholderClass = computed(() =>
    cn('truncate', this.isDisabled() ? 'text-disabled' : 'text-muted'),
  );

  protected readonly triggerIconClass = computed(() =>
    cn('shrink-0', this.isDisabled() ? 'text-disabled' : 'text-muted'),
  );

  protected readonly trailingIconClass = computed(() =>
    cn(
      'pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center',
      this.isDisabled() ? 'text-disabled' : 'text-muted',
    ),
  );

  protected readonly chevronClass = computed(() =>
    cn(
      'transition-transform duration-150 motion-reduce:transition-none',
      this.open() ? 'rotate-180' : '',
    ),
  );

  protected readonly dropdownPanelClass = DROPDOWN_PANEL_CLASSES;

  constructor() {
    effect(() => {
      if (this.isDisabled() && this.open()) {
        this.closeDropdown(false);
      }
    });

    effect(() => {
      const inputEl = this.searchInput()?.nativeElement;
      if (inputEl && this.open() && this.searchable()) {
        inputEl.focus();
      }
    });
  }

  ngAfterContentChecked(): void {
    this.controlSync.connect();
  }

  writeValue(value: T | null | undefined): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.controlSync.setDisabled(isDisabled);
  }

  protected toggleDropdown(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.open()) {
      this.closeDropdown(false);
      return;
    }

    this.openDropdown(null);
  }

  protected clear(event: Event): void {
    event.stopPropagation();

    if (this.isDisabled() || !this.clearable() || !this.hasValue()) {
      return;
    }

    this.value.set(null);
    this.onChangeFn?.(null);
    this.markAsTouched();
    this.triggerButton()?.nativeElement.focus();
  }

  protected selectOption(option: MnvSelectOption<T>): void {
    if (this.isDisabled() || option.disabled) {
      return;
    }

    this.value.set(option.value);
    this.onChangeFn?.(option.value);
    this.markAsTouched();
    this.closeDropdown(true);
  }

  protected isOptionSelected(option: MnvSelectOption<T>): boolean {
    const current = this.value();
    if (current === null || current === undefined) {
      return false;
    }
    return this.compareWith()(current, option.value);
  }

  protected getOptionId(index: number): string {
    return `${this.listboxId}-option-${index}`;
  }

  protected optionClass(option: MnvSelectOption<T>, index: number): string {
    const selected = this.isOptionSelected(option);
    const active = this.activeIndex() === index;

    if (option.disabled) {
      return cn(OPTION_BASE_CLASSES, 'text-disabled cursor-not-allowed');
    }

    if (selected) {
      return cn(
        OPTION_BASE_CLASSES,
        'bg-primary-soft text-primary-soft-fg cursor-pointer',
        active ? 'bg-primary-soft-hover' : '',
      );
    }

    return cn(
      OPTION_BASE_CLASSES,
      'text-foreground cursor-pointer hover:bg-surface-hover',
      active ? 'bg-surface-hover' : '',
    );
  }

  protected optionIconClass(option: MnvSelectOption<T>): string {
    if (option.disabled) {
      return 'shrink-0 text-disabled';
    }
    return cn('shrink-0', this.isOptionSelected(option) ? 'text-primary' : 'text-muted');
  }

  protected optionDescriptionClass(option: MnvSelectOption<T>): string {
    return cn('text-xs', option.disabled ? 'text-disabled' : 'text-muted');
  }

  protected onOptionMouseEnter(option: MnvSelectOption<T>, index: number): void {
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
      handleListKeydown(event, this.navigator, this.keyboardActions);
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.openDropdown('first');
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.openDropdown('last');
        break;
      case 'Enter':
      case ' ':
      case 'Spacebar':
        event.preventDefault();
        this.openDropdown(null);
        break;
    }
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    if (this.isDisabled() || event.key === 'Home' || event.key === 'End') {
      return;
    }
    handleListKeydown(event, this.navigator, this.keyboardActions);
  }

  protected onControlBlur(event: FocusEvent): void {
    if (this.dropdown.contains(event.relatedTarget)) {
      return;
    }
    this.markAsTouched();
  }

  private openDropdown(fallbackEdge: 'first' | 'last' | null): void {
    if (!this.dropdown.isBrowser) {
      return;
    }

    this.searchQuery.set('');
    this.open.set(true);
    this.highlightInitialOption(fallbackEdge);

    void this.dropdown.show().then(() => {
      if (!this.open()) {
        return;
      }

      this.dropdown.reposition();
      this.searchInput()?.nativeElement.focus();
      this.dropdown.scrollOptionIntoView(this.activeIndex());
    });
  }

  private highlightInitialOption(fallbackEdge: 'first' | 'last' | null): void {
    const selectedIndex = this.filteredOptions().findIndex(
      (option) => !option.disabled && this.isOptionSelected(option),
    );
    if (selectedIndex < 0 && fallbackEdge) {
      this.navigator.activateEdge(fallbackEdge);
      return;
    }
    this.navigator.activate(selectedIndex);
  }

  private closeDropdown(restoreFocus: boolean): void {
    this.open.set(false);
    this.navigator.reset();
    this.searchQuery.set('');
    this.dropdown.close();

    if (restoreFocus) {
      this.triggerButton()?.nativeElement.focus();
    }
  }

  private selectActiveOption(): void {
    const option = this.filteredOptions()[this.activeIndex()];
    if (option) {
      this.selectOption(option);
    }
  }

  private markAsTouched(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
  }
}
