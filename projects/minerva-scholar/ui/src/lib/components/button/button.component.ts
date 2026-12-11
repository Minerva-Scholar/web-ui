import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnInit,
  Signal,
} from '@angular/core';
import { injectButtonState, NgpButton } from 'ng-primitives/button';
import { cn } from '../../utils/cn';
import { MnvIconComponent, MnvIconSize, MnvIconWeight } from '../icon/icon.component';
import { MnvLoaderComponent, MnvLoaderSize } from '../loader/loader.component';

export type MnvButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'destructive' | 'link';
export type MnvIconButtonVariant = Exclude<MnvButtonVariant, 'link'>;
export type MnvButtonSize = 'sm' | 'md' | 'lg';

const BUTTON_BASE_CLASSES =
  'inline-flex items-center justify-center shrink-0 select-none font-sans font-medium whitespace-nowrap rounded-default transition-colors cursor-pointer no-underline';

const BUTTON_DISABLED_CLASSES =
  'bg-disabled text-disabled border border-disabled cursor-not-allowed no-underline';

const BUTTON_VARIANT_CLASSES: Record<MnvButtonVariant, string> = {
  primary:
    'bg-primary text-primary-fg border border-transparent hover:bg-primary-hover active:bg-primary-hover',
  secondary:
    'bg-surface text-foreground border border-default hover:bg-surface-hover hover:border-hover active:bg-surface-hover',
  soft: 'bg-primary-soft text-primary-soft-fg border border-transparent hover:bg-primary-soft-hover active:bg-primary-soft-hover',
  ghost:
    'bg-transparent text-foreground border border-transparent hover:bg-foreground/10 active:bg-foreground/10',
  destructive:
    'bg-destructive text-destructive-fg border border-transparent hover:bg-destructive-hover active:bg-destructive-hover',
  link: 'group/mnv-button bg-transparent text-primary border border-transparent',
};

const LABEL_BASE_CLASSES = 'empty:hidden';

const LINK_LABEL_CLASSES = 'underline-offset-4 group-hover/mnv-button:underline';

const BUTTON_SIZE_CLASSES: Record<MnvButtonSize, string> = {
  sm: 'h-control-sm px-3 text-sm gap-1.5',
  md: 'h-control-md px-3.5 text-base gap-2',
  lg: 'h-control-lg px-4 text-base gap-tight',
};

const ICON_BUTTON_SIZE_CLASSES: Record<MnvButtonSize, string> = {
  sm: 'w-control-sm h-control-sm p-0',
  md: 'w-control-md h-control-md p-0',
  lg: 'w-control-lg h-control-lg p-0',
};

const BUTTON_ICON_SIZES: Record<MnvButtonSize, MnvIconSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'md',
};

const ICON_BUTTON_ICON_SIZES: Record<MnvButtonSize, MnvIconSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
};

const LOADER_SIZE_CLASSES: Record<MnvIconSize, string> = {
  sm: 'shrink-0 [&>svg]:size-3.5',
  md: 'shrink-0',
  lg: 'shrink-0 [&>svg]:size-5',
  xl: 'shrink-0',
};

function resolveSpinnerLoaderSize(iconSize: MnvIconSize): MnvLoaderSize {
  return iconSize === 'xl' ? 'md' : 'sm';
}

function resolveSpinnerLoaderClass(iconSize: MnvIconSize): string {
  return LOADER_SIZE_CLASSES[iconSize];
}

function resolveButtonClasses(options: {
  variant: MnvButtonVariant;
  sizeClasses: string;
  disabled: boolean;
  loading: boolean;
  extraClass: string;
}): string {
  const focusClass =
    options.variant === 'destructive'
      ? 'focus-visible:focus-ring-destructive'
      : 'focus-visible:focus-ring';

  return cn(
    BUTTON_BASE_CLASSES,
    options.sizeClasses,
    focusClass,
    options.disabled ? BUTTON_DISABLED_CLASSES : BUTTON_VARIANT_CLASSES[options.variant],
    !options.disabled && options.loading ? 'cursor-wait' : '',
    options.extraClass,
  );
}

function createHostType(
  type: Signal<'button' | 'submit' | 'reset'>,
  hostElement: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement,
): Signal<'button' | 'submit' | 'reset' | null> {
  return computed(() => (hostElement.tagName === 'BUTTON' ? type() : null));
}

function registerDisabledClickGuard(isDisabled: Signal<boolean>): void {
  const hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);

  const blockDisabledClick = (event: Event) => {
    if (isDisabled()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  hostElement.addEventListener('click', blockDisabledClick, { capture: true });
  hostElement.addEventListener('auxclick', blockDisabledClick, { capture: true });

  destroyRef.onDestroy(() => {
    hostElement.removeEventListener('click', blockDisabledClick, { capture: true });
    hostElement.removeEventListener('auxclick', blockDisabledClick, { capture: true });
  });
}

@Component({
  selector: 'button[mnvButton], a[mnvButton]',
  imports: [MnvIconComponent, MnvLoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpButton,
      inputs: ['disabled', 'ngpButtonPending: loading'],
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.type]': 'hostType()',
    '[attr.aria-busy]': 'isLoading() ? "true" : null',
  },
  template: `
    @if (isLoading()) {
      <mnv-loader decorative variant="current" [size]="loaderSize()" [class]="loaderClass()" />
    } @else if (leadingIcon(); as iconName) {
      <mnv-icon [name]="iconName" [weight]="iconWeight()" [size]="iconSize()" />
    }
    <span [class]="labelClass()"><ng-content /></span>
    @if (trailingIcon(); as iconName) {
      <mnv-icon [name]="iconName" [weight]="iconWeight()" [size]="iconSize()" />
    }
  `,
})
export class MnvButtonComponent {
  private readonly buttonState = injectButtonState();

  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly variant = input<MnvButtonVariant>('primary');
  readonly size = input<MnvButtonSize>('lg');
  readonly leadingIcon = input<string | undefined>(undefined);
  readonly trailingIcon = input<string | undefined>(undefined);
  readonly iconWeight = input<MnvIconWeight>('regular');
  readonly class = input<string>('');

  protected readonly isDisabled = computed(() => this.buttonState().disabled() !== false);
  protected readonly isLoading = computed(() => this.buttonState().pending());
  protected readonly iconSize = computed(() => BUTTON_ICON_SIZES[this.size()]);
  protected readonly hostType = createHostType(this.type);
  protected readonly loaderSize = computed(() => resolveSpinnerLoaderSize(this.iconSize()));
  protected readonly loaderClass = computed(() => resolveSpinnerLoaderClass(this.iconSize()));

  protected readonly labelClass = computed(() =>
    cn(
      LABEL_BASE_CLASSES,
      this.variant() === 'link' && !this.isDisabled() && LINK_LABEL_CLASSES,
    ),
  );

  protected readonly hostClass = computed(() =>
    resolveButtonClasses({
      variant: this.variant(),
      sizeClasses: BUTTON_SIZE_CLASSES[this.size()],
      disabled: this.isDisabled(),
      loading: this.isLoading(),
      extraClass: this.class(),
    }),
  );

  constructor() {
    registerDisabledClickGuard(this.isDisabled);
  }
}

@Component({
  selector: 'button[mnvIconButton], a[mnvIconButton]',
  imports: [MnvIconComponent, MnvLoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpButton,
      inputs: ['disabled', 'ngpButtonPending: loading'],
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.type]': 'hostType()',
    '[attr.aria-busy]': 'isLoading() ? "true" : null',
  },
  template: `
    @if (isLoading()) {
      <mnv-loader decorative variant="current" [size]="loaderSize()" [class]="loaderClass()" />
    } @else {
      <mnv-icon [name]="icon()" [weight]="iconWeight()" [size]="iconSize()" />
    }
  `,
})
export class MnvIconButtonComponent implements OnInit {
  private readonly buttonState = injectButtonState();
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly icon = input.required<string>({ alias: 'mnvIconButton' });
  readonly iconWeight = input<MnvIconWeight>('bold');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly variant = input<MnvIconButtonVariant>('primary');
  readonly size = input<MnvButtonSize>('lg');
  readonly class = input<string>('');

  protected readonly isDisabled = computed(() => this.buttonState().disabled() !== false);
  protected readonly isLoading = computed(() => this.buttonState().pending());
  protected readonly iconSize = computed(() => ICON_BUTTON_ICON_SIZES[this.size()]);
  protected readonly hostType = createHostType(this.type, this.hostElement);
  protected readonly loaderSize = computed(() => resolveSpinnerLoaderSize(this.iconSize()));
  protected readonly loaderClass = computed(() => resolveSpinnerLoaderClass(this.iconSize()));

  protected readonly hostClass = computed(() =>
    resolveButtonClasses({
      variant: this.variant(),
      sizeClasses: ICON_BUTTON_SIZE_CLASSES[this.size()],
      disabled: this.isDisabled(),
      loading: this.isLoading(),
      extraClass: this.class(),
    }),
  );

  constructor() {
    registerDisabledClickGuard(this.isDisabled);
  }

  ngOnInit(): void {
    const ariaLabel = this.hostElement.getAttribute('aria-label')?.trim();
    const ariaLabelledBy = this.hostElement.getAttribute('aria-labelledby')?.trim();

    if (!ariaLabel && !ariaLabelledBy) {
      throw new Error(
        'mnvIconButton requires an aria-label or aria-labelledby attribute for accessibility.',
      );
    }
  }
}
