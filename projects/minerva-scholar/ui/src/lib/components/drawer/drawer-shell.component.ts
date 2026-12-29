import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  TemplateRef,
  Type,
  viewChild,
} from '@angular/core';
import { injectDialogRef, NgpDialog, NgpDialogOverlay } from 'ng-primitives/dialog';
import { cn } from '../../utils/cn';
import { MnvComponentOutletDirective } from '../../utils/component-outlet.directive';
import { MnvOverlaySize } from '../overlay';
import {
  createOverlayContext,
  OVERLAY_CONTEXT,
  SECTION_WRAPPER_CLASSES,
} from '../overlay/overlay-context';
import { OverlayShellData } from '../overlay/overlay-opener';
import { MNV_DRAWER_DATA, MNV_DRAWER_REF, MnvDrawerOptions, MnvDrawerSide } from './drawer.tokens';

const DEFAULT_CLOSE_LABEL = 'Fechar painel';

const BACKDROP_BASE_CLASSES =
  'fixed inset-0 z-50 flex bg-foreground/40 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0 data-[exit]:opacity-0';

const BACKDROP_SIDE_CLASSES: Record<MnvDrawerSide, string> = {
  left: 'justify-start',
  right: 'justify-end',
};

const PANEL_BASE_CLASSES =
  'h-full w-full max-w-[90vw] flex flex-col bg-surface text-foreground shadow-lg overflow-hidden transition-transform duration-200 ease-out motion-reduce:transition-none';

const COMPONENT_HOST_CLASSES = '[&>*]:flex [&>*]:flex-col [&>*]:flex-1 [&>*]:min-h-0 [&>*]:h-full';

const PANEL_SIDE_CLASSES: Record<MnvDrawerSide, string> = {
  left: 'border-r border-default starting:-translate-x-full data-[exit]:-translate-x-full',
  right: 'border-l border-default starting:translate-x-full data-[exit]:translate-x-full',
};

const PANEL_SIZE_CLASSES: Record<MnvOverlaySize, string> = {
  sm: 'sm:w-1/4 sm:min-w-72',
  md: 'sm:w-1/3 sm:min-w-80',
  lg: 'sm:w-1/2',
  xl: 'sm:w-2/3',
};

@Component({
  selector: 'mnv-drawer-shell',
  imports: [MnvComponentOutletDirective, NgTemplateOutlet, NgpDialogOverlay, NgpDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
  template: `
    <!-- Dentro do @if, os elementos entram na página já com as classes, e a animação de entrada acontece. -->
    @if (shellData) {
      <div
        [class]="backdropClass()"
        ngpDialogOverlay
        [ngpDialogOverlayCloseOnClick]="shellData.closeOnBackdrop"
        (pointerdown)="onBackdropPointerDown()"
        (pointercancel)="onBackdropPointerCancel()"
        (click)="onBackdropClick($event)"
      >
        <div
          [class]="panelClass()"
          ngpDialog
          ngpDialogRole="dialog"
          [ngpDialogModal]="true"
          [attr.aria-label]="shellData.ariaLabel || null"
        >
          @if (componentContent(); as componentType) {
            <ng-container
              [mnvComponentOutlet]="componentType"
              [mnvComponentOutletInjector]="contentInjector"
              [mnvComponentOutletBindings]="shellData.bindings"
            />
          } @else if (templateContent(); as templateRef) {
            <ng-container
              [ngTemplateOutlet]="templateRef"
              [ngTemplateOutletContext]="templateContext"
              [ngTemplateOutletInjector]="contentInjector"
            />
          }
        </div>
      </div>
    }
  `,
})
export class MnvDrawerShellComponent {
  private readonly ngpDialogRef = injectDialogRef<OverlayShellData<Required<MnvDrawerOptions>>>();
  protected readonly shellData = this.ngpDialogRef.data;
  private readonly drawerRef = this.shellData.resolveRef(this.ngpDialogRef);
  private readonly ngpDialog = viewChild(NgpDialog);
  protected readonly contentInjector = Injector.create({
    parent: inject(Injector),
    providers: [
      { provide: MNV_DRAWER_DATA, useValue: this.shellData.data },
      { provide: MNV_DRAWER_REF, useValue: this.drawerRef },
      {
        provide: OVERLAY_CONTEXT,
        useValue: createOverlayContext({
          dialog: this.ngpDialog,
          ref: this.drawerRef,
          closeLabel: DEFAULT_CLOSE_LABEL,
          ariaLabel: this.shellData.ariaLabel,
        }),
      },
    ],
  });

  private sawPointerDown = false;

  protected readonly componentContent = computed<Type<unknown> | null>(() =>
    this.shellData.content instanceof TemplateRef ? null : this.shellData.content,
  );

  protected readonly templateContent = computed<TemplateRef<unknown> | null>(() =>
    this.shellData.content instanceof TemplateRef ? this.shellData.content : null,
  );

  protected readonly templateContext = {
    $implicit: this.drawerRef,
    data: this.shellData.data,
    close: (result?: unknown) => this.drawerRef.close(result),
  };

  protected readonly backdropClass = computed(() =>
    cn(BACKDROP_BASE_CLASSES, BACKDROP_SIDE_CLASSES[this.shellData.options.side]),
  );

  protected readonly panelClass = computed(() =>
    cn(
      PANEL_BASE_CLASSES,
      SECTION_WRAPPER_CLASSES,
      PANEL_SIDE_CLASSES[this.shellData.options.side],
      PANEL_SIZE_CLASSES[this.shellData.size],
      this.componentContent() ? COMPONENT_HOST_CLASSES : '',
      this.shellData.panelClass,
    ),
  );

  protected onBackdropPointerDown(): void {
    this.sawPointerDown = true;
  }

  protected onBackdropPointerCancel(): void {
    this.sawPointerDown = false;
  }

  protected onBackdropClick(event: MouseEvent): void {
    const hadPointerDown = this.sawPointerDown;
    this.sawPointerDown = false;
    if (
      !hadPointerDown &&
      this.shellData.closeOnBackdrop &&
      !this.drawerRef.closePrevented() &&
      event.target === event.currentTarget
    ) {
      this.drawerRef.close();
    }
  }
}
