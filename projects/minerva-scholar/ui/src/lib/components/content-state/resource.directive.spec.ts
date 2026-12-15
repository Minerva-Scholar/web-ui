import { Component, resource, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvEmptyState, MnvErrorState, MnvResourceDirective, MnvResourceErrorState } from './index';

const FIRST_COURSES: readonly string[] = ['Cálculo I', 'Física I'];
const UPDATED_COURSES: readonly string[] = ['Cálculo I', 'Física I', 'Álgebra Linear'];
const NO_COURSES: readonly string[] = [];
const LOAD_FAILURE = new Error('Falha de rede');
const SECOND_FAILURE = new Error('Tempo esgotado');
const NO_ERROR_TEXT = 'sem erro';
const SKELETON_TEXT = 'Carregando disciplinas';
const EMPTY_STATE: MnvEmptyState = { title: 'Nenhuma disciplina cadastrada' };
const ERROR_STATE: MnvErrorState = { title: 'Não foi possível carregar as disciplinas' };
const DEFAULT_RETRY_LABEL = 'Tentar novamente';
const TOTAL_ELEMENTS = 0;

class Deferred<T> {
  resolve!: (value: T) => void;
  reject!: (reason: unknown) => void;
  readonly promise = new Promise<T>((resolve, reject) => {
    this.resolve = resolve;
    this.reject = reject;
  });
}

interface CoursePage {
  readonly content: readonly string[];
  readonly totalElements: number;
}

@Component({
  imports: [MnvResourceDirective],
  template: `
    <ng-template #skeleton>
      <p data-skeleton>{{ skeletonText }}</p>
    </ng-template>
    <ng-template #stateActions let-kind let-error="error">
      <button type="button" data-action>{{ kind }}:{{ error?.message ?? noErrorText }}</button>
    </ng-template>
    <ul
      *mnvResource="
        courses;
        let items;
        loading: useSkeleton() ? skeleton : null;
        empty: empty;
        error: error();
        actions: useActions() ? stateActions : null
      "
    >
      @for (item of items; track item) {
        <li>{{ item }}</li>
      }
    </ul>
  `,
})
class CourseListHostComponent {
  readonly skeletonText = SKELETON_TEXT;
  readonly noErrorText = NO_ERROR_TEXT;
  readonly useActions = signal(false);
  readonly empty = EMPTY_STATE;
  readonly useSkeleton = signal(false);
  readonly error = signal<MnvResourceErrorState>(ERROR_STATE);
  readonly requests: Deferred<readonly string[]>[] = [];
  readonly courses = resource({
    loader: () => {
      const request = new Deferred<readonly string[]>();
      this.requests.push(request);
      return request.promise;
    },
  });

  lastRequest(): Deferred<readonly string[]> {
    return this.requests[this.requests.length - 1];
  }
}

@Component({
  imports: [MnvResourceDirective],
  template: `
    <section *mnvResource="page; let coursePage; isEmpty: isPageEmpty">
      {{ coursePage.totalElements }}
    </section>
  `,
})
class CoursePageHostComponent {
  readonly request = new Deferred<CoursePage>();
  readonly page = resource({ loader: () => this.request.promise });
  readonly isPageEmpty = (page: CoursePage) => page.content.length === 0;
}

async function settle<T>(fixture: ComponentFixture<T>): Promise<void> {
  await fixture.whenStable();
  fixture.detectChanges();
}

function setup() {
  const fixture = TestBed.createComponent(CourseListHostComponent);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  return { fixture, host: fixture.componentInstance, element };
}

function itemTexts(element: HTMLElement): string[] {
  return Array.from(element.querySelectorAll('li')).map((item) => item.textContent?.trim() ?? '');
}

function findDefaultLoader(element: HTMLElement): HTMLElement | null {
  return element.querySelector(':scope > mnv-loader');
}

function findContentState(element: HTMLElement): HTMLElement | null {
  return element.querySelector('mnv-content-state');
}

function actionTexts(element: HTMLElement): string[] {
  return Array.from(element.querySelectorAll('mnv-content-state [data-action]')).map(
    (action) => action.textContent?.trim() ?? '',
  );
}

function findRetryButton(element: HTMLElement): HTMLButtonElement | null {
  return element.querySelector('mnv-content-state button[mnvButton]');
}

describe('MnvResourceDirective', () => {
  it('shows the default loader while the first load is pending', () => {
    const { element } = setup();

    expect(findDefaultLoader(element)).not.toBeNull();
    expect(element.querySelector('ul')).toBeNull();
    expect(findContentState(element)).toBeNull();
  });

  it('shows the loading template when one is provided', () => {
    const { fixture, host, element } = setup();

    host.useSkeleton.set(true);
    fixture.detectChanges();

    expect(element.querySelector('[data-skeleton]')?.textContent?.trim()).toBe(SKELETON_TEXT);
    expect(findDefaultLoader(element)).toBeNull();
  });

  it('renders the content with the loaded value', async () => {
    const { fixture, host, element } = setup();

    host.lastRequest().resolve(FIRST_COURSES);
    await settle(fixture);

    expect(itemTexts(element)).toEqual(FIRST_COURSES);
    expect(findDefaultLoader(element)).toBeNull();
  });

  it('renders the empty state only when the load succeeds without data', async () => {
    const { fixture, host, element } = setup();

    host.lastRequest().resolve(NO_COURSES);
    await settle(fixture);

    const contentState = findContentState(element) as HTMLElement;
    expect(contentState.getAttribute('data-kind')).toBe('empty');
    expect(contentState.textContent).toContain(EMPTY_STATE.title);
    expect(element.querySelector('ul')).toBeNull();
  });

  it('renders the error state with a retry action by default', async () => {
    const { fixture, host, element } = setup();

    host.lastRequest().reject(LOAD_FAILURE);
    await settle(fixture);

    const contentState = findContentState(element) as HTMLElement;
    expect(contentState.getAttribute('data-kind')).toBe('error');
    expect(contentState.textContent).toContain(ERROR_STATE.title);
    expect(findRetryButton(element)?.textContent?.trim()).toBe(DEFAULT_RETRY_LABEL);
    expect(element.querySelector('ul')).toBeNull();
  });

  it('hides the retry action when the error is not retryable', async () => {
    const { fixture, host, element } = setup();

    host.error.set({ ...ERROR_STATE, retryable: false });
    host.lastRequest().reject(LOAD_FAILURE);
    await settle(fixture);

    expect(findContentState(element)).not.toBeNull();
    expect(findRetryButton(element)).toBeNull();
  });

  it('resolves the error content from a function of the error', async () => {
    const { fixture, host, element } = setup();

    host.error.set((error) => ({ title: `Falha: ${error.message}`, retryable: false }));
    host.lastRequest().reject(LOAD_FAILURE);
    await settle(fixture);

    expect(findContentState(element)?.textContent).toContain(`Falha: ${LOAD_FAILURE.message}`);
    expect(findRetryButton(element)).toBeNull();
  });

  it('removes the retry action when a new failure is not retryable', async () => {
    const { fixture, host, element } = setup();
    host.error.set((error) => ({ retryable: error !== SECOND_FAILURE }));
    host.lastRequest().reject(LOAD_FAILURE);
    await settle(fixture);

    (findRetryButton(element) as HTMLButtonElement).click();
    fixture.detectChanges();
    host.lastRequest().reject(SECOND_FAILURE);
    await settle(fixture);

    expect(findContentState(element)?.getAttribute('data-kind')).toBe('error');
    expect(findRetryButton(element)).toBeNull();
  });

  it('projects the actions template into the empty state', async () => {
    const { fixture, host, element } = setup();

    host.useActions.set(true);
    host.lastRequest().resolve(NO_COURSES);
    await settle(fixture);

    expect(actionTexts(element)).toEqual([`empty:${NO_ERROR_TEXT}`]);
  });

  it('projects the actions next to the retry action with the current error', async () => {
    const { fixture, host, element } = setup();
    host.useActions.set(true);
    host.lastRequest().reject(LOAD_FAILURE);
    await settle(fixture);

    const buttons = Array.from(element.querySelectorAll('mnv-content-state button'));
    expect(buttons.map((button) => button.textContent?.trim())).toEqual([
      DEFAULT_RETRY_LABEL,
      `error:${LOAD_FAILURE.message}`,
    ]);

    (findRetryButton(element) as HTMLButtonElement).click();
    fixture.detectChanges();
    host.lastRequest().reject(SECOND_FAILURE);
    await settle(fixture);

    expect(actionTexts(element)).toEqual([`error:${SECOND_FAILURE.message}`]);

    (findRetryButton(element) as HTMLButtonElement).click();
    fixture.detectChanges();
    host.lastRequest().resolve(FIRST_COURSES);
    await settle(fixture);

    expect(element.querySelector('[data-action]')).toBeNull();
    expect(itemTexts(element)).toEqual(FIRST_COURSES);
  });

  it('keeps the error state with a pending retry until the reload succeeds', async () => {
    const { fixture, host, element } = setup();
    host.lastRequest().reject(LOAD_FAILURE);
    await settle(fixture);

    (findRetryButton(element) as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(host.requests).toHaveLength(2);
    expect(findContentState(element)?.getAttribute('data-kind')).toBe('error');
    expect(findRetryButton(element)?.hasAttribute('data-pending')).toBe(true);
    expect(findDefaultLoader(element)).toBeNull();

    host.lastRequest().resolve(FIRST_COURSES);
    await settle(fixture);

    expect(findContentState(element)).toBeNull();
    expect(itemTexts(element)).toEqual(FIRST_COURSES);
  });

  it('keeps and updates the same content view while reloading after a success', async () => {
    const { fixture, host, element } = setup();
    host.lastRequest().resolve(FIRST_COURSES);
    await settle(fixture);
    const list = element.querySelector('ul');

    host.courses.reload();
    fixture.detectChanges();

    expect(element.querySelector('ul')).toBe(list);
    expect(findDefaultLoader(element)).toBeNull();

    host.lastRequest().resolve(UPDATED_COURSES);
    await settle(fixture);

    expect(element.querySelector('ul')).toBe(list);
    expect(itemTexts(element)).toEqual(UPDATED_COURSES);
  });

  it('uses the isEmpty predicate for values that are not arrays', async () => {
    const fixture = TestBed.createComponent(CoursePageHostComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.request.resolve({ content: [], totalElements: TOTAL_ELEMENTS });
    await settle(fixture);

    expect(findContentState(element)?.getAttribute('data-kind')).toBe('empty');
    expect(element.querySelector('section')).toBeNull();
  });
});
