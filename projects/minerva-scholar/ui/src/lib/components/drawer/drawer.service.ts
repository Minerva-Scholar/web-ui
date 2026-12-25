import { inject, Injectable, TemplateRef, Type } from '@angular/core';
import { MnvOverlayConfig, MnvOverlayRef } from '../overlay';
import { OverlayOpener } from '../overlay/overlay-opener';
import { MnvDrawerShellComponent } from './drawer-shell.component';
import { MnvDrawerOptions } from './drawer.tokens';

@Injectable({ providedIn: 'root' })
export class MnvDrawerService {
  private readonly opener = inject(OverlayOpener);

  open<TData = unknown, TResult = unknown>(
    content: Type<unknown> | TemplateRef<unknown>,
    config?: MnvOverlayConfig<TData>,
    options?: MnvDrawerOptions,
  ): MnvOverlayRef<TResult> {
    return this.opener.open(
      {
        name: 'MnvDrawer',
        component: MnvDrawerShellComponent,
        options: { side: options?.side ?? 'right' },
      },
      content,
      config,
    );
  }
}
