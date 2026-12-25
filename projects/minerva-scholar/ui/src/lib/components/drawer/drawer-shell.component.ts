import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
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
import { NgpDialog, NgpDialogOverlay } from 'ng-primitives/dialog';
import { cn } from '../../utils/cn';
import {
  createOverlayContext,
  OVERLAY_CONTEXT,
  SECTION_WRAPPER_CLASSES,
} from '../overlay/overlay-context';
import {
  MNV_DRAWER_REF,
  MNV_DRAWER_SHELL_CONFIG,
  MnvDrawerRef,
  MnvDrawerSide,
  MnvDrawerSize,
} from './drawer.tokens';

const DEFAULT_CLOSE_LABEL = 'Fechar painel';

const BACKDROP_BASE_CLASSES =
  'fixed inset-0 z-50 flex bg-foreground/40 transition-opacity duration-200 starting:opacity-0 data-[exit]:opacity-0';

const BACKDROP_SIDE_CLASSES: Record<MnvDrawerSide, string> = {
  left: 'justify-start',
  right: 'justify-end',
};

const PANEL_BASE_CLASSES =
  'h-full w-full max-w-[90vw] flex flex-col bg-surface text-foreground shadow-lg overflow-hidden transition-transform duration-200 ease-out';

const COMPONENT_HOST_CLASSES = '[&>*]:flex [&>*]:flex-col [&>*]:flex-1 [&>*]:min-h-0 [&>*]:h-full';

const PANEL_SIDE_CLASSES: Record<MnvDrawerSide, string> = {
  left: 'border-r border-default starting:-translate-x-full data-[exit]:-translate-x-full',
  right: 'border-l border-default starting:translate-x-full data-[exit]:translate-x-full',
};

const PANEL_SIZE_CLASSES: Record<MnvDrawerSize, string> = {
  sm: 'sm:w-1/4 sm:min-w-72',
  md: 'sm:w-1/3 sm:min-w-80',
  lg: 'sm:w-1/2',
  xl: 'sm:w-2/3',
};

@Component({
  selector: 'mnv-drawer-shell',
  imports: [NgComponentOutlet, NgTemplateOutlet, NgpDialogOverlay, NgpDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
  template: `
    <div
      [class]="backdropClass()"
      ngpDialogOverlay
      [ngpDialogOverlayCloseOnClick]="shellConfig.closeOnBackdrop"
      (pointerdown)="onBackdropPointerDown()"
      (pointercancel)="onBackdropPointerCancel()"
      (click)="onBackdropClick($event)"
    >
      <div
        [class]="panelClass()"
        ngpDialog
        ngpDialogRole="dialog"
        [ngpDialogModal]="true"
        [attr.aria-label]="shellConfig.ariaLabel || null"
      >
        @if (componentContent(); as componentType) {
          <ng-container
            [ngComponentOutlet]="componentType"
            [ngComponentOutletInjector]="contentInjector"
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
  `,
})
export class MnvDrawerShellComponent {
  protected readonly shellConfig = inject(MNV_DRAWER_SHELL_CONFIG);
  private readonly drawerRef = inject(MNV_DRAWER_REF) as MnvDrawerRef<unknown>;
  private readonly ngpDialog = viewChild(NgpDialog);
  protected readonly contentInjector = Injector.create({
    parent: inject(Injector),
    providers: [
      {
        provide: OVERLAY_CONTEXT,
        useValue: createOverlayContext({
          dialog: this.ngpDialog,
          ref: this.drawerRef,
          closeLabel: DEFAULT_CLOSE_LABEL,
          ariaLabel: this.shellConfig.ariaLabel,
        }),
      },
    ],
  });

  private sawPointerDown = false;

  protected readonly componentContent = computed<Type<unknown> | null>(() =>
    this.shellConfig.content instanceof TemplateRef ? null : this.shellConfig.content,
  );

  protected readonly templateContent = computed<TemplateRef<unknown> | null>(() =>
    this.shellConfig.content instanceof TemplateRef ? this.shellConfig.content : null,
  );

  protected readonly templateContext = {
    $implicit: this.drawerRef,
    data: this.shellConfig.data,
    close: (result?: unknown) => this.drawerRef.close(result),
  };

  protected readonly backdropClass = computed(() =>
    cn(BACKDROP_BASE_CLASSES, BACKDROP_SIDE_CLASSES[this.shellConfig.side]),
  );

  protected readonly panelClass = computed(() =>
    cn(
      PANEL_BASE_CLASSES,
      SECTION_WRAPPER_CLASSES,
      PANEL_SIDE_CLASSES[this.shellConfig.side],
      PANEL_SIZE_CLASSES[this.shellConfig.size],
      this.componentContent() ? COMPONENT_HOST_CLASSES : '',
      this.shellConfig.class,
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
      this.shellConfig.closeOnBackdrop &&
      event.target === event.currentTarget
    ) {
      this.drawerRef.close();
    }
  }
}
