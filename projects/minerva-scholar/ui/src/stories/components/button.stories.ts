import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvButtonComponent,
  MnvButtonSize,
  MnvButtonVariant,
} from '../../lib/components/button';
import { MnvIconWeight } from '../../lib/components/icon/icon.component';

const BUTTON_VARIANTS: readonly MnvButtonVariant[] = [
  'primary',
  'secondary',
  'soft',
  'ghost',
  'destructive',
  'link',
];

const BUTTON_HOVER_CLASSES: Record<MnvButtonVariant, string> = {
  primary: 'bg-primary-hover',
  secondary: 'bg-surface-hover border-hover',
  soft: 'bg-primary-soft-hover',
  ghost: 'bg-surface-hover',
  destructive: 'bg-destructive-hover',
  link: 'underline',
};

const BUTTON_SIZES: readonly MnvButtonSize[] = ['sm', 'md', 'lg'];
const ICON_OPTIONS = ['', 'plus', 'arrow-right', 'download-simple', 'trash', 'check'];

interface ButtonStoryArgs {
  content: string;
  variant: MnvButtonVariant;
  size: MnvButtonSize;
  leadingIcon: string;
  trailingIcon: string;
  iconWeight: MnvIconWeight;
  loading: boolean;
  disabled: boolean;
}

const meta: Meta<ButtonStoryArgs> = {
  title: 'Components/Actions/Button',
  component: MnvButtonComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvButtonComponent],
    }),
  ],
  argTypes: {
    content: {
      description: 'Texto exibido dentro do botão.',
      control: 'text',
    },
    variant: {
      description:
        'Variante visual: `primary` (padrão), `secondary`, `soft`, `ghost`, `destructive` ou `link`.',
      control: 'select',
      options: ['primary', 'secondary', 'soft', 'ghost', 'destructive', 'link'],
    },
    size: {
      description: 'Tamanho do botão: `sm`, `md` ou `lg` (padrão).',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    leadingIcon: {
      description: 'Nome do ícone exibido antes do texto.',
      control: 'select',
      options: ICON_OPTIONS,
    },
    trailingIcon: {
      description: 'Nome do ícone exibido depois do texto.',
      control: 'select',
      options: ICON_OPTIONS,
    },
    iconWeight: {
      description: 'Peso dos ícones: `thin`, `light`, `regular` (padrão), `bold` ou `fill`.',
      control: 'select',
      options: ['thin', 'light', 'regular', 'bold', 'fill'],
    },
    loading: {
      description: 'Exibe indicador giratório, aplica `aria-busy="true"` e bloqueia o clique.',
      control: 'boolean',
    },
    disabled: {
      description: 'Desabilita o botão com estilo neutro e bloqueia interações.',
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<ButtonStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-button-basic-usage',
  imports: [MnvButtonComponent],
  template: \`
    <div class="flex items-center gap-default">
      <button mnvButton>Salvar</button>
      <button mnvButton variant="secondary" leadingIcon="download-simple">Exportar</button>
    </div>
  \`,
})
export class ButtonBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex items-center gap-default">
        <button mnvButton>Salvar</button>
        <button mnvButton variant="secondary" leadingIcon="download-simple">Exportar</button>
      </div>
    `,
  }),
};

export const VariantsAndStates: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvButtonVariant } from '@minerva-scholar/ui';

@Component({
  selector: 'app-button-variants-states',
  imports: [MnvButtonComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">Variante</th>
            <th class="py-2 px-3 font-medium">Default</th>
            <th class="py-2 px-3 font-medium">Hover</th>
            <th class="py-2 px-3 font-medium">Focus</th>
            <th class="py-2 px-3 font-medium">Loading</th>
            <th class="py-2 pl-3 font-medium">Disabled</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (variant of variants; track variant) {
            <tr>
              <td class="py-2 pr-3 font-mono text-xs text-muted">{{ variant }}</td>
              <td class="py-2 px-3">
                <button mnvButton [variant]="variant">Salvar</button>
              </td>
              <td class="py-2 px-3">
                <button mnvButton [variant]="variant" [class]="hoverClasses[variant]">Salvar</button>
              </td>
              <td class="py-2 px-3">
                <button
                  mnvButton
                  [variant]="variant"
                  [class]="variant === 'destructive' ? 'focus-ring-destructive' : 'focus-ring'"
                >Salvar</button>
              </td>
              <td class="py-2 px-3">
                <button mnvButton [variant]="variant" [loading]="true">Salvar</button>
              </td>
              <td class="py-2 pl-3">
                <button mnvButton [variant]="variant" disabled>Salvar</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class ButtonVariantsAndStatesComponent {
  readonly variants: readonly MnvButtonVariant[] = [
    'primary',
    'secondary',
    'soft',
    'ghost',
    'destructive',
    'link',
  ];
  readonly hoverClasses: Record<MnvButtonVariant, string> = {
    primary: 'bg-primary-hover',
    secondary: 'bg-surface-hover border-hover',
    soft: 'bg-primary-soft-hover',
    ghost: 'bg-surface-hover',
    destructive: 'bg-destructive-hover',
    link: 'underline',
  };
}`,
      },
    },
  },
  render: () => ({
    props: {
      variants: BUTTON_VARIANTS,
      hoverClasses: BUTTON_HOVER_CLASSES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">Variante</th>
              <th class="py-2 px-3 font-medium">Default</th>
              <th class="py-2 px-3 font-medium">Hover</th>
              <th class="py-2 px-3 font-medium">Focus</th>
              <th class="py-2 px-3 font-medium">Loading</th>
              <th class="py-2 pl-3 font-medium">Disabled</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (variant of variants; track variant) {
              <tr>
                <td class="py-2 pr-3 font-mono text-xs text-muted">{{ variant }}</td>
                <td class="py-2 px-3">
                  <button mnvButton [variant]="variant">Salvar</button>
                </td>
                <td class="py-2 px-3">
                  <button mnvButton [variant]="variant" [class]="hoverClasses[variant]">Salvar</button>
                </td>
                <td class="py-2 px-3">
                  <button
                    mnvButton
                    [variant]="variant"
                    [class]="variant === 'destructive' ? 'focus-ring-destructive' : 'focus-ring'"
                  >Salvar</button>
                </td>
                <td class="py-2 px-3">
                  <button mnvButton [variant]="variant" [loading]="true">Salvar</button>
                </td>
                <td class="py-2 pl-3">
                  <button mnvButton [variant]="variant" disabled>Salvar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvButtonSize, MnvButtonVariant } from '@minerva-scholar/ui';

@Component({
  selector: 'app-button-sizes',
  imports: [MnvButtonComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-4 font-medium">Variante</th>
            <th class="py-2 px-4 font-medium">sm</th>
            <th class="py-2 px-4 font-medium">md</th>
            <th class="py-2 pl-4 font-medium">lg</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (variant of variants; track variant) {
            <tr>
              <td class="py-3 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
              @for (size of sizes; track size) {
                <td class="py-3 px-4 last:pr-0">
                  <button mnvButton [variant]="variant" [size]="size">Salvar</button>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class ButtonSizesComponent {
  readonly variants: readonly MnvButtonVariant[] = [
    'primary',
    'secondary',
    'soft',
    'ghost',
    'destructive',
    'link',
  ];
  readonly sizes: readonly MnvButtonSize[] = ['sm', 'md', 'lg'];
}`,
      },
    },
  },
  render: () => ({
    props: {
      variants: BUTTON_VARIANTS,
      sizes: BUTTON_SIZES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">Variante</th>
              <th class="py-2 px-4 font-medium">sm</th>
              <th class="py-2 px-4 font-medium">md</th>
              <th class="py-2 pl-4 font-medium">lg</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (variant of variants; track variant) {
              <tr>
                <td class="py-3 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
                @for (size of sizes; track size) {
                  <td class="py-3 px-4 last:pr-0">
                    <button mnvButton [variant]="variant" [size]="size">Salvar</button>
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

export const WithIcons: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvButtonVariant } from '@minerva-scholar/ui';

@Component({
  selector: 'app-button-with-icons',
  imports: [MnvButtonComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-4 font-medium">Variante</th>
            <th class="py-2 px-4 font-medium">leadingIcon</th>
            <th class="py-2 px-4 font-medium">trailingIcon</th>
            <th class="py-2 pl-4 font-medium">Ambos</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (variant of variants; track variant) {
            <tr>
              <td class="py-3 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
              <td class="py-3 px-4">
                <button mnvButton [variant]="variant" leadingIcon="plus">Novo</button>
              </td>
              <td class="py-3 px-4">
                <button mnvButton [variant]="variant" trailingIcon="arrow-right">Avançar</button>
              </td>
              <td class="py-3 pl-4">
                <button
                  mnvButton
                  [variant]="variant"
                  leadingIcon="download-simple"
                  trailingIcon="arrow-right"
                >
                  Exportar
                </button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class ButtonWithIconsComponent {
  readonly variants: readonly MnvButtonVariant[] = [
    'primary',
    'secondary',
    'soft',
    'ghost',
    'destructive',
    'link',
  ];
}`,
      },
    },
  },
  render: () => ({
    props: {
      variants: BUTTON_VARIANTS,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">Variante</th>
              <th class="py-2 px-4 font-medium">leadingIcon</th>
              <th class="py-2 px-4 font-medium">trailingIcon</th>
              <th class="py-2 pl-4 font-medium">Ambos</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (variant of variants; track variant) {
              <tr>
                <td class="py-3 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
                <td class="py-3 px-4">
                  <button mnvButton [variant]="variant" leadingIcon="plus">Novo</button>
                </td>
                <td class="py-3 px-4">
                  <button mnvButton [variant]="variant" trailingIcon="arrow-right">Avançar</button>
                </td>
                <td class="py-3 pl-4">
                  <button
                    mnvButton
                    [variant]="variant"
                    leadingIcon="download-simple"
                    trailingIcon="arrow-right"
                  >
                    Exportar
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    content: 'Salvar',
    variant: 'primary',
    size: 'lg',
    leadingIcon: 'check',
    trailingIcon: '',
    iconWeight: 'regular',
    loading: false,
    disabled: false,
  },
  parameters: {
    controls: {
      include: [
        'content',
        'variant',
        'size',
        'leadingIcon',
        'trailingIcon',
        'iconWeight',
        'loading',
        'disabled',
      ],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-button-playground',
  imports: [MnvButtonComponent],
  template: \`
    <button mnvButton variant="primary" size="lg" leadingIcon="check">
      Salvar
    </button>
  \`,
})
export class ButtonPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <button
        mnvButton
        [variant]="variant"
        [size]="size"
        [leadingIcon]="leadingIcon || undefined"
        [trailingIcon]="trailingIcon || undefined"
        [iconWeight]="iconWeight"
        [loading]="loading"
        [disabled]="disabled"
      >
        {{ content }}
      </button>
    `,
  }),
};
