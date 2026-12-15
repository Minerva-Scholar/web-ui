import { Directive, OnInit } from '@angular/core';
import { injectSubmenuTriggerState, NgpSubmenuTrigger } from 'ng-primitives/menu';
import { resolveMenuFlip } from './menu-placement';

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
export class MnvSubmenuTriggerDirective implements OnInit {
  private readonly triggerState = injectSubmenuTriggerState();

  ngOnInit(): void {
    const state = this.triggerState();
    state.setFlip(resolveMenuFlip(state.placement()));
  }
}
