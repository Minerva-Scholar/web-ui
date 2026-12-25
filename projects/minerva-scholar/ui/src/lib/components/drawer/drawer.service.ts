import { inject, Injectable, TemplateRef, Type } from '@angular/core';
import { OverlayOpener } from '../overlay/overlay-opener';
import { MnvDrawerShellComponent } from './drawer-shell.component';
import { MnvDrawerConfig, MnvDrawerRef } from './drawer.tokens';

@Injectable({ providedIn: 'root' })
export class MnvDrawerService {
  private readonly opener = inject(OverlayOpener);

  open<TData = unknown, TResult = unknown>(
    content: Type<unknown> | TemplateRef<unknown>,
    config?: MnvDrawerConfig<TData>,
  ): MnvDrawerRef<TResult> {
    return this.opener.open(
      {
        component: MnvDrawerShellComponent,
        options: { side: config?.side ?? 'right' },
      },
      content,
      config,
    );
  }
}
