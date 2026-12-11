import { cn } from '../../utils/cn';

export type MnvSliderDisplayFn = (value: number) => string;

export interface MnvSliderVisualState {
  readonly disabled: boolean;
  readonly invalid: boolean;
}

const SLIDER_HOST_BASE_CLASSES =
  'flex w-full items-center gap-default min-h-control-lg font-sans text-base select-none';

export const SLIDER_ROOT_CLASSES = 'relative mx-2.5 flex flex-1 items-center';

const SLIDER_TRACK_BASE_CLASSES = 'relative flex h-5 w-full items-center touch-none';

const SLIDER_RAIL_BASE_CLASSES = 'relative h-1.5 w-full overflow-hidden rounded-full border';

const SLIDER_RANGE_BASE_CLASSES = 'absolute inset-y-0';

const SLIDER_THUMB_BASE_CLASSES =
  'absolute top-1/2 block size-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface touch-none transition-[box-shadow,border-color]';

const SLIDER_VALUE_BASE_CLASSES = 'grid shrink-0 justify-items-end text-sm tabular-nums';

export const SLIDER_VALUE_SIZER_CLASSES = 'invisible col-start-1 row-start-1';

export const SLIDER_VALUE_TEXT_CLASSES = 'col-start-1 row-start-1';

export function sliderHostClass(state: MnvSliderVisualState, extraClass: string): string {
  return cn(SLIDER_HOST_BASE_CLASSES, state.disabled ? 'cursor-not-allowed' : null, extraClass);
}

export function sliderTrackClass(state: MnvSliderVisualState): string {
  return cn(SLIDER_TRACK_BASE_CLASSES, state.disabled ? 'cursor-not-allowed' : 'cursor-pointer');
}

export function sliderRailClass(state: MnvSliderVisualState): string {
  if (state.disabled) {
    return cn(SLIDER_RAIL_BASE_CLASSES, 'bg-disabled border-disabled');
  }
  return cn(
    SLIDER_RAIL_BASE_CLASSES,
    'bg-surface-muted',
    state.invalid ? 'border-destructive' : 'border-default',
  );
}

export function sliderRangeClass(state: MnvSliderVisualState, extraClass?: string): string {
  return cn(
    SLIDER_RANGE_BASE_CLASSES,
    state.disabled ? 'text-disabled bg-current' : 'bg-primary',
    extraClass,
  );
}

export function sliderThumbClass(state: MnvSliderVisualState): string {
  if (state.disabled) {
    return cn(SLIDER_THUMB_BASE_CLASSES, 'border-disabled cursor-not-allowed');
  }
  return cn(
    SLIDER_THUMB_BASE_CLASSES,
    'shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing',
    state.invalid
      ? 'border-destructive focus-visible:focus-ring-destructive'
      : 'border-primary focus-visible:focus-ring',
  );
}

export function sliderValueClass(state: MnvSliderVisualState): string {
  return cn(SLIDER_VALUE_BASE_CLASSES, state.disabled ? 'text-disabled' : 'text-foreground');
}

export function clampSliderValue(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundToStepPrecision(value: number, step: number, min: number): number {
  const precision = Math.max(countDecimals(step), countDecimals(min));
  return Number(value.toFixed(precision));
}

function countDecimals(value: number): number {
  const [, decimals = ''] = String(value).split('.');
  return decimals.length;
}

export function formatSliderValue(
  value: number,
  displayWith: MnvSliderDisplayFn | undefined,
): string {
  return displayWith ? displayWith(value) : String(value);
}
