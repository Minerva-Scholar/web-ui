import {
  AfterContentChecked,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { injectSwitchState, NgpSwitch } from 'ng-primitives/switch';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MNV_FORM_FIELD_CONTROL, MNV_FORM_FIELD_STATE, MnvFormFieldControl } from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';

export type MnvSwitchSize = 'sm' | 'md' | 'lg';
export type MnvSwitchLabelPosition = 'right' | 'left';

const SWITCH_HOST_SIZE_CLASSES: Record<MnvSwitchSize, string> = {
  sm: 'min-h-control-sm',
  md: 'min-h-control-md',
  lg: 'min-h-control-lg',
};

const SWITCH_TRACK_SIZE_CLASSES: Record<MnvSwitchSize, string> = {
  sm: 'w-7.5 h-4.5',
  md: 'w-8.5 h-5',
  lg: 'w-10.5 h-6',
};

const SWITCH_THUMB_SIZE_CLASSES: Record<MnvSwitchSize, string> = {
  sm: 'size-3',
  md: 'size-3.5',
  lg: 'size-4.5',
};

const SWITCH_HOST_BASE_CLASSES =
  'group inline-flex items-center gap-tight rounded-default font-sans text-base select-none';

const SWITCH_TRACK_BASE_CLASSES =
  'inline-flex items-center shrink-0 rounded-full border p-0.5 transition-colors';

const SWITCH_TRACK_UNCHECKED_CLASSES =
  'bg-surface-muted border-control hover:border-hover group-hover:border-hover';

const SWITCH_TRACK_CHECKED_CLASSES =
  'bg-primary border-primary hover:bg-primary-hover group-hover:bg-primary-hover';

const SWITCH_TRACK_INVALID_UNCHECKED_CLASSES =
  'bg-surface-muted border-destructive hover:border-destructive group-hover:border-destructive';

const SWITCH_TRACK_INVALID_CHECKED_CLASSES =
  'bg-primary border-destructive hover:bg-primary-hover group-hover:bg-primary-hover';

const SWITCH_TRACK_DISABLED_CLASSES = 'bg-disabled border-disabled cursor-not-allowed';

const SWITCH_THUMB_BASE_CLASSES =
  'pointer-events-none block rounded-full shadow-sm transition-transform motion-reduce:transition-none';

@Component({
  selector: 'mnv-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpSwitch,
      inputs: ['ngpSwitchChecked: checked', 'ngpSwitchDisabled: disabled'],
      outputs: ['ngpSwitchCheckedChange: checkedChange'],
    },
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MnvSwitchComponent),
      multi: true,
    },
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvSwitchComponent),
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'id()',
    '[attr.aria-label]': 'ariaLabel() ?? null',
    '[attr.aria-labelledby]': 'ariaLabelledby() ?? null',
    '[attr.aria-describedby]': 'resolvedDescribedBy()',
    '[attr.aria-invalid]': 'isInvalid() ? "true" : null',
    '[attr.aria-required]': 'isRequired() ? "true" : null',
    '(blur)': 'onBlur()',
  },
  template: `
    <span [class]="trackClass()" aria-hidden="true">
      <span [class]="thumbClass()"></span>
    </span>
    <span class="flex flex-col empty:hidden"
      ><ng-content />
      @if (description(); as descriptionText) {
        <span [id]="descriptionId()" [class]="descriptionClass()">{{ descriptionText }}</span>
      }
    </span>
  `,
})
export class MnvSwitchComponent
  implements AfterContentChecked, ControlValueAccessor, MnvFormFieldControl
{
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });
  private readonly state = injectSwitchState();
  private readonly fallbackId = uniqueId('mnv-switch');

  private onChangeFn?: (value: boolean) => void;
  private onTouchedFn?: () => void;

  readonly size = input<MnvSwitchSize>('lg');
  readonly description = input<string | undefined>(undefined);
  readonly labelPosition = input<MnvSwitchLabelPosition>('right');
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });
  readonly class = input<string>('');

  private readonly controlSync = createFormControlSync({ includeRequiredTrue: true });

  readonly errors = this.controlSync.errors;
  readonly currentLength = signal(0).asReadonly();
  readonly nativeMaxLength = signal<number | undefined>(undefined).asReadonly();

  protected readonly isChecked = computed(() => Boolean(this.state().checked()));
  readonly isDisabled = computed(
    () => Boolean(this.state().disabled()) || this.controlSync.disabled(),
  );
  readonly isRequired = computed(() => this.required() || this.controlSync.required());
  readonly isInvalid = computed(
    () => this.controlSync.invalid() && (this.controlSync.touched() || this.controlSync.dirty()),
  );

  protected readonly descriptionId = computed(() => `${this.id()}-switch-description`);

  protected readonly resolvedDescribedBy = computed(() => {
    const ids = [
      this.ariaDescribedby(),
      this.formFieldState?.describedBy(),
      this.description() ? this.descriptionId() : null,
    ].filter((value): value is string => Boolean(value));
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly hostClass = computed(() =>
    cn(
      SWITCH_HOST_BASE_CLASSES,
      SWITCH_HOST_SIZE_CLASSES[this.size()],
      this.labelPosition() === 'left' ? 'flex-row-reverse' : 'flex-row',
      this.isInvalid() ? 'focus-visible:focus-ring-destructive' : 'focus-visible:focus-ring',
      this.isDisabled() ? 'text-disabled cursor-not-allowed' : 'text-foreground cursor-pointer',
      this.class(),
    ),
  );

  protected readonly trackClass = computed(() => {
    let stateClasses: string;
    if (this.isDisabled()) {
      stateClasses = SWITCH_TRACK_DISABLED_CLASSES;
    } else if (this.isInvalid()) {
      stateClasses = this.isChecked()
        ? SWITCH_TRACK_INVALID_CHECKED_CLASSES
        : SWITCH_TRACK_INVALID_UNCHECKED_CLASSES;
    } else {
      stateClasses = this.isChecked()
        ? SWITCH_TRACK_CHECKED_CLASSES
        : SWITCH_TRACK_UNCHECKED_CLASSES;
    }

    return cn(SWITCH_TRACK_BASE_CLASSES, SWITCH_TRACK_SIZE_CLASSES[this.size()], stateClasses);
  });

  protected readonly thumbClass = computed(() =>
    cn(
      SWITCH_THUMB_BASE_CLASSES,
      SWITCH_THUMB_SIZE_CLASSES[this.size()],
      this.isDisabled() ? 'bg-surface border border-disabled shadow-none' : 'bg-surface',
      this.isChecked() ? 'translate-x-full' : 'translate-x-0',
    ),
  );

  protected readonly descriptionClass = computed(() =>
    cn('text-sm leading-snug', this.isDisabled() ? 'text-disabled' : 'text-muted'),
  );

  constructor() {
    this.state()
      .checkedChange.pipe(takeUntilDestroyed())
      .subscribe((checked) => {
        this.onChangeFn?.(checked);
        this.controlSync.sync();
      });

    // NgpSwitch aplica seu próprio id/atributos no host; sincronizamos em um único efeito após o render.
    afterRenderEffect(() => {
      this.applyHostAttribute('id', this.id());
      this.applyHostAttribute('aria-label', this.ariaLabel() ?? null);
      this.applyHostAttribute('aria-labelledby', this.ariaLabelledby() ?? null);
      this.applyHostAttribute('aria-describedby', this.resolvedDescribedBy());
      this.applyHostAttribute('aria-invalid', this.isInvalid() ? 'true' : null);
      this.applyHostAttribute('aria-required', this.isRequired() ? 'true' : null);
    });
  }

  ngAfterContentChecked(): void {
    this.controlSync.connect();
  }

  writeValue(value: boolean | null | undefined): void {
    this.state().setChecked(Boolean(value), { emit: false });
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.controlSync.setDisabled(isDisabled);
    this.state().setDisabled(isDisabled);
  }

  protected onBlur(): void {
    this.onTouchedFn?.();
    this.controlSync.sync();
  }

  private applyHostAttribute(attribute: string, value: string | null): void {
    if (value !== null) {
      this.elementRef.nativeElement.setAttribute(attribute, value);
    } else {
      this.elementRef.nativeElement.removeAttribute(attribute);
    }
  }
}
