import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';
import {
  MNV_FORM_FIELD_CONTROL,
  MNV_FORM_FIELD_STATE,
  MNV_VALIDATION_MESSAGES,
  MnvFormFieldState,
  MnvValidationMessageFn,
  MnvValidationMessages,
} from './form-field.tokens';

export type { MnvValidationMessageFn, MnvValidationMessages } from './form-field.tokens';

const DEFAULT_FALLBACK_ERROR_MESSAGE = 'Valor inválido.';

const DEFAULT_VALIDATION_MESSAGES: MnvValidationMessages = {
  required: 'Campo obrigatório.',
  email: 'Informe um endereço de e-mail válido.',
  minlength: (error: { requiredLength?: number }) =>
    `Mínimo de ${error?.requiredLength ?? 0} caracteres.`,
  maxlength: (error: { requiredLength?: number }) =>
    `Máximo de ${error?.requiredLength ?? 0} caracteres.`,
  min: (error: { min?: number }) => `O valor mínimo é ${error?.min ?? 0}.`,
  max: (error: { max?: number }) => `O valor máximo é ${error?.max ?? 0}.`,
  pattern: 'Formato inválido.',
};

function optionalNumberAttribute(value: number | string | null | undefined): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

@Component({
  selector: 'mnv-form-field',
  imports: [NgTemplateOutlet, MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MNV_FORM_FIELD_STATE,
      useFactory: () => inject(MnvFormFieldComponent).fieldState,
    },
  ],
  host: {
    '[class]': 'hostClass()',
  },
  template: `
    @if (label() || hasCounter()) {
      <div class="flex items-end justify-between gap-tight">
        @if (label(); as labelText) {
          <label
            [attr.for]="controlId()"
            class="text-base font-medium text-foreground leading-snug"
          >
            {{ labelText }}
            @if (isRequired()) {
              <span class="text-destructive-soft-fg" aria-hidden="true">*</span>
            }
          </label>
        }

        @if (hasCounter()) {
          <span [class]="counterClass()" aria-live="polite">
            {{ counterText() }}
          </span>
        }
      </div>
    }

    @if (description(); as descriptionText) {
      <p [id]="descriptionId()" class="text-sm text-muted">
        {{ descriptionText }}
      </p>
    }

    <ng-template #controlOutlet>
      <ng-content />
    </ng-template>

    @if (hasPasswordToggle()) {
      <div class="relative flex items-center">
        <ng-container [ngTemplateOutlet]="controlOutlet" />
        <button
          type="button"
          [mnvIconButton]="isPasswordVisible() ? 'eye-slash' : 'eye'"
          variant="ghost"
          size="sm"
          class="absolute right-1"
          [disabled]="isControlDisabled()"
          [attr.aria-label]="isPasswordVisible() ? 'Ocultar senha' : 'Mostrar senha'"
          [attr.aria-pressed]="isPasswordVisible()"
          (click)="togglePasswordVisibility()"
        ></button>
      </div>
    } @else {
      <ng-container [ngTemplateOutlet]="controlOutlet" />
    }

    @if (resolvedError(); as errorText) {
      <p [id]="errorId()" role="alert" class="text-sm font-semibold text-destructive-soft-fg">
        {{ errorText }}
      </p>
    }
  `,
})
export class MnvFormFieldComponent {
  private readonly fallbackId = uniqueId('mnv-field');
  private readonly globalValidationMessages = inject(MNV_VALIDATION_MESSAGES, { optional: true });
  protected readonly control = contentChild(MNV_FORM_FIELD_CONTROL);

  readonly label = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly errorMessages = input<MnvValidationMessages>({});
  readonly minLength = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: optionalNumberAttribute,
  });
  readonly maxLength = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: optionalNumberAttribute,
  });
  readonly class = input<string>('');

  protected readonly controlId = computed(() => this.control()?.id() ?? this.fallbackId);
  protected readonly descriptionId = computed(() => `${this.controlId()}-description`);
  protected readonly errorId = computed(() => `${this.controlId()}-error`);

  readonly isRequired = computed(() => this.control()?.isRequired() ?? false);
  protected readonly hasPasswordToggle = computed(
    () => this.control()?.isPasswordToggleEnabled?.() ?? false,
  );
  protected readonly isPasswordVisible = computed(
    () => this.control()?.isPasswordVisible?.() ?? false,
  );
  protected readonly isControlDisabled = computed(() => this.control()?.isDisabled() ?? false);

  protected readonly resolvedMaxLength = computed(
    () => this.maxLength() ?? this.control()?.nativeMaxLength(),
  );

  protected readonly hasCounter = computed(() => this.resolvedMaxLength() !== undefined);

  protected readonly resolvedError = computed<string | null>(() => {
    const projectedControl = this.control();
    if (!projectedControl || !projectedControl.isInvalid()) {
      return null;
    }

    const errors = projectedControl.errors();
    if (!errors) {
      return null;
    }

    const errorKeys = Object.keys(errors);
    if (errorKeys.length === 0) {
      return null;
    }

    const firstKey = errorKeys[0];
    const firstValue = errors[firstKey];
    const customMessages = this.errorMessages();
    const resolver =
      customMessages[firstKey] ??
      this.globalValidationMessages?.[firstKey] ??
      DEFAULT_VALIDATION_MESSAGES[firstKey];

    if (typeof resolver === 'function') {
      return resolver(firstValue);
    }

    if (typeof resolver === 'string') {
      return resolver;
    }

    if (typeof firstValue === 'string' && firstValue.trim().length > 0) {
      return firstValue;
    }

    return DEFAULT_FALLBACK_ERROR_MESSAGE;
  });

  protected readonly describedBy = computed<string | null>(() => {
    const ids: string[] = [];

    if (this.description()) {
      ids.push(this.descriptionId());
    }

    if (this.resolvedError()) {
      ids.push(this.errorId());
    }

    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly currentLength = computed(() => this.control()?.currentLength() ?? 0);

  protected readonly isCounterLimitReached = computed(() => {
    const limit = this.resolvedMaxLength();
    return limit !== undefined && this.currentLength() >= limit;
  });

  protected readonly counterText = computed(() => {
    const limit = this.resolvedMaxLength();
    return limit !== undefined ? `${this.currentLength()}/${limit}` : '';
  });

  protected readonly counterClass = computed(() =>
    cn(
      'font-mono text-xs shrink-0',
      this.isCounterLimitReached() ? 'text-destructive-soft-fg' : 'text-muted',
      !this.label() ? 'ml-auto' : '',
    ),
  );

  protected readonly hostClass = computed(() => cn('flex flex-col gap-1 w-full', this.class()));

  readonly fieldState: MnvFormFieldState = {
    describedBy: this.describedBy,
    maxLength: this.maxLength,
    minLength: this.minLength,
  };

  protected togglePasswordVisibility(): void {
    this.control()?.togglePasswordVisibility?.();
  }
}
