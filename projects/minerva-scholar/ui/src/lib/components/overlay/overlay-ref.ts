import { signal } from '@angular/core';
import { NgpDialogRef } from 'ng-primitives/dialog';
import { firstValueFrom } from 'rxjs';
import { MnvOverlayRef } from './overlay.types';

export class OverlayRef<TResult = unknown> implements MnvOverlayRef<TResult> {
  readonly #ngpDialogRef: NgpDialogRef<unknown, TResult>;
  readonly #closed = signal(false);
  readonly #afterClosedPromise: Promise<TResult | undefined>;
  readonly closed = this.#closed.asReadonly();

  constructor(ngpDialogRef: NgpDialogRef<unknown, TResult>) {
    this.#ngpDialogRef = ngpDialogRef;
    this.#ngpDialogRef.closed.subscribe(() => {
      this.#closed.set(true);
    });
    this.#afterClosedPromise = firstValueFrom(this.#ngpDialogRef.afterClosed, {
      defaultValue: undefined,
    });
  }

  close(result?: TResult): void {
    if (this.#closed()) {
      return;
    }
    void this.#ngpDialogRef.close(result);
  }

  afterClosed(): Promise<TResult | undefined> {
    return this.#afterClosedPromise;
  }
}
