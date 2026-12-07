import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvLoaderComponent,
  MnvLoaderSize,
  MnvLoaderVariant,
} from '../../lib/components/loader/loader.component';

const LOADER_SIZES: readonly MnvLoaderSize[] = ['sm', 'md', 'lg', 'xl'];
const LOADER_VARIANTS: readonly MnvLoaderVariant[] = ['primary', 'muted', 'current'];

interface LoaderStoryArgs {
  size: MnvLoaderSize;
  variant: MnvLoaderVariant;
  label: string;
  showLabel: boolean;
  class: string;
}

const meta: Meta<LoaderStoryArgs> = {
  title: 'Components/Feedback/Loader',
  component: MnvLoaderComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvLoaderComponent],
    }),
  ],
  argTypes: {
    size: {
      description: 'Tamanho do indicador: `sm`, `md` (padrão), `lg` ou `xl`.',
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
    },
    variant: {
      description:
        'Variante de cor do indicador: `primary` (padrão), `muted` ou `current` (herda a cor do texto pai).',
      control: 'select',
      options: ['primary', 'muted', 'current'],
    },
    label: {
      description:
        'Texto acessível anunciado por leitores de tela e exibido quando `showLabel` está ativo.',
      control: 'text',
    },
    showLabel: {
      description: 'Exibe o texto de `label` visualmente ao lado do indicador.',
      control: 'boolean',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<LoaderStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvLoaderComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-loader-basic-usage',
  imports: [MnvLoaderComponent],
  template: \`
    <div class="flex flex-wrap items-center gap-section">
      <mnv-loader />
      <mnv-loader showLabel label="Carregando disciplinas..." />
    </div>
  \`,
})
export class LoaderBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-section">
        <mnv-loader />
        <mnv-loader showLabel label="Carregando disciplinas..." />
      </div>
    `,
  }),
};

export const SizesAndVariants: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvLoaderComponent, MnvLoaderSize, MnvLoaderVariant } from '@minerva-scholar/ui';

@Component({
  selector: 'app-loader-sizes-variants',
  imports: [MnvLoaderComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-4 font-medium">variante</th>
            @for (size of sizes; track size) {
              <th class="py-2 px-3 font-medium">{{ size }}</th>
            }
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (variant of variants; track variant) {
            <tr>
              <td class="py-3 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
              @for (size of sizes; track size) {
                <td class="py-3 px-3 last:pr-0">
                  @if (variant === 'current') {
                    <span class="inline-flex items-center p-2 rounded-default bg-primary text-primary-fg">
                      <mnv-loader [variant]="variant" [size]="size" />
                    </span>
                  } @else {
                    <mnv-loader [variant]="variant" [size]="size" />
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class LoaderSizesVariantsComponent {
  readonly variants: readonly MnvLoaderVariant[] = ['primary', 'muted', 'current'];
  readonly sizes: readonly MnvLoaderSize[] = ['sm', 'md', 'lg', 'xl'];
}`,
      },
    },
  },
  render: () => ({
    props: {
      variants: LOADER_VARIANTS,
      sizes: LOADER_SIZES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">variante</th>
              @for (size of sizes; track size) {
                <th class="py-2 px-3 font-medium">{{ size }}</th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (variant of variants; track variant) {
              <tr>
                <td class="py-3 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
                @for (size of sizes; track size) {
                  <td class="py-3 px-3 last:pr-0">
                    @if (variant === 'current') {
                      <span class="inline-flex items-center p-2 rounded-default bg-primary text-primary-fg">
                        <mnv-loader [variant]="variant" [size]="size" />
                      </span>
                    } @else {
                      <mnv-loader [variant]="variant" [size]="size" />
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
};

export const WithVisibleLabel: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvLoaderComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-loader-visible-label',
  imports: [MnvLoaderComponent],
  template: \`
    <div class="flex flex-col gap-default max-w-md">
      <div class="flex items-center justify-center p-6 rounded-default border border-default bg-surface">
        <mnv-loader size="lg" showLabel label="Buscando histórico acadêmico..." />
      </div>

      <div class="inline-flex items-center self-start p-2 rounded-default bg-primary text-primary-fg">
        <mnv-loader size="sm" variant="current" showLabel label="Sincronizando dados..." />
      </div>
    </div>
  \`,
})
export class LoaderVisibleLabelComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-col gap-default max-w-md">
        <div class="flex items-center justify-center p-6 rounded-default border border-default bg-surface">
          <mnv-loader size="lg" showLabel label="Buscando histórico acadêmico..." />
        </div>

        <div class="inline-flex items-center self-start p-2 rounded-default bg-primary text-primary-fg">
          <mnv-loader size="sm" variant="current" showLabel label="Sincronizando dados..." />
        </div>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    size: 'md',
    variant: 'primary',
    label: 'Carregando...',
    showLabel: false,
    class: '',
  },
  parameters: {
    controls: { include: ['size', 'variant', 'label', 'showLabel', 'class'] },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvLoaderComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-loader-playground',
  imports: [MnvLoaderComponent],
  template: \`<mnv-loader size="md" variant="primary" label="Carregando..." />\`,
})
export class LoaderPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-loader
        [size]="size"
        [variant]="variant"
        [label]="label"
        [showLabel]="showLabel"
        [class]="class"
      />
    `,
  }),
};
