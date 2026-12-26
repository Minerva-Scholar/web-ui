import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button/button.component';
import {
  MnvEmptyState,
  MnvErrorState,
} from '../../lib/components/content-state/content-state.types';
import { MnvDataTableComponent } from '../../lib/components/data-table/data-table.component';
import {
  createMnvColumnHelper,
  MnvDataTableColumnDef,
  MnvDataTableRowSelectionState,
  MnvDataTableSortingState,
} from '../../lib/components/data-table/data-table.types';
import { MnvIconComponent } from '../../lib/components/icon/icon.component';

interface CourseItem {
  id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  enrolled: number;
  status: 'Ativa' | 'Encerrada';
}

const SAMPLE_COURSES: readonly CourseItem[] = [
  {
    id: 'MAT101',
    code: 'MAT101',
    name: 'Cálculo Diferencial e Integral I',
    department: 'Matemática',
    credits: 6,
    enrolled: 58,
    status: 'Ativa',
  },
  {
    id: 'INF202',
    code: 'INF202',
    name: 'Algoritmos e Estruturas de Dados',
    department: 'Computação',
    credits: 4,
    enrolled: 45,
    status: 'Ativa',
  },
  {
    id: 'FIS103',
    code: 'FIS103',
    name: 'Física Geral I',
    department: 'Física',
    credits: 5,
    enrolled: 52,
    status: 'Ativa',
  },
  {
    id: 'LET110',
    code: 'LET110',
    name: 'Redação Científica',
    department: 'Letras',
    credits: 2,
    enrolled: 32,
    status: 'Encerrada',
  },
  {
    id: 'EST301',
    code: 'EST301',
    name: 'Probabilidade e Estatística',
    department: 'Estatística',
    credits: 4,
    enrolled: 41,
    status: 'Ativa',
  },
  {
    id: 'BIO105',
    code: 'BIO105',
    name: 'Biologia Celular',
    department: 'Biologia',
    credits: 4,
    enrolled: 36,
    status: 'Ativa',
  },
  {
    id: 'QUI102',
    code: 'QUI102',
    name: 'Química Geral Experimental',
    department: 'Química',
    credits: 3,
    enrolled: 28,
    status: 'Encerrada',
  },
  {
    id: 'INF305',
    code: 'INF305',
    name: 'Banco de Dados Relacionais',
    department: 'Computação',
    credits: 4,
    enrolled: 49,
    status: 'Ativa',
  },
  {
    id: 'HIS204',
    code: 'HIS204',
    name: 'História da Ciência Moderna',
    department: 'História',
    credits: 2,
    enrolled: 24,
    status: 'Ativa',
  },
  {
    id: 'MAT205',
    code: 'MAT205',
    name: 'Álgebra Linear',
    department: 'Matemática',
    credits: 4,
    enrolled: 47,
    status: 'Ativa',
  },
  {
    id: 'INF410',
    code: 'INF410',
    name: 'Engenharia de Software',
    department: 'Computação',
    credits: 4,
    enrolled: 38,
    status: 'Ativa',
  },
  {
    id: 'ECO101',
    code: 'ECO101',
    name: 'Introdução à Economia',
    department: 'Economia',
    credits: 3,
    enrolled: 44,
    status: 'Encerrada',
  },
];

const columnHelper = createMnvColumnHelper<CourseItem>();

const COURSE_COLUMNS: readonly MnvDataTableColumnDef<CourseItem>[] = columnHelper.columns([
  columnHelper.accessor('code', { header: 'Código' }),
  columnHelper.accessor('name', { header: 'Disciplina' }),
  columnHelper.accessor('department', { header: 'Departamento' }),
  columnHelper.accessor('credits', { header: 'Créditos' }),
  columnHelper.accessor('enrolled', { header: 'Matriculados' }),
  columnHelper.accessor('status', { header: 'Situação' }),
]);

interface DataTableStoryArgs {
  searchable: boolean;
  manualFiltering: boolean;
  selectable: boolean;
  paginated: boolean;
  loading: boolean;
  reloading: boolean;
  stickyHeader: boolean;
  striped: boolean;
  hoverable: boolean;
  empty: MnvEmptyState;
  error: MnvErrorState | null;
  searchPlaceholder: string;
  searchDebounceMs: number;
  ariaLabel: string;
  showActions: boolean;
}

const meta: Meta<DataTableStoryArgs> = {
  title: 'Components/Content/Data Table',
  component: MnvDataTableComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvDataTableComponent, MnvButtonComponent, MnvIconComponent],
    }),
  ],
  argTypes: {
    searchable: {
      description: 'Exibe o campo de busca global na barra de ferramentas.',
      control: 'boolean',
    },
    manualFiltering: {
      description:
        'Indica que a busca é feita no servidor: a tabela não filtra os dados recebidos e mantém a busca habilitada durante um erro.',
      control: 'boolean',
    },
    selectable: {
      description: 'Habilita a coluna de seleção de linhas e o resumo de selecionados.',
      control: 'boolean',
    },
    paginated: {
      description: 'Exibe o rodapé de paginação e fatia os registros conforme a página.',
      control: 'boolean',
    },
    loading: {
      description: 'Exibe linhas de carregamento (skeleton) com `aria-busy="true"`.',
      control: 'boolean',
    },
    reloading: {
      description:
        'Indica que os mesmos dados estão sendo atualizados: mantém as linhas ou o erro na tela, com `aria-busy="true"`, mesmo com `loading` ativo.',
      control: 'boolean',
    },
    stickyHeader: {
      description: 'Fixa o cabeçalho no topo durante a rolagem vertical.',
      control: 'boolean',
    },
    striped: {
      description: 'Alterna o fundo das linhas pares para facilitar a leitura.',
      control: 'boolean',
    },
    hoverable: {
      description: 'Destaca a linha ao passar o cursor sobre ela.',
      control: 'boolean',
    },
    empty: {
      description:
        'Conteúdo do estado vazio (`title`, `description` e `icon`); os campos omitidos usam o texto e o ícone padrão.',
      control: 'object',
    },
    error: {
      description:
        'Estado de erro de carregamento (`title`, `description`, `icon`, `retryable` e `retryLabel`). Com um objeto, a tabela substitui as linhas pelo erro; com `null`, volta ao normal.',
      control: 'object',
    },
    searchPlaceholder: {
      description: 'Texto orientativo do campo de busca global.',
      control: 'text',
    },
    searchDebounceMs: {
      description:
        'Tempo, em milissegundos, que a busca espera a pessoa parar de digitar antes de atualizar `search` e voltar à página 1. Com `0`, a busca vale a cada tecla.',
      control: { type: 'number', min: 0, step: 50 },
      table: { defaultValue: { summary: '300' } },
    },
    ariaLabel: {
      description: 'Rótulo acessível aplicado ao elemento `<table>`.',
      control: 'text',
    },
    showActions: {
      description: 'Demonstra o slot `[mnvDataTableActions]` com ação na barra de ferramentas.',
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<DataTableStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  createMnvColumnHelper,
  MnvButtonComponent,
  MnvDataTableColumnDef,
  MnvDataTableComponent,
  MnvDataTableRowSelectionState,
  MnvDataTableSortingState,
  MnvIconComponent,
} from '@minerva-scholar/ui';

interface CourseItem {
  id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  enrolled: number;
  status: 'Ativa' | 'Encerrada';
}

const columnHelper = createMnvColumnHelper<CourseItem>();

const COURSE_COLUMNS: readonly MnvDataTableColumnDef<CourseItem>[] = columnHelper.columns([
  columnHelper.accessor('code', { header: 'Código' }),
  columnHelper.accessor('name', { header: 'Disciplina' }),
  columnHelper.accessor('department', { header: 'Departamento' }),
  columnHelper.accessor('credits', { header: 'Créditos' }),
  columnHelper.accessor('enrolled', { header: 'Matriculados' }),
  columnHelper.accessor('status', { header: 'Situação' }),
]);

@Component({
  selector: 'app-courses-table',
  imports: [MnvDataTableComponent, MnvButtonComponent, MnvIconComponent],
  template: \`
    <mnv-data-table
      [data]="courses()"
      [columns]="columns"
      [getRowId]="getRowId"
      searchable
      selectable
      [(search)]="search"
      [(sorting)]="sorting"
      [(rowSelection)]="rowSelection"
      [(page)]="page"
      [(pageSize)]="pageSize"
      ariaLabel="Catálogo de disciplinas"
    >
      <button mnvDataTableActions mnvButton variant="primary" size="md" type="button">
        <mnv-icon name="plus" size="sm" />
        Nova disciplina
      </button>
    </mnv-data-table>
  \`,
})
export class CoursesTableComponent {
  readonly columns = COURSE_COLUMNS;
  readonly getRowId = (row: CourseItem) => row.id;

  readonly courses = signal<readonly CourseItem[]>([
    {
      id: 'MAT101',
      code: 'MAT101',
      name: 'Cálculo Diferencial e Integral I',
      department: 'Matemática',
      credits: 6,
      enrolled: 58,
      status: 'Ativa',
    },
    {
      id: 'INF202',
      code: 'INF202',
      name: 'Algoritmos e Estruturas de Dados',
      department: 'Computação',
      credits: 4,
      enrolled: 45,
      status: 'Ativa',
    },
  ]);

  readonly search = signal('');
  readonly sorting = signal<MnvDataTableSortingState>([]);
  readonly rowSelection = signal<MnvDataTableRowSelectionState>({});
  readonly page = signal(1);
  readonly pageSize = signal(5);
}`,
      },
    },
  },
  render: () => ({
    props: {
      data: SAMPLE_COURSES,
      columns: COURSE_COLUMNS,
      getRowId: (row: CourseItem) => row.id,
      search: signal(''),
      sorting: signal<MnvDataTableSortingState>([]),
      rowSelection: signal<MnvDataTableRowSelectionState>({}),
      page: signal(1),
      pageSize: signal(5),
    },
    template: `
      <mnv-data-table
        [data]="data"
        [columns]="columns"
        [getRowId]="getRowId"
        searchable
        selectable
        [(search)]="search"
        [(sorting)]="sorting"
        [(rowSelection)]="rowSelection"
        [(page)]="page"
        [(pageSize)]="pageSize"
        [pageSizeOptions]="[5, 10, 25]"
        ariaLabel="Catálogo de disciplinas"
      >
        <button mnvDataTableActions mnvButton variant="primary" size="md" type="button">
          <mnv-icon name="plus" size="sm" />
          Nova disciplina
        </button>
      </mnv-data-table>
    `,
  }),
};

export const States: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  createMnvColumnHelper,
  MnvDataTableColumnDef,
  MnvDataTableComponent,
  MnvEmptyState,
  MnvErrorState,
} from '@minerva-scholar/ui';

interface CourseSummary {
  code: string;
  name: string;
  credits: number;
}

const columnHelper = createMnvColumnHelper<CourseSummary>();
const COLUMNS: readonly MnvDataTableColumnDef<CourseSummary>[] = columnHelper.columns([
  columnHelper.accessor('code', { header: 'Código' }),
  columnHelper.accessor('name', { header: 'Disciplina' }),
  columnHelper.accessor('credits', { header: 'Créditos' }),
]);

@Component({
  selector: 'app-data-table-states',
  imports: [MnvDataTableComponent],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Carregando (loading)</span>
        <mnv-data-table
          [data]="[]"
          [columns]="columns"
          [pageSize]="4"
          [paginated]="false"
          loading
          ariaLabel="Tabela em carregamento"
        />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Sem registros (empty)</span>
        <mnv-data-table
          [data]="[]"
          [columns]="columns"
          [paginated]="false"
          [empty]="emptyState"
          ariaLabel="Tabela vazia"
        />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">Falha ao carregar (error)</span>
        <mnv-data-table
          [data]="[]"
          [columns]="columns"
          [error]="errorState"
          (retry)="loadCourses()"
          ariaLabel="Tabela com erro de carregamento"
        />
      </div>
    </div>
  \`,
})
export class DataTableStatesComponent {
  readonly columns = COLUMNS;

  readonly emptyState: MnvEmptyState = {
    title: 'Nenhuma disciplina cadastrada',
    description: 'Quando novas disciplinas forem ofertadas no semestre, elas aparecerão aqui.',
  };

  readonly errorState: MnvErrorState = {
    title: 'Não foi possível carregar as disciplinas',
    description: 'Verifique sua conexão e tente novamente.',
    retryable: true,
  };

  loadCourses(): void {
    // Refaça a requisição da lista aqui.
  }
}`,
      },
    },
  },
  render: () => ({
    props: {
      columns: COURSE_COLUMNS.slice(0, 4),
      emptyState: {
        title: 'Nenhuma disciplina cadastrada',
        description: 'Quando novas disciplinas forem ofertadas no semestre, elas aparecerão aqui.',
      } satisfies MnvEmptyState,
      errorState: {
        title: 'Não foi possível carregar as disciplinas',
        description: 'Verifique sua conexão e tente novamente.',
        retryable: true,
      } satisfies MnvErrorState,
    },
    template: `
      <div class="flex flex-col gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Carregando (loading)</span>
          <mnv-data-table
            [data]="[]"
            [columns]="columns"
            [pageSize]="4"
            [paginated]="false"
            loading
            ariaLabel="Tabela em carregamento"
          />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Sem registros (empty)</span>
          <mnv-data-table
            [data]="[]"
            [columns]="columns"
            [paginated]="false"
            [empty]="emptyState"
            ariaLabel="Tabela vazia"
          />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Falha ao carregar (error)</span>
          <mnv-data-table
            [data]="[]"
            [columns]="columns"
            [error]="errorState"
            ariaLabel="Tabela com erro de carregamento"
          />
        </div>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    searchable: true,
    manualFiltering: false,
    selectable: true,
    paginated: true,
    loading: false,
    reloading: false,
    stickyHeader: false,
    striped: false,
    hoverable: true,
    empty: {
      title: 'Nenhum registro encontrado',
      description: 'Ajuste os filtros ou a busca para localizar outros registros.',
    },
    error: null,
    searchPlaceholder: 'Buscar disciplina ou departamento...',
    searchDebounceMs: 300,
    ariaLabel: 'Tabela de disciplinas',
    showActions: true,
  },
  parameters: {
    controls: {
      include: [
        'searchable',
        'manualFiltering',
        'selectable',
        'paginated',
        'loading',
        'reloading',
        'stickyHeader',
        'striped',
        'hoverable',
        'empty',
        'error',
        'searchPlaceholder',
        'searchDebounceMs',
        'ariaLabel',
        'showActions',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  createMnvColumnHelper,
  MnvButtonComponent,
  MnvDataTableColumnDef,
  MnvDataTableComponent,
  MnvIconComponent,
} from '@minerva-scholar/ui';

interface CourseItem {
  id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
}

const columnHelper = createMnvColumnHelper<CourseItem>();
const COLUMNS: readonly MnvDataTableColumnDef<CourseItem>[] = columnHelper.columns([
  columnHelper.accessor('code', { header: 'Código' }),
  columnHelper.accessor('name', { header: 'Disciplina' }),
  columnHelper.accessor('department', { header: 'Departamento' }),
  columnHelper.accessor('credits', { header: 'Créditos' }),
]);

@Component({
  selector: 'app-data-table-playground',
  imports: [MnvDataTableComponent, MnvButtonComponent, MnvIconComponent],
  template: \`
    <mnv-data-table
      [data]="courses()"
      [columns]="columns"
      [getRowId]="getRowId"
      searchable
      selectable
      paginated
      hoverable
      searchPlaceholder="Buscar disciplina ou departamento..."
      ariaLabel="Tabela de disciplinas"
    >
      <button mnvDataTableActions mnvButton variant="secondary" size="md" type="button">
        <mnv-icon name="export" size="sm" />
        Exportar CSV
      </button>
    </mnv-data-table>
  \`,
})
export class DataTablePlaygroundComponent {
  readonly columns = COLUMNS;
  readonly getRowId = (row: CourseItem) => row.id;
  readonly courses = signal<readonly CourseItem[]>([]);
}`,
      },
    },
  },
  render: (args) => {
    const search = signal('');
    const sorting = signal<MnvDataTableSortingState>([]);
    const rowSelection = signal<MnvDataTableRowSelectionState>({});
    const page = signal(1);
    const pageSize = signal(5);

    return {
      props: {
        ...args,
        data: SAMPLE_COURSES,
        columns: COURSE_COLUMNS,
        getRowId: (row: CourseItem) => row.id,
        search,
        sorting,
        rowSelection,
        page,
        pageSize,
      },
      template: `
        <mnv-data-table
          [data]="data"
          [columns]="columns"
          [getRowId]="getRowId"
          [searchable]="searchable"
          [(search)]="search"
          [searchPlaceholder]="searchPlaceholder"
          [searchDebounceMs]="searchDebounceMs"
          [manualFiltering]="manualFiltering"
          [(sorting)]="sorting"
          [selectable]="selectable"
          [(rowSelection)]="rowSelection"
          [paginated]="paginated"
          [(page)]="page"
          [(pageSize)]="pageSize"
          [pageSizeOptions]="[5, 10, 25]"
          [loading]="loading"
          [reloading]="reloading"
          [stickyHeader]="stickyHeader"
          [striped]="striped"
          [hoverable]="hoverable"
          [empty]="empty"
          [error]="error"
          [ariaLabel]="ariaLabel"
        >
          @if (showActions) {
            <button mnvDataTableActions mnvButton variant="secondary" size="md" type="button">
              <mnv-icon name="export" size="sm" />
              Exportar CSV
            </button>
          }
        </mnv-data-table>
      `,
    };
  },
};
