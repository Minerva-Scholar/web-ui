import {
  constructSortFn,
  sortFn_alphanumeric,
  sortFn_alphanumericCaseSensitive,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  sortFn_textCaseSensitive,
} from '@tanstack/angular-table';

const TEXT_COLLATOR = new Intl.Collator('pt-BR', { numeric: true, caseFirst: 'upper' });

const compareText = (valueA: string, valueB: string) => TEXT_COLLATOR.compare(valueA, valueB);

export const sortByText = constructSortFn({ ...sortFn_text, sort: compareText });

export const sortByTextCaseSensitive = constructSortFn({
  ...sortFn_textCaseSensitive,
  sort: compareText,
});

export const sortByAlphanumeric = constructSortFn({ ...sortFn_alphanumeric, sort: compareText });

export const sortByAlphanumericCaseSensitive = constructSortFn({
  ...sortFn_alphanumericCaseSensitive,
  sort: compareText,
});

// A escolha automática do TanStack só olha as 10 primeiras linhas: com todas vazias, compararia textos por código de caractere.
export const sortByValueType = constructSortFn({
  sort: (valueA, valueB, rowA, rowB, columnId) => {
    if (typeof valueA === 'string' || typeof valueB === 'string') {
      return sortByText(rowA, rowB, columnId);
    }
    if (valueA instanceof Date || valueB instanceof Date) {
      return sortFn_datetime(rowA, rowB, columnId);
    }
    return sortFn_basic(rowA, rowB, columnId);
  },
});
