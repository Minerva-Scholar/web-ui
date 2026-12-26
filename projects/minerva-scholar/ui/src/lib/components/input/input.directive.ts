import { isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  booleanAttribute,
  ComponentRef,
  computed,
  createComponent,
  DestroyRef,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  EnvironmentInjector,
  forwardRef,
  inject,
  input,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgControl } from '@angular/forms';
import { ngpAutofill } from 'ng-primitives/autofill';
import { NgpButton } from 'ng-primitives/button';
import { ngpInteractions } from 'ng-primitives/interactions';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';
import { MNV_FORM_FIELD_CONTROL, MNV_FORM_FIELD_STATE, MnvFormFieldControl } from '../form-field';
import { createFormControlSync } from '../form-field/form-control-sync';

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
const DEFAULT_STATE_CLASSES = 'bg-surface text-foreground border-control focus-visible:focus-ring';
const INVALID_STATE_CLASSES =
  'bg-surface text-foreground border-destructive ring-1 ring-inset ring-destructive focus-visible:focus-ring-destructive';
const DISABLED_STATE_CLASSES = 'bg-disabled text-disabled border-disabled cursor-not-allowed';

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
    '[attr.type]': 'resolvedType()',
    '[attr.disabled]': 'isDisabled() ? "" : null',
    '[attr.required]': 'required() ? "" : null',
    '[attr.aria-invalid]': 'isInvalid() ? "true" : null',
    '[attr.aria-describedby]': 'resolvedDescribedBy()',
    '[attr.data-invalid]': 'hasAnyError() ? "" : null',
    '[attr.data-valid]': 'isControlValid() ? "" : null',
    '[attr.data-touched]': 'hasControl() && controlSync.touched() ? "" : null',
    '[attr.data-pristine]': 'hasControl() && controlSync.pristine() ? "" : null',
    '[attr.data-dirty]': 'hasControl() && controlSync.dirty() ? "" : null',
    '[attr.data-pending]': 'hasControl() && controlSync.pending() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '(input)': 'onDomInput()',
    '(blur)': 'onDomBlur()',
  },
})
export class MnvInputDirective implements OnInit, MnvFormFieldControl {
  private readonly elementRef =
    inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly formFieldState = inject(MNV_FORM_FIELD_STATE, { optional: true });

  private readonly fallbackId = uniqueId('mnv-input');
  private readonly isTextarea = this.elementRef.nativeElement instanceof HTMLTextAreaElement;
  private appliedFormFieldMaxLength = false;
  private appliedFormFieldMinLength = false;
  private standaloneWrapper: HTMLSpanElement | null = null;
  private standaloneButtonRef: ComponentRef<MnvIconButtonComponent> | null = null;
  private standaloneButtonClickCleanup: (() => void) | null = null;

  readonly size = input<MnvInputSize>('lg');
  readonly type = input<string | undefined>(undefined);
  readonly passwordToggle = input(true, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');
  readonly id = input(this.fallbackId, {
    transform: (value: string | undefined) => value || this.fallbackId,
  });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  private readonly passwordVisible = signal(false);

  private readonly controlValue = signal<string>('');
  protected readonly controlSync = createFormControlSync({
    onSync: (control) => {
      const rawValue = control.value;
      this.controlValue.set(rawValue === null || rawValue === undefined ? '' : String(rawValue));
    },
  });
  private readonly ownMaxLength = signal<number | undefined>(undefined);
  private readonly ownRequired = signal<boolean>(false);

  protected readonly isPasswordField = computed(
    () => !this.isTextarea && this.type() === 'password',
  );
  readonly isPasswordToggleEnabled = computed(
    () => this.isPasswordField() && this.passwordToggle(),
  );
  readonly isPasswordVisible = this.passwordVisible.asReadonly();
  protected readonly resolvedType = computed(() =>
    this.isPasswordField() ? (this.passwordVisible() ? 'text' : 'password') : (this.type() ?? null),
  );

  protected readonly hasControl = computed(() => Boolean(this.ngControl?.control));

  readonly errors = this.controlSync.errors;

  readonly nativeMaxLength = this.ownMaxLength.asReadonly();

  readonly currentLength = computed(() => this.controlValue().length);

  readonly isDisabled = computed(() => this.disabled() || this.controlSync.disabled());

  readonly isRequired = computed(
    () => this.required() || this.ownRequired() || this.controlSync.required(),
  );

  readonly isInvalid = computed(
    () => this.controlSync.invalid() && (this.controlSync.touched() || this.controlSync.dirty()),
  );

  protected readonly hasAnyError = this.controlSync.invalid;

  protected readonly isControlValid = computed(() => this.hasControl() && this.controlSync.valid());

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

    return cn(
      BASE_CLASSES,
      sizeClasses,
      stateClasses,
      this.isPasswordToggleEnabled() ? 'pr-10' : '',
      this.class(),
    );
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
      if (!this.isPasswordField()) {
        this.passwordVisible.set(false);
      }
    });

    if (!this.formFieldState && !this.isTextarea && isPlatformBrowser(this.platformId)) {
      effect(() => {
        if (this.isPasswordToggleEnabled()) {
          this.ensureStandaloneToggle();
          this.syncStandaloneToggle();
        } else {
          this.teardownStandaloneToggle();
        }
      });

      this.destroyRef.onDestroy(() => {
        this.teardownStandaloneToggle();
      });
    }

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
    this.controlSync.connect(this.ngControl?.control);
  }

  togglePasswordVisibility(): void {
    if (this.isDisabled()) {
      return;
    }
    this.passwordVisible.update((visible) => !visible);
  }

  protected onDomInput(): void {
    this.syncFromDom();
    this.controlSync.sync();
  }

  protected onDomBlur(): void {
    this.controlSync.sync();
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

  private ensureStandaloneToggle(): void {
    if (this.standaloneWrapper && this.standaloneButtonRef) {
      return;
    }

    const inputEl = this.elementRef.nativeElement;
    const parent = inputEl.parentNode;
    if (!parent) {
      return;
    }

    const wrapper = this.document.createElement('span');
    wrapper.className = 'relative inline-flex w-full items-center';
    parent.insertBefore(wrapper, inputEl);
    wrapper.appendChild(inputEl);

    const buttonEl = this.document.createElement('button');
    buttonEl.type = 'button';
    buttonEl.setAttribute('aria-label', 'Mostrar senha');

    const onClick = () => {
      this.togglePasswordVisibility();
    };
    buttonEl.addEventListener('click', onClick);
    this.standaloneButtonClickCleanup = () => {
      buttonEl.removeEventListener('click', onClick);
    };

    const buttonRef = createComponent(MnvIconButtonComponent, {
      environmentInjector: this.environmentInjector,
      hostElement: buttonEl,
    });
    buttonRef.setInput('variant', 'ghost');
    buttonRef.setInput('size', 'sm');
    buttonRef.setInput('class', 'absolute right-1');
    this.appRef.attachView(buttonRef.hostView);
    wrapper.appendChild(buttonEl);

    this.standaloneWrapper = wrapper;
    this.standaloneButtonRef = buttonRef;
  }

  private syncStandaloneToggle(): void {
    const buttonRef = this.standaloneButtonRef;
    if (!buttonRef) {
      return;
    }

    const visible = this.isPasswordVisible();
    const disabled = this.isDisabled();
    const buttonEl = buttonRef.location.nativeElement as HTMLButtonElement;

    buttonRef.setInput('mnvIconButton', visible ? 'eye-slash' : 'eye');
    buttonRef.injector.get(NgpButton).setDisabled(disabled);
    buttonEl.disabled = disabled;
    buttonEl.setAttribute('aria-label', visible ? 'Ocultar senha' : 'Mostrar senha');
    buttonEl.setAttribute('aria-pressed', String(visible));
    buttonRef.changeDetectorRef.detectChanges();
  }

  private teardownStandaloneToggle(): void {
    this.standaloneButtonClickCleanup?.();
    this.standaloneButtonClickCleanup = null;

    const buttonRef = this.standaloneButtonRef;
    this.standaloneButtonRef = null;
    if (buttonRef) {
      if (!this.appRef.destroyed) {
        this.appRef.detachView(buttonRef.hostView);
      }
      buttonRef.destroy();
    }

    const wrapper = this.standaloneWrapper;
    this.standaloneWrapper = null;
    if (wrapper) {
      const inputEl = this.elementRef.nativeElement;
      if (wrapper.parentNode && inputEl.parentNode === wrapper) {
        wrapper.parentNode.insertBefore(inputEl, wrapper);
      }
      wrapper.remove();
    }
  }
}
