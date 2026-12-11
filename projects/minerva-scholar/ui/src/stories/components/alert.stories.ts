import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvAlertActionsDirective,
  MnvAlertComponent,
  MnvAlertVariant,
} from '../../lib/components/alert';
import { MnvButtonComponent } from '../../lib/components/button';

const ALERT_VARIANTS: readonly MnvAlertVariant[] = ['info', 'success', 'warning', 'destructive'];
const ICON_OPTIONS = [
  '',
  'info',
  'check-circle',
  'warning',
  'x-circle',
  'calendar',
  'clock',
  'lock',
];

interface AlertExample {
  readonly variant: MnvAlertVariant;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
}

const ALERT_EXAMPLES: readonly AlertExample[] = [
  {
    variant: 'info',
    title: 'Sincronização em andamento',
    description: 'Os dados acadêmicos podem levar alguns minutos para atualizar.',
    icon: 'arrows-clockwise',
  },
  {
    variant: 'success',
    title: 'Matrícula confirmada',
    description: 'A matrícula em Engenharia de Software foi registrada.',
    icon: 'graduation-cap',
  },
  {
    variant: 'warning',
    title: 'Prazo próximo',
    description: 'O período de rematrícula encerra em dois dias.',
    icon: 'clock',
  },
  {
    variant: 'destructive',
    title: 'Falha ao salvar',
    description: 'Não foi possível gravar o plano de ensino.',
    icon: 'floppy-disk',
  },
];

interface AlertStoryArgs {
  content: string;
  variant: MnvAlertVariant;
  title: string;
  icon: string;
  dismissible: boolean;
  class: string;
}

const meta: Meta<AlertStoryArgs> = {
  title: 'Components/Feedback/Alert',
  component: MnvAlertComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvAlertComponent, MnvAlertActionsDirective, MnvButtonComponent],
    }),
  ],
  argTypes: {
    content: {
      description: 'Descrição projetada no corpo do alerta.',
      control: 'text',
    },
    variant: {
      description:
        'Estado comunicado pelo alerta: `info` (padrão), `success`, `warning` ou `destructive`. Define cores, ícone e papel acessível.',
      control: 'select',
      options: ALERT_VARIANTS,
    },
    title: {
      description: 'Título opcional exibido em destaque acima da descrição.',
      control: 'text',
    },
    icon: {
      description: 'Substitui o ícone semântico da variante. Vazio mantém o ícone padrão.',
      control: 'select',
      options: ICON_OPTIONS,
    },
    dismissible: {
      description:
        'Exibe o botão de fechar e emite `dismissed` ao clicar. A remoção do alerta fica a cargo de quem o utiliza.',
      control: 'boolean',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<AlertStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvAlertComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-alert-basic-usage',
  imports: [MnvAlertComponent],
  template: \`
    <mnv-alert variant="warning" title="Prazo de lançamento de notas">
      O diário de classe da turma A fecha hoje às 23h59. Após esse horário, alterações exigem
      autorização da coordenação.
    </mnv-alert>
  \`,
})
export class AlertBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <mnv-alert variant="warning" title="Prazo de lançamento de notas">
        O diário de classe da turma A fecha hoje às 23h59. Após esse horário, alterações exigem
        autorização da coordenação.
      </mnv-alert>
    `,
  }),
};

export const VariantsAndContent: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvAlertComponent, MnvAlertVariant } from '@minerva-scholar/ui';

interface AlertExample {
  readonly variant: MnvAlertVariant;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
}

@Component({
  selector: 'app-alert-variants-and-content',
  imports: [MnvAlertComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">variante</th>
            <th class="py-2 px-3 font-medium">só descrição</th>
            <th class="py-2 px-3 font-medium">título + descrição</th>
            <th class="py-2 pl-3 font-medium">ícone personalizado</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (example of examples; track example.variant) {
            <tr class="align-top">
              <td class="py-3 pr-3 font-mono text-xs text-muted">{{ example.variant }}</td>
              <td class="py-3 px-3 min-w-72">
                <mnv-alert [variant]="example.variant">{{ example.description }}</mnv-alert>
              </td>
              <td class="py-3 px-3 min-w-72">
                <mnv-alert [variant]="example.variant" [title]="example.title">
                  {{ example.description }}
                </mnv-alert>
              </td>
              <td class="py-3 pl-3 min-w-72">
                <mnv-alert [variant]="example.variant" [title]="example.title" [icon]="example.icon">
                  {{ example.description }}
                </mnv-alert>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class AlertVariantsAndContentComponent {
  readonly examples: readonly AlertExample[] = [
    {
      variant: 'info',
      title: 'Sincronização em andamento',
      description: 'Os dados acadêmicos podem levar alguns minutos para atualizar.',
      icon: 'arrows-clockwise',
    },
    {
      variant: 'success',
      title: 'Matrícula confirmada',
      description: 'A matrícula em Engenharia de Software foi registrada.',
      icon: 'graduation-cap',
    },
    {
      variant: 'warning',
      title: 'Prazo próximo',
      description: 'O período de rematrícula encerra em dois dias.',
      icon: 'clock',
    },
    {
      variant: 'destructive',
      title: 'Falha ao salvar',
      description: 'Não foi possível gravar o plano de ensino.',
      icon: 'floppy-disk',
    },
  ];
}`,
      },
    },
  },
  render: () => ({
    props: {
      examples: ALERT_EXAMPLES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">variante</th>
              <th class="py-2 px-3 font-medium">só descrição</th>
              <th class="py-2 px-3 font-medium">título + descrição</th>
              <th class="py-2 pl-3 font-medium">ícone personalizado</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (example of examples; track example.variant) {
              <tr class="align-top">
                <td class="py-3 pr-3 font-mono text-xs text-muted">{{ example.variant }}</td>
                <td class="py-3 px-3 min-w-72">
                  <mnv-alert [variant]="example.variant">{{ example.description }}</mnv-alert>
                </td>
                <td class="py-3 px-3 min-w-72">
                  <mnv-alert [variant]="example.variant" [title]="example.title">
                    {{ example.description }}
                  </mnv-alert>
                </td>
                <td class="py-3 pl-3 min-w-72">
                  <mnv-alert [variant]="example.variant" [title]="example.title" [icon]="example.icon">
                    {{ example.description }}
                  </mnv-alert>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
};

export const ActionsAndDismiss: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvAlertActionsDirective,
  MnvAlertComponent,
  MnvButtonComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-alert-actions-and-dismiss',
  imports: [MnvAlertComponent, MnvAlertActionsDirective, MnvButtonComponent],
  template: \`
    <div class="flex flex-col gap-default">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">mnvAlertActions</span>
        <mnv-alert variant="destructive" title="Falha na importação de notas">
          12 registros da planilha não puderam ser processados por conter matrículas inválidas.
          <button mnvAlertActions mnvButton variant="secondary" size="sm" (click)="review()">
            Revisar registros
          </button>
          <button mnvAlertActions mnvButton variant="ghost" size="sm" (click)="retry()">
            Tentar novamente
          </button>
        </mnv-alert>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">dismissible</span>
        @if (visible()) {
          <mnv-alert
            variant="success"
            title="Plano de ensino publicado"
            dismissible
            (dismissed)="visible.set(false)"
          >
            Os estudantes já podem consultar o plano de ensino da disciplina.
          </mnv-alert>
        } @else {
          <button mnvButton variant="secondary" size="sm" (click)="visible.set(true)">
            Exibir alerta novamente
          </button>
        }
      </div>
    </div>
  \`,
})
export class AlertActionsAndDismissComponent {
  readonly visible = signal(true);

  review(): void {}

  retry(): void {}
}`,
      },
    },
  },
  render: () => ({
    props: {
      visible: signal(true),
      review: () => undefined,
      retry: () => undefined,
    },
    template: `
      <div class="flex flex-col gap-default">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">mnvAlertActions</span>
          <mnv-alert variant="destructive" title="Falha na importação de notas">
            12 registros da planilha não puderam ser processados por conter matrículas inválidas.
            <button mnvAlertActions mnvButton variant="secondary" size="sm" (click)="review()">
              Revisar registros
            </button>
            <button mnvAlertActions mnvButton variant="ghost" size="sm" (click)="retry()">
              Tentar novamente
            </button>
          </mnv-alert>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">dismissible</span>
          @if (visible()) {
            <mnv-alert
              variant="success"
              title="Plano de ensino publicado"
              dismissible
              (dismissed)="visible.set(false)"
            >
              Os estudantes já podem consultar o plano de ensino da disciplina.
            </mnv-alert>
          } @else {
            <button mnvButton variant="secondary" size="sm" (click)="visible.set(true)">
              Exibir alerta novamente
            </button>
          }
        </div>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    content: 'O período de rematrícula encerra em dois dias.',
    variant: 'warning',
    title: 'Prazo próximo',
    icon: '',
    dismissible: false,
    class: '',
  },
  parameters: {
    controls: {
      include: ['content', 'variant', 'title', 'icon', 'dismissible', 'class'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvAlertComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-alert-playground',
  imports: [MnvAlertComponent],
  template: \`
    <mnv-alert variant="warning" title="Prazo próximo">
      O período de rematrícula encerra em dois dias.
    </mnv-alert>
  \`,
})
export class AlertPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-alert
        [variant]="variant"
        [title]="title"
        [icon]="icon || undefined"
        [dismissible]="dismissible"
        [class]="class"
      >
        {{ content }}
      </mnv-alert>
    `,
  }),
};
