import {
  afterRenderEffect,
  computed,
  DOCUMENT,
  effect,
  inject,
  Signal,
  signal,
  untracked,
} from '@angular/core';

export interface HoverPauseOptions {
  readonly visibleIds: Signal<readonly string[]>;
  readonly idAttribute: string;
  readonly pause: () => void;
  readonly resume: () => void;
}

export interface HoverPause {
  enter(id: string): void;
  leave(): void;
}

// Um item que sai da tela sob o ponteiro não emite mouseleave, e o que ocupa o lugar dele só
// emite mouseenter quando o mouse volta a se mover.
export function createHoverPause({
  visibleIds,
  idAttribute,
  pause,
  resume,
}: HoverPauseOptions): HoverPause {
  const document = inject(DOCUMENT);
  const hoveredId = signal<string | null>(null);
  const isHovering = computed(() => hoveredId() !== null);
  let mousePosition: { readonly x: number; readonly y: number } | null = null;

  const enter = (id: string): void => {
    hoveredId.set(id);
    pause();
  };

  const leave = (): void => {
    hoveredId.set(null);
    resume();
  };

  const syncWith = (target: EventTarget | null): void => {
    const id =
      target instanceof Element
        ? target.closest(`[${idAttribute}]`)?.getAttribute(idAttribute)
        : null;
    if (id) {
      enter(id);
    } else {
      leave();
    }
  };

  effect((onCleanup) => {
    if (!isHovering()) {
      return;
    }

    const trackMouse = (event: PointerEvent): void => {
      if (event.pointerType === 'mouse') {
        mousePosition = { x: event.clientX, y: event.clientY };
        syncWith(event.target);
      }
    };
    document.addEventListener('pointermove', trackMouse);
    onCleanup(() => {
      document.removeEventListener('pointermove', trackMouse);
      mousePosition = null;
    });
  });

  afterRenderEffect(() => {
    const id = hoveredId();
    if (id === null || visibleIds().includes(id)) {
      return;
    }

    untracked(() =>
      syncWith(mousePosition && document.elementFromPoint(mousePosition.x, mousePosition.y)),
    );
  });

  return { enter, leave };
}
