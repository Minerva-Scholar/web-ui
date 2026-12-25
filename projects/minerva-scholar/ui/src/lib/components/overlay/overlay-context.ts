import { DestroyRef, effect, inject, InjectionToken, Signal } from '@angular/core';
import type { NgpDialog } from 'ng-primitives/dialog';
import { uniqueId } from 'ng-primitives/utils';

export const SECTION_WRAPPER_CLASSES =
  '[&_:has([data-mnv-section=body])]:flex [&_:has([data-mnv-section=body])]:flex-col [&_:has([data-mnv-section=body])]:flex-1 [&_:has([data-mnv-section=body])]:min-h-0';

export interface OverlayContext {
  readonly closeLabel: string;
  readonly closePrevented: Signal<boolean>;
  readonly close: () => void;
  readonly registerTitleId: (id: string) => void;
  readonly unregisterTitleId: (id: string) => void;
}

export interface OverlayContextOptions {
  readonly dialog: Signal<NgpDialog | undefined>;
  readonly ref: { readonly closePrevented: Signal<boolean>; close(): void };
  readonly closeLabel: string;
  readonly ariaLabel: string | undefined;
}

export const OVERLAY_CONTEXT = new InjectionToken<OverlayContext>('OVERLAY_CONTEXT');

export function createOverlayContext({
  dialog,
  ref,
  closeLabel,
  ariaLabel,
}: OverlayContextOptions): OverlayContext {
  const pendingIds = new Set<string>();
  const registeredIds = new Set<string>();

  const label = (target: NgpDialog, id: string): void => {
    if (!registeredIds.has(id)) {
      registeredIds.add(id);
      target.setLabelledBy(id);
    }
  };

  effect(() => {
    const target = dialog();
    if (!target) {
      return;
    }
    pendingIds.forEach((id) => label(target, id));
    pendingIds.clear();
  });

  return {
    closeLabel,
    closePrevented: ref.closePrevented,
    close: () => ref.close(),
    registerTitleId: (id) => {
      if (ariaLabel) {
        return;
      }
      const target = dialog();
      if (target) {
        label(target, id);
      } else {
        pendingIds.add(id);
      }
    },
    unregisterTitleId: (id) => {
      pendingIds.delete(id);
      if (registeredIds.delete(id)) {
        dialog()?.removeLabelledBy(id);
      }
    },
  };
}

export function registerOverlayTitle(context: OverlayContext | null): string {
  const id = uniqueId('mnv-overlay-title');
  context?.registerTitleId(id);
  inject(DestroyRef).onDestroy(() => context?.unregisterTitleId(id));
  return id;
}
