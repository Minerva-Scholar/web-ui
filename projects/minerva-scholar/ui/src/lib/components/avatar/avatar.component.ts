import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconComponent, MnvIconSize } from '../icon/icon.component';

export type MnvAvatarSize = 'sm' | 'md' | 'lg';
export type MnvAvatarShape = 'circle' | 'rounded';

const AVATAR_BASE_CLASSES =
  'inline-flex items-center justify-center shrink-0 overflow-hidden select-none font-sans font-semibold bg-primary-soft text-primary-soft-fg border border-default';

const AVATAR_SIZE_CLASSES: Record<MnvAvatarSize, string> = {
  sm: 'size-7 text-xs',
  md: 'size-9 text-sm',
  lg: 'size-11 text-base',
};

const AVATAR_ICON_SIZES: Record<MnvAvatarSize, MnvIconSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
};

const AVATAR_SHAPE_CLASSES: Record<MnvAvatarShape, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-default',
};

export function getAvatarInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return '';
  }

  const words = trimmed.split(/\s+/);
  if (words.length === 1) {
    return Array.from(words[0]).slice(0, 2).join('').toUpperCase();
  }

  const firstInitial = Array.from(words[0])[0] ?? '';
  const lastInitial = Array.from(words[words.length - 1])[0] ?? '';
  return `${firstInitial}${lastInitial}`.toUpperCase();
}

@Component({
  selector: 'mnv-avatar',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'hostRole()',
    '[attr.aria-label]': 'hostAriaLabel()',
    '[attr.aria-hidden]': 'hostAriaHidden()',
  },
  template: `
    @if (showImage()) {
      <img
        [src]="resolvedSrc()"
        [alt]="resolvedAlt()"
        class="size-full object-cover"
        (error)="onImageError()"
      />
    } @else if (initials()) {
      <span aria-hidden="true">{{ initials() }}</span>
    } @else {
      <mnv-icon [name]="resolvedIcon()" [size]="iconSize()" />
    }
  `,
})
export class MnvAvatarComponent {
  readonly src = input<string | undefined>(undefined);
  readonly name = input<string>('');
  readonly alt = input<string | undefined>(undefined);
  readonly icon = input<string | undefined>(undefined);
  readonly size = input<MnvAvatarSize>('md');
  readonly shape = input<MnvAvatarShape>('circle');
  readonly class = input<string>('');

  private readonly imageError = signal(false);

  protected readonly resolvedSrc = computed(() => this.src()?.trim() || undefined);
  protected readonly showImage = computed(() => Boolean(this.resolvedSrc()) && !this.imageError());
  protected readonly initials = computed(() => getAvatarInitials(this.name()));
  protected readonly resolvedIcon = computed(() => this.icon()?.trim() || 'user');
  protected readonly iconSize = computed(() => AVATAR_ICON_SIZES[this.size()]);
  protected readonly resolvedAlt = computed(() => this.alt()?.trim() || this.name().trim() || '');

  protected readonly hostRole = computed(() =>
    !this.showImage() && this.resolvedAlt() ? 'img' : null,
  );
  protected readonly hostAriaLabel = computed(() =>
    !this.showImage() && this.resolvedAlt() ? this.resolvedAlt() : null,
  );
  protected readonly hostAriaHidden = computed(() =>
    !this.showImage() && !this.resolvedAlt() ? 'true' : null,
  );

  protected readonly hostClass = computed(() =>
    cn(
      AVATAR_BASE_CLASSES,
      AVATAR_SIZE_CLASSES[this.size()],
      AVATAR_SHAPE_CLASSES[this.shape()],
      this.class(),
    ),
  );

  constructor() {
    effect(() => {
      this.src();
      this.imageError.set(false);
    });
  }

  protected onImageError(): void {
    this.imageError.set(true);
  }
}
