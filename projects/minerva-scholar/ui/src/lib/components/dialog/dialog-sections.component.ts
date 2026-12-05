import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';
import { cn } from '../../utils/cn';
import { MnvIconButtonComponent } from '../button/button.component';
import { MNV_DIALOG_REF, MNV_DIALOG_SHELL_BRIDGE } from './dialog.tokens';

@Component({
  selector: 'mnv-dialog-header',
  imports: [MnvIconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `
    <div [id]="titleId" class="flex flex-col gap-0.5 min-w-0 flex-1">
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
export class MnvDialogHeaderComponent {
  private readonly dialogRef = inject(MNV_DIALOG_REF, { optional: true });
  private readonly shellBridge = inject(MNV_DIALOG_SHELL_BRIDGE, { optional: true });
  private readonly destroyRef = inject(DestroyRef);

  readonly showClose = input(true, { transform: booleanAttribute });
  readonly closeLabel = input('Fechar diálogo');
  readonly class = input<string>('');

  protected readonly titleId = uniqueId('mnv-dialog-title');

  protected readonly hostClass = computed(() =>
    cn(
      'flex items-start justify-between gap-default px-5 py-4 border-b border-default shrink-0',
      this.class(),
    ),
  );

  constructor() {
    this.shellBridge?.registerTitleId(this.titleId);
    this.destroyRef.onDestroy(() => {
      this.shellBridge?.unregisterTitleId(this.titleId);
    });
  }

  protected close(): void {
    this.dialogRef?.close();
  }
}

@Component({
  selector: 'mnv-dialog-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvDialogBodyComponent {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn(
      'block flex-1 overflow-y-auto scrollbar-subtle px-5 py-4 text-sm text-foreground',
      this.class(),
    ),
  );
}

@Component({
  selector: 'mnv-dialog-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class MnvDialogFooterComponent {
  readonly class = input<string>('');

  protected readonly hostClass = computed(() =>
    cn(
      'flex flex-wrap items-center justify-end gap-tight px-5 py-3.5 border-t border-default shrink-0',
      this.class(),
    ),
  );
}
