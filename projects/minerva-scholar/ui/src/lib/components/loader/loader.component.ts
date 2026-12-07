import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cn } from '../../utils/cn';

export type MnvLoaderSize = 'sm' | 'md' | 'lg' | 'xl';
export type MnvLoaderVariant = 'primary' | 'muted' | 'current';

const DEFAULT_LOADER_LABEL = 'Carregando...';

const LOADER_SIZE_CLASSES: Record<MnvLoaderSize, string> = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-10',
};

const LOADER_LABEL_SIZE_CLASSES: Record<MnvLoaderSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-base',
};

const LOADER_VARIANT_CLASSES: Record<MnvLoaderVariant, string> = {
  primary: 'text-primary',
  muted: 'text-muted',
  current: 'text-current',
};

@Component({
  selector: 'mnv-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': "decorative() ? null : 'status'",
    '[attr.aria-live]': "decorative() ? null : 'polite'",
    '[attr.aria-busy]': "decorative() ? null : 'true'",
    '[attr.aria-hidden]': "decorative() ? 'true' : null",
  },
  template: `
    <svg [class]="spinnerClass()" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z"
      />
    </svg>
    @if (!decorative()) {
      <span [class]="labelClass()">{{ resolvedLabel() }}</span>
    }
  `,
})
export class MnvLoaderComponent {
  readonly size = input<MnvLoaderSize>('md');
  readonly variant = input<MnvLoaderVariant>('primary');
  readonly label = input<string>(DEFAULT_LOADER_LABEL);
  readonly showLabel = input(false, { transform: booleanAttribute });
  readonly decorative = input(false, { transform: booleanAttribute });
  readonly class = input<string>('');

  protected readonly resolvedLabel = computed(
    () => this.label().trim() || DEFAULT_LOADER_LABEL,
  );

  protected readonly hostClass = computed(() =>
    cn('inline-flex items-center gap-tight', LOADER_VARIANT_CLASSES[this.variant()], this.class()),
  );

  protected readonly spinnerClass = computed(() =>
    cn('animate-spin motion-reduce:animate-none shrink-0', LOADER_SIZE_CLASSES[this.size()]),
  );

  protected readonly labelClass = computed(() =>
    this.showLabel()
      ? cn(
          'font-sans font-medium',
          LOADER_LABEL_SIZE_CLASSES[this.size()],
          this.variant() === 'current' ? 'text-current' : 'text-muted',
        )
      : 'sr-only',
  );
}
