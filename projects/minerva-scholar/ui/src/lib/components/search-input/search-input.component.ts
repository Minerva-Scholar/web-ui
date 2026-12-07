import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';
import {
  MNV_FORM_FIELD_CONTROL,
  MNV_FORM_FIELD_STATE,
  MnvFormFieldControl,
} from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvInputSize } from '../input/input.directive';

const SEARCH_SIZE_CLASSES: Record<MnvInputSize, string> = {
  sm: 'h-control-sm px-2.5 text-sm',
  md: 'h-control-md px-3 text-base',
  lg: 'h-control-lg px-3.5 text-base',
};

const BASE_INPUT_CLASSES =
  'w-full rounded-default border transition-colors placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none';

const DEFAULT_STATE_CLASSES =
  'bg-surface text-foreground border-default focus-visible:focus-ring';
const INVALID_STATE_CLASSES =
  'bg-surface text-foreground border-destructive ring-1 ring-inset ring-destructive focus-visible:focus-ring-destructive';
const DISABLED_STATE_CLASSES =
  'bg-disabled text-disabled border-disabled cursor-not-allowed';

@Component({
  selector: 'mnv-search-input',
  imports: [MnvIconComponent, MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvSearchInputComponent),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvSearchInputComponent),
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.data-empty]': 'isEmpty() ? "" : null',
    '[attr.data-invalid]': 'hasAnyError() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-loading]': 'loading() ? "" : null',
  },
  template: `
    <div class="relative flex items-center w-full">
      <span [class]="leadingIconClass()" aria-hidden="true">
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
          <mnv-icon name="magnifying-glass" size="sm" />
        }
      </span>

      <input
        #searchInput
        type="search"
        [class]="inputClass()"
        [value]="value()"
        [placeholder]="placeholder()"
        [disabled]="isDisabled()"
        [required]="isRequired()"
        [attr.id]="id()"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-describedby]="resolvedDescribedBy()"
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
        [attr.aria-busy]="loading() ? 'true' : null"
        [attr.minlength]="formFieldState?.minLength() ?? null"
        [attr.maxlength]="formFieldState?.maxLength() ?? null"
        [attr.data-invalid]="hasAnyError() ? '' : null"
        [attr.data-disabled]="isDisabled() ? '' : null"
        (input)="onInput($event)"
        (blur)="onBlur()"
        (keydown.escape)="onEscape($event)"
      />

      @if (showClear()) {
        <button
          type="button"
          mnvIconButton="x"
          variant="ghost"
          size="sm"
          class="absolute right-1"
          aria-label="Limpar busca"
          (click)="clear()"
        ></button>
      }
    </div>
  `,
})
export class MnvSearchInputComponent implements ControlValueAccessor, OnInit, MnvFormFieldControl {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  private readonly fallbackId = uniqueId('mnv-search-input');
  private onChangeFn?: (value: string) => void;
  private onTouchedFn?: () => void;
  private debounceTimerId: ReturnType<typeof setTimeout> | null = null;

  readonly value = model<string>('');
  readonly size = input<MnvInputSize>('lg');
  readonly placeholder = input<string>('Buscar...');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly clearable = input(true, { transform: booleanAttribute });
  readonly debounceMs = input(0, { transform: numberAttribute });
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' });
  readonly class = input<string>('');

  readonly searchChange = output<string>();
  readonly cleared = output<void>();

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
  protected readonly isEmpty = computed(() => this.value().length === 0);
  protected readonly showClear = computed(
    () => this.clearable() && this.value().length > 0 && !this.isDisabled(),
  );

  protected readonly resolvedDescribedBy = computed(() => {
    const ids = [this.ariaDescribedby(), this.formFieldState?.describedBy()].filter(
      (entry): entry is string => Boolean(entry),
    );
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly hostClass = computed(() => cn('block w-full', this.class()));

  protected readonly leadingIconClass = computed(() =>
    cn(
      'pointer-events-none absolute left-3 inline-flex items-center justify-center',
      this.isDisabled() ? 'text-disabled' : 'text-muted',
    ),
  );

  protected readonly inputClass = computed(() => {
    const stateClasses = this.isDisabled()
      ? DISABLED_STATE_CLASSES
      : this.isInvalid()
        ? INVALID_STATE_CLASSES
        : DEFAULT_STATE_CLASSES;

    return cn(
      BASE_INPUT_CLASSES,
      SEARCH_SIZE_CLASSES[this.size()],
      'pl-9',
      this.showClear() ? 'pr-9' : '',
      stateClasses,
    );
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.clearDebounceTimer());
  }

  ngOnInit(): void {
    this.controlSync.connect();
  }

  writeValue(value: string | null | undefined): void {
    const normalized = value === null || value === undefined ? '' : String(value);
    this.value.set(normalized);
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.controlSync.setDisabled(isDisabled);
  }

  clear(): void {
    if (this.isDisabled() || !this.clearable() || this.value().length === 0) {
      return;
    }

    this.clearDebounceTimer();
    this.value.set('');

    const inputEl = this.searchInput()?.nativeElement;
    if (inputEl && inputEl.value !== '') {
      inputEl.value = '';
    }

    this.onChangeFn?.('');
    this.controlSync.sync();
    this.searchChange.emit('');
    this.cleared.emit();
    inputEl?.focus();
  }

  protected onInput(event: Event): void {
    if (this.isDisabled()) {
      return;
    }

    const nextValue = (event.target as HTMLInputElement).value;
    this.value.set(nextValue);
    this.onChangeFn?.(nextValue);
    this.controlSync.sync();
    this.emitSearchChange(nextValue);
  }

  protected onBlur(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
  }

  protected onEscape(event: Event): void {
    if (this.isDisabled() || !this.clearable() || this.value().length === 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.clear();
  }

  private emitSearchChange(nextValue: string): void {
    this.clearDebounceTimer();

    const delay = this.debounceMs();
    if (Number.isFinite(delay) && delay > 0) {
      this.debounceTimerId = setTimeout(() => {
        this.debounceTimerId = null;
        this.searchChange.emit(nextValue);
      }, delay);
      return;
    }

    this.searchChange.emit(nextValue);
  }

  private clearDebounceTimer(): void {
    if (this.debounceTimerId !== null) {
      clearTimeout(this.debounceTimerId);
      this.debounceTimerId = null;
    }
  }
}
