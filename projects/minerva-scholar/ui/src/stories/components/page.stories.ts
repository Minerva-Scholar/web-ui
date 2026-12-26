import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvBreadcrumbComponent,
  MnvBreadcrumbItemComponent,
} from '../../lib/components/breadcrumb';
import { MnvButtonComponent } from '../../lib/components/button';
import {
  MnvPageComponent,
  MnvPageContainerDirective,
  MnvPageSize,
} from '../../lib/components/page';
import { MnvTagComponent } from '../../lib/components/tag/tag.component';

interface PageStoryArgs {
  size: MnvPageSize;
  padded: boolean;
  title: string;
  description: string;
  class: string;
}

const meta: Meta<PageStoryArgs> = {
  title: 'Components/Page building/Page',
  component: MnvPageComponent,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    moduleMetadata({
      imports: [
        MnvPageComponent,
        MnvPageContainerDirective,
        MnvBreadcrumbComponent,
        MnvBreadcrumbItemComponent,
        MnvButtonComponent,
        MnvTagComponent,
      ],
    }),
  ],
  argTypes: {
    size: {
      description: 'Perfil semântico de largura máxima da página.',
      control: 'select',
      options: ['narrow', 'default', 'wide', 'full'],
    },
    padded: {
      description: 'Aplica o espaçamento externo responsivo padrão da página.',
      control: 'boolean',
    },
    title: {
      description: 'Título principal da página renderizado como cabeçalho `<h1>`.',
      control: 'text',
    },
    description: {
      description: 'Subtítulo ou descrição curta exibida logo abaixo do título.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<PageStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvBreadcrumbComponent,
  MnvBreadcrumbItemComponent,
  MnvButtonComponent,
  MnvPageComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-people-page',
  imports: [
    MnvBreadcrumbComponent,
    MnvBreadcrumbItemComponent,
    MnvButtonComponent,
    MnvPageComponent,
  ],
  template: \`
    <mnv-page
      size="default"
      title="Pessoas"
      description="Gerencie o cadastro central de pessoas da instituição."
    >
      <mnv-breadcrumb mnvPageBreadcrumb>
        <mnv-breadcrumb-item>
          <a href="/painel">Início</a>
        </mnv-breadcrumb-item>
        <mnv-breadcrumb-item current>Pessoas</mnv-breadcrumb-item>
      </mnv-breadcrumb>

      <div mnvPageActions class="flex items-center gap-tight">
        <button mnvButton variant="secondary" icon="download-simple">Exportar</button>
        <button mnvButton variant="primary" icon="plus">Nova pessoa</button>
      </div>

      <div class="rounded-default border border-default bg-surface p-section">
        Conteúdo principal da página (filtros, tabela ou cartões).
      </div>
    </mnv-page>
  \`,
})
export class PeoplePageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="bg-background text-foreground">
        <mnv-page
          size="default"
          title="Pessoas"
          description="Gerencie o cadastro central de pessoas da instituição."
        >
          <mnv-breadcrumb mnvPageBreadcrumb>
            <mnv-breadcrumb-item>
              <a href="#painel" (click)="$event.preventDefault()">Início</a>
            </mnv-breadcrumb-item>
            <mnv-breadcrumb-item current>Pessoas</mnv-breadcrumb-item>
          </mnv-breadcrumb>

          <div mnvPageActions class="flex items-center gap-tight">
            <button mnvButton variant="secondary" icon="download-simple">Exportar</button>
            <button mnvButton variant="primary" icon="plus">Nova pessoa</button>
          </div>

          <div class="rounded-default border border-default bg-surface p-section text-sm text-muted">
            Conteúdo principal da página (filtros, tabela ou cartões).
          </div>
        </mnv-page>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvPageComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-page-sizes',
  imports: [MnvPageComponent],
  template: \`
    <mnv-page size="narrow" title="Configurações">...</mnv-page>
    <mnv-page size="default" title="Pessoas">...</mnv-page>
    <mnv-page size="wide" title="Grade de Turmas">...</mnv-page>
    <mnv-page size="full" title="Quadro Geral">...</mnv-page>
  \`,
})
export class PageSizesComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="bg-background text-foreground py-section space-y-6">
        <section mnvPageContainer size="narrow" [padded]="false" class="px-default">
          <div class="rounded-default border border-default bg-surface p-default flex items-center justify-between gap-default">
            <div>
              <div class="font-mono text-xs font-semibold text-foreground">size="narrow"</div>
              <p class="text-xs text-muted mt-1">Formulários focados, configurações e leitura.</p>
            </div>
            <mnv-tag variant="neutral" size="sm">narrow</mnv-tag>
          </div>
        </section>

        <section mnvPageContainer size="default" [padded]="false" class="px-default">
          <div class="rounded-default border border-default bg-surface p-default flex items-center justify-between gap-default">
            <div>
              <div class="font-mono text-xs font-semibold text-foreground">size="default"</div>
              <p class="text-xs text-muted mt-1">Páginas padrão de conteúdo, home e listagens comuns.</p>
            </div>
            <mnv-tag variant="info" size="sm">default</mnv-tag>
          </div>
        </section>

        <section mnvPageContainer size="wide" [padded]="false" class="px-default">
          <div class="rounded-default border border-default bg-surface p-default flex items-center justify-between gap-default">
            <div>
              <div class="font-mono text-xs font-semibold text-foreground">size="wide"</div>
              <p class="text-xs text-muted mt-1">Tabelas densas com muitas colunas e dashboards amplos.</p>
            </div>
            <mnv-tag variant="success" size="sm">wide</mnv-tag>
          </div>
        </section>

        <section mnvPageContainer size="full" [padded]="false" class="px-default">
          <div class="rounded-default border border-default bg-surface p-default flex items-center justify-between gap-default">
            <div>
              <div class="font-mono text-xs font-semibold text-foreground">size="full"</div>
              <p class="text-xs text-muted mt-1">Largura total sem limite máximo (grades horárias, mapas, quadros).</p>
            </div>
            <mnv-tag variant="warning" size="sm">full</mnv-tag>
          </div>
        </section>
      </div>
    `,
  }),
};

export const ContainerDirective: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvPageContainerDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-settings-page',
  imports: [MnvButtonComponent, MnvPageContainerDirective],
  template: \`
    <section mnvPageContainer size="narrow" class="space-y-6">
      <div class="rounded-default border border-default bg-surface p-section space-y-4">
        <h2 class="text-lg font-semibold text-foreground">Preferências da conta</h2>
        <p class="text-sm text-muted">
          Use a diretiva mnvPageContainer quando a tela precisar de estrutura livre mantendo a largura oficial.
        </p>
        <div class="flex justify-end">
          <button mnvButton variant="primary">Salvar preferências</button>
        </div>
      </div>
    </section>
  \`,
})
export class SettingsPageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="bg-background text-foreground">
        <section mnvPageContainer size="narrow" class="space-y-6">
          <div class="rounded-default border border-default bg-surface p-section space-y-4">
            <h2 class="text-lg font-semibold text-foreground">Preferências da conta</h2>
            <p class="text-sm text-muted">
              Use a diretiva <code class="font-mono text-xs">mnvPageContainer</code> quando a tela precisar de estrutura livre mantendo a largura oficial.
            </p>
            <div class="flex justify-end">
              <button mnvButton variant="primary">Salvar preferências</button>
            </div>
          </div>
        </section>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    size: 'default',
    padded: true,
    title: 'Tipos de vínculo',
    description:
      'Configure os tipos de vínculo acadêmico e administrativo disponíveis na instituição.',
    class: '',
  },
  parameters: {
    controls: {
      include: ['size', 'padded', 'title', 'description', 'class'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvBreadcrumbComponent,
  MnvBreadcrumbItemComponent,
  MnvButtonComponent,
  MnvPageComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-page-playground',
  imports: [
    MnvBreadcrumbComponent,
    MnvBreadcrumbItemComponent,
    MnvButtonComponent,
    MnvPageComponent,
  ],
  template: \`
    <mnv-page
      size="default"
      title="Tipos de vínculo"
      description="Configure os tipos de vínculo acadêmico e administrativo disponíveis na instituição."
    >
      <mnv-breadcrumb mnvPageBreadcrumb>
        <mnv-breadcrumb-item>
          <a href="/painel">Início</a>
        </mnv-breadcrumb-item>
        <mnv-breadcrumb-item>
          <a href="/pessoas">Pessoas</a>
        </mnv-breadcrumb-item>
        <mnv-breadcrumb-item current>Tipos de vínculo</mnv-breadcrumb-item>
      </mnv-breadcrumb>

      <button mnvPageActions mnvButton variant="primary" icon="plus">Novo vínculo</button>

      <div class="rounded-default border border-default bg-surface p-section">
        Área principal de conteúdo da página.
      </div>
    </mnv-page>
  \`,
})
export class PagePlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="bg-background text-foreground">
        <mnv-page
          [size]="size"
          [padded]="padded"
          [title]="title"
          [description]="description"
          [class]="class"
        >
          <mnv-breadcrumb mnvPageBreadcrumb>
            <mnv-breadcrumb-item>
              <a href="#painel" (click)="$event.preventDefault()">Início</a>
            </mnv-breadcrumb-item>
            <mnv-breadcrumb-item>
              <a href="#pessoas" (click)="$event.preventDefault()">Pessoas</a>
            </mnv-breadcrumb-item>
            <mnv-breadcrumb-item current>Tipos de vínculo</mnv-breadcrumb-item>
          </mnv-breadcrumb>

          <button mnvPageActions mnvButton variant="primary" icon="plus">Novo vínculo</button>

          <div class="rounded-default border border-default bg-surface p-section text-sm text-muted">
            Área principal de conteúdo da página.
          </div>
        </mnv-page>
      </div>
    `,
  }),
};
