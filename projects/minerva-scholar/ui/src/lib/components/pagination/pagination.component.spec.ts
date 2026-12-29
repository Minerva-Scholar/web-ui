import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { buildPaginationItems, MnvPaginationComponent } from './pagination.component';

const DEFAULT_TOTAL_ITEMS = 42;
const MANY_PAGES_TOTAL_ITEMS = 200;
const EMPTY_TOTAL_ITEMS = 0;
const INITIAL_PAGE = 1;
const SECOND_PAGE = 2;
const MIDDLE_PAGE = 5;
const LAST_PAGE_DEFAULT = 5;
const INITIAL_PAGE_SIZE = 10;
const UPDATED_PAGE_SIZE = 25;
const CUSTOM_PAGE_SIZE = 20;
const SMALLEST_PAGE_SIZE = 5;
const CUSTOM_PAGE_SIZE_OPTIONS: readonly number[] = [10, 25, 50, 100];
const DEFAULT_ARIA_LABEL = 'Paginação';
const CUSTOM_ARIA_LABEL = 'Paginação de turmas';
const PREVIOUS_BUTTON_LABEL = 'Página anterior';
const NEXT_BUTTON_LABEL = 'Próxima página';
const CUSTOM_CLASS = 'p-2 border border-default';

@Component({
  imports: [MnvPaginationComponent],
  template: `
    <mnv-pagination
      [(page)]="page"
      [(pageSize)]="pageSize"
      [totalItems]="totalItems()"
      [pageSizeOptions]="pageSizeOptions()"
      [showPageSize]="showPageSize()"
      [showSummary]="showSummary()"
      [siblingCount]="siblingCount()"
      [disabled]="disabled()"
      [ariaLabel]="ariaLabel()"
      [class]="extraClass()"
    />
  `,
})
class PaginationHostComponent {
  readonly page = signal(INITIAL_PAGE);
  readonly pageSize = signal(INITIAL_PAGE_SIZE);
  readonly totalItems = signal(DEFAULT_TOTAL_ITEMS);
  readonly pageSizeOptions = signal<readonly number[]>(CUSTOM_PAGE_SIZE_OPTIONS);
  readonly showPageSize = signal(true);
  readonly showSummary = signal(true);
  readonly siblingCount = signal(1);
  readonly disabled = signal(false);
  readonly ariaLabel = signal(DEFAULT_ARIA_LABEL);
  readonly extraClass = signal('');
}

function getPreviousButton(hostEl: HTMLElement): HTMLButtonElement {
  return hostEl.querySelector(`button[aria-label="${PREVIOUS_BUTTON_LABEL}"]`) as HTMLButtonElement;
}

function getNextButton(hostEl: HTMLElement): HTMLButtonElement {
  return hostEl.querySelector(`button[aria-label="${NEXT_BUTTON_LABEL}"]`) as HTMLButtonElement;
}

function getPageButton(hostEl: HTMLElement, page: number): HTMLButtonElement {
  return hostEl.querySelector(`button[aria-label="Página ${page}"]`) as HTMLButtonElement;
}

function getPageSizeSelect(hostEl: HTMLElement): HTMLSelectElement {
  return hostEl.querySelector('select') as HTMLSelectElement;
}

function getOptionValues(selectEl: HTMLSelectElement): string[] {
  return Array.from(selectEl.options).map((option) => option.value);
}

describe('buildPaginationItems', () => {
  it('returns all pages when totalPages fits without ellipsis', () => {
    expect(buildPaginationItems(1, 5, 1)).toEqual([1, 2, 3, 4, 5]);
    expect(buildPaginationItems(4, 7, 1)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('inserts ellipsis at start, middle and end when totalPages exceeds threshold', () => {
    expect(buildPaginationItems(1, 20, 1)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 20]);
    expect(buildPaginationItems(5, 20, 1)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 20]);
    expect(buildPaginationItems(20, 20, 1)).toEqual([1, 'ellipsis', 16, 17, 18, 19, 20]);
  });
});

describe('MnvPaginationComponent', () => {
  it('computes totalPages and displays summary for populated and empty datasets', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-pagination');
    const summaryEl = hostEl.querySelector('p');
    const navEl = hostEl.querySelector('nav');
    const mobileIndicator = hostEl.querySelector('nav span.sm\\:hidden');

    expect(navEl?.getAttribute('aria-label')).toBe(DEFAULT_ARIA_LABEL);
    expect(summaryEl?.textContent?.trim()).toBe('Mostrando 1–10 de 42');
    expect(mobileIndicator?.textContent?.trim()).toBe('Página 1 de 5');
    expect(getPageButton(hostEl, LAST_PAGE_DEFAULT)).not.toBeNull();
    expect(getPageButton(hostEl, 6)).toBeNull();

    fixture.componentInstance.page.set(LAST_PAGE_DEFAULT);
    fixture.detectChanges();
    expect(summaryEl?.textContent?.trim()).toBe('Mostrando 41–42 de 42');

    fixture.componentInstance.totalItems.set(EMPTY_TOTAL_ITEMS);
    fixture.componentInstance.page.set(INITIAL_PAGE);
    fixture.detectChanges();
    expect(hostEl.querySelector('p')?.textContent?.trim()).toBe('0 resultados');
    expect(hostEl.querySelector('nav span.sm\\:hidden')?.textContent?.trim()).toBe('Página 1 de 1');
  });

  it('updates [(page)] and aria-current="page" on previous, next and direct page clicks', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-pagination');
    expect(getPageButton(hostEl, INITIAL_PAGE).getAttribute('aria-current')).toBe('page');
    expect(getPageButton(hostEl, INITIAL_PAGE).className).toContain('bg-primary');
    expect(getPageButton(hostEl, SECOND_PAGE).getAttribute('aria-current')).toBeNull();
    expect(getPageButton(hostEl, SECOND_PAGE).className).toContain('bg-surface');

    getNextButton(hostEl).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page()).toBe(SECOND_PAGE);
    expect(getPageButton(hostEl, SECOND_PAGE).getAttribute('aria-current')).toBe('page');
    expect(getPageButton(hostEl, INITIAL_PAGE).getAttribute('aria-current')).toBeNull();

    getPageButton(hostEl, 4).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page()).toBe(4);
    expect(getPageButton(hostEl, 4).getAttribute('aria-current')).toBe('page');

    getPreviousButton(hostEl).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page()).toBe(3);
    expect(getPageButton(hostEl, 3).getAttribute('aria-current')).toBe('page');
  });

  it('disables previous button on page 1 and next button on the last page', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-pagination');
    expect(getPreviousButton(hostEl).disabled).toBe(true);
    expect(getNextButton(hostEl).disabled).toBe(false);

    getPreviousButton(hostEl).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page()).toBe(INITIAL_PAGE);

    fixture.componentInstance.page.set(LAST_PAGE_DEFAULT);
    fixture.detectChanges();
    expect(getPreviousButton(hostEl).disabled).toBe(false);
    expect(getNextButton(hostEl).disabled).toBe(true);

    getNextButton(hostEl).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page()).toBe(LAST_PAGE_DEFAULT);
  });

  it('renders ellipsis items when there are many pages', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.componentInstance.totalItems.set(MANY_PAGES_TOTAL_ITEMS);
    fixture.componentInstance.page.set(MIDDLE_PAGE);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-pagination');
    const ellipses = hostEl.querySelectorAll('nav span[aria-hidden="true"]');

    expect(ellipses.length).toBe(2);
    expect(ellipses[0].textContent?.trim()).toBe('…');
    expect(getPageButton(hostEl, 1)).not.toBeNull();
    expect(getPageButton(hostEl, 4)).not.toBeNull();
    expect(getPageButton(hostEl, 5)).not.toBeNull();
    expect(getPageButton(hostEl, 6)).not.toBeNull();
    expect(getPageButton(hostEl, 20)).not.toBeNull();
    expect(getPageButton(hostEl, 2)).toBeNull();
    expect(getPageButton(hostEl, 19)).toBeNull();
  });

  it('updates [(pageSize)] and resets page to 1 when pageSize select changes', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.componentInstance.page.set(3);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-pagination');
    const selectEl = getPageSizeSelect(hostEl);
    expect(selectEl.value).toBe(String(INITIAL_PAGE_SIZE));

    selectEl.value = String(UPDATED_PAGE_SIZE);
    selectEl.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.componentInstance.pageSize()).toBe(UPDATED_PAGE_SIZE);
    expect(fixture.componentInstance.page()).toBe(INITIAL_PAGE);
    expect(hostEl.querySelector('p')?.textContent?.trim()).toBe('Mostrando 1–25 de 42');
  });

  it.each([
    { pageSize: SMALLEST_PAGE_SIZE, expectedOptions: ['5', '10', '25', '50', '100'] },
    { pageSize: CUSTOM_PAGE_SIZE, expectedOptions: ['10', '20', '25', '50', '100'] },
  ])(
    'shows a pageSize of $pageSize that is not in pageSizeOptions',
    ({ pageSize, expectedOptions }) => {
      const fixture = TestBed.createComponent(PaginationHostComponent);
      fixture.componentInstance.pageSize.set(pageSize);
      fixture.detectChanges();

      const selectEl = getPageSizeSelect(fixture.nativeElement);

      expect(selectEl.value).toBe(String(pageSize));
      expect(getOptionValues(selectEl)).toEqual(expectedOptions);
      expect(fixture.componentInstance.pageSizeOptions()).toEqual([10, 25, 50, 100]);

      selectEl.value = String(UPDATED_PAGE_SIZE);
      selectEl.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(selectEl.value).toBe(String(UPDATED_PAGE_SIZE));
      expect(getOptionValues(selectEl)).toEqual(CUSTOM_PAGE_SIZE_OPTIONS.map(String));
    },
  );

  it('follows a pageSize changed by the application to a size out of pageSizeOptions', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.detectChanges();

    const selectEl = getPageSizeSelect(fixture.nativeElement);
    fixture.componentInstance.pageSize.set(CUSTOM_PAGE_SIZE);
    fixture.detectChanges();

    expect(selectEl.value).toBe(String(CUSTOM_PAGE_SIZE));
  });

  it('disables all buttons and pageSize select with neutral tokens when disabled is true', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.componentInstance.page.set(SECOND_PAGE);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-pagination');
    const selectEl = getPageSizeSelect(hostEl);
    const prevButton = getPreviousButton(hostEl);
    const nextButton = getNextButton(hostEl);
    const activePageButton = getPageButton(hostEl, SECOND_PAGE);
    const otherPageButton = getPageButton(hostEl, 3);

    expect(selectEl.disabled).toBe(true);
    expect(selectEl.className).toContain('bg-disabled');
    expect(selectEl.className).toContain('text-disabled');
    expect(prevButton.disabled).toBe(true);
    expect(nextButton.disabled).toBe(true);
    expect(activePageButton.disabled).toBe(true);
    expect(activePageButton.className).toContain('bg-disabled');
    expect(activePageButton.className).not.toContain('bg-primary');
    expect(otherPageButton.disabled).toBe(true);
    expect(otherPageButton.className).toContain('bg-disabled');

    otherPageButton.click();
    nextButton.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page()).toBe(SECOND_PAGE);
  });

  it('toggles summary and pageSize selector visibility and applies custom ariaLabel and class', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.componentInstance.showSummary.set(false);
    fixture.componentInstance.showPageSize.set(false);
    fixture.componentInstance.ariaLabel.set(CUSTOM_ARIA_LABEL);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-pagination');
    expect(hostEl.querySelector('p')).toBeNull();
    expect(hostEl.querySelector('select')).toBeNull();
    expect(hostEl.querySelector('nav')?.getAttribute('aria-label')).toBe(CUSTOM_ARIA_LABEL);
    expect(hostEl.className).toContain('p-2');
    expect(hostEl.className).toContain('border-default');
  });
});
