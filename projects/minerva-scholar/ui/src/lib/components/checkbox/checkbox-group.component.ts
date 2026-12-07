import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvCheckboxGroupDirective } from './checkbox-group.directive';

export type MnvCheckboxGroupOrientation = 'vertical' | 'horizontal';

const CHECKBOX_GROUP_ORIENTATION_CLASSES: Record<MnvCheckboxGroupOrientation, string> = {
  vertical: 'flex flex-col gap-tight',
  horizontal: 'flex flex-row flex-wrap gap-default',
};

@Component({
  selector: 'mnv-checkbox-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: MnvCheckboxGroupDirective,
      inputs: [
        'value',
        'disabled',
        'required',
        'compareWith',
        'id',
        'aria-label',
        'aria-labelledby',
        'aria-describedby',
      ],
      outputs: ['valueChange'],
    },
  ],
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvCheckboxGroupComponent<T = unknown> {
  readonly orientation = input<MnvCheckboxGroupOrientation>('vertical');
  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn(CHECKBOX_GROUP_ORIENTATION_CLASSES[this.orientation()], this.class()),
  );
}
