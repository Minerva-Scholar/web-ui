import {
  afterNextRender,
  DestroyRef,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  runInInjectionContext,
  untracked,
} from '@angular/core';
import { ngpFocusTrap } from 'ng-primitives/focus-trap';

// O mesmo elemento é barra lateral no desktop e modal no mobile: a armadilha só pode existir
// enquanto ele é modal, por isso vive em um injetor próprio, criado e destruído com ela.
@Directive({ selector: '[mnvSidebarFocusTrap]' })
export class MnvSidebarFocusTrapDirective {
  private readonly document = inject(DOCUMENT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  readonly active = input.required<boolean>({ alias: 'mnvSidebarFocusTrap' });
  readonly fallbackFocusTarget = input<HTMLElement | undefined>(undefined);

  constructor() {
    effect((onCleanup) => {
      if (!this.active()) {
        return;
      }

      const previouslyFocused = this.document.activeElement;
      const trapInjector = Injector.create({ providers: [], parent: this.injector });
      untracked(() => runInInjectionContext(trapInjector, () => ngpFocusTrap({})));

      onCleanup(() => {
        trapInjector.destroy();
        this.element.removeAttribute('tabindex');
        this.element.removeAttribute('data-focus-trap');
        untracked(() => this.scheduleFocusReturn(previouslyFocused));
      });
    });
  }

  private scheduleFocusReturn(previouslyFocused: Element | null): void {
    if (this.destroyRef.destroyed) {
      return;
    }

    afterNextRender(
      {
        write: () => {
          if (this.element.hasAttribute('inert') && this.isFocusLeftBehind()) {
            this.returnFocus(previouslyFocused);
          }
        },
      },
      { injector: this.injector },
    );
  }

  private isFocusLeftBehind(): boolean {
    const focused = this.document.activeElement;
    return (
      !focused ||
      focused === this.document.body ||
      this.element.contains(focused) ||
      this.isInClosingMenu(focused)
    );
  }

  // Com a gaveta aberta, só um menu aberto por ela recebe foco fora dela, e escolher um item fecha
  // os dois: o menu ainda está no DOM aqui, mas o gatilho que receberia o foco já está `inert`.
  private isInClosingMenu(focused: Element): boolean {
    return focused.closest('[role="menu"]') !== null;
  }

  private returnFocus(previouslyFocused: Element | null): void {
    if (
      previouslyFocused instanceof HTMLElement &&
      previouslyFocused !== this.document.body &&
      !this.element.contains(previouslyFocused)
    ) {
      previouslyFocused.focus({ preventScroll: true });
      if (this.document.activeElement === previouslyFocused) {
        return;
      }
    }

    this.fallbackFocusTarget()?.focus({ preventScroll: true });
  }
}
