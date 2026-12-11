import { Directive } from '@angular/core';
import { NgpSubmenuTrigger } from 'ng-primitives/menu';

@Directive({
  selector: '[mnvSubmenuTrigger]',
  exportAs: 'mnvSubmenuTrigger',
  hostDirectives: [
    {
      directive: NgpSubmenuTrigger,
      inputs: ['ngpSubmenuTrigger: mnvSubmenuTrigger', 'ngpSubmenuTriggerDisabled: disabled'],
    },
  ],
})
export class MnvSubmenuTriggerDirective {}
