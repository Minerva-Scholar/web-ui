import { constructFilterFn, filterFn_includesString } from '@tanstack/angular-table';
import { normalizeForSearch } from '../../utils/text-search';

export const includesNormalizedText = constructFilterFn({
  ...filterFn_includesString,
  resolveFilterValue: (value: unknown) => normalizeForSearch(String(value)),
  resolveDataValue: (value: unknown) =>
    value == null ? undefined : normalizeForSearch(String(value)),
});
