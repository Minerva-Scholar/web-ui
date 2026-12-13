import {
  CellData,
  ColumnDef,
  ColumnHelper,
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  RowData,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  RowSelectionState,
  sortFn_alphanumeric,
  sortFn_alphanumericCaseSensitive,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  sortFn_textCaseSensitive,
  SortingState,
  tableFeatures,
} from '@tanstack/angular-table';

export interface MnvDataTableColumnMeta {
  readonly headerClass?: string;
  readonly cellClass?: string;
}

export interface MnvDataTableEmptyState {
  readonly title?: string;
  readonly description?: string;
  readonly icon?: string;
}

export interface MnvDataTableErrorState {
  readonly title?: string;
  readonly description?: string;
  readonly icon?: string;
  readonly retryable?: boolean;
  readonly retryLabel?: string;
}

export const MNV_DATA_TABLE_FEATURES = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
  },
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    alphanumericCaseSensitive: sortFn_alphanumericCaseSensitive,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
    textCaseSensitive: sortFn_textCaseSensitive,
  },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
  columnMeta: {} as MnvDataTableColumnMeta,
});

export type MnvDataTableFeatures = typeof MNV_DATA_TABLE_FEATURES;

export type MnvDataTableColumnDef<
  TData extends RowData,
  TValue extends CellData = any,
> = ColumnDef<MnvDataTableFeatures, TData, TValue>;

export type MnvDataTableSortingState = SortingState;

export type MnvDataTableRowSelectionState = RowSelectionState;

export function createMnvColumnHelper<TData extends RowData>(): ColumnHelper<
  MnvDataTableFeatures,
  TData
> {
  return createColumnHelper<MnvDataTableFeatures, TData>();
}
