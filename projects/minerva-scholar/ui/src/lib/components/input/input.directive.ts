import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NgControl, ValidationErrors, Validators } from '@angular/forms';
import { ngpAutofill } from 'ng-primitives/autofill';
import { ngpInteractions } from 'ng-primitives/interactions';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import {
  MNV_FORM_FIELD_CONTROL,
  MNV_FORM_FIELD_STATE,
  MnvFormFieldControl,
} from '../form-field';

export type MnvInputSize = 'sm' | 'md' | 'lg';

const INPUT_SIZE_CLASSES: Record<MnvInputSize, string> = {
  sm: 'h-control-sm px-2.5 text-sm',
  md: 'h-control-md px-3 text-base',
  lg: 'h-control-lg px-3.5 text-base',
};

const TEXTAREA_SIZE_CLASSES: Record<MnvInputSize, string> = {
  sm: 'min-h-20 px-2.5 py-2 text-sm',
  md: 'min-h-24 px-3 py-2 text-base',
  lg: 'min-h-28 px-3.5 py-2.5 text-base',
};

const BASE_CLASSES = 'w-full rounded-default border transition-colors placeholder:text-muted';
const DEFAULT_STATE_CLASSES =
  'bg-surface text-foreground border-default focus-visible:focus-ring';
const INVALID_STATE_CLASSES =
  'bg-surface text-foreground border-destructive ring-1 ring-inset ring-destructive focus-visible:focus-ring-destructive';
const DISABLED_STATE_CLASSES =
  'bg-disabled text-disabled border-disabled cursor-not-allowed';

@Directive({
  selector: 'input[mnvInput], textarea[mnvInput]',
  providers: [
    {
      provide: MNV_FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => MnvInputDirective),
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'id()',
    '[attr.disabled]': 'isDisabled() ? "" : null',
    '[attr.required]': 'required() ? "" : null',
    '[attr.aria-invalid]': 'isInvalid() ? "true" : null',
    '[attr.aria-describedby]': 'resolvedDescribedBy()',
    '[attr.data-invalid]': 'hasAnyError() ? "" : null',
    '[attr.data-valid]': 'isControlValid() ? "" : null',
    '[attr.data-touched]': 'hasControl() && controlTouched() ? "" : null',
    '[attr.data-pristine]': 'hasControl() && controlPristine() ? "" : null',
    '[attr.data-dirty]': 'hasControl() && controlDirty() ? "" : null',
    '[attr.data-pending]': 'hasControl() && controlPending() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '(input)': 'onDomInput()',
    '(blur)': 'onDomBlur()',
  },
})
export class MnvInputDirective implements OnInit, MnvFormFieldControl {
  private readonly elementRef =
    inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });

  private readonly fallbackId = uniqueId('mnv-input');
  private readonly isTextarea = this.elementRef.nativeElement instanceof HTMLTextAreaElement;
  private appliedFormFieldMaxLength = false;
  private appliedFormFieldMinLength = false;

  readonly size = input<MnvInputSize>('lg');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  private readonly controlValue = signal<string>('');
  private readonly controlInvalid = signal<boolean>(false);
  private readonly controlValid = signal<boolean>(false);
  private readonly controlTouched = signal<boolean>(false);
  private readonly controlPristine = signal<boolean>(true);
  private readonly controlDirty = signal<boolean>(false);
  private readonly controlPending = signal<boolean>(false);
  private readonly controlDisabled = signal<boolean>(false);
  private readonly controlRequired = signal<boolean>(false);
  private readonly controlErrors = signal<ValidationErrors | null>(null);
  private readonly ownMaxLength = signal<number | undefined>(undefined);
  private readonly ownRequired = signal<boolean>(false);

  protected readonly hasControl = computed(() => Boolean(this.ngControl?.control));

  readonly errors = this.controlErrors.asReadonly();

  readonly nativeMaxLength = this.ownMaxLength.asReadonly();

  readonly currentLength = computed(() => this.controlValue().length);

  readonly isDisabled = computed(() => this.disabled() || this.controlDisabled());

  readonly isRequired = computed(() => this.required() || this.ownRequired() || this.controlRequired());

  readonly isInvalid = computed(
    () => this.controlInvalid() && (this.controlTouched() || this.controlDirty()),
  );

  protected readonly hasAnyError = computed(() => this.controlInvalid());

  protected readonly isControlValid = computed(() => this.hasControl() && this.controlValid());

  protected readonly resolvedDescribedBy = computed(() => {
    const ids = [this.ariaDescribedby(), this.formFieldState?.describedBy()].filter(
      (value): value is string => Boolean(value),
    );
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly hostClass = computed(() => {
    const sizeClasses = this.isTextarea
      ? TEXTAREA_SIZE_CLASSES[this.size()]
      : INPUT_SIZE_CLASSES[this.size()];

    const stateClasses = this.isDisabled()
      ? DISABLED_STATE_CLASSES
      : this.isInvalid()
        ? INVALID_STATE_CLASSES
        : DEFAULT_STATE_CLASSES;

    return cn(BASE_CLASSES, sizeClasses, stateClasses, this.class());
  });

  constructor() {
    ngpAutofill({});
    ngpInteractions({
      hover: true,
      press: true,
      focus: true,
      disabled: this.isDisabled,
    });

    effect(() => {
      const maxLength = this.formFieldState?.maxLength();
      const element = this.elementRef.nativeElement;

      if (maxLength !== undefined && maxLength !== null) {
        element.setAttribute('maxlength', String(maxLength));
        this.appliedFormFieldMaxLength = true;
      } else if (this.appliedFormFieldMaxLength) {
        element.removeAttribute('maxlength');
        this.appliedFormFieldMaxLength = false;
      }

      this.syncAttributesFromDom();
    });

    effect(() => {
      const minLength = this.formFieldState?.minLength();
      const element = this.elementRef.nativeElement;

      if (minLength !== undefined && minLength !== null) {
        element.setAttribute('minlength', String(minLength));
        this.appliedFormFieldMinLength = true;
      } else if (this.appliedFormFieldMinLength) {
        element.removeAttribute('minlength');
        this.appliedFormFieldMinLength = false;
      }
    });

    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(() => {
        this.syncAttributesFromDom();
      });
      observer.observe(this.elementRef.nativeElement, {
        attributes: true,
        attributeFilter: ['maxlength', 'required'],
      });
      this.destroyRef.onDestroy(() => observer.disconnect());
    }
  }

  ngOnInit(): void {
    this.syncFromDom();
    this.syncAttributesFromDom();

    const control = this.ngControl?.control;
    if (!control) {
      return;
    }

    this.syncFromControl(control);
    control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.syncFromControl(control);
    });
  }

  protected onDomInput(): void {
    this.syncFromDom();
    const control = this.ngControl?.control;
    if (control) {
      this.syncFromControl(control);
    }
  }

  protected onDomBlur(): void {
    const control = this.ngControl?.control;
    if (control) {
      this.syncFromControl(control);
    }
  }

  private syncFromDom(): void {
    this.controlValue.set(this.elementRef.nativeElement.value ?? '');
  }

  private syncAttributesFromDom(): void {
    const element = this.elementRef.nativeElement;
    this.ownRequired.set(element.hasAttribute('required'));

    if (!this.appliedFormFieldMaxLength) {
      const rawMaxLength = element.getAttribute('maxlength');
      if (rawMaxLength !== null && rawMaxLength !== '') {
        const parsed = Number(rawMaxLength);
        this.ownMaxLength.set(Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined);
      } else {
        this.ownMaxLength.set(undefined);
      }
    }
  }

  private syncFromControl(control: AbstractControl): void {
    const rawValue = control.value;
    this.controlValue.set(rawValue === null || rawValue === undefined ? '' : String(rawValue));
    this.controlInvalid.set(Boolean(control.invalid));
    this.controlValid.set(Boolean(control.valid));
    this.controlTouched.set(Boolean(control.touched));
    this.controlPristine.set(Boolean(control.pristine));
    this.controlDirty.set(Boolean(control.dirty));
    this.controlPending.set(Boolean(control.pending));
    this.controlDisabled.set(Boolean(control.disabled));
    this.controlRequired.set(control.hasValidator(Validators.required));
    this.controlErrors.set(control.errors ?? null);
  }
}
