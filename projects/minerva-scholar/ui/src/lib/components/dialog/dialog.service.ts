import { inject, Injectable, TemplateRef, Type } from '@angular/core';
import { MnvOverlayConfig, MnvOverlayRef } from '../overlay';
import { OverlayOpener } from '../overlay/overlay-opener';
import { MnvDialogShellComponent } from './dialog-shell.component';

@Injectable({ providedIn: 'root' })
export class MnvDialogService {
  private readonly opener = inject(OverlayOpener);

  open<TData = unknown, TResult = unknown>(
    content: Type<unknown> | TemplateRef<unknown>,
    config?: MnvOverlayConfig<TData>,
  ): MnvOverlayRef<TResult> {
    return this.opener.open(
      {
        name: 'MnvDialog',
        component: MnvDialogShellComponent,
        options: undefined,
      },
      content,
      config,
    );
  }
}
