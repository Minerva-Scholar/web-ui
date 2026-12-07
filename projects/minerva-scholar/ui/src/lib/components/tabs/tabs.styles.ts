import { cn } from '../../utils/cn';
import { MnvTabsSize, MnvTabsVariant } from './tabs.tokens';

const TAB_ITEM_BASE_CLASSES =
  'inline-flex items-center justify-center shrink-0 select-none font-sans whitespace-nowrap transition-colors cursor-pointer no-underline rounded-default focus-visible:focus-ring focus-visible:-outline-offset-2';

const TAB_ITEM_SIZE_CLASSES: Record<MnvTabsSize, string> = {
  sm: 'h-control-sm px-3 text-sm gap-1.5',
  md: 'h-control-md px-3.5 text-base gap-2',
};

export function resolveTabItemClasses(options: {
  variant: MnvTabsVariant;
  size: MnvTabsSize;
  active: boolean;
  disabled: boolean;
  extraClass: string;
}): string {
  const variantLayoutClasses =
    options.variant === 'underline' ? 'border-b-2 rounded-b-none' : 'rounded-default';

  let stateClasses: string;
  if (options.disabled) {
    stateClasses =
      options.variant === 'underline'
        ? 'border-transparent text-disabled cursor-not-allowed'
        : 'text-disabled cursor-not-allowed';
  } else if (options.variant === 'underline') {
    stateClasses = options.active
      ? 'border-primary text-primary font-medium'
      : 'border-transparent text-muted hover:text-foreground hover:border-hover';
  } else {
    stateClasses = options.active
      ? 'bg-surface text-foreground shadow-sm font-medium'
      : 'text-muted hover:text-foreground';
  }

  return cn(
    TAB_ITEM_BASE_CLASSES,
    TAB_ITEM_SIZE_CLASSES[options.size],
    variantLayoutClasses,
    stateClasses,
    options.extraClass,
  );
}
