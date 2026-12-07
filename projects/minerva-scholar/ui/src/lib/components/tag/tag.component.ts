import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';

export type MnvTagVariant =
  | 'neutral'
  | 'primary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'info'
  | 'gray'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'cyan';

export type MnvTagAppearance = 'soft' | 'outline' | 'solid';
export type MnvTagSize = 'sm' | 'md';

const TAG_BASE_CLASSES =
  'inline-flex items-center gap-1 rounded-default border font-sans font-medium whitespace-nowrap';

const TAG_SIZE_CLASSES: Record<MnvTagSize, string> = {
  sm: 'px-1.5 py-0.5 text-xs',
  md: 'px-2 py-0.5 text-sm',
};

const TAG_VARIANT_CLASSES: Record<MnvTagVariant, Record<MnvTagAppearance, string>> = {
  neutral: {
    soft: 'bg-surface-muted text-foreground border-transparent',
    outline: 'bg-transparent text-foreground border-default',
    solid: 'bg-foreground text-background border-transparent',
  },
  primary: {
    soft: 'bg-primary-soft text-primary-soft-fg border-transparent',
    outline: 'bg-transparent text-primary-soft-fg border-primary',
    solid: 'bg-primary text-primary-fg border-transparent',
  },
  accent: {
    soft: 'bg-accent-soft text-accent-soft-fg border-transparent',
    outline: 'bg-transparent text-accent-soft-fg border-accent',
    solid: 'bg-accent text-accent-fg border-transparent',
  },
  success: {
    soft: 'bg-success-soft text-success-soft-fg border-transparent',
    outline: 'bg-transparent text-success-soft-fg border-success',
    solid: 'bg-success text-success-fg border-transparent',
  },
  warning: {
    soft: 'bg-warning-soft text-warning-soft-fg border-transparent',
    outline: 'bg-transparent text-warning-soft-fg border-warning',
    solid: 'bg-warning text-warning-fg border-transparent',
  },
  destructive: {
    soft: 'bg-destructive-soft text-destructive-soft-fg border-transparent',
    outline: 'bg-transparent text-destructive-soft-fg border-destructive',
    solid: 'bg-destructive text-destructive-fg border-transparent',
  },
  info: {
    soft: 'bg-info-soft text-info-soft-fg border-transparent',
    outline: 'bg-transparent text-info-soft-fg border-info',
    solid: 'bg-info text-info-fg border-transparent',
  },
  gray: {
    soft: 'bg-palette-gray-soft text-palette-gray-fg border-transparent',
    outline: 'bg-transparent text-palette-gray-fg border-palette-gray',
    solid: 'bg-palette-gray text-white border-transparent',
  },
  blue: {
    soft: 'bg-palette-blue-soft text-palette-blue-fg border-transparent',
    outline: 'bg-transparent text-palette-blue-fg border-palette-blue',
    solid: 'bg-palette-blue text-white border-transparent',
  },
  purple: {
    soft: 'bg-palette-purple-soft text-palette-purple-fg border-transparent',
    outline: 'bg-transparent text-palette-purple-fg border-palette-purple',
    solid: 'bg-palette-purple text-white border-transparent',
  },
  pink: {
    soft: 'bg-palette-pink-soft text-palette-pink-fg border-transparent',
    outline: 'bg-transparent text-palette-pink-fg border-palette-pink',
    solid: 'bg-palette-pink text-white border-transparent',
  },
  orange: {
    soft: 'bg-palette-orange-soft text-palette-orange-fg border-transparent',
    outline: 'bg-transparent text-palette-orange-fg border-palette-orange',
    solid: 'bg-palette-orange text-white border-transparent',
  },
  yellow: {
    soft: 'bg-palette-yellow-soft text-palette-yellow-fg border-transparent',
    outline: 'bg-transparent text-palette-yellow-fg border-palette-yellow',
    solid: 'bg-palette-yellow text-white border-transparent',
  },
  green: {
    soft: 'bg-palette-green-soft text-palette-green-fg border-transparent',
    outline: 'bg-transparent text-palette-green-fg border-palette-green',
    solid: 'bg-palette-green text-white border-transparent',
  },
  cyan: {
    soft: 'bg-palette-cyan-soft text-palette-cyan-fg border-transparent',
    outline: 'bg-transparent text-palette-cyan-fg border-palette-cyan',
    solid: 'bg-palette-cyan text-white border-transparent',
  },
};

@Component({
  selector: 'mnv-tag',
  imports: [MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `
    @if (resolvedIcon(); as iconName) {
      <mnv-icon [name]="iconName" size="sm" />
    }
    <ng-content />
  `,
})
export class MnvTagComponent {
  readonly variant = input<MnvTagVariant>('neutral');
  readonly appearance = input<MnvTagAppearance>('soft');
  readonly size = input<MnvTagSize>('md');
  readonly icon = input<string | undefined>(undefined);
  readonly class = input<string>('');

  protected readonly resolvedIcon = computed(() => this.icon()?.trim() || undefined);

  protected readonly hostClass = computed(() =>
    cn(
      TAG_BASE_CLASSES,
      TAG_SIZE_CLASSES[this.size()],
      TAG_VARIANT_CLASSES[this.variant()][this.appearance()],
      this.class(),
    ),
  );
}
