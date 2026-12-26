import { NgTemplateOutlet } from '@angular/common';
import {
  Binding,
  ChangeDetectionStrategy,
  Component,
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
import { MNV_DIALOG_DATA, MNV_DIALOG_REF, MnvDialogTemplateContext } from './dialog.tokens';

const DEFAULT_CLOSE_LABEL = 'Fechar diálogo';

const DIALOG_OVERLAY_CLASSES =
  'fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40';

const DIALOG_PANEL_BASE_CLASSES =
  'w-full max-h-[85vh] flex flex-col bg-surface text-foreground border border-default rounded-lg shadow-lg overflow-hidden';

const DIALOG_COMPONENT_HOST_CLASSES = '[&>*]:flex [&>*]:flex-col [&>*]:flex-1 [&>*]:min-h-0';

const DIALOG_SIZE_CLASSES: Record<MnvOverlaySize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
};

@Component({
  selector: 'mnv-dialog-shell',
  imports: [MnvComponentOutletDirective, NgTemplateOutlet, NgpDialogOverlay, NgpDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div ngpDialogOverlay [ngpDialogOverlayCloseOnClick]="closeOnBackdrop" [class]="overlayClass">
      <div ngpDialog [class]="panelClass" [attr.aria-label]="ariaLabel || null">
        @if (templateContent; as template) {
          <ng-container
            [ngTemplateOutlet]="template"
            [ngTemplateOutletContext]="templateContext"
            [ngTemplateOutletInjector]="contentInjector"
          />
        } @else if (componentContent; as component) {
          <ng-container
            [mnvComponentOutlet]="component"
            [mnvComponentOutletInjector]="contentInjector"
            [mnvComponentOutletBindings]="componentBindings"
          />
        }
      </div>
    </div>
  `,
})
export class MnvDialogShellComponent {
  private readonly ngpDialogRef = injectDialogRef<OverlayShellData>();
  private readonly injector = inject(Injector);
  private readonly ngpDialog = viewChild(NgpDialog);

  protected readonly overlayClass = DIALOG_OVERLAY_CLASSES;
  protected readonly panelClass: string;
  protected readonly closeOnBackdrop: boolean;
  protected readonly ariaLabel: string | undefined;
  protected readonly templateContent: TemplateRef<unknown> | null;
  protected readonly componentContent: Type<unknown> | null;
  protected readonly componentBindings: Binding[];
  protected readonly templateContext: MnvDialogTemplateContext<unknown, unknown>;
  protected readonly contentInjector: Injector;

  constructor() {
    const shellData = this.ngpDialogRef.data;
    const dialogRef = shellData.resolveRef(this.ngpDialogRef);

    this.closeOnBackdrop = shellData.closeOnBackdrop;
    this.ariaLabel = shellData.ariaLabel;
    this.templateContent = shellData.content instanceof TemplateRef ? shellData.content : null;
    this.componentContent = shellData.content instanceof TemplateRef ? null : shellData.content;
    this.componentBindings = shellData.bindings;
    this.panelClass = cn(
      DIALOG_PANEL_BASE_CLASSES,
      SECTION_WRAPPER_CLASSES,
      DIALOG_SIZE_CLASSES[shellData.size],
      this.componentContent ? DIALOG_COMPONENT_HOST_CLASSES : '',
      shellData.panelClass,
    );
    this.templateContext = {
      $implicit: shellData.data,
      dialogRef,
    };

    this.contentInjector = Injector.create({
      parent: this.injector,
      providers: [
        { provide: MNV_DIALOG_DATA, useValue: shellData.data },
        { provide: MNV_DIALOG_REF, useValue: dialogRef },
        {
          provide: OVERLAY_CONTEXT,
          useValue: createOverlayContext({
            dialog: this.ngpDialog,
            ref: dialogRef,
            closeLabel: DEFAULT_CLOSE_LABEL,
            ariaLabel: this.ariaLabel,
          }),
        },
      ],
    });
  }
}
