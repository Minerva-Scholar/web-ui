import { computed, DestroyRef, inject, isDevMode, Signal, signal } from '@angular/core';

export interface ClosePrevention {
  readonly closePrevented: Signal<boolean>;
  preventCloseWhile(condition: Signal<boolean>): void;
  allowsClose(): boolean;
  release(): void;
}

interface Registration {
  readonly condition: Signal<boolean>;
}

function injectCallerDestroyRef(): DestroyRef | null {
  try {
    return inject(DestroyRef);
  } catch {
    return null;
  }
}

export function createClosePrevention(overlayName: string): ClosePrevention {
  const registrations = signal<readonly Registration[]>([]);
  const unregisterCallbacks: (() => void)[] = [];
  const closePrevented = computed(() => registrations().some(({ condition }) => condition()));

  return {
    closePrevented,
    preventCloseWhile: (condition) => {
      const registration: Registration = { condition };
      registrations.update((current) => [...current, registration]);
      const unregister = injectCallerDestroyRef()?.onDestroy(() =>
        registrations.update((current) => current.filter((item) => item !== registration)),
      );
      if (unregister) {
        unregisterCallbacks.push(unregister);
      }
    },
    allowsClose: () => {
      if (!closePrevented()) {
        return true;
      }
      if (isDevMode()) {
        console.warn(
          `${overlayName}: close() was ignored because a preventCloseWhile() condition is still true.`,
        );
      }
      return false;
    },
    release: () => unregisterCallbacks.splice(0).forEach((unregister) => unregister()),
  };
}
