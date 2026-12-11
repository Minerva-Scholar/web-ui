import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvAlertActionsDirective, MnvAlertComponent, MnvAlertVariant } from './index';

const ALERT_TITLE = 'Prazo de entrega próximo';
const ALERT_DESCRIPTION = 'O envio das notas do semestre encerra hoje às 23h59.';
const ACTION_LABEL = 'Enviar notas';
const CUSTOM_ICON = 'calendar';
const BLANK_ICON = '   ';
const CUSTOM_CLASS = 'bg-surface border-default shadow-sm';
const DISMISS_LABEL = 'Fechar alerta';

const ALL_VARIANTS: readonly MnvAlertVariant[] = ['info', 'success', 'warning', 'destructive'];

const EXPECTED_VARIANT_VISUALS: Record<
  MnvAlertVariant,
  { tokens: readonly string[]; iconClass: string; role: string }
> = {
  info: {
    tokens: ['bg-info-soft', 'text-info-soft-fg', 'border-info/40'],
    iconClass: 'ph-info',
    role: 'status',
  },
  success: {
    tokens: ['bg-success-soft', 'text-success-soft-fg', 'border-success/40'],
    iconClass: 'ph-check-circle',
    role: 'status',
  },
  warning: {
    tokens: ['bg-warning-soft', 'text-warning-soft-fg', 'border-warning/40'],
    iconClass: 'ph-warning',
    role: 'alert',
  },
  destructive: {
    tokens: ['bg-destructive-soft', 'text-destructive-soft-fg', 'border-destructive/40'],
    iconClass: 'ph-x-circle',
    role: 'alert',
  },
};

@Component({
  imports: [MnvAlertComponent, MnvAlertActionsDirective],
  template: `
    <mnv-alert
      [variant]="variant()"
      [title]="title()"
      [icon]="icon()"
      [dismissible]="dismissible()"
      [class]="extraClass()"
      (dismissed)="dismissCount.set(dismissCount() + 1)"
    >
      {{ description }}
      @if (withActions()) {
        <button mnvAlertActions type="button">{{ actionLabel }}</button>
      }
    </mnv-alert>
  `,
})
class AlertHostComponent {
  readonly description = ALERT_DESCRIPTION;
  readonly actionLabel = ACTION_LABEL;
  readonly variant = signal<MnvAlertVariant>('info');
  readonly title = signal('');
  readonly icon = signal<string | undefined>(undefined);
  readonly dismissible = signal(false);
  readonly withActions = signal(false);
  readonly extraClass = signal('');
  readonly dismissCount = signal(0);
}

function setup() {
  const fixture = TestBed.createComponent(AlertHostComponent);
  fixture.detectChanges();
  const hostEl = fixture.nativeElement.querySelector('mnv-alert') as HTMLElement;
  return { fixture, host: fixture.componentInstance, hostEl };
}

function findDismissButton(hostEl: HTMLElement): HTMLButtonElement | null {
  return hostEl.querySelector(`button[aria-label="${DISMISS_LABEL}"]`);
}

describe('MnvAlertComponent', () => {
  it('renders info defaults with base layout classes, status role and projected description', () => {
    const { hostEl } = setup();

    expect(hostEl.getAttribute('role')).toBe('status');
    expect(hostEl.getAttribute('data-variant')).toBe('info');
    expect(hostEl.textContent).toContain(ALERT_DESCRIPTION);
    for (const token of [
      'flex',
      'items-start',
      'gap-tight',
      'p-default',
      'rounded-default',
      'border',
      'text-sm',
      ...EXPECTED_VARIANT_VISUALS.info.tokens,
    ]) {
      expect(hostEl.className).toContain(token);
    }
    expect(hostEl.querySelector('mnv-icon i')?.className).toContain('ph-info');
    expect(hostEl.querySelector('p.font-semibold')).toBeNull();
    expect(findDismissButton(hostEl)).toBeNull();
  });

  it('applies classes, semantic icon and role for every variant', () => {
    const { fixture, host, hostEl } = setup();

    for (const variant of ALL_VARIANTS) {
      host.variant.set(variant);
      fixture.detectChanges();

      const expected = EXPECTED_VARIANT_VISUALS[variant];
      for (const token of expected.tokens) {
        expect(hostEl.className).toContain(token);
      }
      expect(hostEl.getAttribute('role')).toBe(expected.role);
      expect(hostEl.getAttribute('data-variant')).toBe(variant);
      expect(hostEl.querySelector('mnv-icon i')?.className).toContain(expected.iconClass);
    }
  });

  it('marks the variant icon as decorative', () => {
    const { hostEl } = setup();

    expect(hostEl.querySelector('mnv-icon')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('overrides the semantic icon and falls back to it when the custom icon is blank', () => {
    const { fixture, host, hostEl } = setup();
    host.variant.set('warning');
    host.icon.set(CUSTOM_ICON);
    fixture.detectChanges();

    const iconClass = () => hostEl.querySelector('mnv-icon i')?.className ?? '';
    expect(iconClass()).toContain(`ph-${CUSTOM_ICON}`);
    expect(iconClass()).not.toContain('ph-warning');

    host.icon.set(BLANK_ICON);
    fixture.detectChanges();
    expect(iconClass()).toContain('ph-warning');
  });

  it('renders the optional title as a bold line and keeps the host title attribute null', () => {
    const { fixture, host, hostEl } = setup();
    host.title.set(ALERT_TITLE);
    fixture.detectChanges();

    const titleEl = hostEl.querySelector('p.font-semibold');
    expect(titleEl?.textContent?.trim()).toBe(ALERT_TITLE);
    expect(hostEl.getAttribute('title')).toBeNull();
  });

  it('projects actions marked with mnvAlertActions in the actions slot below the description', () => {
    const { fixture, host, hostEl } = setup();
    host.withActions.set(true);
    fixture.detectChanges();

    const action = hostEl.querySelector('[mnvAlertActions]') as HTMLElement;
    expect(action.textContent?.trim()).toBe(ACTION_LABEL);
    expect(action.parentElement?.className).toContain('gap-tight');
    expect(action.parentElement?.previousElementSibling?.textContent).toContain(ALERT_DESCRIPTION);
    expect(action.parentElement?.previousElementSibling?.contains(action)).toBe(false);
  });

  it('shows the dismiss button only when dismissible and emits dismissed on click', () => {
    const { fixture, host, hostEl } = setup();
    expect(findDismissButton(hostEl)).toBeNull();

    host.dismissible.set(true);
    fixture.detectChanges();

    const dismissButton = findDismissButton(hostEl);
    expect(dismissButton).not.toBeNull();
    expect(dismissButton?.getAttribute('type')).toBe('button');

    dismissButton?.click();
    fixture.detectChanges();

    expect(host.dismissCount()).toBe(1);
    expect(hostEl.isConnected).toBe(true);
  });

  it('merges custom classes via cn()', () => {
    const { fixture, host, hostEl } = setup();
    host.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    expect(hostEl.className).toContain('bg-surface');
    expect(hostEl.className).toContain('border-default');
    expect(hostEl.className).toContain('shadow-sm');
    expect(hostEl.className).not.toContain('bg-info-soft');
    expect(hostEl.className).not.toContain('border-info/40');
  });
});
