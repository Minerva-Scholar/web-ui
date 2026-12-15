import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvContentStateComponent, MnvContentStateKind } from './index';

const DEFAULT_EMPTY_TITLE = 'Nenhum registro encontrado';
const DEFAULT_ERROR_TITLE = 'Não foi possível carregar os dados';
const DEFAULT_EMPTY_ICON_CLASS = 'ph-tray';
const DEFAULT_ERROR_ICON_CLASS = 'ph-warning-circle';
const CUSTOM_TITLE = 'Nenhuma disciplina cadastrada';
const CUSTOM_DESCRIPTION = 'Cadastre a primeira disciplina para montar a grade do semestre.';
const CUSTOM_ICON = 'books';
const BLANK_TEXT = '   ';
const EMPTY_ACTION_LABEL = 'Nova disciplina';
const EMPTY_ACTION_ICON = 'plus';
const ERROR_ACTION_LABEL = 'Tentar novamente';
const PROJECTED_ACTION_LABEL = 'Abrir chamado';
const CUSTOM_CLASS = 'py-6';

const EMPTY_ICON_TOKENS = ['bg-surface-muted', 'text-muted'];
const ERROR_ICON_TOKENS = ['bg-destructive-soft', 'text-destructive-soft-fg'];

@Component({
  imports: [MnvContentStateComponent],
  template: `
    <mnv-content-state
      [kind]="kind()"
      [title]="title()"
      [description]="description()"
      [icon]="icon()"
      [actionLabel]="actionLabel()"
      [actionIcon]="actionIcon()"
      [actionLoading]="actionLoading()"
      [class]="extraClass()"
      (action)="actionCount.set(actionCount() + 1)"
    >
      @if (withProjectedAction()) {
        <button type="button">{{ projectedActionLabel }}</button>
      }
    </mnv-content-state>
  `,
})
class ContentStateHostComponent {
  readonly projectedActionLabel = PROJECTED_ACTION_LABEL;
  readonly kind = signal<MnvContentStateKind>('empty');
  readonly title = signal<string | undefined>(undefined);
  readonly description = signal<string | undefined>(undefined);
  readonly icon = signal<string | undefined>(undefined);
  readonly actionLabel = signal<string | undefined>(undefined);
  readonly actionIcon = signal<string | undefined>(undefined);
  readonly actionLoading = signal(false);
  readonly extraClass = signal('');
  readonly withProjectedAction = signal(false);
  readonly actionCount = signal(0);
}

function setup() {
  const fixture = TestBed.createComponent(ContentStateHostComponent);
  fixture.detectChanges();
  const hostEl = fixture.nativeElement.querySelector('mnv-content-state') as HTMLElement;
  return { fixture, host: fixture.componentInstance, hostEl };
}

function findIcon(hostEl: HTMLElement): HTMLElement {
  return hostEl.querySelector('mnv-icon i') as HTMLElement;
}

function findIconBox(hostEl: HTMLElement): HTMLElement {
  return hostEl.querySelector('mnv-icon')?.parentElement as HTMLElement;
}

function findAction(hostEl: HTMLElement): HTMLButtonElement | null {
  return hostEl.querySelector('button[mnvButton]');
}

function textContents(hostEl: HTMLElement): string[] {
  return Array.from(hostEl.querySelectorAll('p')).map(
    (paragraph) => paragraph.textContent?.trim() ?? '',
  );
}

describe('MnvContentStateComponent', () => {
  it('renders the default empty state without an assertive role', () => {
    const { hostEl } = setup();

    expect(hostEl.getAttribute('data-kind')).toBe('empty');
    expect(hostEl.hasAttribute('role')).toBe(false);
    expect(textContents(hostEl)).toEqual([DEFAULT_EMPTY_TITLE]);
    expect(findIcon(hostEl).classList).toContain(DEFAULT_EMPTY_ICON_CLASS);
    for (const token of EMPTY_ICON_TOKENS) {
      expect(findIconBox(hostEl).classList).toContain(token);
    }
    expect(findAction(hostEl)).toBeNull();
  });

  it('renders the default error state as an alert', () => {
    const { fixture, host, hostEl } = setup();

    host.kind.set('error');
    fixture.detectChanges();

    expect(hostEl.getAttribute('data-kind')).toBe('error');
    expect(hostEl.getAttribute('role')).toBe('alert');
    expect(textContents(hostEl)).toEqual([DEFAULT_ERROR_TITLE]);
    expect(findIcon(hostEl).classList).toContain(DEFAULT_ERROR_ICON_CLASS);
    for (const token of ERROR_ICON_TOKENS) {
      expect(findIconBox(hostEl).classList).toContain(token);
    }
  });

  it('renders custom title, description and icon', () => {
    const { fixture, host, hostEl } = setup();

    host.title.set(CUSTOM_TITLE);
    host.description.set(CUSTOM_DESCRIPTION);
    host.icon.set(CUSTOM_ICON);
    fixture.detectChanges();

    expect(textContents(hostEl)).toEqual([CUSTOM_TITLE, CUSTOM_DESCRIPTION]);
    expect(findIcon(hostEl).classList).toContain(`ph-${CUSTOM_ICON}`);
  });

  it('falls back to the defaults when title and icon are blank', () => {
    const { fixture, host, hostEl } = setup();

    host.title.set(BLANK_TEXT);
    host.icon.set(BLANK_TEXT);
    fixture.detectChanges();

    expect(textContents(hostEl)).toEqual([DEFAULT_EMPTY_TITLE]);
    expect(findIcon(hostEl).classList).toContain(DEFAULT_EMPTY_ICON_CLASS);
  });

  it('shows the action only when a label is provided and emits action on click', () => {
    const { fixture, host, hostEl } = setup();
    expect(findAction(hostEl)).toBeNull();

    host.actionLabel.set(BLANK_TEXT);
    fixture.detectChanges();
    expect(findAction(hostEl)).toBeNull();

    host.actionLabel.set(EMPTY_ACTION_LABEL);
    host.actionIcon.set(EMPTY_ACTION_ICON);
    fixture.detectChanges();
    const actionButton = findAction(hostEl) as HTMLButtonElement;
    expect(actionButton.textContent?.trim()).toBe(EMPTY_ACTION_LABEL);
    expect(actionButton.querySelector(`.ph-${EMPTY_ACTION_ICON}`)).not.toBeNull();

    actionButton.click();
    expect(host.actionCount()).toBe(1);
  });

  it('uses the primary variant in the empty state and the secondary variant in the error state', () => {
    const { fixture, host, hostEl } = setup();

    host.actionLabel.set(EMPTY_ACTION_LABEL);
    fixture.detectChanges();
    expect(findAction(hostEl)?.classList).toContain('bg-primary');

    host.kind.set('error');
    host.actionLabel.set(ERROR_ACTION_LABEL);
    fixture.detectChanges();
    expect(findAction(hostEl)?.classList).not.toContain('bg-primary');
    expect(findAction(hostEl)?.classList).toContain('bg-surface');
  });

  it('keeps the action pending and ignores clicks while loading', () => {
    const { fixture, host, hostEl } = setup();

    host.kind.set('error');
    host.actionLabel.set(ERROR_ACTION_LABEL);
    host.actionLoading.set(true);
    fixture.detectChanges();
    const actionButton = findAction(hostEl) as HTMLButtonElement;

    expect(actionButton.hasAttribute('data-pending')).toBe(true);
    expect(actionButton.getAttribute('aria-busy')).toBe('true');

    actionButton.click();
    expect(host.actionCount()).toBe(0);
  });

  it('projects extra actions next to the action', () => {
    const { fixture, host, hostEl } = setup();

    host.kind.set('error');
    host.actionLabel.set(ERROR_ACTION_LABEL);
    host.withProjectedAction.set(true);
    fixture.detectChanges();

    const labels = Array.from(hostEl.querySelectorAll('button')).map((button) =>
      button.textContent?.trim(),
    );
    expect(labels).toEqual([ERROR_ACTION_LABEL, PROJECTED_ACTION_LABEL]);
  });
  it('merges extra classes into the host', () => {
    const { fixture, host, hostEl } = setup();

    host.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    expect(hostEl.classList).toContain(CUSTOM_CLASS);
    expect(hostEl.classList).not.toContain('py-10');
  });
});
