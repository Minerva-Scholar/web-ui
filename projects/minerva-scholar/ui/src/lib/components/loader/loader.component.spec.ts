import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvLoaderComponent, MnvLoaderSize, MnvLoaderVariant } from './loader.component';

const DEFAULT_LABEL = 'Carregando...';
const CUSTOM_LABEL = 'Processando matrícula...';
const BLANK_LABEL = '   ';
const CUSTOM_CLASS = 'text-destructive mx-2';

const SIZE_CLASS_MAP: Record<MnvLoaderSize, string> = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-10',
};

const VARIANT_CLASS_MAP: Record<MnvLoaderVariant, string> = {
  primary: 'text-primary',
  muted: 'text-muted',
  current: 'text-current',
};

@Component({
  imports: [MnvLoaderComponent],
  template: `
    <mnv-loader
      [size]="size()"
      [variant]="variant()"
      [label]="label()"
      [showLabel]="showLabel()"
      [decorative]="decorative()"
      [class]="extraClass()"
    />
  `,
})
class LoaderHostComponent {
  readonly size = signal<MnvLoaderSize>('md');
  readonly variant = signal<MnvLoaderVariant>('primary');
  readonly label = signal<string>(DEFAULT_LABEL);
  readonly showLabel = signal(false);
  readonly decorative = signal(false);
  readonly extraClass = signal('');
}

describe('MnvLoaderComponent', () => {
  it('renders a circular spinner by default with semantic status ARIA attributes and sr-only label', () => {
    const fixture = TestBed.createComponent(LoaderHostComponent);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-loader');
    const svgEl = hostEl.querySelector('svg');
    const labelEl = hostEl.querySelector('span');

    expect(hostEl.getAttribute('role')).toBe('status');
    expect(hostEl.getAttribute('aria-live')).toBe('polite');
    expect(hostEl.getAttribute('aria-busy')).toBe('true');
    expect(hostEl.className).toContain('text-primary');
    expect(hostEl.className).toContain('inline-flex');
    expect(hostEl.className).toContain('items-center');
    expect(hostEl.className).toContain('gap-tight');

    expect(svgEl).not.toBeNull();
    expect(svgEl?.getAttribute('aria-hidden')).toBe('true');
    expect(svgEl?.getAttribute('class')).toContain('size-6');
    expect(svgEl?.getAttribute('class')).toContain('animate-spin');
    expect(svgEl?.getAttribute('class')).toContain('motion-reduce:animate-none');

    expect(labelEl?.className).toContain('sr-only');
    expect(labelEl?.textContent?.trim()).toBe(DEFAULT_LABEL);
  });

  it('applies size classes to the SVG spinner for sm, md, lg and xl', () => {
    const fixture = TestBed.createComponent(LoaderHostComponent);

    for (const [size, expectedClass] of Object.entries(SIZE_CLASS_MAP) as [
      MnvLoaderSize,
      string,
    ][]) {
      fixture.componentInstance.size.set(size);
      fixture.detectChanges();

      const svgEl = fixture.nativeElement.querySelector('mnv-loader svg');
      expect(svgEl?.getAttribute('class')).toContain(expectedClass);
    }
  });

  it('applies variant color classes for primary, muted and current', () => {
    const fixture = TestBed.createComponent(LoaderHostComponent);

    for (const [variant, expectedClass] of Object.entries(VARIANT_CLASS_MAP) as [
      MnvLoaderVariant,
      string,
    ][]) {
      fixture.componentInstance.variant.set(variant);
      fixture.detectChanges();

      const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-loader');
      expect(hostEl.className).toContain(expectedClass);
    }
  });

  it('displays visible label beside the spinner when showLabel is true and falls back on blank label', () => {
    const fixture = TestBed.createComponent(LoaderHostComponent);
    fixture.componentInstance.label.set(CUSTOM_LABEL);
    fixture.componentInstance.showLabel.set(true);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-loader');
    const labelEl = hostEl.querySelector('span');

    expect(labelEl?.className).not.toContain('sr-only');
    expect(labelEl?.className).toContain('text-muted');
    expect(labelEl?.className).toContain('text-sm');
    expect(labelEl?.textContent?.trim()).toBe(CUSTOM_LABEL);

    fixture.componentInstance.variant.set('current');
    fixture.detectChanges();
    expect(labelEl?.className).toContain('text-current');

    fixture.componentInstance.label.set(BLANK_LABEL);
    fixture.detectChanges();
    expect(labelEl?.textContent?.trim()).toBe(DEFAULT_LABEL);
  });

  it('merges custom classes via cn()', () => {
    const fixture = TestBed.createComponent(LoaderHostComponent);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-loader');
    expect(hostEl.className).toContain('text-destructive');
    expect(hostEl.className).toContain('mx-2');
    expect(hostEl.className).not.toContain('text-primary');
  });

  it('omits status ARIA attributes and label span when decorative is true', () => {
    const fixture = TestBed.createComponent(LoaderHostComponent);
    fixture.componentInstance.decorative.set(true);
    fixture.componentInstance.showLabel.set(true);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-loader');
    expect(hostEl.getAttribute('role')).toBeNull();
    expect(hostEl.getAttribute('aria-live')).toBeNull();
    expect(hostEl.getAttribute('aria-busy')).toBeNull();
    expect(hostEl.getAttribute('aria-hidden')).toBe('true');
    expect(hostEl.querySelector('svg.animate-spin')).not.toBeNull();
    expect(hostEl.querySelector('span')).toBeNull();
  });
});
