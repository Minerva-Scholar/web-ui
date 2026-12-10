import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvPageContainerDirective, MnvPageSize } from './page-container.directive';

const DEFAULT_SIZE_CLASS = 'max-w-page-default';
const NARROW_SIZE_CLASS = 'max-w-page-narrow';
const WIDE_SIZE_CLASS = 'max-w-page-wide';
const PADDING_CLASS_MOBILE = 'px-default';
const PADDING_CLASS_DESKTOP = 'md:px-section';
const CUSTOM_CLASS = 'bg-surface';

@Component({
  imports: [MnvPageContainerDirective],
  template: `
    <section
      mnvPageContainer
      [size]="size()"
      [padded]="padded()"
      [class]="extraClass()"
    >
      Conteúdo
    </section>
  `,
})
class PageContainerHostComponent {
  readonly size = signal<MnvPageSize>('default');
  readonly padded = signal<boolean | string>(true);
  readonly extraClass = signal('');
}

describe('MnvPageContainerDirective', () => {
  it('applies default width, centering and responsive padding', () => {
    const fixture = TestBed.createComponent(PageContainerHostComponent);
    fixture.detectChanges();

    const container: HTMLElement = fixture.nativeElement.querySelector('[mnvPageContainer]');
    expect(container.className).toContain('w-full');
    expect(container.className).toContain('mx-auto');
    expect(container.className).toContain(DEFAULT_SIZE_CLASS);
    expect(container.className).toContain(PADDING_CLASS_MOBILE);
    expect(container.className).toContain(PADDING_CLASS_DESKTOP);
    expect(container.getAttribute('data-size')).toBe('default');
  });

  it('switches max-width class across narrow, wide and full sizes', () => {
    const fixture = TestBed.createComponent(PageContainerHostComponent);
    const container: HTMLElement = fixture.nativeElement.querySelector('[mnvPageContainer]');

    fixture.componentInstance.size.set('narrow');
    fixture.detectChanges();
    expect(container.className).toContain(NARROW_SIZE_CLASS);
    expect(container.getAttribute('data-size')).toBe('narrow');

    fixture.componentInstance.size.set('wide');
    fixture.detectChanges();
    expect(container.className).toContain(WIDE_SIZE_CLASS);
    expect(container.getAttribute('data-size')).toBe('wide');

    fixture.componentInstance.size.set('full');
    fixture.detectChanges();
    expect(container.className).not.toContain(DEFAULT_SIZE_CLASS);
    expect(container.className).not.toContain(NARROW_SIZE_CLASS);
    expect(container.className).not.toContain(WIDE_SIZE_CLASS);
    expect(container.getAttribute('data-size')).toBe('full');
  });

  it('omits padding when padded is false and merges custom classes', () => {
    const fixture = TestBed.createComponent(PageContainerHostComponent);
    fixture.componentInstance.padded.set('false');
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const container: HTMLElement = fixture.nativeElement.querySelector('[mnvPageContainer]');
    expect(container.className).not.toContain(PADDING_CLASS_MOBILE);
    expect(container.className).not.toContain(PADDING_CLASS_DESKTOP);
    expect(container.className).toContain(CUSTOM_CLASS);
  });
});
