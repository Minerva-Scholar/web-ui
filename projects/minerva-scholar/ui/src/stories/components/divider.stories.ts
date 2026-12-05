import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button/button.component';
import {
  MnvDividerComponent,
  MnvDividerOrientation,
} from '../../lib/components/divider/divider.component';

interface DividerStoryArgs {
  orientation: MnvDividerOrientation;
  label: string;
  decorative: boolean;
  class: string;
}

const meta: Meta<DividerStoryArgs> = {
  title: 'Components/Page building/Divider',
  component: MnvDividerComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvDividerComponent, MnvButtonComponent],
    }),
  ],
  argTypes: {
    orientation: {
      description: 'Orientação do divisor: `horizontal` (padrão) ou `vertical`.',
      control: 'select',
      options: ['horizontal', 'vertical'],
    },
    label: {
      description: 'Texto opcional centralizado no divisor horizontal.',
      control: 'text',
    },
    decorative: {
      description: 'Define `role="none"` e `aria-hidden="true"` para divisores puramente visuais.',
      control: 'boolean',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<DividerStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvDividerComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-divider-basic-usage',
  imports: [MnvDividerComponent],
  template: \`
    <div class="flex flex-col gap-default max-w-md">
      <p class="text-sm text-foreground">Informações de identificação</p>
      <mnv-divider />
      <p class="text-sm text-foreground">Dados de contato</p>
      <mnv-divider label="ou" />
      <p class="text-sm text-muted">Vincule um endereço alternativo.</p>
    </div>
  \`,
})
export class DividerBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-col gap-default max-w-md">
        <p class="text-sm text-foreground">Informações de identificação</p>
        <mnv-divider />
        <p class="text-sm text-foreground">Dados de contato</p>
        <mnv-divider label="ou" />
        <p class="text-sm text-muted">Vincule um endereço alternativo.</p>
      </div>
    `,
  }),
};

export const OrientationsAndLabels: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvDividerComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-divider-orientations-and-labels',
  imports: [MnvDividerComponent, MnvButtonComponent],
  template: \`
    <div class="flex flex-col gap-section max-w-md">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Horizontal simples</span>
        <mnv-divider />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Horizontal com rótulo</span>
        <mnv-divider label="Dados acadêmicos" />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Vertical entre ações e itens</span>
        <div class="flex items-center gap-default">
          <button mnvButton variant="ghost" size="sm">Editar</button>
          <mnv-divider orientation="vertical" />
          <button mnvButton variant="ghost" size="sm">Exportar</button>
          <mnv-divider orientation="vertical" />
          <span class="text-sm text-muted">Atualizado hoje</span>
        </div>
      </div>
    </div>
  \`,
})
export class DividerOrientationsAndLabelsComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-col gap-section max-w-md">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Horizontal simples</span>
          <mnv-divider />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Horizontal com rótulo</span>
          <mnv-divider label="Dados acadêmicos" />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Vertical entre ações e itens</span>
          <div class="flex items-center gap-default">
            <button mnvButton variant="ghost" size="sm">Editar</button>
            <mnv-divider orientation="vertical" />
            <button mnvButton variant="ghost" size="sm">Exportar</button>
            <mnv-divider orientation="vertical" />
            <span class="text-sm text-muted">Atualizado hoje</span>
          </div>
        </div>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    orientation: 'horizontal',
    label: 'Dados acadêmicos',
    decorative: false,
    class: '',
  },
  parameters: {
    controls: { include: ['orientation', 'label', 'decorative', 'class'] },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvDividerComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-divider-playground',
  imports: [MnvDividerComponent],
  template: \`<mnv-divider orientation="horizontal" label="Dados acadêmicos" />\`,
})
export class DividerPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      @if (orientation === 'vertical') {
        <div class="flex items-center gap-default h-8">
          <span class="text-sm text-foreground">Item anterior</span>
          <mnv-divider
            [orientation]="orientation"
            [label]="label || undefined"
            [decorative]="decorative"
            [class]="class"
          />
          <span class="text-sm text-foreground">Próximo item</span>
        </div>
      } @else {
        <div class="max-w-md">
          <mnv-divider
            [orientation]="orientation"
            [label]="label || undefined"
            [decorative]="decorative"
            [class]="class"
          />
        </div>
      }
    `,
  }),
};
