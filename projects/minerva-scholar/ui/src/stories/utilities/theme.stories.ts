import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import { MnvTheme, MnvThemeService, provideMnvTheme } from '../../lib/utils/theme';

@Component({
  selector: 'mnv-theme-basic-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MnvButtonComponent],
  template: `
    <div class="max-w-xl flex flex-col gap-default">
      <div class="flex flex-wrap items-center gap-tight">
        <button
          mnvButton
          size="sm"
          [variant]="themeService.theme() === 'light' ? 'primary' : 'secondary'"
          [attr.aria-pressed]="themeService.theme() === 'light'"
          (click)="themeService.setTheme('light')"
        >
          Claro
        </button>
        <button
          mnvButton
          size="sm"
          [variant]="themeService.theme() === 'dark' ? 'primary' : 'secondary'"
          [attr.aria-pressed]="themeService.theme() === 'dark'"
          (click)="themeService.setTheme('dark')"
        >
          Escuro
        </button>
        <button
          mnvButton
          size="sm"
          [variant]="themeService.theme() === 'system' ? 'primary' : 'secondary'"
          [attr.aria-pressed]="themeService.theme() === 'system'"
          (click)="themeService.setTheme('system')"
        >
          Sistema
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-tight">
        <button
          mnvButton
          size="sm"
          [variant]="themeService.brand() === null ? 'primary' : 'secondary'"
          [attr.aria-pressed]="themeService.brand() === null"
          (click)="themeService.setBrand(null)"
        >
          Base
        </button>
        <button
          mnvButton
          size="sm"
          [variant]="themeService.brand() === 'minerva' ? 'primary' : 'secondary'"
          [attr.aria-pressed]="themeService.brand() === 'minerva'"
          (click)="themeService.setBrand('minerva')"
        >
          Minerva
        </button>
      </div>

      <div
        class="rounded-default border border-default bg-surface p-default flex flex-col gap-tight"
      >
        <div class="text-sm font-semibold text-foreground">Estado reativo do tema</div>
        <div class="grid grid-cols-2 gap-tight text-sm">
          <div class="rounded-default bg-surface-muted p-tight">
            <div class="text-xs text-muted">Tema resolvido</div>
            <div class="font-mono font-semibold text-foreground">
              {{ themeService.resolvedTheme() }}
            </div>
          </div>
          <div class="rounded-default bg-surface-muted p-tight">
            <div class="text-xs text-muted">Marca ativa</div>
            <div class="font-mono font-semibold text-foreground">
              {{ themeService.brand() ?? 'base' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
class ThemeBasicPreviewComponent {
  readonly themeService = inject(MnvThemeService);
}

@Component({
  selector: 'mnv-theme-playground-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MnvButtonComponent],
  template: `
    <div class="max-w-2xl flex flex-col gap-default">
      <div
        class="flex flex-wrap items-center justify-between gap-default rounded-default border border-default bg-surface p-default"
      >
        <div class="flex flex-wrap items-center gap-tight">
          <button
            mnvButton
            size="sm"
            [variant]="themeService.theme() === 'light' ? 'primary' : 'secondary'"
            [attr.aria-pressed]="themeService.theme() === 'light'"
            (click)="themeService.setTheme('light')"
          >
            Claro
          </button>
          <button
            mnvButton
            size="sm"
            [variant]="themeService.theme() === 'dark' ? 'primary' : 'secondary'"
            [attr.aria-pressed]="themeService.theme() === 'dark'"
            (click)="themeService.setTheme('dark')"
          >
            Escuro
          </button>
          <button
            mnvButton
            size="sm"
            [variant]="themeService.theme() === 'system' ? 'primary' : 'secondary'"
            [attr.aria-pressed]="themeService.theme() === 'system'"
            (click)="themeService.setTheme('system')"
          >
            Sistema
          </button>
          <button mnvButton size="sm" variant="soft" (click)="themeService.toggleTheme()">
            Alternar tema
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-tight">
          <button
            mnvButton
            size="sm"
            [variant]="themeService.brand() === null ? 'primary' : 'secondary'"
            [attr.aria-pressed]="themeService.brand() === null"
            (click)="themeService.setBrand(null)"
          >
            Base
          </button>
          <button
            mnvButton
            size="sm"
            [variant]="themeService.brand() === 'minerva' ? 'primary' : 'secondary'"
            [attr.aria-pressed]="themeService.brand() === 'minerva'"
            (click)="themeService.setBrand('minerva')"
          >
            Minerva
          </button>
        </div>
      </div>

      <div
        class="rounded-default border border-default bg-surface p-default flex flex-col gap-default"
      >
        <div class="flex items-center justify-between gap-default">
          <span class="text-base font-semibold text-foreground">Resumo reativo</span>
          <span
            class="rounded-default bg-primary-soft px-2 py-0.5 font-mono text-xs font-medium text-primary-soft-fg"
          >
            {{ badgeLabel() }}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-tight text-sm">
          <div class="rounded-default bg-surface-muted p-tight">
            <div class="text-xs text-muted">theme()</div>
            <div class="font-mono font-semibold text-foreground">{{ themeService.theme() }}</div>
          </div>
          <div class="rounded-default bg-surface-muted p-tight">
            <div class="text-xs text-muted">resolvedTheme()</div>
            <div class="font-mono font-semibold text-foreground">
              {{ themeService.resolvedTheme() }}
            </div>
          </div>
          <div class="rounded-default bg-surface-muted p-tight">
            <div class="text-xs text-muted">isDark()</div>
            <div class="font-mono font-semibold text-foreground">{{ themeService.isDark() }}</div>
          </div>
          <div class="rounded-default bg-surface-muted p-tight">
            <div class="text-xs text-muted">brand()</div>
            <div class="font-mono font-semibold text-foreground">
              {{ themeService.brand() ?? 'null' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
class ThemePlaygroundPreviewComponent {
  readonly themeService = inject(MnvThemeService);
  readonly theme = input<MnvTheme>('light');
  readonly brand = input<string | null>('minerva');

  protected readonly badgeLabel = computed(
    () => `${this.themeService.brand() ?? 'base'} · ${this.themeService.resolvedTheme()}`,
  );

  constructor() {
    effect(() => {
      this.themeService.setTheme(this.theme());
    });

    effect(() => {
      this.themeService.setBrand(this.brand());
    });
  }
}

interface ThemeStoryArgs {
  theme: MnvTheme;
  brand: string | null;
}

const meta: Meta<ThemeStoryArgs> = {
  title: 'Utilities/Theme',
  component: ThemePlaygroundPreviewComponent,
  decorators: [
    applicationConfig({
      providers: [
        provideMnvTheme({
          defaultTheme: 'light',
          defaultBrand: 'minerva',
          storageKey: null,
        }),
      ],
    }),
    moduleMetadata({
      imports: [ThemeBasicPreviewComponent, ThemePlaygroundPreviewComponent],
    }),
  ],
  argTypes: {
    theme: {
      description: 'Preferência de tema aplicada via `setTheme()`: `light`, `dark` ou `system`.',
      control: 'select',
      options: ['light', 'dark', 'system'],
    },
    brand: {
      description: 'Marca aplicada via `setBrand()`: `minerva` ou `""` (`null` para Base).',
      control: {
        type: 'select',
        labels: {
          minerva: 'minerva',
          '': 'null (Base)',
        },
      },
      options: ['minerva', ''],
    },
  },
};

export default meta;
type Story = StoryObj<ThemeStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, inject } from '@angular/core';
import { MnvButtonComponent, MnvThemeService } from '@minerva-scholar/ui';

@Component({
  selector: 'app-theme-basic-usage',
  imports: [MnvButtonComponent],
  template: \`
    <div class="max-w-xl flex flex-col gap-default">
      <div class="flex flex-wrap items-center gap-tight">
        <button
          mnvButton
          size="sm"
          [variant]="themeService.theme() === 'light' ? 'primary' : 'secondary'"
          (click)="themeService.setTheme('light')"
        >
          Claro
        </button>
        <button
          mnvButton
          size="sm"
          [variant]="themeService.theme() === 'dark' ? 'primary' : 'secondary'"
          (click)="themeService.setTheme('dark')"
        >
          Escuro
        </button>
        <button
          mnvButton
          size="sm"
          [variant]="themeService.theme() === 'system' ? 'primary' : 'secondary'"
          (click)="themeService.setTheme('system')"
        >
          Sistema
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-tight">
        <button
          mnvButton
          size="sm"
          [variant]="themeService.brand() === null ? 'primary' : 'secondary'"
          (click)="themeService.setBrand(null)"
        >
          Base
        </button>
        <button
          mnvButton
          size="sm"
          [variant]="themeService.brand() === 'minerva' ? 'primary' : 'secondary'"
          (click)="themeService.setBrand('minerva')"
        >
          Minerva
        </button>
      </div>

      <div class="rounded-default border border-default bg-surface p-default flex flex-col gap-tight">
        <div class="text-sm font-semibold text-foreground">Estado reativo do tema</div>
        <div class="grid grid-cols-2 gap-tight text-sm">
          <div class="rounded-default bg-surface-muted p-tight">
            <div class="text-xs text-muted">Tema resolvido</div>
            <div class="font-mono font-semibold text-foreground">
              {{ themeService.resolvedTheme() }}
            </div>
          </div>
          <div class="rounded-default bg-surface-muted p-tight">
            <div class="text-xs text-muted">Marca ativa</div>
            <div class="font-mono font-semibold text-foreground">
              {{ themeService.brand() ?? 'base' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  \`,
})
export class ThemeBasicUsageComponent {
  readonly themeService = inject(MnvThemeService);
}`,
      },
    },
  },
  render: () => ({
    template: `<mnv-theme-basic-preview />`,
  }),
};

export const Playground: Story = {
  args: {
    theme: 'light',
    brand: 'minerva',
  },
  parameters: {
    controls: {
      include: ['theme', 'brand'],
    },
    docs: {
      source: {
        code: `import { ApplicationConfig, Component, computed, inject } from '@angular/core';
import { MnvButtonComponent, MnvThemeService, provideMnvTheme } from '@minerva-scholar/ui';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMnvTheme({
      defaultTheme: 'system',
      defaultBrand: 'minerva',
      storageKey: 'mnv-theme',
    }),
  ],
};

@Component({
  selector: 'app-theme-playground',
  imports: [MnvButtonComponent],
  template: \`
    <div class="max-w-2xl flex flex-col gap-default">
      <div class="flex flex-wrap items-center justify-between gap-default rounded-default border border-default bg-surface p-default">
        <div class="flex flex-wrap items-center gap-tight">
          <button mnvButton size="sm" variant="secondary" (click)="themeService.setTheme('light')">
            Claro
          </button>
          <button mnvButton size="sm" variant="secondary" (click)="themeService.setTheme('dark')">
            Escuro
          </button>
          <button mnvButton size="sm" variant="secondary" (click)="themeService.setTheme('system')">
            Sistema
          </button>
          <button mnvButton size="sm" variant="soft" (click)="themeService.toggleTheme()">
            Alternar tema
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-tight">
          <button mnvButton size="sm" variant="secondary" (click)="themeService.setBrand(null)">
            Base
          </button>
          <button mnvButton size="sm" variant="secondary" (click)="themeService.setBrand('minerva')">
            Minerva
          </button>
        </div>
      </div>

      <div class="rounded-default border border-default bg-surface p-default flex flex-col gap-tight">
        <div class="flex items-center justify-between gap-default">
          <span class="text-base font-semibold text-foreground">Resumo reativo</span>
          <span class="rounded-default bg-primary-soft px-2 py-0.5 font-mono text-xs font-medium text-primary-soft-fg">
            {{ badgeLabel() }}
          </span>
        </div>
        <div class="font-mono text-xs text-muted">
          theme={{ themeService.theme() }} · isDark={{ themeService.isDark() }}
        </div>
      </div>
    </div>
  \`,
})
export class ThemePlaygroundComponent {
  readonly themeService = inject(MnvThemeService);
  readonly badgeLabel = computed(
    () => \`\${this.themeService.brand() ?? 'base'} · \${this.themeService.resolvedTheme()}\`,
  );
}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<mnv-theme-playground-preview [theme]="theme" [brand]="brand" />`,
  }),
};
