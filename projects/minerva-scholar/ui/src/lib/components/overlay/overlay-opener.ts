import {
  ApplicationRef,
  inject,
  Injectable,
  Injector,
  TemplateRef,
  Type,
  ViewContainerRef,
} from '@angular/core';
import { NgpDialogManager, NgpDialogRef } from 'ng-primitives/dialog';
import { OverlayRef } from './overlay-ref';

type OverlaySize = 'sm' | 'md' | 'lg' | 'xl';

export type OverlayContent = Type<unknown> | TemplateRef<unknown>;

export interface OverlayConfig {
  readonly data?: unknown;
  readonly size?: OverlaySize;
  readonly closeOnBackdrop?: boolean;
  readonly closeOnEscape?: boolean;
  readonly ariaLabel?: string;
  readonly class?: string;
  readonly injector?: Injector;
  readonly viewContainerRef?: ViewContainerRef;
}

export interface OverlayShell<TOptions> {
  readonly component: Type<unknown>;
  readonly options: TOptions;
}

export interface OverlayShellData<TOptions = undefined> {
  readonly content: OverlayContent;
  readonly data: unknown;
  readonly size: OverlaySize;
  readonly closeOnBackdrop: boolean;
  readonly ariaLabel: string | undefined;
  readonly panelClass: string;
  readonly options: TOptions;
  readonly resolveRef: (ngpDialogRef: NgpDialogRef) => OverlayRef;
}

@Injectable({ providedIn: 'root' })
export class OverlayOpener {
  private readonly applicationRef = inject(ApplicationRef);
  private readonly dialogManager = inject(NgpDialogManager);
  private readonly injector = inject(Injector);

  open<TResult, TOptions>(
    shell: OverlayShell<TOptions>,
    content: OverlayContent,
    config: OverlayConfig | undefined,
  ): OverlayRef<TResult> {
    const closeOnBackdrop = config?.closeOnBackdrop ?? true;
    const closeOnEscape = config?.closeOnEscape ?? true;

    let overlayRef: OverlayRef | undefined;

    const shellData: OverlayShellData<TOptions> = {
      content,
      data: config?.data,
      size: config?.size ?? 'md',
      closeOnBackdrop,
      ariaLabel: config?.ariaLabel,
      panelClass: config?.class ?? '',
      options: shell.options,
      resolveRef: (ngpDialogRef) => (overlayRef ??= new OverlayRef(ngpDialogRef)),
    };

    const ngpDialogRef = this.dialogManager.open(shell.component, {
      data: shellData,
      closeOnEscape,
      closeOnOutsideClick: closeOnBackdrop,
      closeOnClick: closeOnBackdrop,
      role: 'dialog',
      modal: true,
      ...this.resolveHost(config),
    });

    return shellData.resolveRef(ngpDialogRef as NgpDialogRef) as OverlayRef<TResult>;
  }

  private resolveHost(config: OverlayConfig | undefined): {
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
