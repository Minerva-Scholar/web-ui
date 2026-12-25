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
import { OVERLAY_CONTEXT, registerOverlayTitle } from '../overlay/overlay-context';

const BASE_CLASSES =
  'flex items-start justify-between gap-default px-5 py-4 border-b border-default shrink-0';

@Component({
  selector: '[mnvHeader]',
  imports: [MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'presentation',
    '[class]': 'hostClass()',
    '[attr.title]': 'null',
  },
  template: `
    <div [attr.id]="title() ? null : titleId" class="flex flex-col gap-0.5 min-w-0 flex-1">
      @if (title()) {
        <h2 [id]="titleId" class="text-lg font-semibold text-foreground">{{ title() }}</h2>
      }
      @if (description()) {
        <p class="text-sm text-muted">{{ description() }}</p>
      }
      <ng-content />
    </div>
    <div class="flex flex-wrap items-center gap-tight shrink-0 empty:hidden">
      <ng-content select="[mnvHeaderActions]" />
    </div>
    @if (showClose()) {
      <button
        type="button"
        mnvIconButton="x"
        variant="ghost"
        size="sm"
        class="shrink-0"
        [attr.aria-label]="closeLabel() || overlay?.closeLabel || 'Fechar'"
        (click)="overlay?.close()"
      ></button>
    }
  `,
})
export class MnvHeaderComponent {
  protected readonly overlay = inject(OVERLAY_CONTEXT, { optional: true });

  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly showClose = input(true, { transform: booleanAttribute });
  readonly closeLabel = input<string>('');
  readonly class = input<string>('');

  protected readonly titleId = registerOverlayTitle(this.overlay);
  protected readonly hostClass = computed(() => cn(BASE_CLASSES, this.class()));
}
