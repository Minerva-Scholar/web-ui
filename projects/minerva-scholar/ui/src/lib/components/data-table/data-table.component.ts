import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  untracked,
} from '@angular/core';
import {
  Cell,
  FlexRender,
  Header,
  injectTable,
  PaginationState,
  Row,
  RowData,
  SortDirection,
} from '@tanstack/angular-table';
import { cn } from '../../utils/cn';
import { MnvButtonComponent } from '../button/button.component';
import { MnvCheckboxComponent } from '../checkbox/checkbox.component';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvPaginationComponent } from '../pagination/pagination.component';
import { MnvSearchInputComponent } from '../search-input/search-input.component';
import { MnvSkeletonComponent } from '../skeleton/skeleton.component';
import {
  MNV_DATA_TABLE_FEATURES,
  MnvDataTableColumnDef,
  MnvDataTableEmptyState,
  MnvDataTableErrorState,
  MnvDataTableFeatures,
  MnvDataTableRowSelectionState,
  MnvDataTableSortingState,
} from './data-table.types';

const DEFAULT_PAGE_SIZE_OPTIONS: readonly number[] = [10, 25, 50, 100];
const MAX_SKELETON_ROWS = 5;

const DEFAULT_EMPTY_STATE: Required<MnvDataTableEmptyState> = {
  title: 'Nenhum registro encontrado',
  description: '',
  icon: 'table',
};

const DEFAULT_ERROR_STATE: Required<MnvDataTableErrorState> = {
  title: 'Não foi possível carregar os dados',
  description: '',
  icon: 'warning-circle',
  retryable: false,
  retryLabel: 'Tentar novamente',
};

const HOST_BASE_CLASSES = 'flex flex-col gap-default w-full';
const TOOLBAR_BASE_CLASSES =
  'flex flex-col gap-tight sm:flex-row sm:items-center sm:justify-between';
const TOOLBAR_ACTIONS_ONLY_CLASSES =
  'flex flex-col gap-tight sm:flex-row sm:items-center sm:justify-end [&:has(>div:empty)]:hidden';
const TABLE_CONTAINER_CLASSES =
  'w-full overflow-x-auto scrollbar-subtle rounded-default border border-default bg-surface';
const THEAD_BASE_CLASSES =
  'bg-surface-muted border-b border-default text-left text-xs font-medium text-muted';
const HEADER_CELL_BASE_CLASSES = 'px-3 py-2.5 font-medium whitespace-nowrap';
const DATA_CELL_BASE_CLASSES = 'px-3 py-2.5 align-middle';
const TBODY_BASE_CLASSES = 'divide-y divide-default text-sm text-foreground';
const SORT_BUTTON_BASE_CLASSES =
  'inline-flex items-center gap-1.5 font-medium text-muted hover:text-foreground transition-colors cursor-pointer rounded-default focus-visible:focus-ring';

@Component({
  selector: 'mnv-data-table',
  imports: [
    FlexRender,
    MnvButtonComponent,
    MnvCheckboxComponent,
    MnvPaginationComponent,
    MnvIconComponent,
    MnvSearchInputComponent,
    MnvSkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  templateUrl: './data-table.component.html',
})
export class MnvDataTableComponent<TData extends RowData> {
  readonly data = input.required<readonly TData[]>();
  readonly columns = input.required<readonly MnvDataTableColumnDef<TData>[]>();
  readonly getRowId = input<((row: TData, index: number) => string) | undefined>(undefined);

  readonly searchable = input(false, { transform: booleanAttribute });
  readonly search = model<string>('');
  readonly searchPlaceholder = input<string>('Buscar...');
  readonly manualFiltering = input(false, { transform: booleanAttribute });

  readonly sorting = model<MnvDataTableSortingState>([]);
  readonly manualSorting = input(false, { transform: booleanAttribute });

  readonly selectable = input(false, { transform: booleanAttribute });
  readonly rowSelection = model<MnvDataTableRowSelectionState>({});
  readonly selectedRowsChange = output<TData[]>();

  readonly paginated = input(true, { transform: booleanAttribute });
  readonly page = model<number>(1);
  readonly pageSize = model<number>(10);
  readonly pageSizeOptions = input<readonly number[]>(DEFAULT_PAGE_SIZE_OPTIONS);
  readonly totalItems = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: (value) =>
      value === undefined || value === null || value === '' ? undefined : numberAttribute(value),
  });
  readonly manualPagination = input(false, { transform: booleanAttribute });

  readonly loading = input(false, { transform: booleanAttribute });
  readonly empty = input<MnvDataTableEmptyState>({});
  readonly error = input<MnvDataTableErrorState | null>(null);
  readonly retry = output<void>();

  readonly stickyHeader = input(false, { transform: booleanAttribute });
  readonly striped = input(false, { transform: booleanAttribute });
  readonly hoverable = input(true, { transform: booleanAttribute });
  readonly ariaLabel = input<string>('Tabela de dados');
  readonly class = input<string>('');

  protected readonly containerClass = TABLE_CONTAINER_CLASSES;
  protected readonly tbodyClass = TBODY_BASE_CLASSES;
  protected readonly sortButtonClass = SORT_BUTTON_BASE_CLASSES;

  private readonly tableData = computed<TData[]>(() => {
    const source = this.data();
    return Array.isArray(source) ? (source as TData[]) : [...source];
  });

  private readonly tableColumns = computed<MnvDataTableColumnDef<TData>[]>(() => {
    const source = this.columns();
    return Array.isArray(source) ? (source as MnvDataTableColumnDef<TData>[]) : [...source];
  });

  private readonly paginationState = computed<PaginationState>(() => ({
    pageIndex: Math.max(0, Math.trunc(this.page()) - 1),
    pageSize: Math.max(1, Math.trunc(this.pageSize())),
  }));

  readonly table = injectTable<MnvDataTableFeatures, TData>(() => ({
    features: MNV_DATA_TABLE_FEATURES,
    data: this.tableData(),
    columns: this.tableColumns(),
    getRowId: this.getRowId(),
    manualSorting: this.manualSorting(),
    manualFiltering: this.manualFiltering(),
    manualPagination: !this.paginated() || this.manualPagination(),
    rowCount: this.manualPagination() ? this.totalItems() : undefined,
    sortDescFirst: false,
    autoResetPageIndex: false,
    state: {
      sorting: this.sorting(),
      globalFilter: this.search(),
      rowSelection: this.rowSelection(),
      pagination: this.paginationState(),
    },
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(this.sorting()) : updater;
      this.sorting.set(next);
    },
    onGlobalFilterChange: (updater) => {
      const next = typeof updater === 'function' ? updater(this.search()) : updater;
      this.search.set(typeof next === 'string' ? next : String(next ?? ''));
    },
    onRowSelectionChange: (updater) => {
      const next = typeof updater === 'function' ? updater(this.rowSelection()) : updater;
      this.rowSelection.set(next);
      this.emitSelectedRows(next);
    },
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(this.paginationState()) : updater;
      const nextPage = Math.max(1, next.pageIndex + 1);
      const nextPageSize = Math.max(1, next.pageSize);
      if (nextPage !== this.page()) {
        this.page.set(nextPage);
      }
      if (nextPageSize !== this.pageSize()) {
        this.pageSize.set(nextPageSize);
      }
    },
  }));

  protected readonly hostClass = computed(() => cn(HOST_BASE_CLASSES, this.class()));

  protected readonly theadClass = computed(() =>
    cn(THEAD_BASE_CLASSES, this.stickyHeader() ? 'sticky top-0 z-10' : ''),
  );

  protected readonly rows = computed(() => this.table.getRowModel().rows);

  protected readonly visibleLeafColumns = computed(() => this.table.getAllLeafColumns());

  protected readonly totalColumnCount = computed(
    () => this.visibleLeafColumns().length + (this.selectable() ? 1 : 0),
  );

  protected readonly selectedCount = computed(
    () => Object.values(this.rowSelection()).filter(Boolean).length,
  );

  protected readonly selectionSummaryText = computed(() => {
    const count = this.selectedCount();
    return `${count} ${count === 1 ? 'selecionado' : 'selecionados'}`;
  });

  private readonly hasShownRows = linkedSignal<boolean, boolean>({
    source: () => !this.loading() && !this.hasError() && this.rows().length > 0,
    computation: (isShowingRows, previous) => isShowingRows || (previous?.value ?? false),
  });

  protected readonly isSearchVisible = computed(() => {
    // Lido antes do curto-circuito: o linkedSignal só registra as linhas exibidas quando é lido.
    const hasShownRows = this.hasShownRows();
    return this.searchable() && (!this.hasError() || hasShownRows);
  });

  protected readonly isSearchDisabled = computed(() => this.hasError() && !this.manualFiltering());

  protected readonly showToolbarContent = computed(
    () => this.isSearchVisible() || (this.selectable() && this.selectedCount() > 0),
  );

  protected readonly toolbarClass = computed(() =>
    this.showToolbarContent() ? TOOLBAR_BASE_CLASSES : TOOLBAR_ACTIONS_ONLY_CLASSES,
  );

  protected readonly isAllPageRowsSelected = computed(() => this.table.getIsAllPageRowsSelected());

  protected readonly isSomePageRowsSelected = computed(
    () => this.table.getIsSomePageRowsSelected() && !this.table.getIsAllPageRowsSelected(),
  );

  protected readonly resolvedTotalItems = computed(() => {
    if (this.manualPagination()) {
      return this.totalItems() ?? this.data().length;
    }
    return this.table.getFilteredRowModel().rows.length;
  });

  protected readonly emptyState = computed<Required<MnvDataTableEmptyState>>(() => {
    const empty = this.empty();
    return {
      title: empty.title ?? DEFAULT_EMPTY_STATE.title,
      description: empty.description ?? DEFAULT_EMPTY_STATE.description,
      icon: empty.icon ?? DEFAULT_EMPTY_STATE.icon,
    };
  });

  protected readonly errorState = computed<Required<MnvDataTableErrorState> | null>(() => {
    const error = this.error();
    if (!error) {
      return null;
    }
    return {
      title: error.title ?? DEFAULT_ERROR_STATE.title,
      description: error.description ?? DEFAULT_ERROR_STATE.description,
      icon: error.icon ?? DEFAULT_ERROR_STATE.icon,
      retryable: error.retryable ?? DEFAULT_ERROR_STATE.retryable,
      retryLabel: error.retryLabel ?? DEFAULT_ERROR_STATE.retryLabel,
    };
  });

  protected readonly hasError = computed(() => this.errorState() !== null);

  protected readonly skeletonRowIndices = computed(() => {
    const count = Math.min(Math.max(1, Math.trunc(this.pageSize())), MAX_SKELETON_ROWS);
    return Array.from({ length: count }, (_, index) => index);
  });

  constructor() {
    let isInitialSearchEffect = true;
    effect(() => {
      this.search();
      if (isInitialSearchEffect) {
        isInitialSearchEffect = false;
        return;
      }
      if (untracked(() => this.page()) !== 1) {
        this.page.set(1);
      }
    });
  }

  protected rowClass(row: Row<MnvDataTableFeatures, TData>): string {
    const selected = row.getIsSelected();
    return cn(
      'transition-colors',
      selected ? 'bg-primary-soft/50' : this.striped() ? 'even:bg-surface-muted/50' : '',
      this.hoverable() ? 'hover:bg-surface-hover' : '',
    );
  }

  protected headerCellClass(header: Header<MnvDataTableFeatures, TData, unknown>): string {
    return cn(HEADER_CELL_BASE_CLASSES, header.column.columnDef.meta?.headerClass);
  }

  protected dataCellClass(cell: Cell<MnvDataTableFeatures, TData, unknown>): string {
    return cn(DATA_CELL_BASE_CLASSES, cell.column.columnDef.meta?.cellClass);
  }

  protected getAriaSort(direction: false | SortDirection): 'ascending' | 'descending' | 'none' {
    if (direction === 'asc') {
      return 'ascending';
    }
    if (direction === 'desc') {
      return 'descending';
    }
    return 'none';
  }

  protected getSortIconName(direction: false | SortDirection): string {
    if (direction === 'asc') {
      return 'caret-up';
    }
    if (direction === 'desc') {
      return 'caret-down';
    }
    return 'caret-up-down';
  }

  protected onSortHeaderClick(
    header: Header<MnvDataTableFeatures, TData, unknown>,
    event: MouseEvent,
  ): void {
    header.column.getToggleSortingHandler()?.(event);
  }

  protected onSearchValueChange(value: string): void {
    this.search.set(value);
    if (this.page() !== 1) {
      this.page.set(1);
    }
  }

  protected toggleAllPageRowsSelected(checked: boolean): void {
    this.table.toggleAllPageRowsSelected(checked);
  }

  protected toggleRowSelected(row: Row<MnvDataTableFeatures, TData>, checked: boolean): void {
    row.toggleSelected(checked);
  }

  private emitSelectedRows(selection: MnvDataTableRowSelectionState): void {
    const selected = this.table
      .getCoreRowModel()
      .flatRows.filter((row) => Boolean(selection[row.id]))
      .map((row) => row.original);
    this.selectedRowsChange.emit(selected);
  }
}
