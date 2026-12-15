import { MnvErrorState } from './content-state.types';

const DEFAULT_RETRY_LABEL = 'Tentar novamente';

export const RETRY_ACTION_ICON = 'arrow-clockwise';

export function resolveRetryLabel(
  error: MnvErrorState,
  retryableByDefault: boolean,
): string | undefined {
  if (!(error.retryable ?? retryableByDefault)) {
    return undefined;
  }
  return error.retryLabel?.trim() || DEFAULT_RETRY_LABEL;
}
