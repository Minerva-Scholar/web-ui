import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvIconComponent, MnvIconSize, MnvIconWeight } from './icon.component';

const TEST_ICON_NAME = 'magnifying-glass';
const TEST_ARIA_LABEL = 'Buscar registros';

@Component({
  imports: [MnvIconComponent],
  template: `<mnv-icon
    [name]="name()"
    [weight]="weight()"
    [size]="size()"
    [label]="label()"
    [class]="extraClass()"
  />`,
})
class IconHostComponent {
  readonly name = signal(TEST_ICON_NAME);
  readonly weight = signal<MnvIconWeight>('regular');
  readonly size = signal<MnvIconSize>('lg');
  readonly label = signal<string | undefined>(undefined);
  readonly extraClass = signal('');
}

describe('MnvIconComponent', () => {
  it('renders decorative Phosphor icon with regular weight and aria-hidden by default', () => {
    const fixture = TestBed.createComponent(IconHostComponent);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-icon');
    const glyphEl: HTMLElement | null = hostEl.querySelector('i');

    expect(hostEl.getAttribute('aria-hidden')).toBe('true');
    expect(hostEl.getAttribute('role')).toBeNull();
    expect(glyphEl?.className).toContain('ph');
    expect(glyphEl?.className).toContain(`ph-${TEST_ICON_NAME}`);
  });

  it('applies weight variants (thin, light, bold, fill)', () => {
    const fixture = TestBed.createComponent(IconHostComponent);

    const expected: Record<Exclude<MnvIconWeight, 'regular'>, string> = {
      thin: 'ph-thin',
      light: 'ph-light',
      bold: 'ph-bold',
      fill: 'ph-fill',
    };

    for (const [weight, cls] of Object.entries(expected) as [
      Exclude<MnvIconWeight, 'regular'>,
      string,
    ][]) {
      fixture.componentInstance.weight.set(weight);
      fixture.detectChanges();
      const glyphEl: HTMLElement = fixture.nativeElement.querySelector('mnv-icon i');
      expect(glyphEl.className).toContain(cls);
    }
  });

  it('exposes role="img" and aria-label when label is provided', () => {
    const fixture = TestBed.createComponent(IconHostComponent);
    fixture.componentInstance.label.set(TEST_ARIA_LABEL);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-icon');
    expect(hostEl.getAttribute('role')).toBe('img');
    expect(hostEl.getAttribute('aria-label')).toBe(TEST_ARIA_LABEL);
    expect(hostEl.getAttribute('aria-hidden')).toBeNull();
  });

  it('merges custom classes into the host element', () => {
    const fixture = TestBed.createComponent(IconHostComponent);
    fixture.componentInstance.size.set('lg');
    fixture.componentInstance.extraClass.set('text-primary');
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-icon');
    expect(hostEl.className).toContain('text-primary');
  });
});
