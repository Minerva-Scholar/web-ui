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
import { MNV_DRAWER_REF } from './drawer.tokens';

const HEADER_BASE_CLASSES =
  'flex items-start justify-between gap-default px-5 py-4 border-b border-default shrink-0';

const BODY_BASE_CLASSES =
  'block flex-1 overflow-y-auto scrollbar-subtle px-5 py-4 text-sm text-foreground';

const FOOTER_BASE_CLASSES =
  'flex flex-wrap items-center justify-end gap-tight px-5 py-3.5 border-t border-default shrink-0';

@Component({
  selector: 'mnv-drawer-header',
  imports: [MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `
    <div class="flex flex-col gap-0.5 min-w-0 flex-1">
      <ng-content />
    </div>
    @if (showClose()) {
      <button
        type="button"
        mnvIconButton="x"
        variant="ghost"
        size="sm"
        class="shrink-0"
        [attr.aria-label]="closeLabel()"
        (click)="close()"
      ></button>
    }
  `,
})
export class MnvDrawerHeaderComponent {
  private readonly drawerRef = inject(MNV_DRAWER_REF, { optional: true });

  readonly showClose = input(true, { transform: booleanAttribute });
  readonly closeLabel = input('Fechar painel');
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn(HEADER_BASE_CLASSES, this.class()));

  protected close(): void {
    this.drawerRef?.close();
  }
}

@Component({
  selector: 'mnv-drawer-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvDrawerBodyComponent {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn(BODY_BASE_CLASSES, this.class()));
}

@Component({
  selector: 'mnv-drawer-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvDrawerFooterComponent {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() => cn(FOOTER_BASE_CLASSES, this.class()));
}
