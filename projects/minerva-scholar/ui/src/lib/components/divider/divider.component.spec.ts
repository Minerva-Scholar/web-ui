import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvDividerComponent, MnvDividerOrientation } from './divider.component';

const LABEL_OR = 'ou';
const LABEL_ACADEMIC = 'Dados acadêmicos';
const BLANK_LABEL = '   ';
const CUSTOM_CLASS = 'border-primary my-4';
const CUSTOM_WIDTH_CLASS = 'w-1/2';

@Component({
  imports: [MnvDividerComponent],
  template: `
    <mnv-divider
      [orientation]="orientation()"
      [label]="label()"
      [decorative]="decorative()"
      [class]="extraClass()"
    />
  `,
})
class DividerHostComponent {
  readonly orientation = signal<MnvDividerOrientation>('horizontal');
  readonly label = signal<string | undefined>(undefined);
  readonly decorative = signal(false);
  readonly extraClass = signal('');
}

describe('MnvDividerComponent', () => {
  it('renders a horizontal separator by default with semantic ARIA attributes', () => {
    const fixture = TestBed.createComponent(DividerHostComponent);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-divider');
    expect(hostEl.getAttribute('role')).toBe('separator');
    expect(hostEl.getAttribute('aria-orientation')).toBe('horizontal');
    expect(hostEl.getAttribute('aria-hidden')).toBeNull();
    expect(hostEl.className).toContain('block');
    expect(hostEl.className).toContain('w-full');
    expect(hostEl.className).toContain('border-t');
    expect(hostEl.className).toContain('border-default');
    expect(hostEl.children.length).toBe(0);
  });

  it('switches to vertical orientation with aria-orientation="vertical" and border-l classes', () => {
    const fixture = TestBed.createComponent(DividerHostComponent);
    fixture.componentInstance.orientation.set('vertical');
    fixture.componentInstance.label.set(LABEL_OR);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-divider');
    expect(hostEl.getAttribute('role')).toBe('separator');
    expect(hostEl.getAttribute('aria-orientation')).toBe('vertical');
    expect(hostEl.className).toContain('inline-block');
    expect(hostEl.className).toContain('self-stretch');
    expect(hostEl.className).toContain('border-l');
    expect(hostEl.className).toContain('border-default');
    expect(hostEl.className).toContain('min-h-4');
    expect(hostEl.className).not.toContain('border-t');
    expect(hostEl.children.length).toBe(0);
  });

  it('renders a horizontal label centered between two border-t lines and ignores blank labels', () => {
    const fixture = TestBed.createComponent(DividerHostComponent);
    fixture.componentInstance.label.set(LABEL_ACADEMIC);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-divider');
    const spans = Array.from(hostEl.querySelectorAll('span'));

    expect(hostEl.className).toContain('flex');
    expect(hostEl.className).toContain('items-center');
    expect(hostEl.className).toContain('gap-tight');
    expect(hostEl.className).toContain('w-full');
    expect(spans).toHaveLength(3);

    expect(spans[0].className).toContain('border-t');
    expect(spans[0].className).toContain('border-default');
    expect(spans[0].getAttribute('aria-hidden')).toBe('true');

    expect(spans[1].textContent?.trim()).toBe(LABEL_ACADEMIC);
    expect(spans[1].className).toContain('text-muted');
    expect(spans[1].getAttribute('aria-hidden')).toBeNull();

    expect(spans[2].className).toContain('border-t');
    expect(spans[2].className).toContain('border-default');
    expect(spans[2].getAttribute('aria-hidden')).toBe('true');

    fixture.componentInstance.label.set(BLANK_LABEL);
    fixture.detectChanges();

    expect(hostEl.querySelectorAll('span')).toHaveLength(0);
    expect(hostEl.className).toContain('border-t');
  });

  it('applies role="none" and aria-hidden="true" when decorative is true', () => {
    const fixture = TestBed.createComponent(DividerHostComponent);
    fixture.componentInstance.decorative.set(true);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-divider');
    expect(hostEl.getAttribute('role')).toBe('none');
    expect(hostEl.getAttribute('aria-hidden')).toBe('true');
    expect(hostEl.getAttribute('aria-orientation')).toBeNull();

    fixture.componentInstance.decorative.set(false);
    fixture.detectChanges();

    expect(hostEl.getAttribute('role')).toBe('separator');
    expect(hostEl.getAttribute('aria-hidden')).toBeNull();
    expect(hostEl.getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('merges custom classes via cn()', () => {
    const fixture = TestBed.createComponent(DividerHostComponent);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-divider');
    expect(hostEl.className).toContain('border-primary');
    expect(hostEl.className).toContain('my-4');
    expect(hostEl.className).not.toContain('border-default');

    fixture.componentInstance.label.set(LABEL_OR);
    fixture.componentInstance.extraClass.set(CUSTOM_WIDTH_CLASS);
    fixture.detectChanges();

    expect(hostEl.className).toContain('w-1/2');
    expect(hostEl.className).not.toContain('w-full');
  });
});
