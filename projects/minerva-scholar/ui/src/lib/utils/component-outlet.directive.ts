import {
  Binding,
  Directive,
  inject,
  Injector,
  input,
  OnInit,
  Type,
  ViewContainerRef,
} from '@angular/core';

@Directive({
  selector: '[mnvComponentOutlet]',
})
export class MnvComponentOutletDirective implements OnInit {
  private readonly viewContainerRef = inject(ViewContainerRef);

  readonly component = input.required<Type<unknown>>({ alias: 'mnvComponentOutlet' });
  readonly injector = input.required<Injector>({ alias: 'mnvComponentOutletInjector' });
  readonly bindings = input.required<Binding[]>({ alias: 'mnvComponentOutletBindings' });

  ngOnInit(): void {
    this.viewContainerRef.createComponent(this.component(), {
      injector: this.injector(),
      bindings: this.bindings(),
    });
  }
}
