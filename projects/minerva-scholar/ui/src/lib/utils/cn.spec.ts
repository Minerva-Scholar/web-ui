import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('merges classes and ignores falsy values', () => {
    expect(cn('px-4', false, null, undefined, 'py-2')).toBe('px-4 py-2');
  });

  it('resolves conflicting Tailwind utility classes keeping the last one', () => {
    expect(cn('px-4 text-sm', 'px-6')).toBe('text-sm px-6');
  });
});
