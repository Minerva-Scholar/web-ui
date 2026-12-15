import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvContentStateRetryComponent, resolveRetryLabel } from './content-state-retry.component';

const DEFAULT_RETRY_LABEL = 'Tentar novamente';
const CUSTOM_RETRY_LABEL = 'Recarregar disciplinas';
const BLANK_TEXT = '   ';
const RETRY_ICON_CLASS = 'ph-arrow-clockwise';

@Component({
  imports: [MnvContentStateRetryComponent],
  template: `
    <mnv-content-state-retry
      [label]="label()"
      [retrying]="retrying()"
      (retry)="retryCount.set(retryCount() + 1)"
    />
  `,
})
class RetryHostComponent {
  readonly label = signal(DEFAULT_RETRY_LABEL);
  readonly retrying = signal(false);
  readonly retryCount = signal(0);
}

function setup() {
  const fixture = TestBed.createComponent(RetryHostComponent);
  fixture.detectChanges();
  const button = fixture.nativeElement.querySelector('button[mnvButton]') as HTMLButtonElement;
  return { fixture, host: fixture.componentInstance, button };
}

describe('resolveRetryLabel', () => {
  it('follows the default when retryable is omitted', () => {
    expect(resolveRetryLabel({}, true)).toBe(DEFAULT_RETRY_LABEL);
    expect(resolveRetryLabel({}, false)).toBeUndefined();
  });

  it('respects retryable and falls back to the default label when it is blank', () => {
    expect(resolveRetryLabel({ retryable: false }, true)).toBeUndefined();
    expect(resolveRetryLabel({ retryable: true, retryLabel: BLANK_TEXT }, false)).toBe(
      DEFAULT_RETRY_LABEL,
    );
    expect(resolveRetryLabel({ retryable: true, retryLabel: CUSTOM_RETRY_LABEL }, false)).toBe(
      CUSTOM_RETRY_LABEL,
    );
  });
});

describe('MnvContentStateRetryComponent', () => {
  it('renders the retry button and emits retry on click', () => {
    const { host, button } = setup();

    expect(button.textContent?.trim()).toBe(DEFAULT_RETRY_LABEL);
    expect(button.querySelector(`.${RETRY_ICON_CLASS}`)).not.toBeNull();

    button.click();
    expect(host.retryCount()).toBe(1);
  });

  it('keeps the button pending and ignores clicks while retrying', () => {
    const { fixture, host, button } = setup();

    host.retrying.set(true);
    fixture.detectChanges();

    expect(button.hasAttribute('data-pending')).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');

    button.click();
    expect(host.retryCount()).toBe(0);
  });
});
