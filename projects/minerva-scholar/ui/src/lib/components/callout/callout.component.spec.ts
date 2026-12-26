import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvCalloutComponent, MnvCalloutVariant } from './callout.component';

const BODY_TEXT = 'As notas finais são publicadas após o fechamento do período letivo.';
const TITLE_TEXT = 'Importante';
const OVERRIDE_ICON = 'lightbulb';
const BLANK_ICON = '   ';
const CUSTOM_CLASS = 'shadow-sm bg-surface-muted';
const NOTE_ROLE = 'note';
const ICON_CLASS_PREFIX = 'ph-';

interface ExpectedVariantStyle {
  readonly borderClass: string;
  readonly iconClass: string;
  readonly defaultIcon: string | undefined;
}

const EXPECTED_VARIANT_STYLES: Record<MnvCalloutVariant, ExpectedVariantStyle> = {
  neutral: { borderClass: 'border-l-hover', iconClass: 'text-muted', defaultIcon: undefined },
  primary: { borderClass: 'border-l-primary', iconClass: 'text-primary', defaultIcon: undefined },
  accent: { borderClass: 'border-l-accent', iconClass: 'text-accent', defaultIcon: undefined },
  info: { borderClass: 'border-l-info', iconClass: 'text-info', defaultIcon: 'info' },
  success: {
    borderClass: 'border-l-success',
    iconClass: 'text-success',
    defaultIcon: 'check-circle',
  },
  warning: { borderClass: 'border-l-warning', iconClass: 'text-warning', defaultIcon: 'warning' },
  destructive: {
    borderClass: 'border-l-destructive',
    iconClass: 'text-destructive',
    defaultIcon: 'x-circle',
  },
};

const ALL_VARIANTS = Object.keys(EXPECTED_VARIANT_STYLES) as MnvCalloutVariant[];

@Component({
  imports: [MnvCalloutComponent],
  template: `
    <mnv-callout [variant]="variant()" [title]="title()" [icon]="icon()" [class]="extraClass()">
      <span data-testid="projected">{{ body }}</span>
    </mnv-callout>
  `,
})
class CalloutHostComponent {
  readonly body = BODY_TEXT;
  readonly variant = signal<MnvCalloutVariant>('neutral');
  readonly title = signal('');
  readonly icon = signal<string | undefined>(undefined);
  readonly extraClass = signal('');
}

function setup() {
  const fixture = TestBed.createComponent(CalloutHostComponent);
  fixture.detectChanges();
  const hostEl = fixture.nativeElement.querySelector('mnv-callout') as HTMLElement;
  return { fixture, hostEl };
}

function renderedIconClass(hostEl: HTMLElement): string | undefined {
  return hostEl.querySelector('mnv-icon i')?.className;
}

describe('MnvCalloutComponent', () => {
  it('renders the neutral editorial card by default with role note and no icon or title', () => {
    const { hostEl } = setup();

    expect(hostEl.getAttribute('role')).toBe(NOTE_ROLE);
    expect(hostEl.getAttribute('aria-live')).toBeNull();
    expect(hostEl.getAttribute('data-variant')).toBe('neutral');
    for (const token of [
      'flex',
      'gap-tight',
      'p-default',
      'rounded-default',
      'border',
      'border-default',
      'border-l-4',
      'bg-surface',
      'text-foreground',
      'border-l-hover',
    ]) {
      expect(hostEl.className).toContain(token);
    }
    expect(hostEl.querySelector('mnv-icon')).toBeNull();
    expect(hostEl.querySelector('p')).toBeNull();
    expect(hostEl.querySelector('button')).toBeNull();
  });

  it('projects the body content', () => {
    const { hostEl } = setup();

    const projectedEl = hostEl.querySelector('[data-testid="projected"]');
    expect(projectedEl?.textContent?.trim()).toBe(BODY_TEXT);
  });

  it('applies the left border class and default icon for every variant', () => {
    const { fixture, hostEl } = setup();

    for (const variant of ALL_VARIANTS) {
      fixture.componentInstance.variant.set(variant);
      fixture.detectChanges();

      const expected = EXPECTED_VARIANT_STYLES[variant];
      expect(hostEl.getAttribute('data-variant')).toBe(variant);
      expect(hostEl.className).toContain(expected.borderClass);

      const iconHostEl = hostEl.querySelector('mnv-icon');
      if (expected.defaultIcon) {
        expect(iconHostEl?.className).toContain(expected.iconClass);
        expect(renderedIconClass(hostEl)).toContain(`${ICON_CLASS_PREFIX}${expected.defaultIcon}`);
        expect(iconHostEl?.getAttribute('aria-hidden')).toBe('true');
      } else {
        expect(iconHostEl).toBeNull();
      }
    }
  });

  it('overrides the icon for any variant and tints it with the variant color', () => {
    const { fixture, hostEl } = setup();
    fixture.componentInstance.icon.set(OVERRIDE_ICON);

    for (const variant of ALL_VARIANTS) {
      fixture.componentInstance.variant.set(variant);
      fixture.detectChanges();

      expect(renderedIconClass(hostEl)).toContain(`${ICON_CLASS_PREFIX}${OVERRIDE_ICON}`);
      expect(hostEl.querySelector('mnv-icon')?.className).toContain(
        EXPECTED_VARIANT_STYLES[variant].iconClass,
      );
    }
  });

  it('falls back to the default icon when the override is blank', () => {
    const { fixture, hostEl } = setup();
    fixture.componentInstance.icon.set(BLANK_ICON);
    fixture.componentInstance.variant.set('warning');
    fixture.detectChanges();

    expect(renderedIconClass(hostEl)).toContain(
      `${ICON_CLASS_PREFIX}${EXPECTED_VARIANT_STYLES.warning.defaultIcon}`,
    );

    fixture.componentInstance.variant.set('neutral');
    fixture.detectChanges();
    expect(hostEl.querySelector('mnv-icon')).toBeNull();
  });

  it('renders the optional title and clears the native title attribute on the host', () => {
    const { fixture, hostEl } = setup();
    fixture.componentInstance.title.set(TITLE_TEXT);
    fixture.detectChanges();

    const titleEl = hostEl.querySelector('p');
    expect(titleEl?.textContent?.trim()).toBe(TITLE_TEXT);
    expect(titleEl?.className).toContain('font-semibold');
    expect(hostEl.getAttribute('title')).toBeNull();
  });

  it('merges custom classes via cn()', () => {
    const { fixture, hostEl } = setup();
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    expect(hostEl.className).toContain('shadow-sm');
    expect(hostEl.className).toContain('bg-surface-muted');
    expect(hostEl.className).not.toMatch(/(^|\s)bg-surface(\s|$)/);
    expect(hostEl.className).toContain('border-l-hover');
  });
});
