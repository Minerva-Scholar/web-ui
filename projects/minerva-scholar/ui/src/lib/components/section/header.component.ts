import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button';
import { MnvPageComponent } from '../page';
import { OVERLAY_CONTEXT, registerOverlayTitle } from '../overlay/overlay-context';

const BASE_CLASSES = 'flex items-start justify-between gap-default';
const OVERLAY_CLASSES = 'px-5 py-4 border-b border-default shrink-0';
const INLINE_CLASSES = 'pb-section';
const TEXT_CLASSES = 'flex flex-col gap-0.5 min-w-0 flex-1';
const CLOSE_BUTTON_ALIGNMENT_CLASSES = 'min-h-control-sm justify-center';

@Component({
  selector: '[mnvHeader]',
  imports: [MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'overlay ? "presentation" : null',
    '[attr.title]': 'null',
  },
  template: `
    <div [attr.id]="title() ? null : titleId" [class]="textClass()">
      @if (title()) {
        @if (isPageTitle()) {
          <h1 [id]="titleId" class="text-2xl font-semibold tracking-tight text-foreground">
            {{ title() }}
          </h1>
        } @else {
          <h2 [id]="titleId" class="text-lg font-semibold text-foreground">{{ title() }}</h2>
        }
      }
      @if (description()) {
        <p class="text-sm text-muted">{{ description() }}</p>
      }
      <ng-content />
    </div>
    <div class="flex flex-wrap items-center gap-tight shrink-0 empty:hidden">
      <ng-content select="[mnvHeaderActions]" />
    </div>
    @if (overlay && showClose()) {
      <button
        type="button"
        mnvIconButton="x"
        variant="ghost"
        size="sm"
        class="shrink-0"
        [attr.aria-label]="closeLabel() || overlay.closeLabel"
        [disabled]="overlay.closePrevented()"
        (click)="overlay.close()"
      ></button>
    }
  `,
})
export class MnvHeaderComponent {
  protected readonly overlay = inject(OVERLAY_CONTEXT, { optional: true });
  private readonly page = inject(MnvPageComponent, { optional: true });

  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly showClose = input(true, { transform: booleanAttribute });
  readonly closeLabel = input<string>('');
  readonly class = input<string>('');

  protected readonly titleId = registerOverlayTitle(this.overlay);
  protected readonly isPageTitle = computed(
    () => !this.overlay && this.page !== null && !this.page.title(),
  );
  protected readonly textClass = computed(() =>
    cn(TEXT_CLASSES, this.overlay && this.showClose() && CLOSE_BUTTON_ALIGNMENT_CLASSES),
  );
  protected readonly hostClass = computed(() =>
    cn(BASE_CLASSES, this.overlay ? OVERLAY_CLASSES : INLINE_CLASSES, this.class()),
  );
}
