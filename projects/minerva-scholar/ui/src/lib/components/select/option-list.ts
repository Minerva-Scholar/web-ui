import { Signal, signal } from '@angular/core';
import { normalizeForSearch } from '../../utils/text-search';

export interface ListOption {
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

export interface ListKeyboardActions {
  readonly revealActive: () => void;
  readonly chooseActive: () => void;
  readonly close: () => void;
}

export function filterOptions<O extends ListOption>(
  options: readonly O[],
  searchText: string,
): readonly O[] {
  const query = normalizeForSearch(searchText);
  if (!query) {
    return options;
  }

  return options.filter(
    (option) =>
      normalizeForSearch(option.label).includes(query) ||
      normalizeForSearch(option.description).includes(query),
  );
}

export function keepFocusOutsideInputs(event: Event): void {
  if (!(event.target instanceof HTMLInputElement)) {
    event.preventDefault();
  }
}

export class OptionNavigator {
  private readonly index = signal(-1);
  readonly activeIndex = this.index.asReadonly();

  constructor(private readonly options: Signal<readonly ListOption[]>) {}

  activate(index: number): void {
    this.index.set(index);
  }

  activateEdge(edge: 'first' | 'last'): void {
    this.index.set(-1);
    this.move(edge === 'first' ? 1 : -1);
  }

  reset(): void {
    this.index.set(-1);
  }

  move(step: 1 | -1): void {
    const options = this.options();
    const current = this.index();
    const start =
      current >= 0 && current < options.length ? current : step === 1 ? -1 : options.length;

    for (let offset = 1; offset <= options.length; offset++) {
      const candidate = (start + step * offset + options.length) % options.length;
      if (!options[candidate].disabled) {
        this.index.set(candidate);
        return;
      }
    }

    this.index.set(-1);
  }
}

export function handleListKeydown(
  event: KeyboardEvent,
  navigator: OptionNavigator,
  actions: ListKeyboardActions,
): void {
  switch (event.key) {
    case 'ArrowDown':
      navigator.move(1);
      actions.revealActive();
      break;
    case 'ArrowUp':
      navigator.move(-1);
      actions.revealActive();
      break;
    case 'Home':
      navigator.activateEdge('first');
      actions.revealActive();
      break;
    case 'End':
      navigator.activateEdge('last');
      actions.revealActive();
      break;
    case 'Enter':
      actions.chooseActive();
      break;
    case ' ':
    case 'Spacebar':
      if (event.target instanceof HTMLInputElement) {
        return;
      }
      actions.chooseActive();
      break;
    case 'Escape':
      event.stopPropagation();
      actions.close();
      break;
    case 'Tab':
      actions.close();
      return;
    default:
      return;
  }

  event.preventDefault();
}
