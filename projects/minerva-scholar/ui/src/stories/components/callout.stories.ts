import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvCalloutComponent,
  MnvCalloutVariant,
} from '../../lib/components/callout/callout.component';

const CALLOUT_VARIANTS: readonly MnvCalloutVariant[] = [
  'neutral',
  'primary',
  'accent',
  'info',
  'success',
  'warning',
  'destructive',
];

const ICON_OPTIONS = [
  '',
  'lightbulb',
  'book-open',
  'graduation-cap',
  'push-pin',
  'info',
  'warning',
];

interface CalloutStoryArgs {
  content: string;
  variant: MnvCalloutVariant;
  title: string;
  icon: string;
  class: string;
}

const meta: Meta<CalloutStoryArgs> = {
  title: 'Components/Page building/Callout',
  component: MnvCalloutComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvCalloutComponent],
    }),
  ],
  argTypes: {
    content: {
      description: 'Texto projetado como corpo do destaque.',
      control: 'text',
    },
    variant: {
      description:
        'Variante semântica que define a cor da borda lateral e o ícone padrão. Padrão: `neutral`.',
      control: 'select',
      options: CALLOUT_VARIANTS,
    },
    title: {
      description: 'Título opcional exibido em destaque acima do corpo.',
      control: 'text',
    },
    icon: {
      description:
        'Nome do ícone exibido à esquerda. Substitui o ícone padrão da variante (`info`, `success`, `warning` e `destructive`).',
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
type Story = StoryObj<CalloutStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvCalloutComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-callout-basic-usage',
  imports: [MnvCalloutComponent],
  template: \`
    <div class="flex max-w-page-narrow flex-col gap-default">
      <mnv-callout title="Como funciona a rematrícula">
        A rematrícula é feita a cada semestre letivo e confirma o vínculo do estudante com o curso.
      </mnv-callout>

      <mnv-callout variant="warning" title="Pré-requisitos">
        Disciplinas com pré-requisito só aparecem após a aprovação na disciplina anterior.
      </mnv-callout>
    </div>
  \`,
})
export class CalloutBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex max-w-page-narrow flex-col gap-default">
        <mnv-callout title="Como funciona a rematrícula">
          A rematrícula é feita a cada semestre letivo e confirma o vínculo do estudante com o curso.
        </mnv-callout>

        <mnv-callout variant="warning" title="Pré-requisitos">
          Disciplinas com pré-requisito só aparecem após a aprovação na disciplina anterior.
        </mnv-callout>
      </div>
    `,
  }),
};

export const VariantsAndContent: Story = {
  render: () => ({
    props: {
      variants: CALLOUT_VARIANTS,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">variante</th>
              <th class="py-2 px-3 font-medium">só texto</th>
              <th class="py-2 px-3 font-medium">título</th>
              <th class="py-2 pl-3 font-medium">ícone personalizado</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (variant of variants; track variant) {
              <tr>
                <td class="py-3 pr-3 align-top font-mono text-xs text-muted">{{ variant }}</td>
                <td class="py-3 px-3 align-top">
                  <mnv-callout [variant]="variant">O calendário acadêmico define os prazos do semestre.</mnv-callout>
                </td>
                <td class="py-3 px-3 align-top">
                  <mnv-callout [variant]="variant" title="Observação">
                    O calendário acadêmico define os prazos do semestre.
                  </mnv-callout>
                </td>
                <td class="py-3 pl-3 align-top">
                  <mnv-callout [variant]="variant" icon="lightbulb" title="Prazos">
                    O calendário acadêmico define os prazos do semestre.
                  </mnv-callout>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvCalloutComponent, MnvCalloutVariant } from '@minerva-scholar/ui';

@Component({
  selector: 'app-callout-variants-and-content',
  imports: [MnvCalloutComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">variante</th>
            <th class="py-2 px-3 font-medium">só texto</th>
            <th class="py-2 px-3 font-medium">título</th>
            <th class="py-2 pl-3 font-medium">ícone personalizado</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (variant of variants; track variant) {
            <tr>
              <td class="py-3 pr-3 align-top font-mono text-xs text-muted">{{ variant }}</td>
              <td class="py-3 px-3 align-top">
                <mnv-callout [variant]="variant">O calendário acadêmico define os prazos do semestre.</mnv-callout>
              </td>
              <td class="py-3 px-3 align-top">
                <mnv-callout [variant]="variant" title="Observação">
                  O calendário acadêmico define os prazos do semestre.
                </mnv-callout>
              </td>
              <td class="py-3 pl-3 align-top">
                <mnv-callout [variant]="variant" icon="lightbulb" title="Prazos">
                  O calendário acadêmico define os prazos do semestre.
                </mnv-callout>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class CalloutVariantsAndContentComponent {
  readonly variants: readonly MnvCalloutVariant[] = [
    'neutral',
    'primary',
    'accent',
    'info',
    'success',
    'warning',
    'destructive',
  ];
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    content: 'Os créditos complementares podem ser cumpridos ao longo de todo o curso.',
    variant: 'info',
    title: 'Saiba mais',
    icon: '',
    class: '',
  },
  parameters: {
    controls: {
      include: ['content', 'variant', 'title', 'icon', 'class'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvCalloutComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-callout-playground',
  imports: [MnvCalloutComponent],
  template: \`
    <mnv-callout variant="info" title="Saiba mais">
      Os créditos complementares podem ser cumpridos ao longo de todo o curso.
    </mnv-callout>
  \`,
})
export class CalloutPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-callout
        [variant]="variant"
        [title]="title"
        [icon]="icon || undefined"
        [class]="class"
      >
        {{ content }}
      </mnv-callout>
    `,
  }),
};
