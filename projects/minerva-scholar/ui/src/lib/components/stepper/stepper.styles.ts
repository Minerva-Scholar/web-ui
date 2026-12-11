import { cn } from '../../utils/cn';
import { MnvStepperOrientation, MnvStepState } from './stepper.tokens';

const HOST_ORIENTATION_CLASSES: Record<MnvStepperOrientation, string> = {
  horizontal: 'flex flex-col gap-default',
  vertical: 'flex flex-col',
};

const LIST_ORIENTATION_CLASSES: Record<MnvStepperOrientation, string> = {
  horizontal: 'flex w-full items-center gap-2',
  vertical: 'flex w-full flex-col',
};

const ITEM_ORIENTATION_CLASSES: Record<MnvStepperOrientation, string> = {
  horizontal: 'flex min-w-0 flex-1 items-center gap-2 last:flex-none',
  vertical: 'flex flex-col',
};

const HEADER_BASE_CLASSES =
  'flex items-center gap-3 rounded-default font-sans text-left transition-colors';

const HEADER_ORIENTATION_CLASSES: Record<MnvStepperOrientation, string> = {
  horizontal: 'min-w-0 px-1 py-1',
  vertical: 'w-full py-1 pr-1',
};

const INDICATOR_BASE_CLASSES =
  'inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors';

const INDICATOR_STATE_CLASSES: Record<MnvStepState, string> = {
  pending: 'border-default bg-surface text-muted',
  current: 'border-primary bg-primary text-primary-fg',
  completed: 'border-primary-soft bg-primary-soft text-primary-soft-fg',
  error: 'border-destructive bg-destructive text-destructive-fg',
};

const LABEL_STATE_CLASSES: Record<MnvStepState, string> = {
  pending: 'text-muted',
  current: 'text-foreground font-semibold',
  completed: 'text-foreground font-medium',
  error: 'text-destructive font-medium',
};

const CONNECTOR_ORIENTATION_CLASSES: Record<MnvStepperOrientation, string> = {
  horizontal: 'h-0 min-w-4 flex-1 border-t',
  vertical: 'ms-3.5 min-h-4 border-s ps-6.5 pt-1 pb-4',
};

const DISABLED_INDICATOR_CLASSES = 'border-disabled bg-disabled text-disabled';
const DISABLED_LABEL_CLASSES = 'text-disabled';

export function resolveStepperHostClasses(
  orientation: MnvStepperOrientation,
  extraClass: string,
): string {
  return cn(HOST_ORIENTATION_CLASSES[orientation], extraClass);
}

export function resolveStepperListClasses(orientation: MnvStepperOrientation): string {
  return LIST_ORIENTATION_CLASSES[orientation];
}

export function resolveStepItemClasses(orientation: MnvStepperOrientation): string {
  return ITEM_ORIENTATION_CLASSES[orientation];
}

export function resolveStepHeaderClasses(options: {
  orientation: MnvStepperOrientation;
  state: MnvStepState;
  clickable: boolean;
}): string {
  const focusClass =
    options.state === 'error'
      ? 'focus-visible:focus-ring-destructive'
      : 'focus-visible:focus-ring';

  return cn(
    HEADER_BASE_CLASSES,
    HEADER_ORIENTATION_CLASSES[options.orientation],
    focusClass,
    options.clickable ? 'cursor-pointer hover:bg-surface-hover' : 'cursor-not-allowed',
  );
}

export function resolveStepIndicatorClasses(state: MnvStepState, clickable: boolean): string {
  return cn(
    INDICATOR_BASE_CLASSES,
    clickable ? INDICATOR_STATE_CLASSES[state] : DISABLED_INDICATOR_CLASSES,
  );
}

export function resolveStepLabelClasses(options: {
  orientation: MnvStepperOrientation;
  state: MnvStepState;
  clickable: boolean;
}): string {
  return cn(
    'text-sm leading-snug',
    options.orientation === 'horizontal' && 'truncate',
    options.clickable ? LABEL_STATE_CLASSES[options.state] : DISABLED_LABEL_CLASSES,
  );
}

export function resolveStepConnectorClasses(options: {
  orientation: MnvStepperOrientation;
  completed: boolean;
  last: boolean;
}): string {
  let colorClass = options.completed ? 'border-primary' : 'border-default';
  if (options.last) {
    colorClass = 'border-transparent';
  }

  return cn(CONNECTOR_ORIENTATION_CLASSES[options.orientation], colorClass);
}

export function resolveStepPanelClasses(active: boolean): string {
  return cn('rounded-default focus-visible:focus-ring', !active && 'hidden');
}
