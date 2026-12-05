import { inject, Injectable, TemplateRef, Type } from '@angular/core';
import { NgpDialogManager, NgpDialogRef } from 'ng-primitives/dialog';
import { MnvDialogShellComponent } from './dialog-shell.component';
import {
  MnvDialogConfig,
  MnvDialogRef,
  MnvDialogShellData,
  MnvDialogSize,
} from './dialog.tokens';

@Injectable({ providedIn: 'root' })
export class MnvDialogService {
  private readonly dialogManager = inject(NgpDialogManager);

  open<TData = unknown, TResult = unknown>(
    content: Type<unknown> | TemplateRef<unknown>,
    config?: MnvDialogConfig<TData>,
  ): MnvDialogRef<TResult> {
    const resolvedSize: MnvDialogSize = config?.size ?? 'md';
    const closeOnBackdrop = config?.closeOnBackdrop ?? true;
    const closeOnEscape = config?.closeOnEscape ?? true;

    let dialogRef: MnvDialogRef<TResult> | undefined;

    const shellData: MnvDialogShellData<TData, TResult> = {
      content,
      data: config?.data,
      size: resolvedSize,
      closeOnBackdrop,
      ariaLabel: config?.ariaLabel,
      panelClass: config?.class ?? '',
      resolveDialogRef: (ngpRef) => {
        dialogRef ??= new MnvDialogRef<TResult>(ngpRef);
        return dialogRef;
      },
    };

    const ngpDialogRef = this.dialogManager.open(MnvDialogShellComponent, {
      data: shellData,
      closeOnEscape,
      closeOnOutsideClick: closeOnBackdrop,
      closeOnClick: closeOnBackdrop,
      role: 'dialog',
      modal: true,
    });

    return shellData.resolveDialogRef(ngpDialogRef as NgpDialogRef<unknown, TResult>);
  }
}
