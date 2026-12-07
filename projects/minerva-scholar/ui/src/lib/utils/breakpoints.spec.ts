import { afterEach, describe, expect, it } from 'vitest';
import { getMnvMinWidthQuery, MNV_BREAKPOINTS, readMnvBreakpoint } from './breakpoints';

const CUSTOM_MD_BREAKPOINT = '50rem';

describe('breakpoints utils', () => {
  afterEach(() => {
    document.documentElement.style.removeProperty('--mnv-breakpoint-md');
  });

  it('returns default breakpoint tokens and builds min-width media queries', () => {
    expect(readMnvBreakpoint('md')).toBe(MNV_BREAKPOINTS.md);
    expect(getMnvMinWidthQuery('md')).toBe(`(min-width: ${MNV_BREAKPOINTS.md})`);
    expect(getMnvMinWidthQuery('lg')).toBe(`(min-width: ${MNV_BREAKPOINTS.lg})`);
  });

  it('reads CSS custom property override from documentElement when defined', () => {
    document.documentElement.style.setProperty('--mnv-breakpoint-md', CUSTOM_MD_BREAKPOINT);

    expect(readMnvBreakpoint('md')).toBe(CUSTOM_MD_BREAKPOINT);
    expect(getMnvMinWidthQuery('md')).toBe(`(min-width: ${CUSTOM_MD_BREAKPOINT})`);
  });
});
