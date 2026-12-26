import { inject, Injectable, TemplateRef, Type } from '@angular/core';
import {
  RequiredComponentBindings,
  UntypedComponentBindings,
} from '../../utils/component-bindings';
import { MnvOverlayConfig, MnvOverlayRef } from '../overlay';
import { OverlayOpener } from '../overlay/overlay-opener';
import { MnvDialogShellComponent } from './dialog-shell.component';

@Injectable({ providedIn: 'root' })
export class MnvDialogService {
  private readonly opener = inject(OverlayOpener);

  open<TContent, TResult = unknown>(
    content: Type<TContent>,
    config: MnvOverlayConfig & RequiredComponentBindings<TContent>,
  ): MnvOverlayRef<TResult>;
  open<TData = unknown, TResult = unknown>(
    content: Type<unknown> | TemplateRef<unknown>,
    config?: MnvOverlayConfig<TData>,
  ): MnvOverlayRef<TResult>;
  open<TResult>(
    content: Type<unknown> | TemplateRef<unknown>,
    config?: MnvOverlayConfig & UntypedComponentBindings,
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
