export type MnvBreakpoint = 'sm' | 'md' | 'lg' | 'xl';

export const MNV_BREAKPOINTS: Record<MnvBreakpoint, string> = {
  sm: '40rem',
  md: '48rem',
  lg: '64rem',
  xl: '80rem',
};

export function readMnvBreakpoint(breakpoint: MnvBreakpoint, doc?: Document | null): string {
  const root =
    doc?.documentElement ?? (typeof document !== 'undefined' ? document.documentElement : null);

  if (root && typeof getComputedStyle === 'function') {
    const value = getComputedStyle(root)
      .getPropertyValue(`--mnv-breakpoint-${breakpoint}`)
      .trim();
    if (value) {
      return value;
    }
  }

  return MNV_BREAKPOINTS[breakpoint];
}

export function getMnvMinWidthQuery(breakpoint: MnvBreakpoint, doc?: Document | null): string {
  return `(min-width: ${readMnvBreakpoint(breakpoint, doc)})`;
}
