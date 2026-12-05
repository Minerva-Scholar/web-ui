import {
  ApplicationRef,
  Injectable,
  Injector,
  TemplateRef,
  Type,
  ViewContainerRef,
  inject,
  signal,
} from '@angular/core';
import { NgpDialogManager, NgpDialogRef } from 'ng-primitives/dialog';
import { MnvDrawerShellComponent } from './drawer-shell.component';
import {
  MNV_DRAWER_DATA,
  MNV_DRAWER_REF,
  MNV_DRAWER_SHELL_CONFIG,
  MnvDrawerConfig,
  MnvDrawerRef,
  MnvDrawerShellConfig,
} from './drawer.tokens';

@Injectable({ providedIn: 'root' })
export class MnvDrawerService {
  private readonly applicationRef = inject(ApplicationRef);
  private readonly dialogManager = inject(NgpDialogManager);
  private readonly injector = inject(Injector);

  open<TData = unknown, TResult = unknown>(
    content: Type<unknown> | TemplateRef<unknown>,
    config?: MnvDrawerConfig<TData>,
  ): MnvDrawerRef<TResult> {
    const side = config?.side ?? 'right';
    const size = config?.size ?? 'md';
    const closeOnBackdrop = config?.closeOnBackdrop ?? true;
    const closeOnEscape = config?.closeOnEscape ?? true;

    const closedSignal = signal(false);
    let resolveAfterClosed!: (value: TResult | undefined) => void;
    const afterClosedPromise = new Promise<TResult | undefined>((resolve) => {
      resolveAfterClosed = resolve;
    });

    let ngpDialogRef: NgpDialogRef<unknown, TResult> | undefined;
    let pendingClose: { triggered: boolean; result?: TResult } = { triggered: false };

    const drawerRef: MnvDrawerRef<TResult> = {
      closed: closedSignal.asReadonly(),
      close: (result?: TResult) => {
        if (closedSignal()) {
          return;
        }
        closedSignal.set(true);
        if (ngpDialogRef) {
          void ngpDialogRef.close(result);
        } else {
          pendingClose = { triggered: true, result };
        }
      },
      afterClosed: () => afterClosedPromise,
    };

    const shellConfig: MnvDrawerShellConfig = {
      content,
      data: config?.data,
      side,
      size,
      closeOnBackdrop,
      ariaLabel: config?.ariaLabel,
      class: config?.class,
    };

    const parentInjector = config?.injector ?? config?.viewContainerRef?.injector ?? this.injector;
    const hasViewContainerRef =
      this.applicationRef.components.length > 0 ||
      Boolean(config?.viewContainerRef) ||
      Boolean(parentInjector.get(ViewContainerRef, null, { optional: true }));

    const shellInjector = Injector.create({
      parent: parentInjector,
      providers: [
        { provide: MNV_DRAWER_REF, useValue: drawerRef },
        { provide: MNV_DRAWER_DATA, useValue: config?.data },
        { provide: MNV_DRAWER_SHELL_CONFIG, useValue: shellConfig },
        ...(hasViewContainerRef ? [] : [{ provide: ViewContainerRef, useValue: undefined }]),
      ],
    });

    ngpDialogRef = this.dialogManager.open<unknown, TResult>(MnvDrawerShellComponent, {
      data: config?.data,
      modal: true,
      role: 'dialog',
      closeOnEscape,
      closeOnOutsideClick: closeOnBackdrop,
      closeOnClick: closeOnBackdrop,
      injector: shellInjector,
      ...(config?.viewContainerRef ? { viewContainerRef: config.viewContainerRef } : {}),
    });

    const portal = ngpDialogRef.portal as { detectChanges?: () => void } | null;
    portal?.detectChanges?.();

    ngpDialogRef.closed.subscribe(() => {
      closedSignal.set(true);
    });

    ngpDialogRef.afterClosed.subscribe({
      next: (result) => resolveAfterClosed(result),
      complete: () => resolveAfterClosed(undefined),
    });

    if (pendingClose.triggered) {
      void ngpDialogRef.close(pendingClose.result);
    }

    return drawerRef;
  }
}
