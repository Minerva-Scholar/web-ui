import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  numberAttribute,
  output,
  untracked,
} from '@angular/core';
import {
  FlexRender,
  Header,
  injectTable,
  PaginationState,
  Row,
  RowData,
  SortDirection,
} from '@tanstack/angular-table';
import { cn } from '../../utils/cn';
import { MnvCheckboxComponent } from '../checkbox/checkbox.component';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvInputDirective } from '../input/input.directive';
import { MnvPaginationComponent } from '../pagination/pagination.component';
import {
  MNV_DATA_TABLE_FEATURES,
  MnvDataTableColumnDef,
  MnvDataTableFeatures,
  MnvDataTableRowSelectionState,
  MnvDataTableSortingState,
} from './data-table.types';

const DEFAULT_PAGE_SIZE_OPTIONS: readonly number[] = [10, 25, 50, 100];
const MAX_SKELETON_ROWS = 5;

const HOST_BASE_CLASSES = 'flex flex-col gap-default w-full';
const TOOLBAR_BASE_CLASSES =
  'flex flex-col gap-tight sm:flex-row sm:items-center sm:justify-between';
const TOOLBAR_ACTIONS_ONLY_CLASSES =
  'flex flex-col gap-tight sm:flex-row sm:items-center sm:justify-end [&:has(>div:empty)]:hidden';
const TABLE_CONTAINER_CLASSES =
  'w-full overflow-x-auto scrollbar-subtle rounded-default border border-default bg-surface';
const THEAD_BASE_CLASSES =
  'bg-surface-muted border-b border-default text-left text-xs font-medium text-muted';
const TBODY_BASE_CLASSES = 'divide-y divide-default text-sm text-foreground';
const SORT_BUTTON_BASE_CLASSES =
  'inline-flex items-center gap-1.5 font-medium text-muted hover:text-foreground transition-colors cursor-pointer rounded-default focus-visible:focus-ring';

@Component({
  selector: 'mnv-data-table',
  imports: [
    FlexRender,
    MnvCheckboxComponent,
    MnvPaginationComponent,
    MnvIconComponent,
    MnvInputDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `
    <div [class]="toolbarClass()">
      @if (showToolbarContent()) {
        <div class="flex flex-col gap-tight sm:flex-row sm:items-center sm:gap-default min-w-0">
          @if (searchable()) {
            <div class="relative w-full sm:w-72">
              <mnv-icon
                name="magnifying-glass"
                size="md"
                class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                mnvInput
                type="search"
                size="md"
                class="pl-9"
                [value]="search()"
                [placeholder]="searchPlaceholder()"
                [attr.aria-label]="searchPlaceholder()"
                (input)="onSearchInput($event)"
              />
            </div>
          }

          @if (selectable() && selectedCount() > 0) {
            <span
              class="text-sm font-medium text-primary-soft-fg bg-primary-soft px-2.5 py-1 rounded-default whitespace-nowrap self-start sm:self-auto"
              aria-live="polite"
            >
              {{ selectionSummaryText() }}
            </span>
          }
        </div>
      }

      <div class="flex flex-wrap items-center gap-tight empty:hidden sm:ml-auto">
        <ng-content select="[mnvDataTableActions]" />
      </div>
    </div>

    <div [class]="containerClass">
      <table
        class="w-full border-collapse text-left"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-busy]="loading() ? 'true' : null"
      >
        <thead [class]="theadClass()">
          @for (headerGroup of table.getHeaderGroups(); track headerGroup.id) {
            <tr>
              @if (selectable() && $first) {
                <th
                  scope="col"
                  [attr.rowspan]="table.getHeaderGroups().length"
                  class="w-10 px-3 py-2.5 align-middle"
                >
                  <mnv-checkbox
                    size="sm"
                    [checked]="isAllPageRowsSelected()"
                    [indeterminate]="isSomePageRowsSelected()"
                    [disabled]="loading() || rows().length === 0"
                    aria-label="Selecionar todas as linhas"
                    (checkedChange)="toggleAllPageRowsSelected($event)"
                  />
                </th>
              }

              @for (header of headerGroup.headers; track header.id) {
                <th
                  scope="col"
                  [attr.colspan]="header.colSpan > 1 ? header.colSpan : null"
                  [attr.aria-sort]="
                    header.column.getCanSort() ? getAriaSort(header.column.getIsSorted()) : null
                  "
                  class="px-3 py-2.5 font-medium whitespace-nowrap"
                >
                  @if (!header.isPlaceholder) {
                    @if (header.column.getCanSort()) {
                      <button
                        type="button"
                        [class]="sortButtonClass"
                        (click)="onSortHeaderClick(header, $event)"
                      >
                        <ng-container *flexRenderHeader="header; let content">
                          {{ content }}
                        </ng-container>
                        <mnv-icon
                          [name]="getSortIconName(header.column.getIsSorted())"
                          size="sm"
                          [class]="header.column.getIsSorted() ? 'text-foreground' : 'text-muted'"
                        />
                      </button>
                    } @else {
                      <ng-container *flexRenderHeader="header; let content">
                        {{ content }}
                      </ng-container>
                    }
                  }
                </th>
              }
            </tr>
          }
        </thead>

        <tbody [class]="tbodyClass">
          @if (loading()) {
            @for (rowIndex of skeletonRowIndices(); track rowIndex) {
              <tr>
                @if (selectable()) {
                  <td class="w-10 px-3 py-2.5">
                    <div
                      class="h-4 w-4 animate-pulse rounded-default bg-surface-muted"
                      aria-hidden="true"
                    ></div>
                  </td>
                }

                @for (col of visibleLeafColumns(); track col.id) {
                  <td class="px-3 py-3">
                    <div
                      class="animate-pulse rounded-default bg-surface-muted h-4 w-full"
                      aria-hidden="true"
                    ></div>
                  </td>
                }
              </tr>
            }
          } @else if (rows().length === 0) {
            <tr>
              <td [attr.colspan]="totalColumnCount()" class="px-4 py-10 text-center">
                <div class="flex flex-col items-center justify-center gap-tight">
                  <div
                    class="flex items-center justify-center rounded-default bg-surface-muted p-2.5 text-muted"
                  >
                    <mnv-icon [name]="emptyIcon()" size="xl" />
                  </div>
                  <p class="text-sm font-medium text-foreground">{{ emptyTitle() }}</p>
                  @if (emptyDescription()) {
                    <p class="text-sm text-muted max-w-md">{{ emptyDescription() }}</p>
                  }
                </div>
              </td>
            </tr>
          } @else {
            @for (row of rows(); track row.id) {
              <tr
                [class]="rowClass(row)"
                [attr.data-selected]="row.getIsSelected() ? '' : null"
              >
                @if (selectable()) {
                  <td class="w-10 px-3 py-2.5 align-middle">
                    <mnv-checkbox
                      size="sm"
                      [checked]="row.getIsSelected()"
                      [disabled]="!row.getCanSelect()"
                      aria-label="Selecionar linha"
                      (checkedChange)="toggleRowSelected(row, $event)"
                    />
                  </td>
                }

                @for (cell of row.getAllCells(); track cell.id) {
                  <td class="px-3 py-2.5 align-middle">
                    <ng-container *flexRenderCell="cell; let content">
                      {{ content }}
                    </ng-container>
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>

    @if (paginated()) {
      <mnv-pagination
        [(page)]="page"
        [(pageSize)]="pageSize"
        [totalItems]="resolvedTotalItems()"
        [pageSizeOptions]="pageSizeOptions()"
        [disabled]="loading()"
      />
    }
  `,
})
export class MnvDataTableComponent<TData extends RowData> {
  readonly data = input.required<readonly TData[]>();
  readonly columns = input.required<readonly MnvDataTableColumnDef<TData>[]>();
  readonly getRowId = input<((row: TData, index: number) => string) | undefined>(undefined);

  readonly searchable = input(false, { transform: booleanAttribute });
  readonly search = model<string>('');
  readonly searchPlaceholder = input<string>('Buscar...');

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
  readonly emptyTitle = input<string>('Nenhum registro encontrado');
  readonly emptyDescription = input<string>('');
  readonly emptyIcon = input<string>('table');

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

  protected readonly showToolbarContent = computed(
    () => this.searchable() || (this.selectable() && this.selectedCount() > 0),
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

  protected onSearchInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement | null;
    const value = inputEl?.value ?? '';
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
