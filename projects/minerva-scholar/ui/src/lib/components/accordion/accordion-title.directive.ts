import { Directive } from '@angular/core';

@Directive({
  selector: '[mnvAccordionTitle]',
  host: {
    class: 'flex min-w-0 flex-1 items-center gap-tight',
  },
})
export class MnvAccordionTitleDirective {}
