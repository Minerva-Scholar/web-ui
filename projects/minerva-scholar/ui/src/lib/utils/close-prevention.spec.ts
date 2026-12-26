import {
  createEnvironmentInjector,
  EnvironmentInjector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createClosePrevention } from './close-prevention';

const OVERLAY_NAME = 'MnvOverlay';

describe('createClosePrevention', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('allows closing without warning when no condition was registered', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const prevention = createClosePrevention(OVERLAY_NAME);

    expect(prevention.closePrevented()).toBe(false);
    expect(prevention.allowsClose()).toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it('prevents closing while any registered condition is true', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const saving = signal(true);
    const uploading = signal(true);
    const prevention = createClosePrevention(OVERLAY_NAME);

    prevention.preventCloseWhile(saving);
    prevention.preventCloseWhile(uploading);
    expect(prevention.allowsClose()).toBe(false);

    saving.set(false);
    expect(prevention.allowsClose()).toBe(false);

    uploading.set(false);
    expect(prevention.allowsClose()).toBe(true);

    saving.set(true);
    expect(prevention.closePrevented()).toBe(true);
  });

  it('releases only the registration of the caller that was destroyed', () => {
    const saving = signal(true);
    const prevention = createClosePrevention(OVERLAY_NAME);
    const [first, second] = [1, 2].map(() =>
      createEnvironmentInjector([], TestBed.inject(EnvironmentInjector)),
    );
    runInInjectionContext(first, () => prevention.preventCloseWhile(saving));
    runInInjectionContext(second, () => prevention.preventCloseWhile(saving));

    first.destroy();
    expect(prevention.closePrevented()).toBe(true);

    second.destroy();
    expect(prevention.closePrevented()).toBe(false);
  });

  it('stops watching its callers once released', () => {
    const prevention = createClosePrevention(OVERLAY_NAME);
    const caller = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
    runInInjectionContext(caller, () => prevention.preventCloseWhile(signal(true)));

    prevention.release();
    caller.destroy();

    expect(prevention.closePrevented()).toBe(true);
  });

  it('warns in development mode naming the overlay whose close was ignored', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const prevention = createClosePrevention(OVERLAY_NAME);
    prevention.preventCloseWhile(signal(true));

    prevention.allowsClose();

    expect(warn).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(OVERLAY_NAME));
  });
});
