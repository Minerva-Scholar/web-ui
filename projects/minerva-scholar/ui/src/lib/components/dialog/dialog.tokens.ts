import { InjectionToken, signal, TemplateRef, Type } from '@angular/core';
import { NgpDialogRef } from 'ng-primitives/dialog';
import { firstValueFrom } from 'rxjs';

export type MnvDialogSize = 'sm' | 'md' | 'lg' | 'xl';

export interface MnvDialogConfig<TData = unknown> {
  data?: TData;
  size?: MnvDialogSize;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  ariaLabel?: string;
  class?: string;
}

export class MnvDialogRef<TResult = unknown> {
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
    void this.#ngpDialogRef.close(result);
  }

  afterClosed(): Promise<TResult | undefined> {
    return this.#afterClosedPromise;
  }
}

export interface MnvDialogTemplateContext<TData = unknown, TResult = unknown> {
  $implicit: TData | undefined;
  dialogRef: MnvDialogRef<TResult>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MNV_DIALOG_DATA = new InjectionToken<any>('MNV_DIALOG_DATA');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MNV_DIALOG_REF = new InjectionToken<MnvDialogRef<any>>('MNV_DIALOG_REF');

export interface MnvDialogShellData<TData = unknown, TResult = unknown> {
  readonly content: Type<unknown> | TemplateRef<unknown>;
  readonly data: TData | undefined;
  readonly size: MnvDialogSize;
  readonly closeOnBackdrop: boolean;
  readonly ariaLabel: string | undefined;
  readonly panelClass: string;
  readonly resolveDialogRef: (
    ngpDialogRef: NgpDialogRef<unknown, TResult>,
  ) => MnvDialogRef<TResult>;
}

export interface MnvDialogShellBridge {
  readonly registerTitleId: (id: string) => void;
  readonly unregisterTitleId: (id: string) => void;
}

export const MNV_DIALOG_SHELL_BRIDGE = new InjectionToken<MnvDialogShellBridge>(
  'MNV_DIALOG_SHELL_BRIDGE',
);
