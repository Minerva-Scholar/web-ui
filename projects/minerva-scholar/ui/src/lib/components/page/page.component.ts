import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { buildMnvPageContainerClasses, MnvPageSize } from './page-container.directive';

@Component({
  selector: 'mnv-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.data-size]': 'size()',
    '[attr.title]': 'null',
  },
  template: `
    @if (title() || description()) {
      <header class="flex flex-col gap-tight">
        <div class="empty:hidden"><ng-content select="[mnvPageBreadcrumb]" /></div>

        <div class="flex flex-col gap-default sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0 space-y-1">
            @if (title()) {
              <h1 class="text-2xl font-semibold tracking-tight text-foreground">
                {{ title() }}
              </h1>
            }
            @if (description()) {
              <p class="text-sm text-muted">
                {{ description() }}
              </p>
            }
          </div>

          <div class="flex flex-wrap items-center gap-tight shrink-0 empty:hidden">
            <ng-content select="[mnvPageActions]" />
          </div>
        </div>
      </header>
    } @else {
      <div class="empty:hidden"><ng-content select="[mnvPageBreadcrumb]" /></div>
      <div class="flex flex-wrap items-center justify-end gap-tight empty:hidden">
        <ng-content select="[mnvPageActions]" />
      </div>
    }

    <div class="flex flex-col gap-section min-w-0">
      <ng-content />
    </div>
  `,
})
export class MnvPageComponent {
  readonly size = input<MnvPageSize>('default');
  readonly padded = input(true, { transform: booleanAttribute });
  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    buildMnvPageContainerClasses(
      this.size(),
      this.padded(),
      'flex flex-col gap-section',
      this.class(),
    ),
  );
}
