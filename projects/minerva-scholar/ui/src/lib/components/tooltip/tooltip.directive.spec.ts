import {
  ApplicationRef,
  Component,
  PLATFORM_ID,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MnvTooltipDirective, MnvTooltipPlacement } from './index';

const DEFAULT_TOOLTIP_TEXT = 'Salvar alterações do plano';
const UPDATED_TOOLTIP_TEXT = 'Alterações prontas para publicação';
const TEMPLATE_BADGE_TEXT = 'Atalho: Ctrl + S';
const EXTERNAL_DESCRIBED_BY = 'external-hint-id';
const CUSTOM_TOOLTIP_CLASS = 'font-medium tracking-wide';

const DEFAULT_SHOW_DELAY_MS = 200;
const CUSTOM_SHOW_DELAY_MS = 350;
const CUSTOM_HIDE_DELAY_MS = 150;
const CUSTOM_OFFSET = 12;

const PLACEMENTS: readonly MnvTooltipPlacement[] = ['top', 'bottom', 'left', 'right'];

@Component({
  imports: [MnvTooltipDirective],
  template: `
    <button
      type="button"
      data-testid="trigger"
      [attr.aria-describedby]="externalDescribedBy()"
      [mnvTooltip]="tooltipContent()"
      [mnvTooltipPlacement]="placement()"
      [mnvTooltipShowDelay]="showDelay()"
      [mnvTooltipHideDelay]="hideDelay()"
      [mnvTooltipDisabled]="disabled()"
      [mnvTooltipOffset]="offset()"
      [mnvTooltipClass]="tooltipClass()"
    >
      Ação
    </button>

    <ng-template #richTemplate>
      <span data-testid="template-badge">${TEMPLATE_BADGE_TEXT}</span>
    </ng-template>
  `,
})
class TooltipHostComponent {
  readonly richTemplate = viewChild.required<TemplateRef<unknown>>('richTemplate');

  readonly tooltipContent = signal<string | TemplateRef<unknown> | null | undefined>(
    DEFAULT_TOOLTIP_TEXT,
  );
  readonly placement = signal<MnvTooltipPlacement>('top');
  readonly showDelay = signal(DEFAULT_SHOW_DELAY_MS);
  readonly hideDelay = signal(0);
  readonly disabled = signal(false);
  readonly offset = signal(8);
  readonly tooltipClass = signal('');
  readonly externalDescribedBy = signal<string | null>(null);
}

function flushViews(): void {
  TestBed.inject(ApplicationRef).tick();
}

function getTrigger(fixture: { nativeElement: HTMLElement }): HTMLButtonElement {
  return fixture.nativeElement.querySelector('[data-testid="trigger"]') as HTMLButtonElement;
}

function getTooltipElements(): HTMLElement[] {
  return Array.from(document.body.querySelectorAll('[role="tooltip"]'));
}

function getTooltipElement(): HTMLElement | null {
  return document.body.querySelector('[role="tooltip"]');
}

describe('MnvTooltipDirective', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.querySelectorAll('[role="tooltip"]').forEach((el) => el.remove());
    vi.useRealTimers();
  });

  it('opens in document.body on mouseenter after default showDelay, applies semantic tokens and aria-describedby, and closes immediately on mouseleave', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();

    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(DEFAULT_SHOW_DELAY_MS - 1);
    flushViews();
    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();

    vi.advanceTimersByTime(1);
    flushViews();

    const tooltip = getTooltipElement() as HTMLElement;
    expect(tooltip).not.toBeNull();
    expect(tooltip.parentElement).toBe(document.body);
    expect(tooltip.textContent?.trim()).toBe(DEFAULT_TOOLTIP_TEXT);
    expect(tooltip.getAttribute('role')).toBe('tooltip');
    expect(tooltip.id).toMatch(/^mnv-tooltip-\d+$/);
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id);

    expect(tooltip.className).toContain('z-50');
    expect(tooltip.className).toContain('pointer-events-none');
    expect(tooltip.className).toContain('bg-inverted');
    expect(tooltip.className).toContain('text-inverted');
    expect(tooltip.className).toContain('border-inverted');
    expect(tooltip.className).toContain('shadow-md');
    expect(tooltip.className).toContain('rounded-default');

    trigger.dispatchEvent(new MouseEvent('mouseleave'));
    flushViews();

    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();
  });

  it('preserves pre-existing aria-describedby tokens when opening and closing', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.componentInstance.externalDescribedBy.set(EXTERNAL_DESCRIBED_BY);
    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();

    const tooltip = getTooltipElement() as HTMLElement;
    expect(tooltip).not.toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBe(`${EXTERNAL_DESCRIBED_BY} ${tooltip.id}`);

    trigger.dispatchEvent(new MouseEvent('mouseleave'));
    flushViews();

    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBe(EXTERNAL_DESCRIBED_BY);
  });

  it('opens on focus, closes on blur, and closes on Escape key', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new FocusEvent('focus'));
    vi.advanceTimersByTime(0);
    flushViews();

    const tooltip = getTooltipElement() as HTMLElement;
    expect(tooltip).not.toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id);

    trigger.dispatchEvent(new FocusEvent('blur'));
    flushViews();

    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();

    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();
    expect(getTooltipElement()).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flushViews();

    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();
  });

  it('closes when the page scrolls and opens again on the next hover', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();
    expect(getTooltipElement()).not.toBeNull();

    window.dispatchEvent(new Event('scroll'));
    flushViews();

    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();

    trigger.dispatchEvent(new MouseEvent('mouseleave'));
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();

    expect(getTooltipElement()).not.toBeNull();
  });

  it('cancels pending showDelay when mouseleave or Escape happens before delay elapses', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(DEFAULT_SHOW_DELAY_MS - 50);
    trigger.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(100);
    flushViews();

    expect(getTooltipElement()).toBeNull();

    trigger.dispatchEvent(new FocusEvent('focus'));
    vi.advanceTimersByTime(DEFAULT_SHOW_DELAY_MS - 50);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    vi.advanceTimersByTime(100);
    flushViews();

    expect(getTooltipElement()).toBeNull();
  });

  it('does not open when mnvTooltip is empty, null or undefined, and closes if cleared while open', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.componentInstance.showDelay.set(0);

    for (const emptyValue of [undefined, null, '', '   '] as const) {
      fixture.componentInstance.tooltipContent.set(emptyValue);
      fixture.detectChanges();

      const trigger = getTrigger(fixture);
      trigger.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(0);
      flushViews();

      expect(getTooltipElement()).toBeNull();
      expect(trigger.getAttribute('aria-describedby')).toBeNull();
    }

    fixture.componentInstance.tooltipContent.set(DEFAULT_TOOLTIP_TEXT);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();
    expect(getTooltipElement()).not.toBeNull();

    fixture.componentInstance.tooltipContent.set('');
    fixture.detectChanges();

    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();
  });

  it('prevents opening when disabled and closes immediately if disabled while open', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.componentInstance.showDelay.set(0);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();
    expect(getTooltipElement()).toBeNull();

    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();
    expect(getTooltipElement()).not.toBeNull();

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(getTooltipElement()).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();
  });

  it('respects custom showDelay and hideDelay and cancels hide when re-entering trigger', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.componentInstance.showDelay.set(CUSTOM_SHOW_DELAY_MS);
    fixture.componentInstance.hideDelay.set(CUSTOM_HIDE_DELAY_MS);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(CUSTOM_SHOW_DELAY_MS - 1);
    flushViews();
    expect(getTooltipElement()).toBeNull();

    vi.advanceTimersByTime(1);
    flushViews();
    expect(getTooltipElement()).not.toBeNull();

    trigger.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(CUSTOM_HIDE_DELAY_MS - 50);
    flushViews();
    expect(getTooltipElement()).not.toBeNull();

    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(CUSTOM_HIDE_DELAY_MS);
    flushViews();
    expect(getTooltipElement()).not.toBeNull();

    trigger.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(CUSTOM_HIDE_DELAY_MS - 1);
    flushViews();
    expect(getTooltipElement()).not.toBeNull();

    vi.advanceTimersByTime(1);
    flushViews();
    expect(getTooltipElement()).toBeNull();
  });

  it('supports placements, custom offset, custom class and reactive TemplateRef content', async () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.componentInstance.showDelay.set(0);
    fixture.componentInstance.offset.set(CUSTOM_OFFSET);
    fixture.componentInstance.tooltipClass.set(CUSTOM_TOOLTIP_CLASS);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();

    for (const placement of PLACEMENTS) {
      fixture.componentInstance.placement.set(placement);
      fixture.detectChanges();
      await Promise.resolve();

      const tooltip = getTooltipElement() as HTMLElement;
      expect(tooltip.getAttribute('data-placement')).toBe(placement);
      expect(tooltip.className).toContain('font-medium');
      expect(tooltip.className).toContain('tracking-wide');
    }

    fixture.componentInstance.tooltipContent.set(UPDATED_TOOLTIP_TEXT);
    fixture.detectChanges();
    expect(getTooltipElement()?.textContent?.trim()).toBe(UPDATED_TOOLTIP_TEXT);

    fixture.componentInstance.tooltipContent.set(fixture.componentInstance.richTemplate());
    fixture.detectChanges();
    const badge = getTooltipElement()?.querySelector('[data-testid="template-badge"]');
    expect(badge?.textContent).toBe(TEMPLATE_BADGE_TEXT);
  });

  it('cleans up open tooltip and pending timers when trigger host is destroyed', () => {
    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    flushViews();

    expect(getTooltipElements()).toHaveLength(1);
    expect(trigger.getAttribute('aria-describedby')).not.toBeNull();

    fixture.destroy();

    expect(getTooltipElements()).toHaveLength(0);
    expect(trigger.getAttribute('aria-describedby')).toBeNull();
  });

  it('is SSR-safe when PLATFORM_ID is server', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    const fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.detectChanges();

    const trigger = getTrigger(fixture);
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    trigger.dispatchEvent(new FocusEvent('focus'));
    vi.advanceTimersByTime(DEFAULT_SHOW_DELAY_MS);
    flushViews();

    expect(getTooltipElements()).toHaveLength(0);
    expect(trigger.getAttribute('aria-describedby')).toBeNull();
  });
});
