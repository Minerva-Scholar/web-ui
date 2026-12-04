import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvButtonSize,
  MnvIconButtonComponent,
  MnvIconButtonVariant,
} from '../../lib/components/button';
import { MnvIconWeight } from '../../lib/components/icon/icon.component';

const ICON_BUTTON_VARIANTS: readonly MnvIconButtonVariant[] = [
  'primary',
  'secondary',
  'soft',
  'ghost',
  'destructive',
];

const ICON_BUTTON_HOVER_CLASSES: Record<MnvIconButtonVariant, string> = {
  primary: 'bg-primary-hover',
  secondary: 'bg-surface-hover border-hover',
  soft: 'bg-primary-soft-hover',
  ghost: 'bg-surface-hover',
  destructive: 'bg-destructive-hover',
};

const ICON_BUTTON_SIZES: readonly MnvButtonSize[] = ['sm', 'md', 'lg'];
const ICON_OPTIONS = [
  'warning',
  'plus',
  'pencil-simple',
  'magnifying-glass',
  'download-simple',
  'trash',
];

interface IconButtonStoryArgs {
  icon: string;
  iconWeight: MnvIconWeight;
  variant: MnvIconButtonVariant;
  size: MnvButtonSize;
  loading: boolean;
  disabled: boolean;
  ariaLabel: string;
}

const meta: Meta<IconButtonStoryArgs> = {
  title: 'Components/Actions/Icon Button',
  component: MnvIconButtonComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvIconButtonComponent],
    }),
  ],
  argTypes: {
    icon: {
      description: 'Nome do ícone passado diretamente no atributo `mnvIconButton`. Obrigatório.',
      control: 'select',
      options: ICON_OPTIONS,
    },
    variant: {
      description:
        'Variante visual: `primary` (padrão), `secondary`, `soft`, `ghost` ou `destructive`.',
      control: 'select',
      options: ['primary', 'secondary', 'soft', 'ghost', 'destructive'],
    },
    size: {
      description: 'Tamanho quadrado do botão: `sm`, `md` ou `lg` (padrão).',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    iconWeight: {
      description: 'Peso do ícone: `thin`, `light`, `regular`, `bold` (padrão) ou `fill`.',
      control: 'select',
      options: ['thin', 'light', 'regular', 'bold', 'fill'],
    },
    loading: {
      description:
        'Substitui o ícone por um indicador giratório, aplica `aria-busy="true"` e bloqueia cliques.',
      control: 'boolean',
    },
    disabled: {
      description: 'Desabilita o botão com estilo neutro e bloqueia interações.',
      control: 'boolean',
    },
    ariaLabel: {
      description:
        'Rótulo acessível obrigatório (`aria-label` ou `aria-labelledby`) descrevendo a ação.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<IconButtonStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvIconButtonComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-icon-button-basic-usage',
  imports: [MnvIconButtonComponent],
  template: \`
    <div class="flex items-center gap-default">
      <button mnvIconButton="pencil-simple" aria-label="Editar"></button>
      <button mnvIconButton="trash" variant="destructive" aria-label="Excluir"></button>
    </div>
  \`,
})
export class IconButtonBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex items-center gap-default">
        <button mnvIconButton="pencil-simple" aria-label="Editar"></button>
        <button mnvIconButton="trash" variant="destructive" aria-label="Excluir"></button>
      </div>
    `,
  }),
};

export const VariantsAndStates: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvIconButtonComponent, MnvIconButtonVariant } from '@minerva-scholar/ui';

@Component({
  selector: 'app-icon-button-variants-states',
  imports: [MnvIconButtonComponent],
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
                <button mnvIconButton="warning" [variant]="variant" aria-label="Alerta"></button>
              </td>
              <td class="py-2 px-3">
                <button
                  mnvIconButton="warning"
                  [variant]="variant"
                  [class]="hoverClasses[variant]"
                  aria-label="Alerta"
                ></button>
              </td>
              <td class="py-2 px-3">
                <button
                  mnvIconButton="warning"
                  [variant]="variant"
                  [class]="variant === 'destructive' ? 'focus-ring-destructive' : 'focus-ring'"
                  aria-label="Alerta"
                ></button>
              </td>
              <td class="py-2 px-3">
                <button
                  mnvIconButton="warning"
                  [variant]="variant"
                  [loading]="true"
                  aria-label="Alerta"
                ></button>
              </td>
              <td class="py-2 pl-3">
                <button
                  mnvIconButton="warning"
                  [variant]="variant"
                  disabled
                  aria-label="Alerta"
                ></button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class IconButtonVariantsAndStatesComponent {
  readonly variants: readonly MnvIconButtonVariant[] = [
    'primary',
    'secondary',
    'soft',
    'ghost',
    'destructive',
  ];
  readonly hoverClasses: Record<MnvIconButtonVariant, string> = {
    primary: 'bg-primary-hover',
    secondary: 'bg-surface-hover border-hover',
    soft: 'bg-primary-soft-hover',
    ghost: 'bg-surface-hover',
    destructive: 'bg-destructive-hover',
  };
}`,
      },
    },
  },
  render: () => ({
    props: {
      variants: ICON_BUTTON_VARIANTS,
      hoverClasses: ICON_BUTTON_HOVER_CLASSES,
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
                  <button mnvIconButton="warning" [variant]="variant" aria-label="Alerta"></button>
                </td>
                <td class="py-2 px-3">
                  <button
                    mnvIconButton="warning"
                    [variant]="variant"
                    [class]="hoverClasses[variant]"
                    aria-label="Alerta"
                  ></button>
                </td>
                <td class="py-2 px-3">
                  <button
                    mnvIconButton="warning"
                    [variant]="variant"
                    [class]="variant === 'destructive' ? 'focus-ring-destructive' : 'focus-ring'"
                    aria-label="Alerta"
                  ></button>
                </td>
                <td class="py-2 px-3">
                  <button
                    mnvIconButton="warning"
                    [variant]="variant"
                    [loading]="true"
                    aria-label="Alerta"
                  ></button>
                </td>
                <td class="py-2 pl-3">
                  <button
                    mnvIconButton="warning"
                    [variant]="variant"
                    disabled
                    aria-label="Alerta"
                  ></button>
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
import {
  MnvButtonSize,
  MnvIconButtonComponent,
  MnvIconButtonVariant,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-icon-button-sizes',
  imports: [MnvIconButtonComponent],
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
                  <button
                    mnvIconButton="warning"
                    [variant]="variant"
                    [size]="size"
                    aria-label="Alerta"
                  ></button>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class IconButtonSizesComponent {
  readonly variants: readonly MnvIconButtonVariant[] = [
    'primary',
    'secondary',
    'soft',
    'ghost',
    'destructive',
  ];
  readonly sizes: readonly MnvButtonSize[] = ['sm', 'md', 'lg'];
}`,
      },
    },
  },
  render: () => ({
    props: {
      variants: ICON_BUTTON_VARIANTS,
      sizes: ICON_BUTTON_SIZES,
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
                    <button
                      mnvIconButton="warning"
                      [variant]="variant"
                      [size]="size"
                      aria-label="Alerta"
                    ></button>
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

export const Playground: Story = {
  args: {
    icon: 'warning',
    variant: 'primary',
    size: 'lg',
    iconWeight: 'bold',
    loading: false,
    disabled: false,
    ariaLabel: 'Alerta',
  },
  parameters: {
    controls: {
      include: ['icon', 'variant', 'size', 'iconWeight', 'loading', 'disabled', 'ariaLabel'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvIconButtonComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-icon-button-playground',
  imports: [MnvIconButtonComponent],
  template: \`
    <button
      mnvIconButton="warning"
      variant="primary"
      size="lg"
      iconWeight="bold"
      aria-label="Alerta"
    ></button>
  \`,
})
export class IconButtonPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <button
        [mnvIconButton]="icon"
        [variant]="variant"
        [size]="size"
        [iconWeight]="iconWeight"
        [loading]="loading"
        [disabled]="disabled"
        [attr.aria-label]="ariaLabel"
      ></button>
    `,
  }),
};
