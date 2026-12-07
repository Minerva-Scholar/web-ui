import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent, MnvIconButtonComponent } from '../../lib/components/button';
import { MnvIconComponent } from '../../lib/components/icon/icon.component';
import { MnvTooltipDirective, MnvTooltipPlacement } from '../../lib/components/tooltip';

interface TooltipStoryArgs {
  mnvTooltip: string;
  mnvTooltipPlacement: MnvTooltipPlacement;
  mnvTooltipShowDelay: number;
  mnvTooltipHideDelay: number;
  mnvTooltipDisabled: boolean;
  mnvTooltipOffset: number;
  mnvTooltipClass: string;
}

const meta: Meta<TooltipStoryArgs> = {
  title: 'Components/Feedback/Tooltip',
  component: MnvTooltipDirective,
  decorators: [
    moduleMetadata({
      imports: [
        MnvTooltipDirective,
        MnvButtonComponent,
        MnvIconButtonComponent,
        MnvIconComponent,
      ],
    }),
  ],
  argTypes: {
    mnvTooltip: {
      description: 'Texto ou `TemplateRef` exibido dentro do balão do tooltip.',
      control: 'text',
    },
    mnvTooltipPlacement: {
      description:
        'Posicionamento preferencial em relação ao gatilho: `top` (padrão), `bottom`, `left` ou `right`.',
      control: 'select',
      options: ['top', 'bottom', 'left', 'right'],
    },
    mnvTooltipShowDelay: {
      description: 'Atraso em milissegundos antes de exibir o tooltip (padrão `200`).',
      control: { type: 'number', min: 0, step: 50 },
    },
    mnvTooltipHideDelay: {
      description: 'Atraso em milissegundos antes de ocultar o tooltip (padrão `0`).',
      control: { type: 'number', min: 0, step: 50 },
    },
    mnvTooltipDisabled: {
      description: 'Impede a exibição do tooltip quando verdadeiro.',
      control: 'boolean',
    },
    mnvTooltipOffset: {
      description: 'Distância de afastamento entre o gatilho e o tooltip.',
      control: { type: 'number', min: 0, step: 2 },
    },
    mnvTooltipClass: {
      description: 'Classes CSS utilitárias extras aplicadas ao balão do tooltip.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<TooltipStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvIconButtonComponent, MnvTooltipDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tooltip-basic-usage',
  imports: [MnvButtonComponent, MnvIconButtonComponent, MnvTooltipDirective],
  template: \`
    <div class="flex flex-wrap items-center gap-default py-4">
      <button mnvButton variant="secondary" mnvTooltip="Salvar alterações do plano">
        Salvar plano
      </button>

      <button
        mnvIconButton="question"
        variant="ghost"
        aria-label="Ajuda sobre publicação"
        mnvTooltip="A publicação torna a ementa visível aos alunos."
      ></button>
    </div>
  \`,
})
export class TooltipBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-default py-4">
        <button mnvButton variant="secondary" mnvTooltip="Salvar alterações do plano">
          Salvar plano
        </button>

        <button
          mnvIconButton="question"
          variant="ghost"
          aria-label="Ajuda sobre publicação"
          mnvTooltip="A publicação torna a ementa visível aos alunos."
        ></button>
      </div>
    `,
  }),
};

export const Placements: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvTooltipDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tooltip-placements',
  imports: [MnvButtonComponent, MnvTooltipDirective],
  template: \`
    <div class="flex flex-wrap items-center justify-center gap-default py-8">
      <button mnvButton variant="secondary" mnvTooltip="Tooltip acima" mnvTooltipPlacement="top">
        Top
      </button>
      <button mnvButton variant="secondary" mnvTooltip="Tooltip abaixo" mnvTooltipPlacement="bottom">
        Bottom
      </button>
      <button mnvButton variant="secondary" mnvTooltip="Tooltip à esquerda" mnvTooltipPlacement="left">
        Left
      </button>
      <button mnvButton variant="secondary" mnvTooltip="Tooltip à direita" mnvTooltipPlacement="right">
        Right
      </button>
    </div>
  \`,
})
export class TooltipPlacementsComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center justify-center gap-default py-8">
        <button mnvButton variant="secondary" mnvTooltip="Tooltip acima" mnvTooltipPlacement="top">
          Top
        </button>
        <button mnvButton variant="secondary" mnvTooltip="Tooltip abaixo" mnvTooltipPlacement="bottom">
          Bottom
        </button>
        <button mnvButton variant="secondary" mnvTooltip="Tooltip à esquerda" mnvTooltipPlacement="left">
          Left
        </button>
        <button mnvButton variant="secondary" mnvTooltip="Tooltip à direita" mnvTooltipPlacement="right">
          Right
        </button>
      </div>
    `,
  }),
};

export const RichContentAndDelays: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvIconComponent, MnvTooltipDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tooltip-rich-content-delays',
  imports: [MnvButtonComponent, MnvIconComponent, MnvTooltipDirective],
  template: \`
    <div class="flex flex-wrap items-center gap-default py-4">
      <button mnvButton variant="secondary" [mnvTooltip]="atalhoTpl">
        Com TemplateRef
      </button>

      <button
        mnvButton
        variant="soft"
        mnvTooltip="Abre sem atraso e aguarda antes de fechar"
        [mnvTooltipShowDelay]="0"
        [mnvTooltipHideDelay]="300"
      >
        Show imediato + hideDelay
      </button>

      <button
        mnvButton
        variant="secondary"
        mnvTooltip="Este tooltip não será exibido"
        [mnvTooltipDisabled]="true"
      >
        Desabilitado
      </button>
    </div>

    <ng-template #atalhoTpl>
      <span class="inline-flex items-center gap-tight">
        <mnv-icon name="command" size="sm" />
        <span>Salvar rascunho</span>
        <kbd class="font-mono text-xs opacity-80">Ctrl+S</kbd>
      </span>
    </ng-template>
  \`,
})
export class TooltipRichContentDelaysComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-default py-4">
        <button mnvButton variant="secondary" [mnvTooltip]="atalhoTpl">
          Com TemplateRef
        </button>

        <button
          mnvButton
          variant="soft"
          mnvTooltip="Abre sem atraso e aguarda antes de fechar"
          [mnvTooltipShowDelay]="0"
          [mnvTooltipHideDelay]="300"
        >
          Show imediato + hideDelay
        </button>

        <button
          mnvButton
          variant="secondary"
          mnvTooltip="Este tooltip não será exibido"
          [mnvTooltipDisabled]="true"
        >
          Desabilitado
        </button>
      </div>

      <ng-template #atalhoTpl>
        <span class="inline-flex items-center gap-tight">
          <mnv-icon name="command" size="sm" />
          <span>Salvar rascunho</span>
          <kbd class="font-mono text-xs opacity-80">Ctrl+S</kbd>
        </span>
      </ng-template>
    `,
  }),
};

export const Playground: Story = {
  args: {
    mnvTooltip: 'Exportar relatório da turma em PDF',
    mnvTooltipPlacement: 'top',
    mnvTooltipShowDelay: 200,
    mnvTooltipHideDelay: 0,
    mnvTooltipDisabled: false,
    mnvTooltipOffset: 8,
    mnvTooltipClass: '',
  },
  parameters: {
    controls: {
      include: [
        'mnvTooltip',
        'mnvTooltipPlacement',
        'mnvTooltipShowDelay',
        'mnvTooltipHideDelay',
        'mnvTooltipDisabled',
        'mnvTooltipOffset',
        'mnvTooltipClass',
      ],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvTooltipDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tooltip-playground',
  imports: [MnvButtonComponent, MnvTooltipDirective],
  template: \`
    <button
      mnvButton
      mnvTooltip="Exportar relatório da turma em PDF"
      mnvTooltipPlacement="top"
      [mnvTooltipShowDelay]="200"
      [mnvTooltipHideDelay]="0"
      [mnvTooltipDisabled]="false"
      [mnvTooltipOffset]="8"
    >
      Passe o mouse ou foque aqui
    </button>
  \`,
})
export class TooltipPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="flex items-center justify-center py-8">
        <button
          mnvButton
          [mnvTooltip]="mnvTooltip"
          [mnvTooltipPlacement]="mnvTooltipPlacement"
          [mnvTooltipShowDelay]="mnvTooltipShowDelay"
          [mnvTooltipHideDelay]="mnvTooltipHideDelay"
          [mnvTooltipDisabled]="mnvTooltipDisabled"
          [mnvTooltipOffset]="mnvTooltipOffset"
          [mnvTooltipClass]="mnvTooltipClass"
        >
          Passe o mouse ou foque aqui
        </button>
      </div>
    `,
  }),
};
