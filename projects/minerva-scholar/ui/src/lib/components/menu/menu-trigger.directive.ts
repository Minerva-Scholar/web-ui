import { Directive } from '@angular/core';
import { NgpMenuTrigger } from 'ng-primitives/menu';

export type MnvMenuPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'right'
  | 'right-start'
  | 'right-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end';

@Directive({
  selector: '[mnvMenuTrigger]',
  exportAs: 'mnvMenuTrigger',
  hostDirectives: [
    {
      directive: NgpMenuTrigger,
      inputs: ['ngpMenuTrigger: mnvMenuTrigger', 'ngpMenuTriggerPlacement: placement'],
    },
  ],
})
export class MnvMenuTriggerDirective {}
