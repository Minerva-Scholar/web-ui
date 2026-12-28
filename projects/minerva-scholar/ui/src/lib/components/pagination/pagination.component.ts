import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  numberAttribute,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';

export type MnvPaginationItem = number | 'ellipsis';

const DEFAULT_ARIA_LABEL = 'Paginação';
const DEFAULT_PAGE_SIZE_OPTIONS: readonly number[] = [10, 25, 50, 100];

const HOST_BASE_CLASSES = 'flex flex-col gap-tight sm:flex-row sm:items-center sm:justify-between';

const PAGE_BUTTON_BASE_CLASSES =
  'hidden sm:inline-flex items-center justify-center shrink-0 select-none h-control-sm min-w-8 px-2 rounded-default font-mono text-sm transition-colors cursor-pointer focus-visible:focus-ring';
const PAGE_BUTTON_ACTIVE_CLASSES = 'bg-primary text-primary-fg border border-transparent';
const PAGE_BUTTON_DEFAULT_CLASSES =
  'bg-surface text-foreground border border-default hover:bg-surface-hover hover:border-hover';
const PAGE_BUTTON_DISABLED_CLASSES =
  'bg-disabled text-disabled border border-disabled cursor-not-allowed';

const ELLIPSIS_CLASSES =
  'hidden sm:inline-flex items-center justify-center shrink-0 select-none h-control-sm min-w-6 px-1 font-mono text-sm text-muted';

const SELECT_BASE_CLASSES =
  'h-control-sm px-2 rounded-default border text-sm transition-colors focus-visible:focus-ring';
const SELECT_ENABLED_CLASSES =
  'border-control bg-surface text-foreground hover:border-hover cursor-pointer';
const SELECT_DISABLED_CLASSES = 'bg-disabled text-disabled border-disabled cursor-not-allowed';

function range(start: number, end: number): number[] {
  const items: number[] = [];
  for (let i = start; i <= end; i++) {
    items.push(i);
  }
  return items;
}

export function buildPaginationItems(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
): MnvPaginationItem[] {
  const safeTotal = Math.max(1, Math.trunc(totalPages));
  const safeCurrent = Math.min(Math.max(1, Math.trunc(currentPage)), safeTotal);
  const safeSiblings = Math.max(0, Math.trunc(siblingCount));

  const totalVisibleNumbers = safeSiblings * 2 + 5;
  if (safeTotal <= totalVisibleNumbers) {
    return range(1, safeTotal);
  }

  const leftSiblingIndex = Math.max(safeCurrent - safeSiblings, 1);
  const rightSiblingIndex = Math.min(safeCurrent + safeSiblings, safeTotal);

  const showLeftEllipsis = leftSiblingIndex > 3;
  const showRightEllipsis = rightSiblingIndex < safeTotal - 2;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftItemCount = 3 + 2 * safeSiblings;
    return [...range(1, leftItemCount), 'ellipsis', safeTotal];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightItemCount = 3 + 2 * safeSiblings;
    return [1, 'ellipsis', ...range(safeTotal - rightItemCount + 1, safeTotal)];
  }

  return [1, 'ellipsis', ...range(leftSiblingIndex, rightSiblingIndex), 'ellipsis', safeTotal];
}

@Component({
  selector: 'mnv-pagination',
  imports: [MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.aria-label]': 'null',
  },
  template: `
    @if (showSummary()) {
      <p class="text-sm text-muted whitespace-nowrap" aria-live="polite">
        {{ summaryText() }}
      </p>
    }

    <div [class]="controlsWrapperClass()">
      @if (showPageSize()) {
        <div class="flex items-center gap-tight">
          <label [for]="pageSizeSelectId" class="text-sm text-muted whitespace-nowrap">
            Por página
          </label>
          <select
            [id]="pageSizeSelectId"
            [disabled]="disabled()"
            [class]="selectClass()"
            (change)="onPageSizeChange($event)"
          >
            @for (option of availablePageSizes(); track option) {
              <option [value]="option" [selected]="option === safePageSize()">{{ option }}</option>
            }
          </select>
        </div>
      }

      <nav [attr.aria-label]="ariaLabel()" class="flex items-center gap-1">
        <button
          mnvIconButton="caret-left"
          variant="secondary"
          size="sm"
          aria-label="Página anterior"
          [disabled]="isPreviousDisabled()"
          (click)="goToPreviousPage()"
        ></button>

        <span class="sm:hidden px-2 font-mono text-sm text-foreground whitespace-nowrap">
          Página {{ currentPage() }} de {{ totalPages() }}
        </span>

        @for (item of pageItems(); track $index) {
          @if (item === 'ellipsis') {
            <span [class]="ellipsisClass" aria-hidden="true">…</span>
          } @else {
            <button
              type="button"
              [disabled]="disabled()"
              [attr.aria-current]="item === currentPage() ? 'page' : null"
              [attr.aria-label]="'Página ' + item"
              [class]="pageButtonClass(item)"
              (click)="goToPage(item)"
            >
              {{ item }}
            </button>
          }
        }

        <button
          mnvIconButton="caret-right"
          variant="secondary"
          size="sm"
          aria-label="Próxima página"
          [disabled]="isNextDisabled()"
          (click)="goToNextPage()"
        ></button>
      </nav>
    </div>
  `,
})
export class MnvPaginationComponent {
  readonly page = model<number>(1);
  readonly pageSize = model<number>(10);
  readonly totalItems = input.required<number, number | string>({ transform: numberAttribute });
  readonly pageSizeOptions = input<readonly number[]>(DEFAULT_PAGE_SIZE_OPTIONS);
  readonly showPageSize = input(true, { transform: booleanAttribute });
  readonly showSummary = input(true, { transform: booleanAttribute });
  readonly siblingCount = input(1, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(DEFAULT_ARIA_LABEL);
  readonly class = input<string>('');

  protected readonly pageSizeSelectId = uniqueId('mnv-pagination-size');
  protected readonly ellipsisClass = ELLIPSIS_CLASSES;

  private readonly safeTotalItems = computed(() => Math.max(0, Math.trunc(this.totalItems())));
  protected readonly safePageSize = computed(() => Math.max(1, Math.trunc(this.pageSize())));

  protected readonly availablePageSizes = computed(() => {
    const options = this.pageSizeOptions();
    const pageSize = this.safePageSize();
    return options.includes(pageSize)
      ? options
      : [...options, pageSize].sort((sizeA, sizeB) => sizeA - sizeB);
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.safeTotalItems() / this.safePageSize())),
  );

  protected readonly currentPage = computed(() =>
    Math.min(Math.max(1, Math.trunc(this.page())), this.totalPages()),
  );

  protected readonly isPreviousDisabled = computed(
    () => this.disabled() || this.currentPage() <= 1,
  );
  protected readonly isNextDisabled = computed(
    () => this.disabled() || this.currentPage() >= this.totalPages(),
  );

  protected readonly pageItems = computed(() =>
    buildPaginationItems(this.currentPage(), this.totalPages(), this.siblingCount()),
  );

  protected readonly summaryText = computed(() => {
    const total = this.safeTotalItems();
    if (total === 0) {
      return '0 resultados';
    }

    const size = this.safePageSize();
    const start = (this.currentPage() - 1) * size + 1;
    const end = Math.min(total, this.currentPage() * size);
    return `Mostrando ${start}–${end} de ${total}`;
  });

  protected readonly hostClass = computed(() => cn(HOST_BASE_CLASSES, this.class()));

  protected readonly controlsWrapperClass = computed(() =>
    cn(
      'flex flex-wrap items-center justify-between gap-tight sm:gap-default',
      this.showSummary() ? 'sm:justify-end' : this.showPageSize() ? 'w-full' : 'sm:justify-start',
    ),
  );

  protected readonly selectClass = computed(() =>
    cn(SELECT_BASE_CLASSES, this.disabled() ? SELECT_DISABLED_CLASSES : SELECT_ENABLED_CLASSES),
  );

  protected pageButtonClass(pageNumber: number): string {
    if (this.disabled()) {
      return cn(PAGE_BUTTON_BASE_CLASSES, PAGE_BUTTON_DISABLED_CLASSES);
    }

    return cn(
      PAGE_BUTTON_BASE_CLASSES,
      pageNumber === this.currentPage() ? PAGE_BUTTON_ACTIVE_CLASSES : PAGE_BUTTON_DEFAULT_CLASSES,
    );
  }

  protected goToPage(targetPage: number): void {
    if (this.disabled()) {
      return;
    }

    const clamped = Math.min(Math.max(1, Math.trunc(targetPage)), this.totalPages());
    if (clamped !== this.page()) {
      this.page.set(clamped);
    }
  }

  protected goToPreviousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  protected goToNextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  protected onPageSizeChange(event: Event): void {
    if (this.disabled()) {
      return;
    }

    const selectElement = event.target as HTMLSelectElement | null;
    const nextSize = Number(selectElement?.value);
    if (!Number.isFinite(nextSize) || nextSize < 1) {
      return;
    }

    this.pageSize.set(nextSize);
    this.page.set(1);
  }
}
