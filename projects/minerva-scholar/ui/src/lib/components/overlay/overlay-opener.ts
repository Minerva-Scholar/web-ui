import {
  ApplicationRef,
  Binding,
  inject,
  Injectable,
  Injector,
  TemplateRef,
  Type,
  ViewContainerRef,
} from '@angular/core';
import { NgpDialogManager, NgpDialogRef } from 'ng-primitives/dialog';
import { NGP_MODAL_EXEMPT_ATTRIBUTE } from 'ng-primitives/portal';
import { createComponentBindings, UntypedComponentBindings } from '../../utils/component-bindings';
import { OverlayRef } from './overlay-ref';
import { MnvOverlayConfig, MnvOverlayRef, MnvOverlaySize } from './overlay.types';

export type OverlayContent = Type<unknown> | TemplateRef<unknown>;

export interface OverlayShell<TOptions> {
  readonly name: string;
  readonly component: Type<unknown>;
  readonly options: TOptions;
}

export interface OverlayShellData<TOptions = undefined> {
  readonly content: OverlayContent;
  readonly bindings: Binding[];
  readonly data: unknown;
  readonly size: MnvOverlaySize;
  readonly closeOnBackdrop: boolean;
  readonly ariaLabel: string | undefined;
  readonly panelClass: string;
  readonly options: TOptions;
  readonly resolveRef: (ngpDialogRef: NgpDialogRef) => MnvOverlayRef;
}

function isFromExemptRegion({ target }: Event): boolean {
  return target instanceof Element && target.closest(`[${NGP_MODAL_EXEMPT_ATTRIBUTE}]`) !== null;
}

@Injectable({ providedIn: 'root' })
export class OverlayOpener {
  private readonly applicationRef = inject(ApplicationRef);
  private readonly dialogManager = inject(NgpDialogManager);
  private readonly injector = inject(Injector);

  open<TResult, TOptions>(
    shell: OverlayShell<TOptions>,
    content: OverlayContent,
    config: (MnvOverlayConfig & UntypedComponentBindings) | undefined,
  ): MnvOverlayRef<TResult> {
    const closeOnBackdrop = config?.closeOnBackdrop ?? true;
    const closeOnEscape = config?.closeOnEscape ?? true;

    let overlayRef: MnvOverlayRef | undefined;
    const allowsDismiss = (): boolean => !overlayRef?.closePrevented();

    const shellData: OverlayShellData<TOptions> = {
      content,
      bindings: createComponentBindings(config),
      data: config?.data,
      size: config?.size ?? 'md',
      closeOnBackdrop,
      ariaLabel: config?.ariaLabel,
      panelClass: config?.class ?? '',
      options: shell.options,
      resolveRef: (ngpDialogRef) => (overlayRef ??= new OverlayRef(ngpDialogRef, shell.name)),
    };

    const ngpDialogRef = this.dialogManager.open(shell.component, {
      data: shellData,
      closeOnEscape: closeOnEscape && ((event) => allowsDismiss() && !isFromExemptRegion(event)),
      closeOnOutsideClick: closeOnBackdrop && allowsDismiss,
      closeOnClick: closeOnBackdrop,
      role: 'dialog',
      modal: true,
      ...this.resolveHost(config),
    });

    return shellData.resolveRef(ngpDialogRef as NgpDialogRef) as MnvOverlayRef<TResult>;
  }

  private resolveHost(config: MnvOverlayConfig | undefined): {
    injector: Injector;
    viewContainerRef?: ViewContainerRef;
  } {
    const viewContainerRef = config?.viewContainerRef;
    const parent = config?.injector ?? viewContainerRef?.injector ?? this.injector;
    const hasViewContainerRef =
      this.applicationRef.components.length > 0 ||
      Boolean(viewContainerRef) ||
      Boolean(parent.get(ViewContainerRef, null, { optional: true }));

    return {
      injector: hasViewContainerRef
        ? parent
        : Injector.create({
            parent,
            providers: [{ provide: ViewContainerRef, useValue: undefined }],
          }),
      ...(viewContainerRef ? { viewContainerRef } : {}),
    };
  }
}
