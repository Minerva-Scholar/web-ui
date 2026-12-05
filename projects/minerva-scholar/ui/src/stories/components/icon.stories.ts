import { type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvIconComponent,
  MnvIconSize,
  MnvIconWeight,
} from '../../lib/components/icon/icon.component';

const ICON_SIZES: readonly MnvIconSize[] = ['sm', 'md', 'lg', 'xl'];
const ICON_WEIGHTS: readonly MnvIconWeight[] = ['thin', 'light', 'regular', 'bold', 'fill'];

const ICON_NAMES = [
  'magnifying-glass',
  'plus',
  'download-simple',
  'trash',
  'pencil-simple',
  'user',
  'users',
  'calendar',
  'check',
  'warning',
  'caret-right',
  'gear',
];

const meta: Meta<MnvIconComponent> = {
  title: 'Components/Content/Icon',
  component: MnvIconComponent,
  argTypes: {
    name: {
      description: 'Nome do ícone Phosphor em kebab-case (ex.: `magnifying-glass`).',
      control: 'select',
      options: ICON_NAMES,
    },
    weight: {
      description: 'Peso do traço Phosphor: `thin`, `light`, `regular` (padrão), `bold` ou `fill`.',
      control: 'select',
      options: ['thin', 'light', 'regular', 'bold', 'fill'],
    },
    size: {
      description: 'Tamanho padronizado: `sm`, `md`, `lg` (padrão) ou `xl`.',
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
    },
    label: {
      description: 'Rótulo acessível (`aria-label`). Quando omitido, aplica `aria-hidden="true"`.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras mescladas no elemento host (ex.: `text-primary`).',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<MnvIconComponent>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvIconComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-exemplo-icon',
  imports: [MnvIconComponent],
  template: \`
    <div class="flex items-center gap-default">
      <mnv-icon name="magnifying-glass" />
      <mnv-icon name="check" label="Confirmado" class="text-success" />
    </div>
  \`,
})
export class ExemploIconComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex items-center gap-default">
        <mnv-icon name="magnifying-glass" />
        <mnv-icon name="check" label="Confirmado" class="text-success" />
      </div>
    `,
  }),
};

export const SizesAndWeights: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvIconComponent, MnvIconSize, MnvIconWeight } from '@minerva-scholar/ui';

@Component({
  selector: 'app-icon-sizes-weights',
  imports: [MnvIconComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">Peso</th>
            <th class="py-2 px-3 font-medium">sm</th>
            <th class="py-2 px-3 font-medium">md</th>
            <th class="py-2 px-3 font-medium">lg</th>
            <th class="py-2 pl-3 font-medium">xl</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (weight of weights; track weight) {
            <tr>
              <td class="py-2 pr-3 font-mono text-xs text-muted">{{ weight }}</td>
              @for (size of sizes; track size) {
                <td class="py-2 px-3 last:pr-0">
                  <mnv-icon name="users" [weight]="weight" [size]="size" />
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class IconSizesAndWeightsComponent {
  readonly weights: readonly MnvIconWeight[] = ['thin', 'light', 'regular', 'bold', 'fill'];
  readonly sizes: readonly MnvIconSize[] = ['sm', 'md', 'lg', 'xl'];
}`,
      },
    },
  },
  render: () => ({
    props: {
      weights: ICON_WEIGHTS,
      sizes: ICON_SIZES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">Peso</th>
              <th class="py-2 px-3 font-medium">sm</th>
              <th class="py-2 px-3 font-medium">md</th>
              <th class="py-2 px-3 font-medium">lg</th>
              <th class="py-2 pl-3 font-medium">xl</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (weight of weights; track weight) {
              <tr>
                <td class="py-2 pr-3 font-mono text-xs text-muted">{{ weight }}</td>
                @for (size of sizes; track size) {
                  <td class="py-2 px-3 last:pr-0">
                    <mnv-icon name="users" [weight]="weight" [size]="size" />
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

export const Colors: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvIconComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-exemplo-icon-colors',
  imports: [MnvIconComponent],
  template: \`
    <div class="flex items-center gap-default">
      <mnv-icon name="plus" size="lg" class="text-primary" />
      <mnv-icon name="check" size="lg" class="text-success" />
      <mnv-icon name="warning" size="lg" class="text-warning" />
      <mnv-icon name="trash" size="lg" class="text-destructive" />
    </div>
  \`,
})
export class ExemploIconColorsComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex items-center gap-default">
        <mnv-icon name="plus" size="lg" class="text-primary" />
        <mnv-icon name="check" size="lg" class="text-success" />
        <mnv-icon name="warning" size="lg" class="text-warning" />
        <mnv-icon name="trash" size="lg" class="text-destructive" />
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    name: 'magnifying-glass',
    weight: 'regular',
    size: 'lg',
    label: '',
    class: '',
  },
  parameters: {
    controls: { include: ['name', 'weight', 'size', 'label', 'class'] },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvIconComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-exemplo-icon',
  imports: [MnvIconComponent],
  template: \`<mnv-icon name="magnifying-glass" weight="regular" size="lg" />\`,
})
export class ExemploIconComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<mnv-icon [name]="name" [weight]="weight" [size]="size" [label]="label || undefined" [class]="class" />`,
  }),
};
