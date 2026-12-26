import {
  ApplicationRef,
  Component,
  input,
  model,
  output,
  signal,
  TemplateRef,
  Type,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MnvDialogService } from '../components/dialog';
import { MnvDrawerService } from '../components/drawer';
import { MnvOverlayRef } from '../components/overlay';
import { MnvComponentBindings } from './component-bindings';

const INITIAL_NAME = 'Cálculo I';
const EDITED_NAME = 'Cálculo II';
const DEFAULT_NAME = 'Sem nome';
const DEFAULT_HINT = 'Informe o nome completo';
const HINT_SELECTOR = '[data-testid="hint"]';
const NAME_SELECTOR = '[data-testid="name"]';
const STATUS_SELECTOR = '[data-testid="status"]';
const SAVE_SELECTOR = '[data-testid="save"]';
const CANCEL_SELECTOR = '[data-testid="cancel"]';
const TOGGLE_SELECTOR = '[data-testid="toggle"]';
const SAVING_TEXT = 'Salvando';
const IDLE_TEXT = 'Pronto';
const SHELL_SELECTOR = 'mnv-drawer-shell, mnv-dialog-shell';

@Component({
  template: `
    <p data-testid="name">{{ name() }}</p>
    <p data-testid="hint">{{ hint() }}</p>
    <p data-testid="status">{{ saving() ? '${SAVING_TEXT}' : '${IDLE_TEXT}' }}</p>
    <button type="button" data-testid="save" (click)="save.emit('${EDITED_NAME}')">Salvar</button>
    <button type="button" data-testid="cancel" (click)="cancel.emit()">Cancelar</button>
    <button type="button" data-testid="toggle" (click)="active.set(!active())">Alternar</button>
  `,
})
class SubjectFormComponent {
  readonly name = input(DEFAULT_NAME);
  readonly hint = input<string | undefined>(DEFAULT_HINT);
  readonly saving = input(false);
  readonly active = model(false);
  readonly save = output<string>();
  readonly cancel = output<void>();
}

@Component({ template: '' })
class InputOnlyComponent {
  readonly title = input('');
}

@Component({ template: '' })
class OutputOnlyComponent {
  readonly title = '';
  readonly save = output<string>();
}

interface PanelData {
  title: string;
}

interface PanelService {
  open<TContent, TResult = unknown>(
    content: Type<TContent>,
    config: MnvComponentBindings<TContent>,
  ): Pick<MnvOverlayRef<TResult>, 'close' | 'closed' | 'afterClosed'>;
}

const PANELS: { name: string; getService: () => PanelService }[] = [
  { name: 'Drawer', getService: () => TestBed.inject(MnvDrawerService) },
  { name: 'Dialog', getService: () => TestBed.inject(MnvDialogService) },
];

function flushViews(): void {
  TestBed.inject(ApplicationRef).tick();
}

function getText(selector: string): string | undefined {
  return document.body.querySelector(selector)?.textContent?.trim();
}

function click(selector: string): void {
  document.body.querySelector<HTMLButtonElement>(selector)?.click();
}

describe.each(PANELS)('component inputs and outputs in a $name', ({ getService }) => {
  afterEach(() => {
    document.body.querySelectorAll(SHELL_SELECTOR).forEach((shell) => shell.remove());
  });

  it('passes fixed values and keeps the defaults of the other inputs', () => {
    getService().open(SubjectFormComponent, { inputs: { name: INITIAL_NAME } });
    flushViews();

    expect(getText(NAME_SELECTOR)).toBe(INITIAL_NAME);
    expect(getText(STATUS_SELECTOR)).toBe(IDLE_TEXT);
  });

  it('uses the default only when the input is omitted, not when it is undefined', () => {
    getService().open(SubjectFormComponent, { inputs: { name: INITIAL_NAME } });
    flushViews();
    expect(getText(HINT_SELECTOR)).toBe(DEFAULT_HINT);
    document.body.querySelectorAll(SHELL_SELECTOR).forEach((shell) => shell.remove());

    getService().open(SubjectFormComponent, { inputs: { hint: undefined } });
    flushViews();

    expect(getText(HINT_SELECTOR)).toBe('');
  });

  it('follows the signals passed as inputs', () => {
    const saving = signal(false);
    getService().open(SubjectFormComponent, { inputs: { saving } });
    flushViews();
    expect(getText(STATUS_SELECTOR)).toBe(IDLE_TEXT);

    saving.set(true);
    flushViews();

    expect(getText(STATUS_SELECTOR)).toBe(SAVING_TEXT);
  });

  it('delivers the emitted values, including the ones from a model', () => {
    const save = vi.fn<(name: string) => void>();
    const activeChange = vi.fn<(active: boolean) => void>();
    getService().open(SubjectFormComponent, { outputs: { save, activeChange } });
    flushViews();

    click(SAVE_SELECTOR);
    click(TOGGLE_SELECTOR);

    expect(save).toHaveBeenCalledExactlyOnceWith(EDITED_NAME);
    expect(activeChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('ignores an output without a listener', () => {
    const ref = getService().open(SubjectFormComponent, { outputs: { cancel: undefined } });
    flushViews();

    expect(() => click(CANCEL_SELECTOR)).not.toThrow();
    expect(ref.closed()).toBe(false);
  });

  it('closes with a result from an output, using the returned reference', async () => {
    const ref = getService().open<SubjectFormComponent, string>(SubjectFormComponent, {
      outputs: { save: (name) => ref.close(name) },
    });
    flushViews();

    click(SAVE_SELECTOR);

    expect(await ref.afterClosed()).toBe(EDITED_NAME);
  });
});

describe('component inputs and outputs types', () => {
  it('infers the emitted values without explicit type arguments', () => {
    const openInferred = (drawer: MnvDrawerService, dialog: MnvDialogService): void => {
      drawer.open(SubjectFormComponent, {
        outputs: {
          save: (name) => name.toUpperCase(),
          activeChange: (active) => active === true,
        },
      });
      dialog.open(SubjectFormComponent, {
        outputs: {
          save: (name) => name.toUpperCase(),
          activeChange: (active) => active === true,
        },
      });
      // @ts-expect-error o valor emitido é um texto
      drawer.open(SubjectFormComponent, { outputs: { save: (name) => name.toFixed() } });
      // @ts-expect-error o valor emitido é um texto
      dialog.open(SubjectFormComponent, { outputs: { save: (name) => name.toFixed() } });
    };

    expect(openInferred).toBeTypeOf('function');
  });

  it('rejects bindings that the component does not declare and mistyped data', () => {
    const openInvalid = (drawer: MnvDrawerService, dialog: MnvDialogService): void => {
      drawer.open(InputOnlyComponent, { inputs: { title: INITIAL_NAME } });
      dialog.open(OutputOnlyComponent, { outputs: { save: (name) => name.toUpperCase() } });
      drawer.open<PanelData, string>(OutputOnlyComponent, { data: { title: INITIAL_NAME } });

      // @ts-expect-error o componente não tem outputs
      drawer.open(InputOnlyComponent, { outputs: { save: () => undefined } });
      // @ts-expect-error o componente não tem inputs
      drawer.open(OutputOnlyComponent, { inputs: { title: INITIAL_NAME } });
      // @ts-expect-error o título é um texto
      drawer.open<PanelData, string>(OutputOnlyComponent, { data: { title: 1 } });

      // @ts-expect-error o componente não tem outputs
      dialog.open(InputOnlyComponent, { outputs: { save: () => undefined } });
      // @ts-expect-error o componente não tem inputs
      dialog.open(OutputOnlyComponent, { inputs: { title: INITIAL_NAME } });
      // @ts-expect-error o título é um texto
      dialog.open<PanelData, string>(OutputOnlyComponent, { data: { title: 1 } });
    };

    expect(openInvalid).toBeTypeOf('function');
  });

  it('rejects unknown names and wrong types at compile time', () => {
    const openInvalid = (
      drawer: MnvDrawerService,
      dialog: MnvDialogService,
      template: TemplateRef<unknown>,
    ): void => {
      // @ts-expect-error o input não existe
      drawer.open(SubjectFormComponent, { inputs: { title: INITIAL_NAME } });
      // @ts-expect-error o tipo do input é outro
      drawer.open(SubjectFormComponent, { inputs: { saving: INITIAL_NAME } });
      // @ts-expect-error o output não existe
      drawer.open(SubjectFormComponent, { outputs: { saved: () => undefined } });
      // @ts-expect-error um template não tem inputs
      drawer.open(template, { inputs: { name: INITIAL_NAME } });

      // @ts-expect-error o lado é uma opção do Drawer, no terceiro argumento
      drawer.open(SubjectFormComponent, { side: 'left' });
      // @ts-expect-error o Dialog não tem opções próprias
      dialog.open(SubjectFormComponent, {}, { side: 'left' });

      // @ts-expect-error o input não existe
      dialog.open(SubjectFormComponent, { inputs: { title: INITIAL_NAME } });
      // @ts-expect-error o tipo do input é outro
      dialog.open(SubjectFormComponent, { inputs: { saving: INITIAL_NAME } });
      // @ts-expect-error o output não existe
      dialog.open(SubjectFormComponent, { outputs: { saved: () => undefined } });
      // @ts-expect-error um template não tem inputs
      dialog.open(template, { inputs: { name: INITIAL_NAME } });
    };

    expect(openInvalid).toBeTypeOf('function');
  });
});
