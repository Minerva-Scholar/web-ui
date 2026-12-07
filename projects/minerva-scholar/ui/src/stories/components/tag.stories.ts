import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvTagAppearance,
  MnvTagComponent,
  MnvTagSize,
  MnvTagVariant,
} from '../../lib/components/tag/tag.component';

const SEMANTIC_VARIANTS: readonly MnvTagVariant[] = [
  'neutral',
  'primary',
  'accent',
  'success',
  'warning',
  'destructive',
  'info',
];

const PALETTE_VARIANTS: readonly MnvTagVariant[] = [
  'gray',
  'blue',
  'purple',
  'pink',
  'orange',
  'yellow',
  'green',
  'cyan',
];

const TAG_APPEARANCES: readonly MnvTagAppearance[] = ['soft', 'outline', 'solid'];
const TAG_SIZES: readonly MnvTagSize[] = ['sm', 'md'];
const ICON_OPTIONS = ['', 'check-circle', 'warning', 'info', 'tag', 'graduation-cap', 'clock'];

interface TagStoryArgs {
  content: string;
  variant: MnvTagVariant;
  appearance: MnvTagAppearance;
  size: MnvTagSize;
  icon: string;
  class: string;
}

const meta: Meta<TagStoryArgs> = {
  title: 'Components/Content/Tag',
  component: MnvTagComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvTagComponent],
    }),
  ],
  argTypes: {
    content: {
      description: 'Texto exibido dentro da etiqueta.',
      control: 'text',
    },
    variant: {
      description: 'Variante semântica ou cor da paleta auxiliar. Padrão: `neutral`.',
      control: 'select',
      options: [...SEMANTIC_VARIANTS, ...PALETTE_VARIANTS],
    },
    appearance: {
      description: 'Estilo visual da etiqueta: `soft` (padrão), `outline` ou `solid`.',
      control: 'select',
      options: ['soft', 'outline', 'solid'],
    },
    size: {
      description: 'Tamanho da etiqueta: `sm` ou `md` (padrão).',
      control: 'select',
      options: ['sm', 'md'],
    },
    icon: {
      description: 'Nome do ícone opcional exibido à esquerda do rótulo.',
      control: 'select',
      options: ICON_OPTIONS,
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<TagStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvTagComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tag-basic-usage',
  imports: [MnvTagComponent],
  template: \`
    <div class="flex flex-wrap items-center gap-tight">
      <mnv-tag>Obrigatória</mnv-tag>
      <mnv-tag variant="primary">2026.1</mnv-tag>
      <mnv-tag variant="success" icon="check-circle">Matriculado</mnv-tag>
      <mnv-tag variant="warning" appearance="outline" icon="clock">Pendente</mnv-tag>
      <mnv-tag variant="blue">Presencial</mnv-tag>
    </div>
  \`,
})
export class TagBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-tight">
        <mnv-tag>Obrigatória</mnv-tag>
        <mnv-tag variant="primary">2026.1</mnv-tag>
        <mnv-tag variant="success" icon="check-circle">Matriculado</mnv-tag>
        <mnv-tag variant="warning" appearance="outline" icon="clock">Pendente</mnv-tag>
        <mnv-tag variant="blue">Presencial</mnv-tag>
      </div>
    `,
  }),
};

export const SemanticVariants: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvTagAppearance, MnvTagComponent, MnvTagVariant } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tag-semantic-variants',
  imports: [MnvTagComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-4 font-medium">variant</th>
            @for (appearance of appearances; track appearance) {
              <th class="py-2 px-4 last:pr-0 font-medium">{{ appearance }}</th>
            }
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (variant of variants; track variant) {
            <tr>
              <td class="py-2 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
              @for (appearance of appearances; track appearance) {
                <td class="py-2 px-4 last:pr-0">
                  <mnv-tag [variant]="variant" [appearance]="appearance">{{ variant }}</mnv-tag>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class TagSemanticVariantsComponent {
  readonly variants: readonly MnvTagVariant[] = [
    'neutral',
    'primary',
    'accent',
    'success',
    'warning',
    'destructive',
    'info',
  ];
  readonly appearances: readonly MnvTagAppearance[] = ['soft', 'outline', 'solid'];
}`,
      },
    },
  },
  render: () => ({
    props: {
      variants: SEMANTIC_VARIANTS,
      appearances: TAG_APPEARANCES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">variant</th>
              @for (appearance of appearances; track appearance) {
                <th class="py-2 px-4 last:pr-0 font-medium">{{ appearance }}</th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (variant of variants; track variant) {
              <tr>
                <td class="py-2 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
                @for (appearance of appearances; track appearance) {
                  <td class="py-2 px-4 last:pr-0">
                    <mnv-tag [variant]="variant" [appearance]="appearance">{{ variant }}</mnv-tag>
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

export const AuxiliaryPalette: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvTagAppearance, MnvTagComponent, MnvTagVariant } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tag-auxiliary-palette',
  imports: [MnvTagComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-4 font-medium">variant</th>
            @for (appearance of appearances; track appearance) {
              <th class="py-2 px-4 last:pr-0 font-medium">{{ appearance }}</th>
            }
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (variant of variants; track variant) {
            <tr>
              <td class="py-2 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
              @for (appearance of appearances; track appearance) {
                <td class="py-2 px-4 last:pr-0">
                  <mnv-tag [variant]="variant" [appearance]="appearance">{{ variant }}</mnv-tag>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class TagAuxiliaryPaletteComponent {
  readonly variants: readonly MnvTagVariant[] = [
    'gray',
    'blue',
    'purple',
    'pink',
    'orange',
    'yellow',
    'green',
    'cyan',
  ];
  readonly appearances: readonly MnvTagAppearance[] = ['soft', 'outline', 'solid'];
}`,
      },
    },
  },
  render: () => ({
    props: {
      variants: PALETTE_VARIANTS,
      appearances: TAG_APPEARANCES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">variant</th>
              @for (appearance of appearances; track appearance) {
                <th class="py-2 px-4 last:pr-0 font-medium">{{ appearance }}</th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (variant of variants; track variant) {
              <tr>
                <td class="py-2 pr-4 font-mono text-xs text-muted">{{ variant }}</td>
                @for (appearance of appearances; track appearance) {
                  <td class="py-2 px-4 last:pr-0">
                    <mnv-tag [variant]="variant" [appearance]="appearance">{{ variant }}</mnv-tag>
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

export const SizesAndIcons: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvTagComponent, MnvTagSize } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tag-sizes-and-icons',
  imports: [MnvTagComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-4 font-medium">size</th>
            <th class="py-2 px-4 font-medium">somente texto</th>
            <th class="py-2 pl-4 font-medium">com ícone</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (size of sizes; track size) {
            <tr>
              <td class="py-2 pr-4 font-mono text-xs text-muted">{{ size }}</td>
              <td class="py-2 px-4">
                <mnv-tag variant="primary" [size]="size">Turma A</mnv-tag>
              </td>
              <td class="py-2 pl-4">
                <mnv-tag variant="success" [size]="size" icon="check-circle">Ativa</mnv-tag>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class TagSizesAndIconsComponent {
  readonly sizes: readonly MnvTagSize[] = ['sm', 'md'];
}`,
      },
    },
  },
  render: () => ({
    props: {
      sizes: TAG_SIZES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">size</th>
              <th class="py-2 px-4 font-medium">somente texto</th>
              <th class="py-2 pl-4 font-medium">com ícone</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-2 pr-4 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-2 px-4">
                  <mnv-tag variant="primary" [size]="size">Turma A</mnv-tag>
                </td>
                <td class="py-2 pl-4">
                  <mnv-tag variant="success" [size]="size" icon="check-circle">Ativa</mnv-tag>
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
    content: 'Matriculado',
    variant: 'success',
    appearance: 'soft',
    size: 'md',
    icon: 'check-circle',
    class: '',
  },
  parameters: {
    controls: {
      include: ['content', 'variant', 'appearance', 'size', 'icon', 'class'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvTagComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tag-playground',
  imports: [MnvTagComponent],
  template: \`
    <mnv-tag variant="success" appearance="soft" size="md" icon="check-circle">
      Matriculado
    </mnv-tag>
  \`,
})
export class TagPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-tag
        [variant]="variant"
        [appearance]="appearance"
        [size]="size"
        [icon]="icon || undefined"
        [class]="class"
      >
        {{ content }}
      </mnv-tag>
    `,
  }),
};
