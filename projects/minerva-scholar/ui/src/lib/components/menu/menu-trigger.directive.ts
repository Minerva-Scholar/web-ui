import { computed, Directive, OnInit } from '@angular/core';
import { injectMenuTriggerState, NgpMenuTrigger } from 'ng-primitives/menu';
import { resolveMenuFlip } from './menu-placement';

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
export class MnvMenuTriggerDirective implements OnInit {
  private readonly triggerState = injectMenuTriggerState();

  readonly open = computed(() => this.triggerState().open());

  ngOnInit(): void {
    const state = this.triggerState();
    state.setFlip(resolveMenuFlip(state.placement()));
  }
}
