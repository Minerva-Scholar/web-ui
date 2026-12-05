import {
  computed,
  DestroyRef,
  DOCUMENT,
  EnvironmentProviders,
  effect,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
  Signal,
  signal,
} from '@angular/core';

export type MnvTheme = 'light' | 'dark' | 'system';
export type MnvResolvedTheme = 'light' | 'dark';

export interface MnvThemeConfig {
  defaultTheme?: MnvTheme;
  defaultBrand?: string | null;
  storageKey?: string | null;
}

export const MNV_THEME_CONFIG = new InjectionToken<MnvThemeConfig>('MNV_THEME_CONFIG');

const DEFAULT_STORAGE_KEY = 'mnv-theme';
const DARK_COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';
const THEME_ATTRIBUTE = 'data-theme';
const BRAND_ATTRIBUTE = 'data-brand';

function isMnvTheme(value: unknown): value is MnvTheme {
  return value === 'light' || value === 'dark' || value === 'system';
}

function normalizeBrand(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function provideMnvTheme(config: MnvThemeConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: MNV_THEME_CONFIG, useValue: config },
    provideEnvironmentInitializer(() => {
      inject(MnvThemeService);
    }),
  ]);
}

@Injectable({ providedIn: 'root' })
export class MnvThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly config = inject(MNV_THEME_CONFIG, { optional: true }) ?? {};

  private readonly storageKey =
    this.config.storageKey === undefined
      ? DEFAULT_STORAGE_KEY
      : this.config.storageKey?.trim() || null;
  private readonly brandStorageKey = this.storageKey ? `${this.storageKey}:brand` : null;

  private readonly mediaQuery = this.createDarkMediaQuery();
  private readonly systemPrefersDark = signal(this.mediaQuery?.matches ?? false);
  private readonly _theme = signal<MnvTheme>(this.resolveInitialTheme());
  private readonly _brand = signal<string | null>(this.resolveInitialBrand());

  readonly theme: Signal<MnvTheme> = this._theme.asReadonly();
  readonly resolvedTheme: Signal<MnvResolvedTheme> = computed(() => {
    const current = this._theme();
    if (current === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return current;
  });
  readonly isDark: Signal<boolean> = computed(() => this.resolvedTheme() === 'dark');
  readonly brand: Signal<string | null> = this._brand.asReadonly();

  constructor() {
    this.listenToSystemTheme();
    this.syncDom(this.resolvedTheme(), this.brand());

    effect(() => {
      this.syncDom(this.resolvedTheme(), this.brand());
    });
  }

  setTheme(theme: MnvTheme): void {
    this._theme.set(theme);
    if (this.storageKey) {
      this.writeStorage(this.storageKey, theme);
    }
  }

  toggleTheme(): void {
    this.setTheme(this.resolvedTheme() === 'dark' ? 'light' : 'dark');
  }

  setBrand(brand: string | null): void {
    const normalized = normalizeBrand(brand);
    this._brand.set(normalized);
    if (this.brandStorageKey) {
      if (normalized) {
        this.writeStorage(this.brandStorageKey, normalized);
      } else {
        this.removeStorage(this.brandStorageKey);
      }
    }
  }

  private resolveInitialTheme(): MnvTheme {
    const fallback: MnvTheme = isMnvTheme(this.config.defaultTheme)
      ? this.config.defaultTheme
      : 'system';

    if (!this.storageKey) {
      return fallback;
    }

    const stored = this.readStorage(this.storageKey);
    return isMnvTheme(stored) ? stored : fallback;
  }

  private resolveInitialBrand(): string | null {
    const fallback = normalizeBrand(this.config.defaultBrand);

    if (!this.brandStorageKey) {
      return fallback;
    }

    const stored = this.readStorage(this.brandStorageKey);
    return stored !== null ? normalizeBrand(stored) : fallback;
  }

  private getWindow(): (Window & typeof globalThis) | null {
    return this.document.defaultView ?? (typeof window !== 'undefined' ? window : null);
  }

  private createDarkMediaQuery(): MediaQueryList | null {
    const win = this.getWindow();
    if (!win || typeof win.matchMedia !== 'function') {
      return null;
    }

    return win.matchMedia(DARK_COLOR_SCHEME_QUERY);
  }

  private listenToSystemTheme(): void {
    if (!this.mediaQuery) {
      return;
    }

    const onMediaChange = (event: MediaQueryListEvent) => {
      this.systemPrefersDark.set(event.matches);
    };

    this.mediaQuery.addEventListener('change', onMediaChange);
    this.destroyRef.onDestroy(() => {
      this.mediaQuery?.removeEventListener('change', onMediaChange);
    });
  }

  private syncDom(theme: MnvResolvedTheme, brand: string | null): void {
    const root = this.document.documentElement;
    if (!root) {
      return;
    }

    if (theme === 'dark') {
      root.setAttribute(THEME_ATTRIBUTE, 'dark');
    } else {
      root.removeAttribute(THEME_ATTRIBUTE);
    }

    if (brand) {
      root.setAttribute(BRAND_ATTRIBUTE, brand);
    } else {
      root.removeAttribute(BRAND_ATTRIBUTE);
    }
  }

  private readStorage(key: string): string | null {
    try {
      return this.getWindow()?.localStorage.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      this.getWindow()?.localStorage.setItem(key, value);
    } catch {}
  }

  private removeStorage(key: string): void {
    try {
      this.getWindow()?.localStorage.removeItem(key);
    } catch {}
  }
}
