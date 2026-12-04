import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvGridDirective, MnvGridGap } from './grid.directive';

@Component({
  imports: [MnvGridDirective],
  template: `<div mnvGrid [gap]="gap" [fluid]="fluid" [class]="extraClass"></div>`,
})
class GridHostComponent {
  gap: MnvGridGap = 'default';
  fluid = false;
  extraClass = '';
}

describe('MnvGridDirective', () => {
  it('applies responsive 4/8/12 columns, default gap and max-width constraint', () => {
    const fixture = TestBed.createComponent(GridHostComponent);
    fixture.detectChanges();

    const gridEl: HTMLElement = fixture.nativeElement.querySelector('[mnvGrid]');
    expect(gridEl.className).toContain('grid-cols-4');
    expect(gridEl.className).toContain('md:grid-cols-8');
    expect(gridEl.className).toContain('lg:grid-cols-12');
    expect(gridEl.className).toContain('sm:gap-default');
    expect(gridEl.className).toContain('max-w-[1440px]');
  });

  it('removes max-width when fluid is true and applies custom gap', () => {
    const fixture = TestBed.createComponent(GridHostComponent);
    fixture.componentInstance.fluid = true;
    fixture.componentInstance.gap = 'section';
    fixture.componentInstance.extraClass = 'p-section';
    fixture.detectChanges();

    const gridEl: HTMLElement = fixture.nativeElement.querySelector('[mnvGrid]');
    expect(gridEl.className).not.toContain('max-w-[1440px]');
    expect(gridEl.className).toContain('gap-section');
    expect(gridEl.className).toContain('p-section');
  });
});
