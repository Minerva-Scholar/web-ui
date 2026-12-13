import { describe, expect, it } from 'vitest';
import { resolveMenuFlip } from './menu-placement';

const RIGHT_START_FALLBACKS = ['left-start', 'bottom-start', 'top-start'];
const RIGHT_END_FALLBACKS = ['left-end', 'bottom-start', 'top-start'];
const LEFT_FALLBACKS = ['right', 'bottom-end', 'top-end'];

describe('resolveMenuFlip', () => {
  it('tries the opposite side, then below and above for side placements', () => {
    expect(resolveMenuFlip('right-start')).toEqual({ fallbackPlacements: RIGHT_START_FALLBACKS });
    expect(resolveMenuFlip('right-end')).toEqual({ fallbackPlacements: RIGHT_END_FALLBACKS });
  });

  it('aligns vertical fallbacks to the end edge for left placements', () => {
    expect(resolveMenuFlip('left')).toEqual({ fallbackPlacements: LEFT_FALLBACKS });
  });

  it('keeps the default opposite flip for vertical placements', () => {
    expect(resolveMenuFlip('bottom-start')).toBe(true);
    expect(resolveMenuFlip('top')).toBe(true);
  });
});
