import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvSkeletonComponent, MnvSkeletonVariant } from './skeleton.component';

const MULTI_LINE_COUNT = 3;
const INVALID_LINE_COUNT = 0;
const CUSTOM_RECT_CLASS = 'w-48 h-24';
const CUSTOM_CIRCLE_CLASS = 'size-12';
const CUSTOM_CONTAINER_CLASS = 'max-w-md';

@Component({
  imports: [MnvSkeletonComponent],
  template: `
    <mnv-skeleton
      [variant]="variant()"
      [lines]="lines()"
      [animated]="animated()"
      [class]="extraClass()"
    />
  `,
})
class SkeletonHostComponent {
  readonly variant = signal<MnvSkeletonVariant>('text');
  readonly lines = signal(1);
  readonly animated = signal(true);
  readonly extraClass = signal('');
}

describe('MnvSkeletonComponent', () => {
  it('renders a single animated text skeleton line by default with aria-hidden="true"', () => {
    const fixture = TestBed.createComponent(SkeletonHostComponent);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-skeleton');
    expect(hostEl.getAttribute('aria-hidden')).toBe('true');
    expect(hostEl.className).toContain('bg-surface-hover');
    expect(hostEl.className).toContain('rounded-default');
    expect(hostEl.className).toContain('w-full');
    expect(hostEl.className).toContain('h-4');
    expect(hostEl.className).toContain('animate-pulse');
    expect(hostEl.className).toContain('motion-reduce:animate-none');
    expect(hostEl.children.length).toBe(0);
  });

  it('renders N text lines with the last line at w-3/4 when lines > 1', () => {
    const fixture = TestBed.createComponent(SkeletonHostComponent);
    fixture.componentInstance.lines.set(MULTI_LINE_COUNT);
    fixture.componentInstance.extraClass.set(CUSTOM_CONTAINER_CLASS);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-skeleton');
    const lineEls = Array.from(hostEl.querySelectorAll('span'));

    expect(hostEl.className).toContain('flex');
    expect(hostEl.className).toContain('flex-col');
    expect(hostEl.className).toContain('gap-tight');
    expect(hostEl.className).toContain(CUSTOM_CONTAINER_CLASS);
    expect(hostEl.className).not.toContain('bg-surface-hover');

    expect(lineEls).toHaveLength(MULTI_LINE_COUNT);
    expect(lineEls[0].className).toContain('w-full');
    expect(lineEls[0].className).toContain('bg-surface-hover');
    expect(lineEls[0].className).toContain('rounded-default');
    expect(lineEls[0].className).toContain('animate-pulse');

    expect(lineEls[1].className).toContain('w-full');
    expect(lineEls[2].className).toContain('w-3/4');
    expect(lineEls[2].className).not.toContain('w-full');

    fixture.componentInstance.lines.set(INVALID_LINE_COUNT);
    fixture.detectChanges();
    expect(hostEl.querySelectorAll('span')).toHaveLength(0);
    expect(hostEl.className).toContain('bg-surface-hover');
  });

  it('renders rect and circle variants with appropriate radius and accepts size overrides via class', () => {
    const fixture = TestBed.createComponent(SkeletonHostComponent);
    fixture.componentInstance.variant.set('rect');
    fixture.componentInstance.extraClass.set(CUSTOM_RECT_CLASS);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-skeleton');
    expect(hostEl.className).toContain('bg-surface-hover');
    expect(hostEl.className).toContain('rounded-default');
    expect(hostEl.className).toContain('w-48');
    expect(hostEl.className).toContain('h-24');
    expect(hostEl.className).not.toContain('w-full');

    fixture.componentInstance.variant.set('circle');
    fixture.componentInstance.extraClass.set(CUSTOM_CIRCLE_CLASS);
    fixture.detectChanges();

    expect(hostEl.className).toContain('bg-surface-hover');
    expect(hostEl.className).toContain('rounded-full');
    expect(hostEl.className).toContain('size-12');
    expect(hostEl.className).not.toContain('size-10');
    expect(hostEl.className).not.toContain('rounded-default');
  });

  it('removes pulse animation classes when animated is false in both single and multi-line modes', () => {
    const fixture = TestBed.createComponent(SkeletonHostComponent);
    fixture.componentInstance.animated.set(false);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-skeleton');
    expect(hostEl.className).not.toContain('animate-pulse');
    expect(hostEl.className).not.toContain('motion-reduce:animate-none');

    fixture.componentInstance.lines.set(MULTI_LINE_COUNT);
    fixture.detectChanges();

    const lineEls = Array.from(hostEl.querySelectorAll('span'));
    expect(lineEls).toHaveLength(MULTI_LINE_COUNT);
    for (const lineEl of lineEls) {
      expect(lineEl.className).not.toContain('animate-pulse');
      expect(lineEl.className).not.toContain('motion-reduce:animate-none');
    }
  });
});
