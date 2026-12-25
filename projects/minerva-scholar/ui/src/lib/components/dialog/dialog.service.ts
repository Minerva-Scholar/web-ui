import { inject, Injectable, TemplateRef, Type } from '@angular/core';
import { OverlayOpener } from '../overlay/overlay-opener';
import { MnvDialogShellComponent } from './dialog-shell.component';
import { MnvDialogConfig, MnvDialogRef } from './dialog.tokens';

@Injectable({ providedIn: 'root' })
export class MnvDialogService {
  private readonly opener = inject(OverlayOpener);

  open<TData = unknown, TResult = unknown>(
    content: Type<unknown> | TemplateRef<unknown>,
    config?: MnvDialogConfig<TData>,
  ): MnvDialogRef<TResult> {
    return this.opener.open(
      {
        component: MnvDialogShellComponent,
        options: undefined,
      },
      content,
      config,
    );
  }
}
