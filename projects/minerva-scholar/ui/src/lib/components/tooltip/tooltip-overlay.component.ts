import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  InjectionToken,
  Signal,
  TemplateRef,
} from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';
import { cn } from '../../utils/cn';

export type MnvTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface MnvTooltipBridge {
  readonly id: string;
  readonly text: Signal<string | null>;
  readonly template: Signal<TemplateRef<unknown> | null>;
  readonly placement: Signal<MnvTooltipPlacement>;
  readonly tooltipClass: Signal<string>;
  readonly onMount: () => void;
}

export const MNV_TOOLTIP_BRIDGE = new InjectionToken<MnvTooltipBridge>('MNV_TOOLTIP_BRIDGE');

const TOOLTIP_BASE_CLASSES =
  'fixed top-0 left-0 z-70 pointer-events-none max-w-xs px-2.5 py-1.5 text-sm leading-snug bg-inverted text-inverted border border-inverted rounded-default shadow-md break-words';

const TOOLTIP_ARROW_BASE_CLASSES =
  'pointer-events-none absolute size-2 rotate-45 bg-inverted border-inverted';

const TOOLTIP_ARROW_SIDE_CLASSES: Record<MnvTooltipPlacement, string> = {
  top: 'left-1/2 -translate-x-1/2 -bottom-[5px] border-r border-b',
  bottom: 'left-1/2 -translate-x-1/2 -top-[5px] border-l border-t',
  left: 'top-1/2 -translate-y-1/2 -right-[5px] border-t border-r',
  right: 'top-1/2 -translate-y-1/2 -left-[5px] border-b border-l',
};

@Component({
  selector: 'mnv-tooltip-overlay',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tooltip',
    '[attr.id]': 'bridge.id',
    '[attr.data-placement]': 'resolvedPlacement()',
    '[class]': 'hostClass()',
    '[style.left.px]': 'overlay.position().x ?? 0',
    '[style.top.px]': 'overlay.position().y ?? 0',
  },
  template: `
    <span [class]="arrowClass()" aria-hidden="true"></span>
    @if (bridge.template(); as templateRef) {
      <ng-container [ngTemplateOutlet]="templateRef" />
    } @else if (bridge.text(); as text) {
      {{ text }}
    }
  `,
})
export class MnvTooltipOverlayComponent {
  protected readonly overlay = injectOverlay();
  protected readonly bridge = inject(MNV_TOOLTIP_BRIDGE);

  protected readonly resolvedPlacement = computed(
    () => this.overlay.finalPlacement() ?? this.bridge.placement(),
  );

  protected readonly hostClass = computed(() =>
    cn(TOOLTIP_BASE_CLASSES, this.bridge.tooltipClass()),
  );

  protected readonly arrowClass = computed(() => {
    const side = this.resolvedPlacement().split('-')[0] as MnvTooltipPlacement;
    return cn(
      TOOLTIP_ARROW_BASE_CLASSES,
      TOOLTIP_ARROW_SIDE_CLASSES[side] ?? TOOLTIP_ARROW_SIDE_CLASSES.top,
    );
  });

  constructor() {
    this.bridge.onMount();
  }
}
