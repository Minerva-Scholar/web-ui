import type { NgpFlip, NgpPlacement } from 'ng-primitives/portal';

const OPPOSITE_SIDE = { left: 'right', right: 'left' } as const;

export function resolveMenuFlip(placement: NgpPlacement): NgpFlip {
  const [side, alignment] = placement.split('-') as [string, string | undefined];
  if (side !== 'left' && side !== 'right') {
    return true;
  }

  const oppositeSide = OPPOSITE_SIDE[side];
  const sameAlignment = alignment ? `-${alignment}` : '';
  const verticalAlignment = side === 'right' ? 'start' : 'end';

  return {
    fallbackPlacements: [
      `${oppositeSide}${sameAlignment}` as NgpPlacement,
      `bottom-${verticalAlignment}`,
      `top-${verticalAlignment}`,
    ],
  };
}
