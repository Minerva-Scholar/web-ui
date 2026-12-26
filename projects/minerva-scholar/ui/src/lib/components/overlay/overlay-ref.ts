import { Signal, signal, untracked } from '@angular/core';
import { NgpDialogRef } from 'ng-primitives/dialog';
import { firstValueFrom } from 'rxjs';
import { createClosePrevention } from '../../utils/close-prevention';
import { MnvOverlayRef } from './overlay.types';

export class OverlayRef<TResult = unknown> implements MnvOverlayRef<TResult> {
  readonly #ngpDialogRef: NgpDialogRef<unknown, TResult>;
  readonly #closed = signal(false);
  readonly #closePrevention: ReturnType<typeof createClosePrevention>;
  readonly #afterClosedPromise: Promise<TResult | undefined>;
  readonly closed = this.#closed.asReadonly();
  readonly closePrevented: Signal<boolean>;

  constructor(ngpDialogRef: NgpDialogRef<unknown, TResult>, overlayName: string) {
    this.#ngpDialogRef = ngpDialogRef;
    this.#closePrevention = createClosePrevention(overlayName);
    this.closePrevented = this.#closePrevention.closePrevented;
    this.#ngpDialogRef.closed.subscribe(() => {
      this.#closed.set(true);
      this.#closePrevention.release();
    });
    this.#afterClosedPromise = firstValueFrom(this.#ngpDialogRef.afterClosed, {
      defaultValue: undefined,
    });
  }

  close(result?: TResult): void {
    untracked(() => {
      if (this.#closed() || !this.#closePrevention.allowsClose()) {
        return;
      }
      void this.#ngpDialogRef.close(result);
    });
  }

  preventCloseWhile(condition: Signal<boolean>): void {
    this.#closePrevention.preventCloseWhile(condition);
  }

  afterClosed(): Promise<TResult | undefined> {
    return this.#afterClosedPromise;
  }
}
