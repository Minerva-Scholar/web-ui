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
  sortFn_basic,
  sortFn_datetime,
  SortingState,
  tableFeatures,
} from '@tanstack/angular-table';
import {
  sortByAlphanumeric,
  sortByAlphanumericCaseSensitive,
  sortByText,
  sortByTextCaseSensitive,
} from './data-table-sort';

export interface MnvDataTableColumnMeta {
  readonly headerClass?: string;
  readonly cellClass?: string;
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
    alphanumeric: sortByAlphanumeric,
    alphanumericCaseSensitive: sortByAlphanumericCaseSensitive,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortByText,
    textCaseSensitive: sortByTextCaseSensitive,
  },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
  columnMeta: {} as MnvDataTableColumnMeta,
});

export type MnvDataTableFeatures = typeof MNV_DATA_TABLE_FEATURES;

export type MnvDataTableColumnDef<TData extends RowData, TValue extends CellData = any> = ColumnDef<
  MnvDataTableFeatures,
  TData,
  TValue
>;

export type MnvDataTableSortingState = SortingState;

export type MnvDataTableRowSelectionState = RowSelectionState;

export function createMnvColumnHelper<TData extends RowData>(): ColumnHelper<
  MnvDataTableFeatures,
  TData
> {
  return createColumnHelper<MnvDataTableFeatures, TData>();
}
