import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvCheckboxCompareFn,
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
} from '../../lib/components/checkbox';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import { MnvIconComponent } from '../../lib/components/icon/icon.component';

interface TrackCardOption {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly disabled?: boolean;
}

const TRACK_OPTIONS: readonly TrackCardOption[] = [
  {
    id: 'algorithms',
    title: 'Algoritmos e Estruturas',
    description: 'Análise assintótica, grafos e programação dinâmica.',
  },
  {
    id: 'distributed',
    title: 'Sistemas Distribuídos',
    description: 'Consenso, replicação e tolerância a falhas.',
  },
  {
    id: 'security',
    title: 'Segurança da Informação',
    description: 'Criptografia aplicada e auditoria de protocolos.',
  },
];

const compareTracksById: MnvCheckboxCompareFn<TrackCardOption> = (a, b) => a.id === b.id;

const createInvalidTracksControl = (): FormControl<readonly TrackCardOption[]> => {
  const control = new FormControl<readonly TrackCardOption[]>([], {
    nonNullable: true,
    validators: [Validators.required],
  });
  control.markAsTouched();
  return control;
};

interface CheckboxGroupDirectiveStoryArgs {
  disabled: boolean;
  required: boolean;
  'aria-label': string;
  class: string;
}

const meta: Meta<CheckboxGroupDirectiveStoryArgs> = {
  title: 'Utilities/Checkbox Group Directive',
  component: MnvCheckboxGroupDirective,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        MnvFormFieldComponent,
        MnvCheckboxGroupDirective,
        MnvCheckboxOptionDirective,
        MnvIconComponent,
      ],
    }),
  ],
  argTypes: {
    disabled: {
      description: 'Desabilita o grupo e todas as opções `[mnvCheckboxOption]`.',
      control: 'boolean',
    },
    required: {
      description: 'Marca o grupo como obrigatório para integração com `mnv-form-field`.',
      control: 'boolean',
    },
    'aria-label': {
      description: 'Rótulo acessível (`aria-label`) do grupo quando não há `aria-labelledby`.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao contêiner do grupo.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<CheckboxGroupDirectiveStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      tracks: TRACK_OPTIONS,
      compareById: compareTracksById,
      selectedTracksControl: new FormControl<readonly TrackCardOption[]>(
        [TRACK_OPTIONS[0]],
        { nonNullable: true },
      ),
    },
    template: `
      <div class="max-w-2xl flex flex-col gap-default">
        <div
          mnvCheckboxGroup
          [formControl]="selectedTracksControl"
          [compareWith]="compareById"
          aria-label="Trilhas de especialização"
          class="grid grid-cols-1 sm:grid-cols-3 gap-default"
        >
          @for (track of tracks; track track.id) {
            <div
              mnvCheckboxOption
              [value]="track"
              class="group flex flex-col gap-tight rounded-default border border-default bg-surface p-default cursor-pointer select-none transition-colors hover:border-hover focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft"
            >
              <div class="flex items-start justify-between gap-tight">
                <span class="text-base font-semibold text-foreground group-data-[checked]:text-primary-soft-fg">
                  {{ track.title }}
                </span>
                <span
                  aria-hidden="true"
                  class="size-5 shrink-0 rounded-default border border-default bg-surface flex items-center justify-center text-primary-fg group-data-[checked]:border-primary group-data-[checked]:bg-primary"
                >
                  <mnv-icon
                    name="check"
                    weight="bold"
                    size="sm"
                    class="opacity-0 group-data-[checked]:opacity-100"
                  />
                </span>
              </div>
              <p class="text-xs text-muted group-data-[checked]:text-primary-soft-fg">
                {{ track.description }}
              </p>
            </div>
          }
        </div>

        <div class="rounded-default bg-surface-muted p-tight font-mono text-xs text-muted">
          Selecionadas: {{ selectedTracksControl.value.length }}
        </div>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MnvCheckboxCompareFn,
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
  MnvIconComponent,
} from '@minerva-scholar/ui';

interface TrackCardOption {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

@Component({
  selector: 'app-checkbox-group-directive-basic',
  imports: [
    ReactiveFormsModule,
    MnvCheckboxGroupDirective,
    MnvCheckboxOptionDirective,
    MnvIconComponent,
  ],
  template: \`
    <div
      mnvCheckboxGroup
      [formControl]="selectedTracksControl"
      [compareWith]="compareById"
      aria-label="Trilhas de especialização"
      class="grid grid-cols-1 sm:grid-cols-3 gap-default"
    >
      @for (track of tracks; track track.id) {
        <div
          mnvCheckboxOption
          [value]="track"
          class="group flex flex-col gap-tight rounded-default border border-default bg-surface p-default cursor-pointer select-none transition-colors hover:border-hover focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft"
        >
          <div class="flex items-start justify-between gap-tight">
            <span class="text-base font-semibold text-foreground group-data-[checked]:text-primary-soft-fg">
              {{ track.title }}
            </span>
            <span
              aria-hidden="true"
              class="size-5 shrink-0 rounded-default border border-default bg-surface flex items-center justify-center text-primary-fg group-data-[checked]:border-primary group-data-[checked]:bg-primary"
            >
              <mnv-icon
                name="check"
                weight="bold"
                size="sm"
                class="opacity-0 group-data-[checked]:opacity-100"
              />
            </span>
          </div>
          <p class="text-xs text-muted group-data-[checked]:text-primary-soft-fg">
            {{ track.description }}
          </p>
        </div>
      }
    </div>
  \`,
})
export class CheckboxGroupDirectiveBasicComponent {
  readonly tracks: readonly TrackCardOption[] = [
    {
      id: 'algorithms',
      title: 'Algoritmos e Estruturas',
      description: 'Análise assintótica, grafos e programação dinâmica.',
    },
    {
      id: 'distributed',
      title: 'Sistemas Distribuídos',
      description: 'Consenso, replicação e tolerância a falhas.',
    },
    {
      id: 'security',
      title: 'Segurança da Informação',
      description: 'Criptografia aplicada e auditoria de protocolos.',
    },
  ];

  readonly compareById: MnvCheckboxCompareFn<TrackCardOption> = (a, b) => a.id === b.id;

  readonly selectedTracksControl = new FormControl<readonly TrackCardOption[]>(
    [this.tracks[0]],
    { nonNullable: true },
  );
}`,
      },
    },
  },
};

export const ValidationAndStates: Story = {
  render: () => ({
    props: {
      tracks: TRACK_OPTIONS,
      compareById: compareTracksById,
      invalidControl: createInvalidTracksControl(),
      disabledSelection: signal<readonly TrackCardOption[]>([TRACK_OPTIONS[0]]),
    },
    template: `
      <div class="max-w-2xl flex flex-col gap-section">
        <mnv-form-field
          label="Seleção obrigatória de trilhas"
          description="Clique em um ou mais cards para atender à validação."
        >
          <div
            mnvCheckboxGroup
            [formControl]="invalidControl"
            [compareWith]="compareById"
            aria-label="Seleção obrigatória de trilhas"
            class="group/list grid grid-cols-1 sm:grid-cols-3 gap-default"
          >
            @for (track of tracks; track track.id) {
              <div
                mnvCheckboxOption
                [value]="track"
                class="rounded-default border border-default bg-surface p-default cursor-pointer select-none transition-colors hover:border-hover focus-visible:focus-ring group-data-[invalid]/list:border-destructive data-[checked]:border-primary data-[checked]:bg-primary-soft"
              >
                <div class="text-sm font-semibold text-foreground">{{ track.title }}</div>
                <p class="mt-1 text-xs text-muted">{{ track.description }}</p>
              </div>
            }
          </div>
        </mnv-form-field>

        <div class="flex flex-col gap-tight">
          <span class="text-sm font-medium text-foreground">Opção individual e grupo desabilitado</span>
          <div
            mnvCheckboxGroup
            [(value)]="disabledSelection"
            [compareWith]="compareById"
            aria-label="Exemplo com opção desabilitada"
            class="grid grid-cols-1 sm:grid-cols-3 gap-default"
          >
            <div
              mnvCheckboxOption
              [value]="tracks[0]"
              class="rounded-default border border-default bg-surface p-default cursor-pointer select-none focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft"
            >
              <div class="text-sm font-semibold text-foreground">{{ tracks[0].title }}</div>
            </div>
            <div
              mnvCheckboxOption
              [value]="tracks[1]"
              [disabled]="true"
              class="rounded-default border border-default bg-surface p-default select-none data-[disabled]:bg-disabled data-[disabled]:text-disabled data-[disabled]:border-disabled data-[disabled]:cursor-not-allowed"
            >
              <div class="text-sm font-semibold">{{ tracks[1].title }} (indisponível)</div>
            </div>
          </div>
        </div>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvCheckboxCompareFn,
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
  MnvFormFieldComponent,
} from '@minerva-scholar/ui';

interface TrackCardOption {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

@Component({
  selector: 'app-checkbox-group-directive-states',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvCheckboxGroupDirective,
    MnvCheckboxOptionDirective,
  ],
  template: \`
    <mnv-form-field
      label="Seleção obrigatória de trilhas"
      description="Clique em um ou mais cards para atender à validação."
    >
      <div
        mnvCheckboxGroup
        [formControl]="invalidControl"
        [compareWith]="compareById"
        aria-label="Seleção obrigatória de trilhas"
        class="group/list grid grid-cols-1 sm:grid-cols-3 gap-default"
      >
        @for (track of tracks; track track.id) {
          <div
            mnvCheckboxOption
            [value]="track"
            class="rounded-default border border-default bg-surface p-default cursor-pointer select-none transition-colors hover:border-hover focus-visible:focus-ring group-data-[invalid]/list:border-destructive data-[checked]:border-primary data-[checked]:bg-primary-soft"
          >
            <div class="text-sm font-semibold text-foreground">{{ track.title }}</div>
            <p class="mt-1 text-xs text-muted">{{ track.description }}</p>
          </div>
        }
      </div>
    </mnv-form-field>
  \`,
})
export class CheckboxGroupDirectiveStatesComponent {
  readonly tracks: readonly TrackCardOption[] = [
    {
      id: 'algorithms',
      title: 'Algoritmos e Estruturas',
      description: 'Análise assintótica, grafos e programação dinâmica.',
    },
    {
      id: 'distributed',
      title: 'Sistemas Distribuídos',
      description: 'Consenso, replicação e tolerância a falhas.',
    },
    {
      id: 'security',
      title: 'Segurança da Informação',
      description: 'Criptografia aplicada e auditoria de protocolos.',
    },
  ];

  readonly compareById: MnvCheckboxCompareFn<TrackCardOption> = (a, b) => a.id === b.id;
  readonly invalidControl = this.createTouchedRequiredControl();

  private createTouchedRequiredControl(): FormControl<readonly TrackCardOption[]> {
    const control = new FormControl<readonly TrackCardOption[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    });
    control.markAsTouched();
    return control;
  }
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    disabled: false,
    required: false,
    'aria-label': 'Seleção de módulos optativos',
    class: '',
  },
  parameters: {
    controls: {
      include: ['disabled', 'required', 'aria-label', 'class'],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-group-directive-playground',
  imports: [MnvCheckboxGroupDirective, MnvCheckboxOptionDirective],
  template: \`
    <div
      mnvCheckboxGroup
      [(value)]="selected"
      aria-label="Seleção de módulos optativos"
      class="flex flex-wrap gap-tight"
    >
      <button
        type="button"
        mnvCheckboxOption
        value="lab"
        class="rounded-default border border-default bg-surface px-3 py-2 text-sm font-medium text-foreground cursor-pointer focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[checked]:text-primary-soft-fg"
      >
        Laboratório
      </button>
      <button
        type="button"
        mnvCheckboxOption
        value="seminar"
        class="rounded-default border border-default bg-surface px-3 py-2 text-sm font-medium text-foreground cursor-pointer focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[checked]:text-primary-soft-fg"
      >
        Seminário
      </button>
      <button
        type="button"
        mnvCheckboxOption
        value="mentoring"
        class="rounded-default border border-default bg-surface px-3 py-2 text-sm font-medium text-foreground cursor-pointer focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[checked]:text-primary-soft-fg"
      >
        Monitoria
      </button>
    </div>
  \`,
})
export class CheckboxGroupDirectivePlaygroundComponent {
  readonly selected = signal<readonly string[]>(['lab']);
}`,
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      accessibleLabel: args['aria-label'],
      selected: signal<readonly string[]>(['lab']),
    },
    template: `
      <div
        mnvCheckboxGroup
        [(value)]="selected"
        [disabled]="disabled"
        [required]="required"
        [aria-label]="accessibleLabel || undefined"
        [class]="'flex flex-wrap gap-tight ' + class"
      >
        <button
          type="button"
          mnvCheckboxOption
          value="lab"
          class="rounded-default border border-default bg-surface px-3 py-2 text-sm font-medium text-foreground cursor-pointer focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[checked]:text-primary-soft-fg data-[disabled]:bg-disabled data-[disabled]:text-disabled data-[disabled]:border-disabled data-[disabled]:cursor-not-allowed"
        >
          Laboratório
        </button>
        <button
          type="button"
          mnvCheckboxOption
          value="seminar"
          class="rounded-default border border-default bg-surface px-3 py-2 text-sm font-medium text-foreground cursor-pointer focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[checked]:text-primary-soft-fg data-[disabled]:bg-disabled data-[disabled]:text-disabled data-[disabled]:border-disabled data-[disabled]:cursor-not-allowed"
        >
          Seminário
        </button>
        <button
          type="button"
          mnvCheckboxOption
          value="mentoring"
          class="rounded-default border border-default bg-surface px-3 py-2 text-sm font-medium text-foreground cursor-pointer focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[checked]:text-primary-soft-fg data-[disabled]:bg-disabled data-[disabled]:text-disabled data-[disabled]:border-disabled data-[disabled]:cursor-not-allowed"
        >
          Monitoria
        </button>
      </div>
    `,
  }),
};
