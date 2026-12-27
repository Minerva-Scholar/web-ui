import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../utils/cn';

export type MnvIconSize = 'sm' | 'md' | 'lg' | 'xl';
export type MnvIconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill';

const ICON_SIZE_CLASSES: Record<MnvIconSize, string> = {
  sm: 'text-[14px]',
  md: 'text-[16px]',
  lg: 'text-[20px]',
  xl: 'text-[24px]',
};

const ICON_WEIGHT_CLASSES: Record<MnvIconWeight, string> = {
  thin: 'ph-thin',
  light: 'ph-light',
  regular: 'ph',
  bold: 'ph-bold',
  fill: 'ph-fill',
};

@Component({
  selector: 'mnv-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() ?? null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
  template: `<i [class]="iconClass()"></i>`,
})
export class MnvIconComponent {
  readonly name = input.required<string>();
  readonly weight = input<MnvIconWeight>('regular');
  readonly size = input<MnvIconSize>('lg');
  readonly label = input<string | undefined>(undefined);
  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn('inline-flex items-center justify-center shrink-0 align-middle leading-none', this.class()),
  );

  protected readonly iconClass = computed(() =>
    cn(
      ICON_WEIGHT_CLASSES[this.weight()],
      `ph-${this.name()}`,
      ICON_SIZE_CLASSES[this.size()],
      'leading-none',
    ),
  );
}
