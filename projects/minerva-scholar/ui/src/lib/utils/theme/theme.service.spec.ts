import { Component, computed, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MnvThemeService, provideMnvTheme } from './index';

const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';
const DEFAULT_STORAGE_KEY = 'mnv-theme';
const DEFAULT_BRAND_STORAGE_KEY = `${DEFAULT_STORAGE_KEY}:brand`;
const CUSTOM_STORAGE_KEY = 'scholar-theme';
const CUSTOM_BRAND_STORAGE_KEY = `${CUSTOM_STORAGE_KEY}:brand`;
const BRAND_MINERVA = 'minerva';
const BRAND_PARTNER = 'partner';
const THEME_ATTRIBUTE = 'data-theme';
const BRAND_ATTRIBUTE = 'data-brand';

interface MatchMediaStub {
  setMatches: (matches: boolean) => void;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
}

function stubMatchMedia(initialDark: boolean): MatchMediaStub {
  let matches = initialDark;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const addEventListener = vi.fn(
    (type: string, listener: (event: MediaQueryListEvent) => void) => {
      if (type === 'change') {
        listeners.add(listener);
      }
    },
  );

  const removeEventListener = vi.fn(
    (type: string, listener: (event: MediaQueryListEvent) => void) => {
      if (type === 'change') {
        listeners.delete(listener);
      }
    },
  );

  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      get matches() {
        return query === DARK_MEDIA_QUERY ? matches : false;
      },
      media: query,
      addEventListener,
      removeEventListener,
    })),
  );

  return {
    setMatches: (nextMatches: boolean) => {
      matches = nextMatches;
      for (const listener of listeners) {
        listener({ matches: nextMatches, media: DARK_MEDIA_QUERY } as MediaQueryListEvent);
      }
    },
    addEventListener,
    removeEventListener,
  };
}

@Component({
  template: '',
})
class BootstrapHostComponent {}

@Component({
  template: `
    <div data-testid="theme-summary">{{ summary() }}</div>
    <div data-testid="is-dark-minerva">{{ isDarkMinerva() }}</div>
  `,
})
class ThemeConsumerHostComponent {
  readonly themeService = inject(MnvThemeService);
  readonly summary = computed(
    () => `${this.themeService.resolvedTheme()}:${this.themeService.brand() ?? 'base'}`,
  );
  readonly isDarkMinerva = computed(
    () => this.themeService.isDark() && this.themeService.brand() === BRAND_MINERVA,
  );
}

describe('MnvThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    document.documentElement.removeAttribute(BRAND_ATTRIBUTE);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
    document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    document.documentElement.removeAttribute(BRAND_ATTRIBUTE);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('respects provideMnvTheme config and applies data-theme and data-brand on bootstrap', () => {
    stubMatchMedia(false);

    TestBed.configureTestingModule({
      providers: [
        provideMnvTheme({
          defaultTheme: 'dark',
          defaultBrand: BRAND_MINERVA,
          storageKey: CUSTOM_STORAGE_KEY,
        }),
      ],
    });

    TestBed.createComponent(BootstrapHostComponent);

    const service = TestBed.inject(MnvThemeService);
    expect(service.theme()).toBe('dark');
    expect(service.resolvedTheme()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(service.brand()).toBe(BRAND_MINERVA);
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark');
    expect(document.documentElement.getAttribute(BRAND_ATTRIBUTE)).toBe(BRAND_MINERVA);
  });

  it('restores persisted theme and brand from localStorage and ignores storage when storageKey is null', () => {
    stubMatchMedia(false);
    localStorage.setItem(CUSTOM_STORAGE_KEY, 'dark');
    localStorage.setItem(CUSTOM_BRAND_STORAGE_KEY, BRAND_MINERVA);

    TestBed.configureTestingModule({
      providers: [
        provideMnvTheme({
          defaultTheme: 'light',
          defaultBrand: null,
          storageKey: CUSTOM_STORAGE_KEY,
        }),
      ],
    });

    const restoredService = TestBed.inject(MnvThemeService);
    expect(restoredService.theme()).toBe('dark');
    expect(restoredService.brand()).toBe(BRAND_MINERVA);
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark');
    expect(document.documentElement.getAttribute(BRAND_ATTRIBUTE)).toBe(BRAND_MINERVA);

    TestBed.resetTestingModule();
    localStorage.setItem(DEFAULT_STORAGE_KEY, 'dark');
    localStorage.setItem(DEFAULT_BRAND_STORAGE_KEY, BRAND_PARTNER);

    TestBed.configureTestingModule({
      providers: [
        provideMnvTheme({
          defaultTheme: 'light',
          defaultBrand: BRAND_MINERVA,
          storageKey: null,
        }),
      ],
    });

    const memoryOnlyService = TestBed.inject(MnvThemeService);
    expect(memoryOnlyService.theme()).toBe('light');
    expect(memoryOnlyService.brand()).toBe(BRAND_MINERVA);

    memoryOnlyService.setTheme('dark');
    memoryOnlyService.setBrand(null);
    TestBed.tick();

    expect(localStorage.getItem(DEFAULT_STORAGE_KEY)).toBe('dark');
    expect(localStorage.getItem(DEFAULT_BRAND_STORAGE_KEY)).toBe(BRAND_PARTNER);
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark');
    expect(document.documentElement.getAttribute(BRAND_ATTRIBUTE)).toBeNull();
  });

  it('tracks prefers-color-scheme changes reactively in system mode', () => {
    const mediaStub = stubMatchMedia(false);

    TestBed.configureTestingModule({
      providers: [provideMnvTheme({ defaultTheme: 'system' })],
    });

    const service = TestBed.inject(MnvThemeService);
    expect(service.theme()).toBe('system');
    expect(service.resolvedTheme()).toBe('light');
    expect(service.isDark()).toBe(false);
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBeNull();

    mediaStub.setMatches(true);
    TestBed.tick();

    expect(service.theme()).toBe('system');
    expect(service.resolvedTheme()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark');

    mediaStub.setMatches(false);
    TestBed.tick();

    expect(service.resolvedTheme()).toBe('light');
    expect(service.isDark()).toBe(false);
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBeNull();
  });

  it('updates reactive signals, DOM attributes and localStorage on setTheme, toggleTheme and setBrand', () => {
    stubMatchMedia(false);

    TestBed.configureTestingModule({
      providers: [provideMnvTheme()],
    });

    const service = TestBed.inject(MnvThemeService);

    service.setTheme('dark');
    service.setBrand(BRAND_MINERVA);
    TestBed.tick();

    expect(service.theme()).toBe('dark');
    expect(service.resolvedTheme()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(service.brand()).toBe(BRAND_MINERVA);
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark');
    expect(document.documentElement.getAttribute(BRAND_ATTRIBUTE)).toBe(BRAND_MINERVA);
    expect(localStorage.getItem(DEFAULT_STORAGE_KEY)).toBe('dark');
    expect(localStorage.getItem(DEFAULT_BRAND_STORAGE_KEY)).toBe(BRAND_MINERVA);

    service.toggleTheme();
    service.setBrand('   ');
    TestBed.tick();

    expect(service.theme()).toBe('light');
    expect(service.resolvedTheme()).toBe('light');
    expect(service.isDark()).toBe(false);
    expect(service.brand()).toBeNull();
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBeNull();
    expect(document.documentElement.getAttribute(BRAND_ATTRIBUTE)).toBeNull();
    expect(localStorage.getItem(DEFAULT_STORAGE_KEY)).toBe('light');
    expect(localStorage.getItem(DEFAULT_BRAND_STORAGE_KEY)).toBeNull();

    service.toggleTheme();
    TestBed.tick();

    expect(service.theme()).toBe('dark');
    expect(service.resolvedTheme()).toBe('dark');
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark');
  });

  it('updates consuming component computed signals automatically on theme and brand changes', () => {
    stubMatchMedia(false);

    TestBed.configureTestingModule({
      providers: [provideMnvTheme({ defaultTheme: 'light', defaultBrand: null })],
    });

    const fixture = TestBed.createComponent(ThemeConsumerHostComponent);
    fixture.detectChanges();

    const summaryEl = fixture.nativeElement.querySelector(
      '[data-testid="theme-summary"]',
    ) as HTMLElement;
    const isDarkMinervaEl = fixture.nativeElement.querySelector(
      '[data-testid="is-dark-minerva"]',
    ) as HTMLElement;

    expect(summaryEl.textContent?.trim()).toBe('light:base');
    expect(isDarkMinervaEl.textContent?.trim()).toBe('false');

    const service = fixture.componentInstance.themeService;
    service.setTheme('dark');
    service.setBrand(BRAND_MINERVA);
    fixture.detectChanges();

    expect(summaryEl.textContent?.trim()).toBe('dark:minerva');
    expect(isDarkMinervaEl.textContent?.trim()).toBe('true');

    service.toggleTheme();
    service.setBrand(null);
    fixture.detectChanges();

    expect(summaryEl.textContent?.trim()).toBe('light:base');
    expect(isDarkMinervaEl.textContent?.trim()).toBe('false');
  });

  it('removes matchMedia listener when the injector is destroyed', () => {
    const mediaStub = stubMatchMedia(false);

    TestBed.configureTestingModule({
      providers: [provideMnvTheme({ defaultTheme: 'system' })],
    });

    TestBed.inject(MnvThemeService);
    expect(mediaStub.addEventListener).toHaveBeenCalledTimes(1);
    const registeredListener = mediaStub.addEventListener.mock.calls[0][1];

    TestBed.resetTestingModule();

    expect(mediaStub.removeEventListener).toHaveBeenCalledWith('change', registeredListener);
  });

  it('falls back to defaultTheme on invalid stored value and tolerates localStorage errors', () => {
    stubMatchMedia(false);
    localStorage.setItem(DEFAULT_STORAGE_KEY, 'invalid-theme');

    TestBed.configureTestingModule({
      providers: [provideMnvTheme({ defaultTheme: 'dark' })],
    });

    const service = TestBed.inject(MnvThemeService);
    expect(service.theme()).toBe('dark');
    expect(service.resolvedTheme()).toBe('dark');

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(() => {
      service.setTheme('light');
      service.setBrand(BRAND_MINERVA);
      service.setBrand(null);
    }).not.toThrow();

    TestBed.tick();
    expect(service.theme()).toBe('light');
    expect(service.brand()).toBeNull();
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBeNull();
    expect(document.documentElement.getAttribute(BRAND_ATTRIBUTE)).toBeNull();
  });
});
