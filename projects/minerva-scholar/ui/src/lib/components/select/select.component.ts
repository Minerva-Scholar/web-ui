import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  model,
  OnInit,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  NgControl,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';
import {
  MNV_FORM_FIELD_CONTROL,
  MNV_FORM_FIELD_STATE,
  MnvFormFieldControl,
} from '../form-field';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvSelectCompareFn, MnvSelectOption, MnvSelectSize } from './select.types';

const SELECT_SIZE_CLASSES: Record<MnvSelectSize, string> = {
  sm: 'h-control-sm px-2.5 text-sm',
  md: 'h-control-md px-3 text-base',
  lg: 'h-control-lg px-3.5 text-base',
};

const BASE_TRIGGER_CLASSES =
  'relative w-full rounded-default border transition-colors flex items-center gap-tight text-left';

const DEFAULT_STATE_CLASSES =
  'bg-surface text-foreground border-default hover:border-hover cursor-pointer focus-visible:focus-ring';

const INVALID_STATE_CLASSES =
  'bg-surface text-foreground border-destructive ring-1 ring-inset ring-destructive cursor-pointer focus-visible:focus-ring-destructive';

const DISABLED_STATE_CLASSES =
  'bg-disabled text-disabled border-disabled cursor-not-allowed';

const SEARCH_INPUT_CLASSES =
  'w-full h-control-sm pl-8 pr-2.5 rounded-default border border-default bg-surface text-sm text-foreground placeholder:text-muted focus-visible:focus-ring [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none';

const OPTION_BASE_CLASSES =
  'min-h-control-md px-3 py-2 rounded-default flex items-center justify-between gap-tight text-left transition-colors select-none';

@Component({
  selector: 'mnv-select',
  imports: [MnvIconComponent, MnvIconButtonComponent],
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
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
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
              <svg class="size-3.5 animate-spin shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z"
                />
              </svg>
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

      @if (open()) {
        <div
          class="absolute left-0 top-full mt-1 w-full rounded-lg border border-default bg-surface shadow-md z-40 overflow-hidden"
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
                #optionEl
                role="option"
                [id]="getOptionId(index)"
                [class]="optionClass(option, index)"
                [attr.aria-selected]="isOptionSelected(option) ? 'true' : 'false'"
                [attr.aria-disabled]="option.disabled ? 'true' : null"
                [attr.data-selected]="isOptionSelected(option) ? '' : null"
                [attr.data-active]="activeIndex() === index ? '' : null"
                [attr.data-disabled]="option.disabled ? '' : null"
                (pointerdown)="$event.preventDefault()"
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
      }
    </div>
  `,
})
export class MnvSelectComponent<T = unknown>
  implements ControlValueAccessor, OnInit, MnvFormFieldControl
{
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });

  private readonly triggerButton = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly optionElements = viewChildren<ElementRef<HTMLElement>>('optionEl');

  private readonly fallbackId = uniqueId('mnv-select');
  protected readonly listboxId = uniqueId('mnv-select-listbox');

  private ngControl: NgControl | null = null;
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
  protected readonly activeIndex = signal(-1);

  private readonly controlInvalid = signal(false);
  private readonly controlTouched = signal(false);
  private readonly controlDirty = signal(false);
  private readonly controlDisabled = signal(false);
  private readonly controlRequired = signal(false);
  private readonly controlErrors = signal<ValidationErrors | null>(null);

  readonly errors = this.controlErrors.asReadonly();
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  readonly isDisabled = computed(() => this.disabled() || this.controlDisabled());
  readonly isRequired = computed(() => this.required() || this.controlRequired());
  readonly isInvalid = computed(
    () => this.controlInvalid() && (this.controlTouched() || this.controlDirty()),
  );

  protected readonly hasAnyError = computed(() => this.controlInvalid());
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

  protected readonly filteredOptions = computed<readonly MnvSelectOption<T>[]>(() => {
    const allOptions = this.options();
    if (!this.searchable()) {
      return allOptions;
    }

    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return allOptions;
    }

    return allOptions.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        (option.description?.toLowerCase().includes(query) ?? false),
    );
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
    cn('transition-transform duration-150', this.open() ? 'rotate-180' : ''),
  );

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

  ngOnInit(): void {
    this.ngControl = this.injector.get(NgControl, null, { optional: true, self: true });
    const control = this.ngControl?.control;
    if (!control) {
      return;
    }

    this.syncFromControl(control);
    control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.syncFromControl(control);
    });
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
    this.controlDisabled.set(isDisabled);
  }

  protected toggleDropdown(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.open()) {
      this.closeDropdown(false);
      return;
    }

    this.openDropdown(false);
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
      this.activeIndex.set(index);
    }
  }

  protected onSearchInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.searchQuery.set(query);
    this.activeIndex.set(this.findFirstEnabledIndex());
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!this.open()) {
          this.openDropdown(true, 1);
        } else {
          this.moveActiveIndex(1);
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.open()) {
          this.openDropdown(true, -1);
        } else {
          this.moveActiveIndex(-1);
        }
        break;
      }
      case 'Home': {
        if (this.open()) {
          event.preventDefault();
          const first = this.findFirstEnabledIndex();
          this.activeIndex.set(first);
          if (first >= 0) {
            this.scrollOptionIntoView(first);
          }
        }
        break;
      }
      case 'End': {
        if (this.open()) {
          event.preventDefault();
          const last = this.findLastEnabledIndex();
          this.activeIndex.set(last);
          if (last >= 0) {
            this.scrollOptionIntoView(last);
          }
        }
        break;
      }
      case 'Enter':
      case ' ':
      case 'Spacebar': {
        event.preventDefault();
        if (!this.open()) {
          this.openDropdown(false);
        } else {
          this.selectActiveOption();
        }
        break;
      }
      case 'Escape': {
        if (this.open()) {
          event.preventDefault();
          event.stopPropagation();
          this.closeDropdown(true);
        }
        break;
      }
    }
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        this.moveActiveIndex(1);
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        this.moveActiveIndex(-1);
        break;
      }
      case 'Enter': {
        event.preventDefault();
        this.selectActiveOption();
        break;
      }
      case 'Escape': {
        event.preventDefault();
        event.stopPropagation();
        this.closeDropdown(true);
        break;
      }
    }
  }

  protected onControlBlur(event: FocusEvent): void {
    const nextTarget = event.relatedTarget as Node | null;
    if (nextTarget && this.elementRef.nativeElement.contains(nextTarget)) {
      return;
    }
    this.markAsTouched();
  }

  protected onDocumentPointerDown(event: Event): void {
    if (!this.open()) {
      return;
    }

    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.closeDropdown(false);
      this.markAsTouched();
    }
  }

  private openDropdown(highlightOption: boolean, direction: 1 | -1 = 1): void {
    this.searchQuery.set('');
    this.open.set(true);

    const selectedIndex = this.findSelectedEnabledIndex();
    if (selectedIndex >= 0) {
      this.activeIndex.set(selectedIndex);
      return;
    }

    if (highlightOption) {
      const targetIndex =
        direction === 1 ? this.findFirstEnabledIndex() : this.findLastEnabledIndex();
      this.activeIndex.set(targetIndex);
      return;
    }

    this.activeIndex.set(-1);
  }

  private closeDropdown(restoreFocus: boolean): void {
    this.open.set(false);
    this.activeIndex.set(-1);
    this.searchQuery.set('');

    if (restoreFocus) {
      this.triggerButton()?.nativeElement.focus();
    }
  }

  private selectActiveOption(): void {
    const index = this.activeIndex();
    const opts = this.filteredOptions();
    if (index < 0 || index >= opts.length) {
      return;
    }

    const option = opts[index];
    if (!option.disabled) {
      this.selectOption(option);
    }
  }

  private moveActiveIndex(direction: 1 | -1): void {
    const opts = this.filteredOptions();
    if (opts.length === 0) {
      this.activeIndex.set(-1);
      return;
    }

    const current = this.activeIndex();
    const start =
      current >= 0 && current < opts.length ? current : direction === 1 ? -1 : opts.length;

    for (let offset = 1; offset <= opts.length; offset++) {
      const candidateIndex = (start + direction * offset + opts.length) % opts.length;
      if (!opts[candidateIndex].disabled) {
        this.activeIndex.set(candidateIndex);
        this.scrollOptionIntoView(candidateIndex);
        return;
      }
    }

    this.activeIndex.set(-1);
  }

  private findSelectedEnabledIndex(): number {
    return this.filteredOptions().findIndex(
      (option) => !option.disabled && this.isOptionSelected(option),
    );
  }

  private findFirstEnabledIndex(): number {
    return this.filteredOptions().findIndex((option) => !option.disabled);
  }

  private findLastEnabledIndex(): number {
    const opts = this.filteredOptions();
    for (let i = opts.length - 1; i >= 0; i--) {
      if (!opts[i].disabled) {
        return i;
      }
    }
    return -1;
  }

  private scrollOptionIntoView(index: number): void {
    const optionEl = this.optionElements()[index]?.nativeElement;
    optionEl?.scrollIntoView?.({ block: 'nearest' });
  }

  private markAsTouched(): void {
    this.onTouchedFn?.();
    const control = this.ngControl?.control;
    if (control) {
      this.syncFromControl(control);
    }
  }

  private syncFromControl(control: AbstractControl): void {
    this.controlInvalid.set(Boolean(control.invalid));
    this.controlTouched.set(Boolean(control.touched));
    this.controlDirty.set(Boolean(control.dirty));
    this.controlDisabled.set(Boolean(control.disabled));
    this.controlRequired.set(control.hasValidator(Validators.required));
    this.controlErrors.set(control.errors ?? null);
  }
}
