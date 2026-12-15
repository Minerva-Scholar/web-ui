import { booleanAttribute, ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MnvButtonComponent } from '../button/button.component';
import { MnvErrorState } from './content-state.types';

const DEFAULT_RETRY_LABEL = 'Tentar novamente';

export function resolveRetryLabel(
  error: MnvErrorState,
  retryableByDefault: boolean,
): string | undefined {
  if (!(error.retryable ?? retryableByDefault)) {
    return undefined;
  }
  return error.retryLabel?.trim() || DEFAULT_RETRY_LABEL;
}

@Component({
  selector: 'mnv-content-state-retry',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <button
      mnvButton
      variant="secondary"
      size="sm"
      leadingIcon="arrow-clockwise"
      [loading]="retrying()"
      (click)="retry.emit()"
    >
      {{ label() }}
    </button>
  `,
})
export class MnvContentStateRetryComponent {
  readonly label = input.required<string>();
  readonly retrying = input(false, { transform: booleanAttribute });

  readonly retry = output<void>();
}
