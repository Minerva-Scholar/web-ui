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
const PROJECTED_ACTION_LABEL = 'Nova disciplina';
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
      [class]="extraClass()"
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
  readonly extraClass = signal('');
  readonly withProjectedAction = signal(false);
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

  it('projects actions below the content and hides the actions row without them', () => {
    const { fixture, host, hostEl } = setup();
    const actionsRow = hostEl.querySelector(':scope > div:last-child') as HTMLElement;
    expect(actionsRow.children.length).toBe(0);

    host.withProjectedAction.set(true);
    fixture.detectChanges();

    const labels = Array.from(actionsRow.querySelectorAll('button')).map((button) =>
      button.textContent?.trim(),
    );
    expect(labels).toEqual([PROJECTED_ACTION_LABEL]);
  });
  it('merges extra classes into the host', () => {
    const { fixture, host, hostEl } = setup();

    host.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    expect(hostEl.classList).toContain(CUSTOM_CLASS);
    expect(hostEl.classList).not.toContain('py-10');
  });
});
