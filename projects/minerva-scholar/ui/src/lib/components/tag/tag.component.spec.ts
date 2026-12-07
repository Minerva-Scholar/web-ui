import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  MnvTagAppearance,
  MnvTagComponent,
  MnvTagSize,
  MnvTagVariant,
} from './tag.component';

const DEFAULT_LABEL = 'Matriculado';
const ICON_NAME = 'check-circle';
const BLANK_ICON = '   ';
const CUSTOM_CLASS = 'bg-accent-soft text-accent-soft-fg px-3';

const ALL_VARIANTS: readonly MnvTagVariant[] = [
  'neutral',
  'primary',
  'accent',
  'success',
  'warning',
  'destructive',
  'info',
  'gray',
  'blue',
  'purple',
  'pink',
  'orange',
  'yellow',
  'green',
  'cyan',
];

const EXPECTED_VARIANT_TOKENS: Record<MnvTagVariant, Record<MnvTagAppearance, string[]>> = {
  neutral: {
    soft: ['bg-surface-muted', 'text-foreground', 'border-transparent'],
    outline: ['bg-transparent', 'text-foreground', 'border-default'],
    solid: ['bg-foreground', 'text-background', 'border-transparent'],
  },
  primary: {
    soft: ['bg-primary-soft', 'text-primary-soft-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-primary-soft-fg', 'border-primary'],
    solid: ['bg-primary', 'text-primary-fg', 'border-transparent'],
  },
  accent: {
    soft: ['bg-accent-soft', 'text-accent-soft-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-accent-soft-fg', 'border-accent'],
    solid: ['bg-accent', 'text-accent-fg', 'border-transparent'],
  },
  success: {
    soft: ['bg-success-soft', 'text-success-soft-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-success-soft-fg', 'border-success'],
    solid: ['bg-success', 'text-success-fg', 'border-transparent'],
  },
  warning: {
    soft: ['bg-warning-soft', 'text-warning-soft-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-warning-soft-fg', 'border-warning'],
    solid: ['bg-warning', 'text-warning-fg', 'border-transparent'],
  },
  destructive: {
    soft: ['bg-destructive-soft', 'text-destructive-soft-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-destructive-soft-fg', 'border-destructive'],
    solid: ['bg-destructive', 'text-destructive-fg', 'border-transparent'],
  },
  info: {
    soft: ['bg-info-soft', 'text-info-soft-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-info-soft-fg', 'border-info'],
    solid: ['bg-info', 'text-info-fg', 'border-transparent'],
  },
  gray: {
    soft: ['bg-palette-gray-soft', 'text-palette-gray-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-palette-gray-fg', 'border-palette-gray'],
    solid: ['bg-palette-gray', 'text-white', 'border-transparent'],
  },
  blue: {
    soft: ['bg-palette-blue-soft', 'text-palette-blue-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-palette-blue-fg', 'border-palette-blue'],
    solid: ['bg-palette-blue', 'text-white', 'border-transparent'],
  },
  purple: {
    soft: ['bg-palette-purple-soft', 'text-palette-purple-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-palette-purple-fg', 'border-palette-purple'],
    solid: ['bg-palette-purple', 'text-white', 'border-transparent'],
  },
  pink: {
    soft: ['bg-palette-pink-soft', 'text-palette-pink-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-palette-pink-fg', 'border-palette-pink'],
    solid: ['bg-palette-pink', 'text-white', 'border-transparent'],
  },
  orange: {
    soft: ['bg-palette-orange-soft', 'text-palette-orange-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-palette-orange-fg', 'border-palette-orange'],
    solid: ['bg-palette-orange', 'text-white', 'border-transparent'],
  },
  yellow: {
    soft: ['bg-palette-yellow-soft', 'text-palette-yellow-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-palette-yellow-fg', 'border-palette-yellow'],
    solid: ['bg-palette-yellow', 'text-white', 'border-transparent'],
  },
  green: {
    soft: ['bg-palette-green-soft', 'text-palette-green-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-palette-green-fg', 'border-palette-green'],
    solid: ['bg-palette-green', 'text-white', 'border-transparent'],
  },
  cyan: {
    soft: ['bg-palette-cyan-soft', 'text-palette-cyan-fg', 'border-transparent'],
    outline: ['bg-transparent', 'text-palette-cyan-fg', 'border-palette-cyan'],
    solid: ['bg-palette-cyan', 'text-white', 'border-transparent'],
  },
};

@Component({
  imports: [MnvTagComponent],
  template: `
    <mnv-tag
      [variant]="variant()"
      [appearance]="appearance()"
      [size]="size()"
      [icon]="icon()"
      [class]="extraClass()"
    >
      {{ label }}
    </mnv-tag>
  `,
})
class TagHostComponent {
  readonly label = DEFAULT_LABEL;
  readonly variant = signal<MnvTagVariant>('neutral');
  readonly appearance = signal<MnvTagAppearance>('soft');
  readonly size = signal<MnvTagSize>('md');
  readonly icon = signal<string | undefined>(undefined);
  readonly extraClass = signal('');
}

describe('MnvTagComponent', () => {
  it('renders static informative defaults and projects content without interactive roles', () => {
    const fixture = TestBed.createComponent(TagHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-tag') as HTMLElement;
    expect(hostEl.textContent?.trim()).toBe(DEFAULT_LABEL);
    expect(hostEl.getAttribute('role')).toBeNull();
    expect(hostEl.getAttribute('tabindex')).toBeNull();
    expect(hostEl.className).toContain('inline-flex');
    expect(hostEl.className).toContain('items-center');
    expect(hostEl.className).toContain('gap-1');
    expect(hostEl.className).toContain('rounded-default');
    expect(hostEl.className).toContain('font-medium');
    expect(hostEl.className).toContain('whitespace-nowrap');
    expect(hostEl.className).toContain('px-2');
    expect(hostEl.className).toContain('text-sm');
    expect(hostEl.className).toContain('bg-surface-muted');
    expect(hostEl.className).toContain('text-foreground');
    expect(hostEl.querySelector('mnv-icon')).toBeNull();
  });

  it('applies semantic and palette classes for every variant and appearance', () => {
    const fixture = TestBed.createComponent(TagHostComponent);
    const hostEl = fixture.nativeElement.querySelector('mnv-tag') as HTMLElement;
    const appearances: readonly MnvTagAppearance[] = ['soft', 'outline', 'solid'];

    for (const variant of ALL_VARIANTS) {
      fixture.componentInstance.variant.set(variant);
      for (const appearance of appearances) {
        fixture.componentInstance.appearance.set(appearance);
        fixture.detectChanges();

        for (const token of EXPECTED_VARIANT_TOKENS[variant][appearance]) {
          expect(hostEl.className).toContain(token);
        }
      }
    }
  });

  it('applies sm and md size classes and merges custom classes via cn()', () => {
    const fixture = TestBed.createComponent(TagHostComponent);
    const hostEl = fixture.nativeElement.querySelector('mnv-tag') as HTMLElement;

    fixture.componentInstance.size.set('sm');
    fixture.detectChanges();
    expect(hostEl.className).toContain('px-1.5');
    expect(hostEl.className).toContain('text-xs');
    expect(hostEl.className).not.toContain('px-2');

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();
    expect(hostEl.className).toContain('px-2');
    expect(hostEl.className).toContain('text-sm');

    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();
    expect(hostEl.className).toContain('bg-accent-soft');
    expect(hostEl.className).toContain('text-accent-soft-fg');
    expect(hostEl.className).toContain('px-3');
    expect(hostEl.className).not.toContain('bg-surface-muted');
  });

  it('renders an optional leading icon and ignores blank icon names', () => {
    const fixture = TestBed.createComponent(TagHostComponent);
    fixture.componentInstance.icon.set(BLANK_ICON);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement.querySelector('mnv-tag') as HTMLElement;
    expect(hostEl.querySelector('mnv-icon')).toBeNull();

    fixture.componentInstance.icon.set(ICON_NAME);
    fixture.detectChanges();

    const iconEl = hostEl.querySelector('mnv-icon i');
    expect(iconEl).not.toBeNull();
    expect(iconEl?.className).toContain(`ph-${ICON_NAME}`);
  });
});
