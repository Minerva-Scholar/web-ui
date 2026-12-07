import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { cn } from '../../utils/cn';
import {
  MNV_BREADCRUMB_STATE,
  MnvBreadcrumbSeparator,
  MnvBreadcrumbState,
} from './breadcrumb.tokens';

const DEFAULT_ARIA_LABEL = 'Navegação estrutural';
const LIST_BASE_CLASSES = 'flex flex-wrap items-center gap-1.5 text-sm';

@Component({
  selector: 'mnv-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MNV_BREADCRUMB_STATE,
      useFactory: () => inject(MnvBreadcrumbComponent).breadcrumbState,
    },
  ],
  host: {
    '[class]': 'hostClass()',
    '[attr.aria-label]': 'null',
  },
  template: `
    <nav [attr.aria-label]="resolvedAriaLabel()">
      <ol role="list" class="${LIST_BASE_CLASSES}">
        <ng-content />
      </ol>
    </nav>
  `,
})
export class MnvBreadcrumbComponent {
  readonly separator = input<MnvBreadcrumbSeparator>('chevron');
  readonly ariaLabel = input<string>(DEFAULT_ARIA_LABEL, { alias: 'aria-label' });
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn('block', this.class()));
  protected readonly resolvedAriaLabel = computed(
    () => this.ariaLabel().trim() || DEFAULT_ARIA_LABEL,
  );

  readonly breadcrumbState: MnvBreadcrumbState = {
    separator: this.separator,
  };
}
