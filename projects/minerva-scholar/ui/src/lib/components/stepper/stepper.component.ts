import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvStepComponent } from './step.component';
import {
  resolveStepConnectorClasses,
  resolveStepHeaderClasses,
  resolveStepIndicatorClasses,
  resolveStepItemClasses,
  resolveStepLabelClasses,
  resolveStepPanelClasses,
  resolveStepperHostClasses,
  resolveStepperListClasses,
} from './stepper.styles';
import {
  MNV_STEPPER,
  MnvStepperContext,
  MnvStepperOrientation,
  MnvStepState,
} from './stepper.tokens';

const STEP_STATE_LABELS: Record<MnvStepState, string> = {
  pending: 'pendente',
  current: 'atual',
  completed: 'concluído',
  error: 'com erro',
};

interface MnvStepView {
  readonly step: MnvStepComponent;
  readonly index: number;
  readonly state: MnvStepState;
  readonly active: boolean;
  readonly clickable: boolean;
  readonly headerId: string;
  readonly panelId: string;
  readonly positionText: string;
  readonly stateText: string;
  readonly headerClass: string;
  readonly indicatorClass: string;
  readonly labelClass: string;
  readonly connectorClass: string;
  readonly panelClass: string;
}

function addIndex(indexes: ReadonlySet<number>, index: number): ReadonlySet<number> {
  return indexes.has(index) ? indexes : new Set([...indexes, index]);
}

function resolveStepState(options: {
  step: MnvStepComponent;
  index: number;
  activeIndex: number;
  visited: boolean;
}): MnvStepState {
  if (options.step.hasError()) {
    return 'error';
  }

  if (options.index === options.activeIndex) {
    return 'current';
  }

  return options.visited && options.step.isValid() ? 'completed' : 'pending';
}

@Component({
  selector: 'mnv-stepper',
  imports: [NgTemplateOutlet, MnvIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MNV_STEPPER,
      useFactory: () => inject(MnvStepperComponent).context,
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.data-orientation]': 'orientation()',
  },
  templateUrl: './stepper.component.html',
})
export class MnvStepperComponent {
  private readonly baseId = uniqueId('mnv-stepper');
  private readonly injector = inject(Injector);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly activeIndex = model(0);
  readonly linear = input(true, { transform: booleanAttribute });
  readonly orientation = input<MnvStepperOrientation>('horizontal');
  readonly class = input<string>('');

  protected readonly steps = contentChildren(MnvStepComponent);

  protected readonly stepCount = computed(() => this.steps().length);

  protected readonly currentIndex = computed(() => {
    const lastIndex = this.stepCount() - 1;
    if (lastIndex < 0) {
      return 0;
    }

    return Math.min(Math.max(Math.trunc(this.activeIndex()) || 0, 0), lastIndex);
  });

  private readonly visitedIndexes = linkedSignal<number, ReadonlySet<number>>({
    source: this.currentIndex,
    computation: (index, previous) => addIndex(previous?.value ?? new Set<number>(), index),
  });

  protected readonly isVertical = computed(() => this.orientation() === 'vertical');
  protected readonly hostClass = computed(() =>
    resolveStepperHostClasses(this.orientation(), this.class()),
  );
  protected readonly listClass = computed(() => resolveStepperListClasses(this.orientation()));
  protected readonly itemClass = computed(() => resolveStepItemClasses(this.orientation()));

  protected readonly stepViews = computed<readonly MnvStepView[]>(() => {
    const steps = this.steps();
    const activeIndex = this.currentIndex();
    const visited = this.visitedIndexes();
    const orientation = this.orientation();
    const total = steps.length;

    return steps.map((step, index) => {
      const state = resolveStepState({ step, index, activeIndex, visited: visited.has(index) });
      const clickable = this.isReachable(index);

      return {
        step,
        index,
        state,
        active: index === activeIndex,
        clickable,
        headerId: `${this.baseId}-step-${index}`,
        panelId: `${this.baseId}-panel-${index}`,
        positionText: `Passo ${index + 1} de ${total}: `,
        stateText: `, ${STEP_STATE_LABELS[state]}`,
        headerClass: resolveStepHeaderClasses({ orientation, state, clickable }),
        indicatorClass: resolveStepIndicatorClasses(state, clickable),
        labelClass: resolveStepLabelClasses({ orientation, state, clickable }),
        connectorClass: resolveStepConnectorClasses({
          orientation,
          completed: state === 'completed',
          last: index === total - 1,
        }),
        panelClass: resolveStepPanelClasses(index === activeIndex),
      };
    });
  });

  readonly context: MnvStepperContext = {
    activeIndex: this.currentIndex,
    stepCount: this.stepCount,
    isFirstStep: computed(() => this.currentIndex() === 0),
    isLastStep: computed(() => this.currentIndex() >= this.stepCount() - 1),
    next: () => this.next(),
    previous: () => this.previous(),
    goTo: (index: number) => this.goTo(index),
  };

  next(): boolean {
    const current = this.currentIndex();
    const step = this.steps()[current];
    if (!step) {
      return false;
    }

    if (this.linear() && !step.validate()) {
      return false;
    }

    if (current >= this.stepCount() - 1) {
      return false;
    }

    this.select(current + 1);
    return true;
  }

  previous(): boolean {
    const current = this.currentIndex();
    if (current <= 0 || this.stepCount() === 0) {
      return false;
    }

    this.select(current - 1);
    return true;
  }

  goTo(index: number): boolean {
    if (!Number.isInteger(index) || index === this.currentIndex() || !this.isReachable(index)) {
      return false;
    }

    this.select(index);
    return true;
  }

  private isReachable(index: number): boolean {
    const steps = this.steps();
    if (index < 0 || index >= steps.length) {
      return false;
    }

    const current = this.currentIndex();
    if (!this.linear() || index <= current) {
      return true;
    }

    if (!this.visitedIndexes().has(index)) {
      return false;
    }

    return steps.slice(current, index).every((step) => step.isValid());
  }

  private select(index: number): void {
    this.visitedIndexes.update((visited) => addIndex(visited, index));
    this.activeIndex.set(index);
    this.focusPanel(index);
  }

  private focusPanel(index: number): void {
    const panelId = `${this.baseId}-panel-${index}`;
    afterNextRender(
      {
        write: () =>
          this.hostElement.querySelector<HTMLElement>(`[id="${panelId}"]`)?.focus(),
      },
      { injector: this.injector },
    );
  }
}
