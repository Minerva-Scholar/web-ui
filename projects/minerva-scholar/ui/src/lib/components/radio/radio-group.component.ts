import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvRadioGroupDirective } from './radio-group.directive';
import { MnvRadioOrientation } from './radio-group.tokens';

const RADIO_GROUP_ORIENTATION_CLASSES: Record<MnvRadioOrientation, string> = {
  vertical: 'flex flex-col gap-tight',
  horizontal: 'flex flex-row flex-wrap gap-default',
};

@Component({
  selector: 'mnv-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: MnvRadioGroupDirective,
      inputs: [
        'value',
        'disabled',
        'required',
        'orientation',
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
export class MnvRadioGroupComponent<T = unknown> {
  private readonly group = inject<MnvRadioGroupDirective<T>>(MnvRadioGroupDirective, {
    self: true,
  });

  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn(RADIO_GROUP_ORIENTATION_CLASSES[this.group.orientation()], this.class()),
  );
}
