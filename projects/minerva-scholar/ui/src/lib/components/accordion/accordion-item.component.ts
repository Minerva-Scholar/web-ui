import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import {
  injectAccordionItemState,
  injectAccordionState,
  NgpAccordionContent,
  NgpAccordionItem,
  NgpAccordionTrigger,
} from 'ng-primitives/accordion';
import { cn } from '../../utils/cn';
import { MnvIconComponent } from '../icon/icon.component';
import { MnvAccordionTitleDirective } from './accordion-title.directive';
import { MNV_ACCORDION } from './accordion.tokens';

const TRIGGER_BASE_CLASSES =
  'flex w-full min-h-control-lg items-center gap-default px-4 py-3 text-left font-sans text-base font-medium transition-colors rounded-default focus-visible:focus-ring focus-visible:-outline-offset-2';

const TRIGGER_ENABLED_CLASSES = 'text-foreground cursor-pointer hover:bg-surface-hover';

const TRIGGER_DISABLED_CLASSES = 'text-disabled cursor-not-allowed';

const CHEVRON_BASE_CLASSES = 'transition-transform duration-200 motion-reduce:transition-none';

const CONTENT_BASE_CLASSES =
  'grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none';

@Component({
  selector: 'mnv-accordion-item',
  imports: [MnvIconComponent, NgpAccordionTrigger, NgpAccordionContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpAccordionItem,
      inputs: ['ngpAccordionItemValue: value', 'ngpAccordionItemDisabled: disabled'],
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.title]': 'null',
  },
  template: `
    <div role="heading" [attr.aria-level]="headingLevel()">
      <button ngpAccordionTrigger type="button" [disabled]="isDisabled()" [class]="triggerClass()">
        <span class="flex min-w-0 flex-1 items-center">
          <ng-content select="[mnvAccordionTitle]" />
          @if (!titleSlot()) {
            {{ title() }}
          }
        </span>
        <mnv-icon name="caret-down" size="md" [class]="chevronClass()" />
      </button>
    </div>
    <div ngpAccordionContent [class]="contentClass()">
      <div class="min-h-0 overflow-hidden">
        <div class="px-4 pb-4 text-sm text-muted"><ng-content /></div>
      </div>
    </div>
  `,
})
export class MnvAccordionItemComponent {
  private readonly accordion = inject(MNV_ACCORDION);
  private readonly accordionState = injectAccordionState<string>();
  private readonly itemState = injectAccordionItemState<string>();

  readonly value = input.required<string>();
  readonly title = input<string>('');
  readonly class = input<string>('');

  protected readonly titleSlot = contentChild(MnvAccordionTitleDirective, { descendants: false });

  protected readonly headingLevel = this.accordion.headingLevel;
  protected readonly isOpen = computed(() => this.itemState().open());
  protected readonly isDisabled = computed(
    () => this.itemState().disabled() || this.accordionState().disabled(),
  );

  protected readonly hostClass = computed(() => cn('block', this.class()));

  protected readonly triggerClass = computed(() =>
    cn(
      TRIGGER_BASE_CLASSES,
      this.isDisabled() ? TRIGGER_DISABLED_CLASSES : TRIGGER_ENABLED_CLASSES,
    ),
  );

  protected readonly chevronClass = computed(() =>
    cn(
      CHEVRON_BASE_CLASSES,
      this.isDisabled() ? 'text-disabled' : 'text-muted',
      this.isOpen() && 'rotate-180',
    ),
  );

  protected readonly contentClass = computed(() =>
    cn(CONTENT_BASE_CLASSES, this.isOpen() ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'),
  );
}
