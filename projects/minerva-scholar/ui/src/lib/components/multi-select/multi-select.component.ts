import { isPlatformBrowser } from '@angular/common';
import {
  AfterContentChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  createEnvironmentInjector,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  EnvironmentInjector,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  PLATFORM_ID,
  signal,
  TemplateRef,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  createOverlay,
  NgpOverlay,
  NgpOverlayTemplateContext,
  NgpPlacement,
} from 'ng-primitives/portal';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { normalizeForSearch } from '../../utils/text-search';
import { MnvIconButtonComponent } from '../button/button.component';
import { MNV_FORM_FIELD_CONTROL, MNV_FORM_FIELD_STATE, MnvFormFieldControl } from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvLoaderComponent } from '../loader/loader.component';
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

const DROPDOWN_OFFSET = 4;
const VIEWPORT_SHIFT_PADDING = 8;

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
          #dropdownPanel
          data-overlay
          [class]="dropdownPanelClass"
          [attr.data-placement]="resolvedPlacement()"
          [style.left.px]="overlayPosition().x ?? 0"
          [style.top.px]="overlayPosition().y ?? 0"
          [style.width.px]="panelWidth()"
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
                  (keydown)="onSearchKeydown($event)"
                />
              </div>
            </div>
          }

          <div
            [id]="listboxId()"
            role="listbox"
            aria-multiselectable="true"
            [attr.aria-label]="ariaLabel() || null"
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
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  protected readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });

  private readonly triggerButton = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly dropdownTemplate =
    viewChild<TemplateRef<NgpOverlayTemplateContext<unknown>>>('dropdownTemplate');
  private readonly dropdownPanel = viewChild<ElementRef<HTMLElement>>('dropdownPanel');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  private readonly fallbackId = uniqueId('mnv-multi-select');
  private readonly overlayRef = signal<NgpOverlay<unknown> | null>(null);
  private readonly overlayPlacement = signal<NgpPlacement>('bottom-start').asReadonly();
  private overlayInjector: EnvironmentInjector | null = null;
  private closingOverlay = false;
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
  protected readonly panelWidth = signal<number | null>(null);
  protected readonly searchQuery = signal('');
  protected readonly activeIndex = signal(-1);
  protected readonly overlayPosition = computed(
    () => this.overlayRef()?.position() ?? { x: 0, y: 0 },
  );
  protected readonly resolvedPlacement = computed<'top' | 'bottom'>(() =>
    this.overlayRef()?.finalPlacement()?.startsWith('top') ? 'top' : 'bottom',
  );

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

  protected readonly filteredOptions = computed(() => {
    const query = normalizeForSearch(this.searchQuery());
    const allOptions = this.options();
    if (!query) {
      return allOptions;
    }

    return allOptions.filter(
      (option) =>
        normalizeForSearch(option.label).includes(query) ||
        normalizeForSearch(option.description).includes(query),
    );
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
        this.open.set(false);
        this.searchQuery.set('');
        this.activeIndex.set(-1);
        this.destroyOverlay();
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

    effect((onCleanup) => {
      if (this.isBrowser && this.open()) {
        onCleanup(this.listenToPage());
      }
    });

    this.destroyRef.onDestroy(() => {
      this.destroyOverlay();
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

    this.activeIndex.set(index);
    this.toggleOption(option.value);
  }

  protected onOptionPointerEnter(option: MnvMultiSelectOption<T>, index: number): void {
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
      case 'ArrowDown':
        event.preventDefault();
        if (!this.open()) {
          this.openDropdown('first');
        } else {
          this.moveActiveIndex(1);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.open()) {
          this.openDropdown('last');
        } else {
          this.moveActiveIndex(-1);
        }
        break;
      case 'Home':
        if (this.open()) {
          event.preventDefault();
          this.activeIndex.set(this.findFirstEnabledIndex());
          this.scrollActiveOptionIntoView();
        }
        break;
      case 'End':
        if (this.open()) {
          event.preventDefault();
          this.activeIndex.set(this.findLastEnabledIndex());
          this.scrollActiveOptionIntoView();
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!this.open()) {
          this.openDropdown('first');
        } else {
          this.toggleActiveOption();
        }
        break;
      case 'Escape':
        if (this.open()) {
          event.preventDefault();
          event.stopPropagation();
          this.closeDropdown(true);
        }
        break;
      case 'Tab':
        if (this.open()) {
          this.closeDropdown(true);
        }
        break;
    }
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveActiveIndex(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveActiveIndex(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.activeIndex.set(this.findFirstEnabledIndex());
        this.scrollActiveOptionIntoView();
        break;
      case 'End':
        event.preventDefault();
        this.activeIndex.set(this.findLastEnabledIndex());
        this.scrollActiveOptionIntoView();
        break;
      case 'Enter':
        event.preventDefault();
        this.toggleActiveOption();
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.closeDropdown(true);
        break;
      case 'Tab':
        this.closeDropdown(true);
        break;
    }
  }

  protected keepFocus(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) {
      event.preventDefault();
    }
  }

  protected onTriggerBlur(): void {
    if (!this.open()) {
      this.markAsTouched();
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const relatedTarget = event.relatedTarget;
    if (!(relatedTarget instanceof Node)) {
      return;
    }
    if (this.isInsideComponentOrPanel(relatedTarget)) {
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

  private listenToPage(): () => void {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    this.document.addEventListener(
      'pointerdown',
      (event) => this.onPagePointerDown(event),
      options,
    );
    this.document.defaultView?.addEventListener('resize', () => this.onWindowResize(), options);

    return () => listeners.abort();
  }

  private onPagePointerDown(event: Event): void {
    if (this.open() && !this.isInsideComponentOrPanel(event.target)) {
      this.closeDropdown(false);
    }
  }

  private onWindowResize(): void {
    this.syncPanelWidth();
    this.overlayRef()?.updatePosition();
  }
  private openDropdown(initialEdge: 'first' | 'last'): void {
    this.syncPanelWidth();
    this.searchQuery.set('');
    this.open.set(true);
    this.activeIndex.set(
      initialEdge === 'first' ? this.findFirstEnabledIndex() : this.findLastEnabledIndex(),
    );

    if (!this.isBrowser) {
      return;
    }

    const overlay = this.ensureOverlay();
    void overlay.show({ skipCooldown: true });
  }

  private closeDropdown(restoreFocus: boolean): void {
    if (!this.open()) {
      return;
    }

    this.open.set(false);
    this.searchQuery.set('');
    this.activeIndex.set(-1);
    this.destroyOverlay();
    this.markAsTouched();

    if (restoreFocus) {
      this.triggerButton()?.nativeElement.focus();
    }
  }

  private ensureOverlay(): NgpOverlay<unknown> {
    const existing = this.overlayRef();
    if (existing) {
      return existing;
    }

    const triggerElement = this.triggerButton()?.nativeElement ?? this.elementRef.nativeElement;
    const overlayInjector = createEnvironmentInjector([], this.environmentInjector);
    this.overlayInjector = overlayInjector;

    const overlay = createOverlay({
      content: this.dropdownTemplate,
      triggerElement,
      injector: overlayInjector,
      viewContainerRef: this.viewContainerRef,
      container: 'body',
      placement: this.overlayPlacement,
      offset: DROPDOWN_OFFSET,
      flip: true,
      shift: { padding: VIEWPORT_SHIFT_PADDING },
      strategy: 'fixed',
      scrollBehaviour: 'reposition',
      closeOnOutsideClick: true,
      closeOnEscape: true,
      restoreFocus: false,
      cooldown: 0,
      onClose: (origin) => this.handleOverlayClose(origin),
    });

    this.overlayRef.set(overlay);
    return overlay;
  }

  private handleOverlayClose(origin: string | null): void {
    if (this.closingOverlay || !this.open()) {
      return;
    }

    this.open.set(false);
    this.searchQuery.set('');
    this.activeIndex.set(-1);
    this.destroyOverlay();
    this.markAsTouched();

    if (origin === 'keyboard') {
      this.triggerButton()?.nativeElement.focus();
    }
  }

  private destroyOverlay(): void {
    if (this.closingOverlay) {
      return;
    }

    this.closingOverlay = true;
    try {
      const overlay = this.overlayRef();
      const overlayInjector = this.overlayInjector;
      this.overlayRef.set(null);
      this.overlayInjector = null;

      overlay?.destroy();
      overlayInjector?.destroy();
    } finally {
      this.closingOverlay = false;
    }
  }

  private syncPanelWidth(): void {
    if (!this.isBrowser) {
      return;
    }

    const triggerEl = this.triggerButton()?.nativeElement;
    if (!triggerEl) {
      return;
    }

    this.panelWidth.set(triggerEl.getBoundingClientRect().width);
  }

  private isInsideComponentOrPanel(target: EventTarget | null): boolean {
    if (!(target instanceof Node)) {
      return false;
    }

    if (this.elementRef.nativeElement.contains(target)) {
      return true;
    }

    const panelEl = this.dropdownPanel()?.nativeElement;
    if (panelEl?.contains(target)) {
      return true;
    }

    const overlayElements = this.overlayRef()?.getElements() ?? [];
    return overlayElements.some((element) => element.contains(target));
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

  private moveActiveIndex(step: 1 | -1): void {
    const options = this.filteredOptions();
    if (options.length === 0) {
      this.activeIndex.set(-1);
      return;
    }

    const current = this.activeIndex();
    let candidate = current;

    for (let offset = 0; offset < options.length; offset++) {
      candidate =
        candidate < 0
          ? step === 1
            ? 0
            : options.length - 1
          : (candidate + step + options.length) % options.length;

      if (!options[candidate]?.disabled) {
        this.activeIndex.set(candidate);
        this.scrollActiveOptionIntoView();
        return;
      }
    }

    this.activeIndex.set(-1);
  }

  private findFirstEnabledIndex(): number {
    return this.filteredOptions().findIndex((option) => !option.disabled);
  }

  private findLastEnabledIndex(): number {
    const options = this.filteredOptions();
    for (let index = options.length - 1; index >= 0; index--) {
      if (!options[index]?.disabled) {
        return index;
      }
    }
    return -1;
  }

  private scrollActiveOptionIntoView(): void {
    const optionId = this.activeOptionId();
    if (!optionId) {
      return;
    }

    const optionEl = this.document.getElementById(optionId);
    if (optionEl && typeof optionEl.scrollIntoView === 'function') {
      optionEl.scrollIntoView({ block: 'nearest' });
    }
  }

  private markAsTouched(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
    this.changeDetectorRef.markForCheck();
  }
}
