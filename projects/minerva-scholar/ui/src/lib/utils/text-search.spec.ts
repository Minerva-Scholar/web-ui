import { describe, expect, it } from 'vitest';
import { normalizeForSearch } from './text-search';

const ACCENTED_TEXT = '  Vila   OLÍMPIA e Conceição ';
const NORMALIZED_TEXT = 'vila olimpia e conceicao';

describe('normalizeForSearch', () => {
  it('removes accents, lowercases and collapses whitespace', () => {
    expect(normalizeForSearch(ACCENTED_TEXT)).toBe(NORMALIZED_TEXT);
  });

  it.each([null, undefined, ''])('returns an empty text for %s', (value) => {
    expect(normalizeForSearch(value)).toBe('');
  });
});
