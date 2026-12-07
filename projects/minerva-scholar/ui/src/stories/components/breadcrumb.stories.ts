import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvBreadcrumbComponent,
  MnvBreadcrumbItemComponent,
  MnvBreadcrumbSeparator,
} from '../../lib/components/breadcrumb';
import { MnvButtonComponent } from '../../lib/components/button';

interface BreadcrumbStoryArgs {
  separator: MnvBreadcrumbSeparator;
  'aria-label': string;
  class: string;
}

const meta: Meta<BreadcrumbStoryArgs> = {
  title: 'Components/Page building/Breadcrumb',
  component: MnvBreadcrumbComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvBreadcrumbComponent, MnvBreadcrumbItemComponent, MnvButtonComponent],
    }),
  ],
  argTypes: {
    separator: {
      description: 'Separador visual exibido entre os itens: `chevron` (padrão) ou `slash`.',
      control: 'select',
      options: ['chevron', 'slash'],
    },
    'aria-label': {
      description: 'Rótulo acessível aplicado ao landmark `<nav>` da trilha de navegação.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<BreadcrumbStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvBreadcrumbComponent, MnvBreadcrumbItemComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-breadcrumb-basic-usage',
  imports: [MnvBreadcrumbComponent, MnvBreadcrumbItemComponent],
  template: \`
    <mnv-breadcrumb>
      <mnv-breadcrumb-item>
        <a href="/painel">Início</a>
      </mnv-breadcrumb-item>
      <mnv-breadcrumb-item>
        <a href="/disciplinas">Disciplinas</a>
      </mnv-breadcrumb-item>
      <mnv-breadcrumb-item current>
        Algoritmos e Estruturas de Dados
      </mnv-breadcrumb-item>
    </mnv-breadcrumb>
  \`,
})
export class BreadcrumbBasicUsageComponent {}`,
      },
    },
  },
  render: () => {
    const level = signal<1 | 2 | 3>(3);
    const goTo = (target: 1 | 2 | 3, event?: Event) => {
      event?.preventDefault();
      level.set(target);
    };

    return {
      props: { level, goTo },
      template: `
        <div class="flex flex-col gap-tight">
          <mnv-breadcrumb>
            <mnv-breadcrumb-item [current]="level() === 1">
              @if (level() === 1) {
                Início
              } @else {
                <a href="#painel" (click)="goTo(1, $event)">Início</a>
              }
            </mnv-breadcrumb-item>

            @if (level() >= 2) {
              <mnv-breadcrumb-item [current]="level() === 2">
                @if (level() === 2) {
                  Disciplinas
                } @else {
                  <a href="#disciplinas" (click)="goTo(2, $event)">Disciplinas</a>
                }
              </mnv-breadcrumb-item>
            }

            @if (level() === 3) {
              <mnv-breadcrumb-item current>
                Algoritmos e Estruturas de Dados
              </mnv-breadcrumb-item>
            }
          </mnv-breadcrumb>

          @if (level() < 3) {
            <div>
              <button mnvButton variant="secondary" size="sm" (click)="goTo(3)">
                Restaurar trilha completa
              </button>
            </div>
          }
        </div>
      `,
    };
  },
};

export const SeparatorsAndIcons: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvBreadcrumbComponent, MnvBreadcrumbItemComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-breadcrumb-separators-and-icons',
  imports: [MnvBreadcrumbComponent, MnvBreadcrumbItemComponent],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Separador chevron (padrão)</span>
        <mnv-breadcrumb separator="chevron" aria-label="Trilha com chevron">
          <mnv-breadcrumb-item icon="house">
            <a href="/painel">Início</a>
          </mnv-breadcrumb-item>
          <mnv-breadcrumb-item icon="books">
            <a href="/disciplinas">Disciplinas</a>
          </mnv-breadcrumb-item>
          <mnv-breadcrumb-item current>
            Cálculo Diferencial e Integral I
          </mnv-breadcrumb-item>
        </mnv-breadcrumb>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Separador slash</span>
        <mnv-breadcrumb separator="slash" aria-label="Trilha com barra">
          <mnv-breadcrumb-item icon="house">
            <a href="/painel">Início</a>
          </mnv-breadcrumb-item>
          <mnv-breadcrumb-item>
            <a href="/turmas">Turmas</a>
          </mnv-breadcrumb-item>
          <mnv-breadcrumb-item current>
            Laboratório de Programação Avançada e Sistemas Distribuídos
          </mnv-breadcrumb-item>
        </mnv-breadcrumb>
      </div>
    </div>
  \`,
})
export class BreadcrumbSeparatorsAndIconsComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-col gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Separador chevron (padrão)</span>
          <mnv-breadcrumb separator="chevron" aria-label="Trilha com chevron">
            <mnv-breadcrumb-item icon="house">
              <a href="#painel" (click)="$event.preventDefault()">Início</a>
            </mnv-breadcrumb-item>
            <mnv-breadcrumb-item icon="books">
              <a href="#disciplinas" (click)="$event.preventDefault()">Disciplinas</a>
            </mnv-breadcrumb-item>
            <mnv-breadcrumb-item current>
              Cálculo Diferencial e Integral I
            </mnv-breadcrumb-item>
          </mnv-breadcrumb>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Separador slash</span>
          <mnv-breadcrumb separator="slash" aria-label="Trilha com barra">
            <mnv-breadcrumb-item icon="house">
              <a href="#painel" (click)="$event.preventDefault()">Início</a>
            </mnv-breadcrumb-item>
            <mnv-breadcrumb-item>
              <a href="#turmas" (click)="$event.preventDefault()">Turmas</a>
            </mnv-breadcrumb-item>
            <mnv-breadcrumb-item current>
              Laboratório de Programação Avançada e Sistemas Distribuídos
            </mnv-breadcrumb-item>
          </mnv-breadcrumb>
        </div>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    separator: 'chevron',
    'aria-label': 'Navegação estrutural',
    class: '',
  },
  parameters: {
    controls: {
      include: ['separator', 'aria-label', 'class'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvBreadcrumbComponent, MnvBreadcrumbItemComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-breadcrumb-playground',
  imports: [MnvBreadcrumbComponent, MnvBreadcrumbItemComponent],
  template: \`
    <mnv-breadcrumb separator="chevron" aria-label="Navegação estrutural">
      <mnv-breadcrumb-item icon="house">
        <a href="/painel">Início</a>
      </mnv-breadcrumb-item>
      <mnv-breadcrumb-item>
        <a href="/cursos">Cursos</a>
      </mnv-breadcrumb-item>
      <mnv-breadcrumb-item>
        <a href="/cursos/engenharia">Engenharia de Software</a>
      </mnv-breadcrumb-item>
      <mnv-breadcrumb-item current>
        Plano de Ensino
      </mnv-breadcrumb-item>
    </mnv-breadcrumb>
  \`,
})
export class BreadcrumbPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      accessibleLabel: args['aria-label'],
    },
    template: `
      <mnv-breadcrumb
        [separator]="separator"
        [aria-label]="accessibleLabel || 'Navegação estrutural'"
        [class]="class"
      >
        <mnv-breadcrumb-item icon="house">
          <a href="#painel" (click)="$event.preventDefault()">Início</a>
        </mnv-breadcrumb-item>
        <mnv-breadcrumb-item>
          <a href="#cursos" (click)="$event.preventDefault()">Cursos</a>
        </mnv-breadcrumb-item>
        <mnv-breadcrumb-item>
          <a href="#engenharia" (click)="$event.preventDefault()">Engenharia de Software</a>
        </mnv-breadcrumb-item>
        <mnv-breadcrumb-item current>
          Plano de Ensino
        </mnv-breadcrumb-item>
      </mnv-breadcrumb>
    `,
  }),
};
