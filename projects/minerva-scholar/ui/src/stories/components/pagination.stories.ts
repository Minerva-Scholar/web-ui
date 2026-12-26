import { signal } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvPaginationComponent } from '../../lib/components/pagination/pagination.component';

interface PaginationStoryArgs {
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions: readonly number[];
  showPageSize: boolean;
  showSummary: boolean;
  siblingCount: number;
  disabled: boolean;
  ariaLabel: string;
  class: string;
}

const meta: Meta<PaginationStoryArgs> = {
  title: 'Components/Page building/Pagination',
  component: MnvPaginationComponent,
  argTypes: {
    page: {
      description: 'Página atual (base 1), com suporte a two-way binding via `[(page)]`.',
      control: { type: 'number', min: 1 },
    },
    pageSize: {
      description:
        'Quantidade de itens por página, com suporte a two-way binding via `[(pageSize)]`.',
      control: { type: 'number', min: 1 },
    },
    totalItems: {
      description: 'Total de registros da listagem. Obrigatório.',
      control: { type: 'number', min: 0 },
    },
    pageSizeOptions: {
      description: 'Opções exibidas no seletor de itens por página.',
      control: 'object',
    },
    showPageSize: {
      description: 'Exibe ou oculta o seletor de itens por página.',
      control: 'boolean',
    },
    showSummary: {
      description: 'Exibe ou oculta o resumo textual do intervalo exibido.',
      control: 'boolean',
    },
    siblingCount: {
      description: 'Quantidade de páginas vizinhas exibidas antes e depois da página atual.',
      control: { type: 'number', min: 0, max: 3 },
    },
    disabled: {
      description: 'Desabilita toda a navegação e o seletor de tamanho de página.',
      control: 'boolean',
    },
    ariaLabel: {
      description: 'Rótulo acessível aplicado ao landmark `<nav>` da paginação.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<PaginationStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvPaginationComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-pagination-basic-usage',
  imports: [MnvPaginationComponent],
  template: \`
    <mnv-pagination
      [(page)]="page"
      [(pageSize)]="pageSize"
      [totalItems]="42"
    />
  \`,
})
export class PaginationBasicUsageComponent {
  readonly page = signal(1);
  readonly pageSize = signal(10);
}`,
      },
    },
  },
  render: () => ({
    props: {
      page: signal(1),
      pageSize: signal(10),
    },
    template: `
      <mnv-pagination
        [(page)]="page"
        [(pageSize)]="pageSize"
        [totalItems]="42"
      />
    `,
  }),
};

export const States: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvPaginationComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-pagination-states',
  imports: [MnvPaginationComponent],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Início</span>
        <mnv-pagination [page]="1" [totalItems]="200" ariaLabel="Paginação no início" />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Meio com reticências</span>
        <mnv-pagination [page]="5" [totalItems]="200" ariaLabel="Paginação no meio" />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Fim</span>
        <mnv-pagination [page]="20" [totalItems]="200" ariaLabel="Paginação no fim" />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Vazio</span>
        <mnv-pagination [page]="1" [totalItems]="0" ariaLabel="Paginação vazia" />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Desabilitado</span>
        <mnv-pagination [page]="2" [totalItems]="42" disabled ariaLabel="Paginação desabilitada" />
      </div>
    </div>
  \`,
})
export class PaginationStatesComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-col gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Início</span>
          <mnv-pagination [page]="1" [totalItems]="200" ariaLabel="Paginação no início" />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Meio com reticências</span>
          <mnv-pagination [page]="5" [totalItems]="200" ariaLabel="Paginação no meio" />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Fim</span>
          <mnv-pagination [page]="20" [totalItems]="200" ariaLabel="Paginação no fim" />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Vazio</span>
          <mnv-pagination [page]="1" [totalItems]="0" ariaLabel="Paginação vazia" />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Desabilitado</span>
          <mnv-pagination [page]="2" [totalItems]="42" disabled ariaLabel="Paginação desabilitada" />
        </div>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    page: 1,
    pageSize: 10,
    totalItems: 200,
    pageSizeOptions: [10, 25, 50, 100],
    showPageSize: true,
    showSummary: true,
    siblingCount: 1,
    disabled: false,
    ariaLabel: 'Paginação',
    class: '',
  },
  parameters: {
    controls: {
      include: [
        'page',
        'pageSize',
        'totalItems',
        'pageSizeOptions',
        'showPageSize',
        'showSummary',
        'siblingCount',
        'disabled',
        'ariaLabel',
        'class',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvPaginationComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-pagination-playground',
  imports: [MnvPaginationComponent],
  template: \`
    <mnv-pagination
      [(page)]="page"
      [(pageSize)]="pageSize"
      [totalItems]="200"
      [pageSizeOptions]="[10, 25, 50, 100]"
      [showPageSize]="true"
      [showSummary]="true"
      [siblingCount]="1"
    />
  \`,
})
export class PaginationPlaygroundComponent {
  readonly page = signal(1);
  readonly pageSize = signal(10);
}`,
      },
    },
  },
  render: (args) => {
    const page = signal(args.page);
    const pageSize = signal(args.pageSize);

    return {
      props: {
        ...args,
        page,
        pageSize,
      },
      template: `
        <mnv-pagination
          [(page)]="page"
          [(pageSize)]="pageSize"
          [totalItems]="totalItems"
          [pageSizeOptions]="pageSizeOptions"
          [showPageSize]="showPageSize"
          [showSummary]="showSummary"
          [siblingCount]="siblingCount"
          [disabled]="disabled"
          [ariaLabel]="ariaLabel"
          [class]="class"
        />
      `,
    };
  },
};
