import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvTabDirective,
  MnvTabLinkDirective,
  MnvTabListComponent,
  MnvTabPanelDirective,
  MnvTabsComponent,
  MnvTabsSize,
  MnvTabsVariant,
} from '../../lib/components/tabs';

interface TabsStoryArgs {
  value: string | null;
  variant: MnvTabsVariant;
  size: MnvTabsSize;
  'aria-label': string;
  class: string;
}

const meta: Meta<TabsStoryArgs> = {
  title: 'Components/Page building/Tabs',
  component: MnvTabsComponent,
  decorators: [
    moduleMetadata({
      imports: [
        MnvTabsComponent,
        MnvTabListComponent,
        MnvTabDirective,
        MnvTabPanelDirective,
        MnvTabLinkDirective,
      ],
    }),
  ],
  argTypes: {
    value: {
      description: 'Identificador da aba ativa, com suporte a two-way binding via `[(value)]`.',
      control: 'select',
      options: ['overview', 'students', 'grades'],
    },
    variant: {
      description: 'Estilo visual das abas: `underline` (padrão) ou `pills`.',
      control: 'select',
      options: ['underline', 'pills'],
    },
    size: {
      description: 'Tamanho das abas: `sm` ou `md` (padrão).',
      control: 'select',
      options: ['sm', 'md'],
    },
    'aria-label': {
      description: 'Rótulo acessível aplicado ao `mnv-tab-list`.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento `<mnv-tabs>`.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<TabsStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvTabDirective,
  MnvTabListComponent,
  MnvTabPanelDirective,
  MnvTabsComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-tabs-basic-usage',
  imports: [MnvTabsComponent, MnvTabListComponent, MnvTabDirective, MnvTabPanelDirective],
  template: \`
    <mnv-tabs [(value)]="activeTab">
      <mnv-tab-list aria-label="Seções da disciplina">
        <button mnvTab value="overview">Visão geral</button>
        <button mnvTab value="students">Estudantes</button>
        <button mnvTab value="grades">Avaliações</button>
      </mnv-tab-list>

      <div mnvTabPanel="overview" class="pt-4 text-sm text-foreground">
        Resumo da disciplina, cronograma e avisos publicados pela coordenação.
      </div>
      <div mnvTabPanel="students" class="pt-4 text-sm text-foreground">
        Relação de estudantes matriculados e situação acadêmica atual.
      </div>
      <div mnvTabPanel="grades" class="pt-4 text-sm text-foreground">
        Lançamento de notas, pesos e critérios de aprovação do período.
      </div>
    </mnv-tabs>
  \`,
})
export class TabsBasicUsageComponent {
  readonly activeTab = signal<string | null>('overview');
}`,
      },
    },
  },
  render: () => ({
    props: {
      activeTab: signal<string | null>('overview'),
    },
    template: `
      <mnv-tabs [(value)]="activeTab">
        <mnv-tab-list aria-label="Seções da disciplina">
          <button mnvTab value="overview">Visão geral</button>
          <button mnvTab value="students">Estudantes</button>
          <button mnvTab value="grades">Avaliações</button>
        </mnv-tab-list>

        <div mnvTabPanel="overview" class="pt-4 text-sm text-foreground">
          Resumo da disciplina, cronograma e avisos publicados pela coordenação.
        </div>
        <div mnvTabPanel="students" class="pt-4 text-sm text-foreground">
          Relação de estudantes matriculados e situação acadêmica atual.
        </div>
        <div mnvTabPanel="grades" class="pt-4 text-sm text-foreground">
          Lançamento de notas, pesos e critérios de aprovação do período.
        </div>
      </mnv-tabs>
    `,
  }),
};

export const VariantsAndSizes: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvTabDirective,
  MnvTabListComponent,
  MnvTabPanelDirective,
  MnvTabsComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-tabs-variants-and-sizes',
  imports: [MnvTabsComponent, MnvTabListComponent, MnvTabDirective, MnvTabPanelDirective],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Underline · md (padrão) com aba desabilitada</span>
        <mnv-tabs value="overview" variant="underline" size="md">
          <mnv-tab-list aria-label="Exemplo underline médio">
            <button mnvTab value="overview">Visão geral</button>
            <button mnvTab value="students">Estudantes</button>
            <button mnvTab value="archive" disabled>Arquivo morto</button>
          </mnv-tab-list>
          <div mnvTabPanel="overview" class="pt-3 text-sm text-muted">Conteúdo em tamanho md.</div>
          <div mnvTabPanel="students" class="pt-3 text-sm text-muted">Lista de estudantes.</div>
          <div mnvTabPanel="archive" class="pt-3 text-sm text-muted">Conteúdo indisponível.</div>
        </mnv-tabs>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Underline · sm</span>
        <mnv-tabs value="overview" variant="underline" size="sm">
          <mnv-tab-list aria-label="Exemplo underline pequeno">
            <button mnvTab value="overview">Visão geral</button>
            <button mnvTab value="students">Estudantes</button>
            <button mnvTab value="grades">Avaliações</button>
          </mnv-tab-list>
          <div mnvTabPanel="overview" class="pt-3 text-sm text-muted">Conteúdo em tamanho sm.</div>
          <div mnvTabPanel="students" class="pt-3 text-sm text-muted">Lista de estudantes.</div>
          <div mnvTabPanel="grades" class="pt-3 text-sm text-muted">Critérios de avaliação.</div>
        </mnv-tabs>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Pills · md com aba desabilitada</span>
        <mnv-tabs value="overview" variant="pills" size="md">
          <mnv-tab-list aria-label="Exemplo pills médio">
            <button mnvTab value="overview">Visão geral</button>
            <button mnvTab value="students">Estudantes</button>
            <button mnvTab value="archive" disabled>Arquivo morto</button>
          </mnv-tab-list>
          <div mnvTabPanel="overview" class="pt-3 text-sm text-muted">Conteúdo em destaque pills.</div>
          <div mnvTabPanel="students" class="pt-3 text-sm text-muted">Lista de estudantes.</div>
          <div mnvTabPanel="archive" class="pt-3 text-sm text-muted">Conteúdo indisponível.</div>
        </mnv-tabs>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Pills · sm</span>
        <mnv-tabs value="overview" variant="pills" size="sm">
          <mnv-tab-list aria-label="Exemplo pills pequeno">
            <button mnvTab value="overview">Visão geral</button>
            <button mnvTab value="students">Estudantes</button>
            <button mnvTab value="grades">Avaliações</button>
          </mnv-tab-list>
          <div mnvTabPanel="overview" class="pt-3 text-sm text-muted">Conteúdo compacto pills sm.</div>
          <div mnvTabPanel="students" class="pt-3 text-sm text-muted">Lista de estudantes.</div>
          <div mnvTabPanel="grades" class="pt-3 text-sm text-muted">Critérios de avaliação.</div>
        </mnv-tabs>
      </div>
    </div>
  \`,
})
export class TabsVariantsAndSizesComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-col gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Underline · md (padrão) com aba desabilitada</span>
          <mnv-tabs value="overview" variant="underline" size="md">
            <mnv-tab-list aria-label="Exemplo underline médio">
              <button mnvTab value="overview">Visão geral</button>
              <button mnvTab value="students">Estudantes</button>
              <button mnvTab value="archive" disabled>Arquivo morto</button>
            </mnv-tab-list>
            <div mnvTabPanel="overview" class="pt-3 text-sm text-muted">Conteúdo em tamanho md.</div>
            <div mnvTabPanel="students" class="pt-3 text-sm text-muted">Lista de estudantes.</div>
            <div mnvTabPanel="archive" class="pt-3 text-sm text-muted">Conteúdo indisponível.</div>
          </mnv-tabs>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Underline · sm</span>
          <mnv-tabs value="overview" variant="underline" size="sm">
            <mnv-tab-list aria-label="Exemplo underline pequeno">
              <button mnvTab value="overview">Visão geral</button>
              <button mnvTab value="students">Estudantes</button>
              <button mnvTab value="grades">Avaliações</button>
            </mnv-tab-list>
            <div mnvTabPanel="overview" class="pt-3 text-sm text-muted">Conteúdo em tamanho sm.</div>
            <div mnvTabPanel="students" class="pt-3 text-sm text-muted">Lista de estudantes.</div>
            <div mnvTabPanel="grades" class="pt-3 text-sm text-muted">Critérios de avaliação.</div>
          </mnv-tabs>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Pills · md com aba desabilitada</span>
          <mnv-tabs value="overview" variant="pills" size="md">
            <mnv-tab-list aria-label="Exemplo pills médio">
              <button mnvTab value="overview">Visão geral</button>
              <button mnvTab value="students">Estudantes</button>
              <button mnvTab value="archive" disabled>Arquivo morto</button>
            </mnv-tab-list>
            <div mnvTabPanel="overview" class="pt-3 text-sm text-muted">Conteúdo em destaque pills.</div>
            <div mnvTabPanel="students" class="pt-3 text-sm text-muted">Lista de estudantes.</div>
            <div mnvTabPanel="archive" class="pt-3 text-sm text-muted">Conteúdo indisponível.</div>
          </mnv-tabs>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Pills · sm</span>
          <mnv-tabs value="overview" variant="pills" size="sm">
            <mnv-tab-list aria-label="Exemplo pills pequeno">
              <button mnvTab value="overview">Visão geral</button>
              <button mnvTab value="students">Estudantes</button>
              <button mnvTab value="grades">Avaliações</button>
            </mnv-tab-list>
            <div mnvTabPanel="overview" class="pt-3 text-sm text-muted">Conteúdo compacto pills sm.</div>
            <div mnvTabPanel="students" class="pt-3 text-sm text-muted">Lista de estudantes.</div>
            <div mnvTabPanel="grades" class="pt-3 text-sm text-muted">Critérios de avaliação.</div>
          </mnv-tabs>
        </div>
      </div>
    `,
  }),
};

export const RouteNavigation: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MnvTabLinkDirective, MnvTabListComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-tabs-route-navigation',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, MnvTabListComponent, MnvTabLinkDirective],
  template: \`
    <nav mnvTabList aria-label="Navegação da turma">
      <a
        mnvTabLink
        routerLink="resumo"
        routerLinkActive
        #resumoLink="routerLinkActive"
        [active]="resumoLink.isActive"
      >
        Resumo
      </a>
      <a
        mnvTabLink
        routerLink="frequencia"
        routerLinkActive
        #freqLink="routerLinkActive"
        [active]="freqLink.isActive"
      >
        Frequência
      </a>
      <a mnvTabLink routerLink="relatorios" disabled>Relatórios</a>
    </nav>
    <router-outlet />
  \`,
})
export class TabsRouteNavigationComponent {}`,
      },
    },
  },
  render: () => {
    const activeRoute = signal<'resumo' | 'frequencia'>('resumo');
    const selectRoute = (route: 'resumo' | 'frequencia', event: Event) => {
      event.preventDefault();
      activeRoute.set(route);
    };

    return {
      props: { activeRoute, selectRoute },
      template: `
        <div class="flex flex-col gap-section">
          <div class="flex flex-col gap-tight">
            <span class="font-mono text-xs text-muted">Navegação por links · underline (rota simulada: /turmas/101/{{ activeRoute() }})</span>
            <nav mnvTabList aria-label="Navegação da turma">
              <a
                mnvTabLink
                href="#resumo"
                [active]="activeRoute() === 'resumo'"
                (click)="selectRoute('resumo', $event)"
              >
                Resumo
              </a>
              <a
                mnvTabLink
                href="#frequencia"
                [active]="activeRoute() === 'frequencia'"
                (click)="selectRoute('frequencia', $event)"
              >
                Frequência
              </a>
              <a mnvTabLink href="#relatorios" disabled (click)="$event.preventDefault()">
                Relatórios
              </a>
            </nav>
          </div>

          <div class="flex flex-col gap-tight">
            <span class="font-mono text-xs text-muted">Navegação por links · pills (sm)</span>
            <div>
              <nav mnvTabList variant="pills" size="sm" aria-label="Navegação secundária da turma">
                <a
                  mnvTabLink
                  href="#resumo"
                  [active]="activeRoute() === 'resumo'"
                  (click)="selectRoute('resumo', $event)"
                >
                  Resumo
                </a>
                <a
                  mnvTabLink
                  href="#frequencia"
                  [active]="activeRoute() === 'frequencia'"
                  (click)="selectRoute('frequencia', $event)"
                >
                  Frequência
                </a>
                <a mnvTabLink href="#relatorios" disabled (click)="$event.preventDefault()">
                  Relatórios
                </a>
              </nav>
            </div>
          </div>
        </div>
      `,
    };
  },
};

export const Playground: Story = {
  args: {
    value: 'overview',
    variant: 'underline',
    size: 'md',
    'aria-label': 'Seções da disciplina',
    class: '',
  },
  parameters: {
    controls: {
      include: ['value', 'variant', 'size', 'aria-label', 'class'],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvTabDirective,
  MnvTabListComponent,
  MnvTabPanelDirective,
  MnvTabsComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-tabs-playground',
  imports: [MnvTabsComponent, MnvTabListComponent, MnvTabDirective, MnvTabPanelDirective],
  template: \`
    <mnv-tabs [(value)]="activeTab" variant="underline" size="md">
      <mnv-tab-list aria-label="Seções da disciplina">
        <button mnvTab value="overview">Visão geral</button>
        <button mnvTab value="students">Estudantes</button>
        <button mnvTab value="grades">Avaliações</button>
        <button mnvTab value="settings" disabled>Configurações</button>
      </mnv-tab-list>

      <div mnvTabPanel="overview" class="pt-4 text-sm text-foreground">
        Painel com resumo geral da disciplina e próximos prazos.
      </div>
      <div mnvTabPanel="students" class="pt-4 text-sm text-foreground">
        Lista de estudantes inscritos e status de participação.
      </div>
      <div mnvTabPanel="grades" class="pt-4 text-sm text-foreground">
        Quadro de avaliações, entregas e médias parciais.
      </div>
      <div mnvTabPanel="settings" class="pt-4 text-sm text-foreground">
        Preferências administrativas da turma.
      </div>
    </mnv-tabs>
  \`,
})
export class TabsPlaygroundComponent {
  readonly activeTab = signal<string | null>('overview');
}`,
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      accessibleLabel: args['aria-label'],
    },
    template: `
      <mnv-tabs
        [value]="value"
        (valueChange)="value = $event"
        [variant]="variant"
        [size]="size"
        [class]="class"
      >
        <mnv-tab-list [aria-label]="accessibleLabel || 'Seções da disciplina'">
          <button mnvTab value="overview">Visão geral</button>
          <button mnvTab value="students">Estudantes</button>
          <button mnvTab value="grades">Avaliações</button>
          <button mnvTab value="settings" disabled>Configurações</button>
        </mnv-tab-list>

        <div mnvTabPanel="overview" class="pt-4 text-sm text-foreground">
          Painel com resumo geral da disciplina e próximos prazos.
        </div>
        <div mnvTabPanel="students" class="pt-4 text-sm text-foreground">
          Lista de estudantes inscritos e status de participação.
        </div>
        <div mnvTabPanel="grades" class="pt-4 text-sm text-foreground">
          Quadro de avaliações, entregas e médias parciais.
        </div>
        <div mnvTabPanel="settings" class="pt-4 text-sm text-foreground">
          Preferências administrativas da turma.
        </div>
      </mnv-tabs>
    `,
  }),
};
