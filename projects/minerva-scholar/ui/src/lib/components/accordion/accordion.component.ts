import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { ngpAccordion, provideAccordionState } from 'ng-primitives/accordion';
import { cn } from '../../utils/cn';
import {
  MNV_ACCORDION,
  MnvAccordionContext,
  MnvAccordionHeadingLevel,
  MnvAccordionType,
  MnvAccordionValue,
  MnvAccordionVariant,
} from './accordion.tokens';

const DEFAULT_HEADING_LEVEL: MnvAccordionHeadingLevel = 3;

const ACCORDION_VARIANT_CLASSES: Record<MnvAccordionVariant, string> = {
  default: 'divide-y divide-default',
  contained:
    'divide-y divide-default border border-default rounded-default bg-surface overflow-hidden',
};

function normalizeAccordionValue(
  type: MnvAccordionType,
  value: MnvAccordionValue | undefined,
): MnvAccordionValue {
  if (type === 'multiple') {
    if (Array.isArray(value)) {
      return value;
    }
    return value ? [value] : [];
  }

  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

@Component({
  selector: 'mnv-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideAccordionState(),
    {
      provide: MNV_ACCORDION,
      useFactory: () => inject(MnvAccordionComponent).context,
    },
  ],
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvAccordionComponent<TType extends MnvAccordionType = 'single'> {
  readonly type = input<TType>('single' as TType);
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly value = model<MnvAccordionValue<TType>>(null as MnvAccordionValue<TType>);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly variant = input<MnvAccordionVariant>('default');
  readonly headingLevel = input<
    MnvAccordionHeadingLevel,
    MnvAccordionHeadingLevel | `${MnvAccordionHeadingLevel}`
  >(DEFAULT_HEADING_LEVEL, {
    transform: (level) => numberAttribute(level, DEFAULT_HEADING_LEVEL) as MnvAccordionHeadingLevel,
  });
  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn('flex flex-col', ACCORDION_VARIANT_CLASSES[this.variant()], this.class()),
  );

  private readonly normalizedValue = computed(() =>
    normalizeAccordionValue(this.type(), this.value()),
  );

  readonly context: MnvAccordionContext = {
    headingLevel: this.headingLevel,
  };

  constructor() {
    ngpAccordion<string>({
      type: this.type,
      collapsible: this.collapsible,
      value: this.normalizedValue,
      disabled: this.disabled,
      orientation: signal('vertical'),
      onValueChange: (nextValue) => this.value.set(nextValue as MnvAccordionValue<TType>),
    });
  }
}
