import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MnvEmptyState, MnvErrorState } from '../content-state/content-state.types';
import { MnvDataTableComponent } from './data-table.component';
import {
  createMnvColumnHelper,
  MnvDataTableColumnDef,
  MnvDataTableRowSelectionState,
  MnvDataTableSortingState,
} from './data-table.types';

interface CourseRecord {
  id: string;
  code: string;
  name: string;
  credits: number;
}

const SAMPLE_COURSES: readonly CourseRecord[] = [
  { id: 'c1', code: 'MAT101', name: 'Cálculo I', credits: 6 },
  { id: 'c2', code: 'INF202', name: 'Algoritmos e Estruturas', credits: 4 },
  { id: 'c3', code: 'FIS103', name: 'Física Geral', credits: 5 },
  { id: 'c4', code: 'LET110', name: 'Redação Científica', credits: 2 },
  { id: 'c5', code: 'EST301', name: 'Probabilidade e Estatística', credits: 4 },
  { id: 'c6', code: 'BIO105', name: 'Biologia Celular', credits: 3 },
];

const SERVER_PAGE_COURSES: readonly CourseRecord[] = [
  { id: 's2', code: 'ZZZ999', name: 'Tópicos Avançados', credits: 2 },
  { id: 's1', code: 'AAA100', name: 'Introdução Acadêmica', credits: 8 },
];

const COLUMN_HELPER = createMnvColumnHelper<CourseRecord>();

const COURSE_COLUMNS: readonly MnvDataTableColumnDef<CourseRecord>[] = COLUMN_HELPER.columns([
  COLUMN_HELPER.accessor('code', { header: 'Código' }),
  COLUMN_HELPER.accessor('name', { header: 'Disciplina' }),
  COLUMN_HELPER.accessor('credits', { header: 'Créditos' }),
]);

const COLUMNS_WITHOUT_CREDITS_SEARCH: readonly MnvDataTableColumnDef<CourseRecord>[] =
  COLUMN_HELPER.columns([
    COLUMN_HELPER.accessor('code', { header: 'Código' }),
    COLUMN_HELPER.accessor('name', { header: 'Disciplina' }),
    COLUMN_HELPER.accessor('credits', { header: 'Créditos', enableGlobalFilter: false }),
  ]);

const CUSTOM_ARIA_LABEL = 'Lista de disciplinas';
const SEARCH_PLACEHOLDER = 'Buscar disciplina...';
const SERVER_SEARCH_TERM = 'Física';
const PARTIAL_SEARCH_TERM = 'Fís';
const EQUIVALENT_SEARCH_TERMS = ['fisica', 'FÍSICA', '  fisica   geral '];
const CREDITS_ONLY_SEARCH_TERM = '6';
const DEFAULT_SEARCH_DEBOUNCE_MS = 300;
const NO_SEARCH_DEBOUNCE_MS = 0;
const CUSTOM_EMPTY_TITLE = 'Nenhuma disciplina encontrada';
const CUSTOM_EMPTY_DESCRIPTION = 'Tente ajustar os termos de pesquisa.';
const CUSTOM_EMPTY_ICON = 'books';
const CUSTOM_EMPTY_STATE: MnvEmptyState = {
  title: CUSTOM_EMPTY_TITLE,
  description: CUSTOM_EMPTY_DESCRIPTION,
  icon: CUSTOM_EMPTY_ICON,
};
const DEFAULT_EMPTY_TITLE = 'Nenhum registro encontrado';
const DEFAULT_EMPTY_ICON = 'table';
const DEFAULT_ERROR_TITLE = 'Não foi possível carregar os dados';
const DEFAULT_ERROR_ICON = 'warning-circle';
const DEFAULT_RETRY_LABEL = 'Tentar novamente';
const CUSTOM_ERROR_TITLE = 'Não foi possível carregar as disciplinas';
const CUSTOM_ERROR_DESCRIPTION = 'Verifique sua conexão e tente de novo.';
const CUSTOM_RETRY_LABEL = 'Recarregar disciplinas';
const RETRY_ICON = 'arrow-clockwise';
const TOOLBAR_ACTION_TEXT = 'Nova disciplina';
const DEFAULT_PAGE_SIZE = 10;
const LARGE_PAGE_SIZE = 20;
const MAX_UNPAGINATED_SKELETON_ROWS = 5;
const PAGINATED_PAGE_SIZE = 2;
const SERVER_TOTAL_ITEMS = 25;
const PAGE_BEYOND_TOTAL = 3;
const SHRUNK_TOTAL_ITEMS = 4;
const LAST_PAGE_OF_SHRUNK_TOTAL = 2;
const META_HEADER_CLASS = 'text-right w-32';
const META_CELL_CLASS = 'font-mono text-right';

@Component({
  imports: [MnvDataTableComponent],
  template: `
    <mnv-data-table
      [data]="data()"
      [columns]="columns()"
      [getRowId]="getRowId"
      [searchable]="searchable()"
      [(search)]="search"
      [searchPlaceholder]="searchPlaceholder()"
      [manualFiltering]="manualFiltering()"
      [(sorting)]="sorting"
      [manualSorting]="manualSorting()"
      [selectable]="selectable()"
      [(rowSelection)]="rowSelection"
      (selectedRowsChange)="onSelectedRowsChange($event)"
      [paginated]="paginated()"
      [(page)]="page"
      [(pageSize)]="pageSize"
      [totalItems]="totalItems()"
      [manualPagination]="manualPagination()"
      [loading]="loading()"
      [reloading]="reloading()"
      [empty]="empty()"
      [error]="error()"
      (retry)="onRetry()"
      [stickyHeader]="stickyHeader()"
      [striped]="striped()"
      [hoverable]="hoverable()"
      [ariaLabel]="ariaLabel()"
    >
      @if (showActions()) {
        <button mnvDataTableActions type="button">{{ actionLabel }}</button>
      }
    </mnv-data-table>
  `,
})
class DataTableHostComponent {
  readonly actionLabel = TOOLBAR_ACTION_TEXT;
  readonly getRowId = (row: CourseRecord) => row.id;

  readonly data = signal<readonly CourseRecord[]>(SAMPLE_COURSES);
  readonly columns = signal<readonly MnvDataTableColumnDef<CourseRecord>[]>(COURSE_COLUMNS);
  readonly searchable = signal(false);
  readonly search = signal('');
  readonly searchPlaceholder = signal(SEARCH_PLACEHOLDER);
  readonly manualFiltering = signal(false);
  readonly sorting = signal<MnvDataTableSortingState>([]);
  readonly manualSorting = signal(false);
  readonly selectable = signal(false);
  readonly rowSelection = signal<MnvDataTableRowSelectionState>({});
  readonly paginated = signal(true);
  readonly page = signal(1);
  readonly pageSize = signal(DEFAULT_PAGE_SIZE);
  readonly totalItems = signal<number | undefined>(undefined);
  readonly manualPagination = signal(false);
  readonly loading = signal(false);
  readonly reloading = signal(false);
  readonly empty = signal<MnvEmptyState>(CUSTOM_EMPTY_STATE);
  readonly error = signal<MnvErrorState | null>(null);
  readonly stickyHeader = signal(false);
  readonly striped = signal(false);
  readonly hoverable = signal(true);
  readonly ariaLabel = signal(CUSTOM_ARIA_LABEL);
  readonly showActions = signal(false);

  readonly emittedSelectedRows: CourseRecord[][] = [];
  retryCount = 0;

  onSelectedRowsChange(rows: CourseRecord[]): void {
    this.emittedSelectedRows.push(rows);
  }

  onRetry(): void {
    this.retryCount++;
  }
}

interface SubjectRecord {
  id: string;
  name: string | null | undefined;
  startsAt?: Date;
}

const SUBJECT_COLUMN_HELPER = createMnvColumnHelper<SubjectRecord>();
const NAME_COLUMN_ID = 'name';
const STARTS_AT_COLUMN_ID = 'startsAt';
const SUBJECT_COLUMNS: readonly MnvDataTableColumnDef<SubjectRecord>[] =
  SUBJECT_COLUMN_HELPER.columns([
    SUBJECT_COLUMN_HELPER.accessor(NAME_COLUMN_ID, { header: 'Disciplina' }),
    SUBJECT_COLUMN_HELPER.accessor(STARTS_AT_COLUMN_ID, { header: 'Início', cell: '' }),
  ]);
const SORT_BY_NAME: MnvDataTableSortingState = [{ id: NAME_COLUMN_ID, desc: false }];
const SORT_BY_NAME_DESC: MnvDataTableSortingState = [{ id: NAME_COLUMN_ID, desc: true }];
const SORT_BY_START_THEN_NAME: MnvDataTableSortingState = [
  { id: STARTS_AT_COLUMN_ID, desc: false },
  { id: NAME_COLUMN_ID, desc: false },
];
const UNSORTED_ACCENTED_NAMES = ['Zoologia', 'Álgebra', 'Ética', 'Biologia'];
const SORTED_ACCENTED_NAMES = ['Álgebra', 'Biologia', 'Ética', 'Zoologia'];
const TEXT_SORT_FNS = [
  'text',
  'textCaseSensitive',
  'alphanumeric',
  'alphanumericCaseSensitive',
] as const;
const CASE_SENSITIVE_SORT_FNS = ['textCaseSensitive', 'alphanumericCaseSensitive'] as const;
const CASE_INSENSITIVE_SORT_FNS = ['text', 'alphanumeric'] as const;
const MIXED_CASE_NAMES = ['Ética', 'álgebra', 'Álgebra'];
const LEADING_EMPTY_NAMES_COUNT = 10;
const EARLIER_DATE = new Date('2026-02-01T00:00:00Z');
const LATER_DATE = new Date('2026-08-01T00:00:00Z');

function toSubjects(names: readonly (string | null | undefined)[]): SubjectRecord[] {
  return names.map((name, index) => ({ id: `subject-${index}`, name }));
}

function createNameColumns(
  sortFn: (typeof TEXT_SORT_FNS)[number],
): readonly MnvDataTableColumnDef<SubjectRecord>[] {
  return SUBJECT_COLUMN_HELPER.columns([
    SUBJECT_COLUMN_HELPER.accessor(NAME_COLUMN_ID, { header: 'Disciplina', sortFn }),
  ]);
}

@Component({
  imports: [MnvDataTableComponent],
  template: `
    <mnv-data-table
      [data]="data()"
      [columns]="columns()"
      [sorting]="sorting()"
      [paginated]="false"
    />
  `,
})
class SubjectTableHostComponent {
  readonly data = signal<readonly SubjectRecord[]>([]);
  readonly columns = signal(SUBJECT_COLUMNS);
  readonly sorting = signal(SORT_BY_NAME);
}

function renderSubjectNames(setup: (host: SubjectTableHostComponent) => void): string[] {
  const fixture = TestBed.createComponent(SubjectTableHostComponent);
  setup(fixture.componentInstance);
  fixture.detectChanges();
  return getBodyRows(fixture.nativeElement).map((row) => getRowTextCells(row)[0]);
}
function getErrorAlert(hostEl: HTMLElement): HTMLElement | null {
  return hostEl.querySelector('tbody [role="alert"]');
}

function getSearchInput(hostEl: HTMLElement): HTMLInputElement | null {
  return hostEl.querySelector('mnv-search-input input');
}

function getIconName(container: Element): string {
  return container.querySelector('mnv-icon i')?.className ?? '';
}

function getHeaderCells(hostEl: HTMLElement): HTMLTableCellElement[] {
  return Array.from(hostEl.querySelectorAll('thead th'));
}

function getBodyRows(hostEl: HTMLElement): HTMLTableRowElement[] {
  return Array.from(hostEl.querySelectorAll('tbody tr'));
}

function getSortButton(hostEl: HTMLElement, headerText: string): HTMLButtonElement {
  const buttons = Array.from(hostEl.querySelectorAll('thead th button')) as HTMLButtonElement[];
  const found = buttons.find((button) => button.textContent?.includes(headerText));
  if (!found) {
    throw new Error(`Sort button not found for header "${headerText}"`);
  }
  return found;
}

function getRowTextCells(row: HTMLTableRowElement, hasCheckboxColumn = false): string[] {
  const cells = Array.from(row.querySelectorAll('td'));
  const dataCells = hasCheckboxColumn ? cells.slice(1) : cells;
  return dataCells.map((cell) => cell.textContent?.trim() ?? '');
}

describe('MnvDataTableComponent', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders headers, rows and optional toolbar actions slot', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.showActions.set(true);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const tableEl = tableHost.querySelector('table') as HTMLTableElement;
    const headers = getHeaderCells(tableHost).map((th) => th.textContent?.trim());
    const rows = getBodyRows(tableHost);

    expect(tableEl.getAttribute('aria-label')).toBe(CUSTOM_ARIA_LABEL);
    expect(headers).toEqual(['Código', 'Disciplina', 'Créditos']);
    expect(rows.length).toBe(SAMPLE_COURSES.length);
    expect(getRowTextCells(rows[0])).toEqual(['MAT101', 'Cálculo I', '6']);
    expect(tableHost.textContent).toContain(TOOLBAR_ACTION_TEXT);
  });

  it('cycles sorting through ascending, descending and none on header click and updates [(sorting)]', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const creditsButton = getSortButton(tableHost, 'Créditos');
    const creditsHeader = creditsButton.closest('th') as HTMLTableCellElement;

    expect(creditsHeader.getAttribute('aria-sort')).toBe('none');
    expect(creditsButton.querySelector('mnv-icon i')?.className).toContain('ph-caret-up-down');

    creditsButton.click();
    fixture.detectChanges();

    expect(creditsHeader.getAttribute('aria-sort')).toBe('ascending');
    expect(creditsButton.querySelector('mnv-icon i')?.className).toContain('ph-caret-up');
    expect(fixture.componentInstance.sorting()).toEqual([{ id: 'credits', desc: false }]);
    expect(getRowTextCells(getBodyRows(tableHost)[0])).toEqual([
      'LET110',
      'Redação Científica',
      '2',
    ]);

    creditsButton.click();
    fixture.detectChanges();

    expect(creditsHeader.getAttribute('aria-sort')).toBe('descending');
    expect(creditsButton.querySelector('mnv-icon i')?.className).toContain('ph-caret-down');
    expect(fixture.componentInstance.sorting()).toEqual([{ id: 'credits', desc: true }]);
    expect(getRowTextCells(getBodyRows(tableHost)[0])).toEqual(['MAT101', 'Cálculo I', '6']);

    creditsButton.click();
    fixture.detectChanges();

    expect(creditsHeader.getAttribute('aria-sort')).toBe('none');
    expect(creditsButton.querySelector('mnv-icon i')?.className).toContain('ph-caret-up-down');
    expect(fixture.componentInstance.sorting()).toEqual([]);
    expect(getRowTextCells(getBodyRows(tableHost)[0])).toEqual(['MAT101', 'Cálculo I', '6']);
  });

  it('filters rows and resets pagination to page 1 only after the default search debounce', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.componentInstance.page.set(2);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const searchComponent = tableHost.querySelector('mnv-search-input') as HTMLElement;
    const searchInput = searchComponent.querySelector(
      `input[placeholder="${SEARCH_PLACEHOLDER}"]`,
    ) as HTMLInputElement;

    expect(searchComponent).not.toBeNull();
    expect(searchComponent.className).toContain('sm:w-72');
    expect(searchInput).not.toBeNull();
    expect(searchInput.getAttribute('aria-label')).toBe(SEARCH_PLACEHOLDER);
    expect(searchInput.className).toContain('h-control-md');
    expect(fixture.componentInstance.page()).toBe(2);

    searchInput.value = SERVER_SEARCH_TERM;
    searchInput.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(DEFAULT_SEARCH_DEBOUNCE_MS - 1);
    fixture.detectChanges();

    expect(fixture.componentInstance.search()).toBe('');
    expect(fixture.componentInstance.page()).toBe(2);
    expect(getBodyRows(tableHost).length).toBe(PAGINATED_PAGE_SIZE);

    vi.advanceTimersByTime(1);
    fixture.detectChanges();

    const rows = getBodyRows(tableHost);
    expect(fixture.componentInstance.search()).toBe(SERVER_SEARCH_TERM);
    expect(fixture.componentInstance.page()).toBe(1);
    expect(rows.length).toBe(1);
    expect(getRowTextCells(rows[0])).toEqual(['FIS103', 'Física Geral', '5']);

    const clearButton = searchComponent.querySelector(
      'button[aria-label="Limpar busca"]',
    ) as HTMLButtonElement;
    expect(clearButton).not.toBeNull();
    clearButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.search()).toBe('');
    expect(getBodyRows(tableHost).length).toBe(PAGINATED_PAGE_SIZE);
  });

  it('updates the search only once the term settles, ignoring the intermediate keystrokes', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.componentInstance.manualFiltering.set(true);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const searchInput = getSearchInput(tableHost) as HTMLInputElement;
    const searchUpdates: string[] = [];
    const table = fixture.debugElement.query(By.directive(MnvDataTableComponent))
      .componentInstance as MnvDataTableComponent<CourseRecord>;
    const subscription = table.search.subscribe((term) => searchUpdates.push(term));

    searchInput.value = PARTIAL_SEARCH_TERM;
    searchInput.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(DEFAULT_SEARCH_DEBOUNCE_MS - 1);
    searchInput.value = SERVER_SEARCH_TERM;
    searchInput.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(DEFAULT_SEARCH_DEBOUNCE_MS);
    fixture.detectChanges();

    expect(searchUpdates).toEqual([SERVER_SEARCH_TERM]);
    expect(fixture.componentInstance.search()).toBe(SERVER_SEARCH_TERM);
    expect(getBodyRows(tableHost).length).toBe(SAMPLE_COURSES.length);
    subscription.unsubscribe();
  });

  it('applies the search on each keystroke when searchDebounceMs is zero', () => {
    const fixture = TestBed.createComponent(MnvDataTableComponent);
    fixture.componentRef.setInput('data', SAMPLE_COURSES);
    fixture.componentRef.setInput('columns', COURSE_COLUMNS);
    fixture.componentRef.setInput('searchable', true);
    fixture.componentRef.setInput('searchDebounceMs', NO_SEARCH_DEBOUNCE_MS);
    fixture.detectChanges();

    const searchInput = getSearchInput(fixture.nativeElement) as HTMLInputElement;
    searchInput.value = SERVER_SEARCH_TERM;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.search()).toBe(SERVER_SEARCH_TERM);
    expect(getBodyRows(fixture.nativeElement).length).toBe(1);
  });

  it.each(EQUIVALENT_SEARCH_TERMS)(
    'ignores accents, case and extra whitespace when searching for "%s"',
    (term) => {
      const fixture = TestBed.createComponent(DataTableHostComponent);
      fixture.componentInstance.search.set(term);
      fixture.detectChanges();

      const rows = getBodyRows(fixture.nativeElement);
      expect(rows.length).toBe(1);
      expect(getRowTextCells(rows[0])).toEqual(['FIS103', 'Física Geral', '5']);
    },
  );

  it('searches numeric columns by default', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.search.set(CREDITS_ONLY_SEARCH_TERM);
    fixture.detectChanges();

    const rows = getBodyRows(fixture.nativeElement);
    expect(rows.length).toBe(1);
    expect(getRowTextCells(rows[0])).toEqual(['MAT101', 'Cálculo I', '6']);
  });

  it('leaves a column out of the search when it disables enableGlobalFilter', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.columns.set(COLUMNS_WITHOUT_CREDITS_SEARCH);
    fixture.componentInstance.search.set(CREDITS_ONLY_SEARCH_TERM);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain(CUSTOM_EMPTY_TITLE);
  });

  it('supports row selection, select-all, indeterminate header checkbox, counter and selectedRowsChange', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.selectable.set(true);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const headerCheckbox = tableHost.querySelector(
      'thead mnv-checkbox[aria-label="Selecionar todas as linhas"]',
    ) as HTMLElement;
    const rowCheckboxes = Array.from(
      tableHost.querySelectorAll('tbody mnv-checkbox[aria-label="Selecionar linha"]'),
    ) as HTMLElement[];

    expect(headerCheckbox).not.toBeNull();
    expect(rowCheckboxes.length).toBe(PAGINATED_PAGE_SIZE);
    expect(headerCheckbox.getAttribute('aria-checked')).toBe('false');

    rowCheckboxes[0].click();
    fixture.detectChanges();

    expect(headerCheckbox.getAttribute('aria-checked')).toBe('mixed');
    expect(tableHost.textContent).toContain('1 selecionado');
    expect(fixture.componentInstance.rowSelection()).toEqual({ c1: true });
    expect(fixture.componentInstance.emittedSelectedRows.at(-1)).toEqual([SAMPLE_COURSES[0]]);
    expect(getBodyRows(tableHost)[0].hasAttribute('data-selected')).toBe(true);

    headerCheckbox.click();
    fixture.detectChanges();

    expect(headerCheckbox.getAttribute('aria-checked')).toBe('true');
    expect(tableHost.textContent).toContain('2 selecionados');
    expect(fixture.componentInstance.rowSelection()).toEqual({ c1: true, c2: true });
    expect(fixture.componentInstance.emittedSelectedRows.at(-1)).toEqual([
      SAMPLE_COURSES[0],
      SAMPLE_COURSES[1],
    ]);

    headerCheckbox.click();
    fixture.detectChanges();

    expect(headerCheckbox.getAttribute('aria-checked')).toBe('false');
    expect(fixture.componentInstance.rowSelection()).toEqual({});
    expect(fixture.componentInstance.emittedSelectedRows.at(-1)).toEqual([]);
  });

  it('slices rows per pageSize and navigates through mnv-pagination', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const paginationEl = tableHost.querySelector('mnv-pagination') as HTMLElement;

    expect(paginationEl).not.toBeNull();
    expect(getBodyRows(tableHost).length).toBe(PAGINATED_PAGE_SIZE);
    expect(getRowTextCells(getBodyRows(tableHost)[0])).toEqual(['MAT101', 'Cálculo I', '6']);
    expect(paginationEl.textContent).toContain('Mostrando 1–2 de 6');

    const page2Button = paginationEl.querySelector(
      'button[aria-label="Página 2"]',
    ) as HTMLButtonElement;
    page2Button.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.page()).toBe(2);
    expect(getBodyRows(tableHost).length).toBe(PAGINATED_PAGE_SIZE);
    expect(getRowTextCells(getBodyRows(tableHost)[0])).toEqual(['FIS103', 'Física Geral', '5']);
    expect(paginationEl.textContent).toContain('Mostrando 3–4 de 6');
  });

  it('preserves incoming order and uses totalItems in manual server-side mode', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.data.set(SERVER_PAGE_COURSES);
    fixture.componentInstance.manualSorting.set(true);
    fixture.componentInstance.manualPagination.set(true);
    fixture.componentInstance.totalItems.set(SERVER_TOTAL_ITEMS);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const codeButton = getSortButton(tableHost, 'Código');

    codeButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.sorting()).toEqual([{ id: 'code', desc: false }]);
    expect(getRowTextCells(getBodyRows(tableHost)[0])).toEqual([
      'ZZZ999',
      'Tópicos Avançados',
      '2',
    ]);
    expect(tableHost.querySelector('mnv-pagination')?.textContent).toContain(
      `Mostrando 1–2 de ${SERVER_TOTAL_ITEMS}`,
    );
  });

  it('disables sorting when only the pagination is manual, since it would sort a single page', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.data.set(SERVER_PAGE_COURSES);
    fixture.componentInstance.manualPagination.set(true);
    fixture.componentInstance.totalItems.set(SERVER_TOTAL_ITEMS);
    fixture.componentInstance.sorting.set([{ id: 'code', desc: false }]);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;

    expect(tableHost.querySelector('thead button')).toBeNull();
    expect(tableHost.querySelector('thead [aria-sort]')).toBeNull();
    expect(getRowTextCells(getBodyRows(tableHost)[0])).toEqual([
      'ZZZ999',
      'Tópicos Avançados',
      '2',
    ]);
  });

  it('moves to the last valid page when the local data shrinks', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.componentInstance.page.set(PAGE_BEYOND_TOTAL);
    fixture.detectChanges();

    expect(fixture.componentInstance.page()).toBe(PAGE_BEYOND_TOTAL);

    fixture.componentInstance.data.set(SAMPLE_COURSES.slice(0, SHRUNK_TOTAL_ITEMS));
    fixture.detectChanges();

    expect(fixture.componentInstance.page()).toBe(LAST_PAGE_OF_SHRUNK_TOTAL);
    expect(getBodyRows(fixture.nativeElement).length).toBe(PAGINATED_PAGE_SIZE);
  });

  it('moves to the last valid page of the server only after the response settles', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.manualPagination.set(true);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.componentInstance.page.set(PAGE_BEYOND_TOTAL);
    fixture.componentInstance.data.set([]);
    fixture.componentInstance.totalItems.set(SHRUNK_TOTAL_ITEMS);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    expect(fixture.componentInstance.page()).toBe(PAGE_BEYOND_TOTAL);

    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();

    expect(fixture.componentInstance.page()).toBe(LAST_PAGE_OF_SHRUNK_TOTAL);
  });

  it.each([
    { situation: 'the load failed', error: {}, totalItems: SHRUNK_TOTAL_ITEMS, paginated: true },
    { situation: 'the total is unknown', error: null, totalItems: undefined, paginated: true },
    { situation: 'the total is zero', error: null, totalItems: 0, paginated: true },
    {
      situation: 'the pagination is off',
      error: null,
      totalItems: SHRUNK_TOTAL_ITEMS,
      paginated: false,
    },
  ])('keeps the current page when $situation', ({ error, totalItems, paginated }) => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.manualPagination.set(true);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.componentInstance.page.set(PAGE_BEYOND_TOTAL);
    fixture.componentInstance.data.set(SERVER_PAGE_COURSES);
    fixture.componentInstance.error.set(error);
    fixture.componentInstance.totalItems.set(totalItems);
    fixture.componentInstance.paginated.set(paginated);
    fixture.detectChanges();

    expect(fixture.componentInstance.page()).toBe(PAGE_BEYOND_TOTAL);
  });

  it.each([
    { situation: 'as many as the page size', paginated: true, expected: LARGE_PAGE_SIZE },
    {
      situation: 'a few when the pagination is off',
      paginated: false,
      expected: MAX_UNPAGINATED_SKELETON_ROWS,
    },
  ])('renders skeleton rows: $situation', ({ paginated, expected }) => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.pageSize.set(LARGE_PAGE_SIZE);
    fixture.componentInstance.paginated.set(paginated);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    expect(getBodyRows(fixture.nativeElement).length).toBe(expected);
  });

  it('renders loading skeleton with aria-busy="true" and empty state when data is empty', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.loading.set(true);
    fixture.componentInstance.pageSize.set(DEFAULT_PAGE_SIZE);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const tableEl = tableHost.querySelector('table') as HTMLTableElement;
    const skeletonRows = getBodyRows(tableHost);

    expect(tableEl.getAttribute('aria-busy')).toBe('true');
    expect(skeletonRows.length).toBe(DEFAULT_PAGE_SIZE);
    expect(tableHost.querySelectorAll('tbody mnv-skeleton').length).toBe(
      DEFAULT_PAGE_SIZE * COURSE_COLUMNS.length,
    );

    fixture.componentInstance.selectable.set(true);
    fixture.detectChanges();

    expect(tableHost.querySelectorAll('tbody mnv-skeleton').length).toBe(
      DEFAULT_PAGE_SIZE * (COURSE_COLUMNS.length + 1),
    );
    expect(tableHost.querySelectorAll('tbody mnv-skeleton.size-4').length).toBe(DEFAULT_PAGE_SIZE);

    fixture.componentInstance.selectable.set(false);
    fixture.componentInstance.loading.set(false);
    fixture.componentInstance.data.set([]);
    fixture.detectChanges();

    expect(tableEl.getAttribute('aria-busy')).toBeNull();
    expect(getBodyRows(tableHost).length).toBe(1);
    expect(tableHost.textContent).toContain(CUSTOM_EMPTY_TITLE);
    expect(tableHost.textContent).toContain(CUSTOM_EMPTY_DESCRIPTION);
    expect(getIconName(getBodyRows(tableHost)[0])).toContain(`ph-${CUSTOM_EMPTY_ICON}`);
  });

  it('falls back to the default empty state for fields left out of [empty]', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.data.set([]);
    fixture.componentInstance.empty.set({ description: CUSTOM_EMPTY_DESCRIPTION });
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const emptyRow = getBodyRows(tableHost)[0];

    expect(emptyRow.textContent).toContain(DEFAULT_EMPTY_TITLE);
    expect(emptyRow.textContent).toContain(CUSTOM_EMPTY_DESCRIPTION);
    expect(getIconName(emptyRow)).toContain(`ph-${DEFAULT_EMPTY_ICON}`);
    expect(getErrorAlert(tableHost)).toBeNull();
  });

  it('replaces rows with an announced error state and hides search and pagination on a first-load failure', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.componentInstance.selectable.set(true);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.componentInstance.error.set({});
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const alertEl = getErrorAlert(tableHost) as HTMLElement;
    const headerCheckbox = tableHost.querySelector(
      'thead mnv-checkbox[aria-label="Selecionar todas as linhas"]',
    ) as HTMLElement;

    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent).toContain(DEFAULT_ERROR_TITLE);
    expect(getIconName(alertEl)).toContain(`ph-${DEFAULT_ERROR_ICON}`);
    expect(alertEl.querySelector('button')).toBeNull();
    expect(getBodyRows(tableHost).length).toBe(1);
    expect(tableHost.textContent).not.toContain(CUSTOM_EMPTY_TITLE);
    expect(getSearchInput(tableHost)).toBeNull();
    expect(tableHost.querySelector('mnv-pagination')).toBeNull();
    expect(headerCheckbox.hasAttribute('data-disabled')).toBe(true);

    fixture.componentInstance.error.set(null);
    fixture.detectChanges();

    expect(getErrorAlert(tableHost)).toBeNull();
    expect(getBodyRows(tableHost).length).toBe(PAGINATED_PAGE_SIZE);
    expect(getSearchInput(tableHost)?.disabled).toBe(false);
    expect(tableHost.querySelector('mnv-pagination')).not.toBeNull();
  });

  it('keeps search visible during an error once rows were shown, enabled only with manualFiltering', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;

    fixture.componentInstance.error.set({ retryable: true });
    fixture.detectChanges();

    expect(getErrorAlert(tableHost)).not.toBeNull();
    expect(getSearchInput(tableHost)?.disabled).toBe(true);
    expect(tableHost.querySelector('mnv-pagination')).toBeNull();

    fixture.componentInstance.manualFiltering.set(true);
    fixture.detectChanges();

    expect(getSearchInput(tableHost)?.disabled).toBe(false);
  });

  it('renders custom error content and emits retry from the retry action', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.error.set({
      title: CUSTOM_ERROR_TITLE,
      description: CUSTOM_ERROR_DESCRIPTION,
      retryable: true,
    });
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const alertEl = getErrorAlert(tableHost) as HTMLElement;
    const retryButton = alertEl.querySelector('button[mnvButton]') as HTMLButtonElement;

    expect(alertEl.textContent).toContain(CUSTOM_ERROR_TITLE);
    expect(alertEl.textContent).toContain(CUSTOM_ERROR_DESCRIPTION);
    expect(retryButton.textContent?.trim()).toBe(DEFAULT_RETRY_LABEL);
    expect(getIconName(retryButton)).toContain(`ph-${RETRY_ICON}`);

    retryButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.retryCount).toBe(1);

    fixture.componentInstance.error.set({ retryable: true, retryLabel: CUSTOM_RETRY_LABEL });
    fixture.detectChanges();

    expect(getErrorAlert(tableHost)?.querySelector('button')?.textContent?.trim()).toBe(
      CUSTOM_RETRY_LABEL,
    );
  });

  it('prioritizes loading over error and error over the empty state', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.data.set([]);
    fixture.componentInstance.error.set({ retryable: true });
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;

    expect(getErrorAlert(tableHost)).toBeNull();
    expect(tableHost.querySelectorAll('tbody mnv-skeleton').length).toBeGreaterThan(0);

    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();

    expect(getErrorAlert(tableHost)).not.toBeNull();
    expect(tableHost.textContent).not.toContain(CUSTOM_EMPTY_TITLE);
  });

  it('keeps the rows, search and pagination usable while reloading, even with loading active', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.searchable.set(true);
    fixture.componentInstance.pageSize.set(PAGINATED_PAGE_SIZE);
    fixture.componentInstance.loading.set(true);
    fixture.componentInstance.reloading.set(true);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const tableEl = tableHost.querySelector('table') as HTMLTableElement;
    const page2Button = tableHost.querySelector(
      'button[aria-label="Página 2"]',
    ) as HTMLButtonElement;

    expect(tableEl.getAttribute('aria-busy')).toBe('true');
    expect(tableHost.querySelector('tbody mnv-skeleton')).toBeNull();
    expect(getRowTextCells(getBodyRows(tableHost)[0])).toEqual(['MAT101', 'Cálculo I', '6']);
    expect(getSearchInput(tableHost)?.disabled).toBe(false);
    expect(page2Button.disabled).toBe(false);

    fixture.componentInstance.loading.set(false);
    fixture.componentInstance.reloading.set(false);
    fixture.detectChanges();

    expect(tableEl.getAttribute('aria-busy')).toBeNull();
  });

  it('keeps the empty state while reloading', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.data.set([]);
    fixture.componentInstance.reloading.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('tbody mnv-skeleton')).toBeNull();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain(CUSTOM_EMPTY_TITLE);
  });

  it('keeps the error with the retry action in progress while reloading', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.data.set([]);
    fixture.componentInstance.error.set({ title: CUSTOM_ERROR_TITLE, retryable: true });
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const retryButton = getErrorAlert(tableHost)?.querySelector('button') as HTMLButtonElement;

    expect(retryButton.getAttribute('aria-busy')).not.toBe('true');

    fixture.componentInstance.loading.set(true);
    fixture.componentInstance.reloading.set(true);
    fixture.detectChanges();
    retryButton.click();

    expect(getErrorAlert(tableHost)?.textContent).toContain(CUSTOM_ERROR_TITLE);
    expect(getErrorAlert(tableHost)?.querySelector('button')).toBe(retryButton);
    expect(retryButton.getAttribute('aria-busy')).toBe('true');
    expect(fixture.componentInstance.retryCount).toBe(0);
  });

  it('applies columnDef meta headerClass and cellClass to th and td via cn()', () => {
    const fixture = TestBed.createComponent(DataTableHostComponent);
    fixture.componentInstance.columns.set([
      COLUMN_HELPER.accessor('code', {
        header: 'Código',
        meta: {
          headerClass: META_HEADER_CLASS,
          cellClass: META_CELL_CLASS,
        },
      }),
      COLUMN_HELPER.accessor('name', { header: 'Disciplina' }),
    ]);
    fixture.detectChanges();

    const tableHost = fixture.nativeElement.querySelector('mnv-data-table') as HTMLElement;
    const headers = Array.from(tableHost.querySelectorAll('thead th')) as HTMLElement[];
    const firstRowCells = Array.from(
      getBodyRows(tableHost)[0].querySelectorAll('td'),
    ) as HTMLElement[];

    expect(headers[0].className).toContain('text-right');
    expect(headers[0].className).toContain('w-32');
    expect(headers[0].className).toContain('px-3');
    expect(headers[1].className).not.toContain('text-right');

    expect(firstRowCells[0].className).toContain('font-mono');
    expect(firstRowCells[0].className).toContain('text-right');
    expect(firstRowCells[0].className).toContain('px-3');
    expect(firstRowCells[1].className).not.toContain('font-mono');
  });
});

describe('MnvDataTableComponent local text sorting', () => {
  it('places accented names in alphabetical order when the column does not define sortFn', () => {
    const data = toSubjects(UNSORTED_ACCENTED_NAMES);

    expect(renderSubjectNames((host) => host.data.set(data))).toEqual(SORTED_ACCENTED_NAMES);
    expect(
      renderSubjectNames((host) => {
        host.data.set(data);
        host.sorting.set(SORT_BY_NAME_DESC);
      }),
    ).toEqual([...SORTED_ACCENTED_NAMES].reverse());
  });

  it.each(TEXT_SORT_FNS)(
    'places accented names in alphabetical order with sortFn "%s"',
    (sortFn) => {
      expect(
        renderSubjectNames((host) => {
          host.data.set(toSubjects(UNSORTED_ACCENTED_NAMES));
          host.columns.set(createNameColumns(sortFn));
        }),
      ).toEqual(SORTED_ACCENTED_NAMES);
    },
  );

  it.each(CASE_SENSITIVE_SORT_FNS)('puts the uppercase name first on a tie with "%s"', (sortFn) => {
    expect(
      renderSubjectNames((host) => {
        host.data.set(toSubjects(MIXED_CASE_NAMES));
        host.columns.set(createNameColumns(sortFn));
      }),
    ).toEqual(['Álgebra', 'álgebra', 'Ética']);
  });

  it.each(CASE_INSENSITIVE_SORT_FNS)(
    'keeps the incoming order on a case tie with "%s"',
    (sortFn) => {
      expect(
        renderSubjectNames((host) => {
          host.data.set(toSubjects([...MIXED_CASE_NAMES, 'Biologia']));
          host.columns.set(createNameColumns(sortFn));
        }),
      ).toEqual(['álgebra', 'Álgebra', 'Biologia', 'Ética']);
    },
  );

  it('compares the numbers inside accented names by value', () => {
    expect(
      renderSubjectNames((host) =>
        host.data.set(toSubjects(['Física 1', 'Ética 10', 'Ética 2', 'Etica 3'])),
      ),
    ).toEqual(['Ética 2', 'Etica 3', 'Ética 10', 'Física 1']);
  });

  it.each([
    { situation: 'null names first', emptyName: null, expected: ['', 'Álgebra', 'Zoologia'] },
    {
      situation: 'undefined names last',
      emptyName: undefined,
      expected: ['Álgebra', 'Zoologia', ''],
    },
  ])('keeps $situation', ({ emptyName, expected }) => {
    expect(
      renderSubjectNames((host) => host.data.set(toSubjects(['Zoologia', emptyName, 'Álgebra']))),
    ).toEqual(expected);
  });

  it('sorts accented names even when the first rows have no name', () => {
    const emptyNames = Array.from({ length: LEADING_EMPTY_NAMES_COUNT }, () => null);
    const names = renderSubjectNames((host) =>
      host.data.set(toSubjects([...emptyNames, ...UNSORTED_ACCENTED_NAMES])),
    );

    expect(names.slice(LEADING_EMPTY_NAMES_COUNT)).toEqual(SORTED_ACCENTED_NAMES);
  });

  it('sorts dates by time and breaks ties by the accented name', () => {
    expect(
      renderSubjectNames((host) => {
        host.data.set([
          { id: 'later', name: 'Biologia', startsAt: LATER_DATE },
          { id: 'earlier-z', name: 'Zoologia', startsAt: new Date(EARLIER_DATE) },
          { id: 'earlier-a', name: 'Álgebra', startsAt: new Date(EARLIER_DATE) },
        ]);
        host.sorting.set(SORT_BY_START_THEN_NAME);
      }),
    ).toEqual(['Álgebra', 'Zoologia', 'Biologia']);
  });
});
