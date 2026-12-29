import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button/button.component';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import {
  MnvMultiSelectComponent,
  MnvMultiSelectOption,
  MnvMultiSelectSize,
} from '../../lib/components/multi-select';

const MULTI_SELECT_SIZES: readonly MnvMultiSelectSize[] = ['sm', 'md', 'lg'];
const SIMULATED_LOADING_MS = 2000;

const DISCIPLINE_OPTIONS: readonly MnvMultiSelectOption<string>[] = [
  {
    value: 'algoritmos',
    label: 'Algoritmos e Estruturas de Dados',
    description: 'Complexidade, árvores e grafos',
    icon: 'code',
  },
  {
    value: 'banco-dados',
    label: 'Banco de Dados',
    description: 'Modelagem relacional e SQL',
    icon: 'database',
  },
  {
    value: 'sistemas-op',
    label: 'Sistemas Operacionais',
    description: 'Processos, threads e memória',
    icon: 'cpu',
  },
  {
    value: 'redes',
    label: 'Redes de Computadores',
    description: 'Protocolos TCP/IP e roteamento',
    icon: 'globe',
  },
  {
    value: 'ia',
    label: 'Inteligência Artificial',
    description: 'Busca heurística e aprendizado',
    icon: 'brain',
  },
  {
    value: 'compiladores',
    label: 'Compiladores',
    description: 'Turma indisponível neste semestre',
    disabled: true,
  },
];

const createInvalidControls = (): Record<MnvMultiSelectSize, FormControl<readonly string[]>> => {
  const controls: Record<MnvMultiSelectSize, FormControl<readonly string[]>> = {
    sm: new FormControl<readonly string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
    md: new FormControl<readonly string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
    lg: new FormControl<readonly string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
  };

  for (const control of Object.values(controls)) {
    control.markAsTouched();
  }

  return controls;
};

interface MultiSelectStoryArgs {
  options: readonly MnvMultiSelectOption<string>[];
  value: readonly string[];
  size: MnvMultiSelectSize;
  placeholder: string;
  maxSummaryLabels: number;
  searchable: boolean;
  searchPlaceholder: string;
  clearable: boolean;
  loading: boolean;
  required: boolean;
  disabled: boolean;
  emptyMessage: string;
  'aria-label': string;
  id?: string;
  ariaDescribedby?: string;
  class?: string;
}

const meta: Meta<MultiSelectStoryArgs> = {
  title: 'Components/Forms & Inputs/Multi Select',
  component: MnvMultiSelectComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        MnvButtonComponent,
        MnvFormFieldComponent,
        MnvMultiSelectComponent,
      ],
    }),
  ],
  argTypes: {
    size: {
      description: 'Tamanho do controle: `sm`, `md` ou `lg` (padrão).',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    placeholder: {
      description: 'Texto exibido quando nenhuma opção está selecionada.',
      control: 'text',
    },
    maxSummaryLabels: {
      description:
        'Quantidade máxima de rótulos exibidos no resumo antes de alternar para `"N selecionados"`.',
      control: { type: 'number', min: 1, max: 6, step: 1 },
    },
    searchable: {
      description: 'Exibe um campo de busca no topo da lista para filtrar opções.',
      control: 'boolean',
    },
    searchPlaceholder: {
      description: 'Placeholder do campo interno de busca.',
      control: 'text',
    },
    clearable: {
      description: 'Exibe o botão de limpeza rápida quando há opções selecionadas.',
      control: 'boolean',
    },
    loading: {
      description:
        'Exibe indicador giratório no gatilho e define `aria-busy="true"`. Não bloqueia o campo: combine com `disabled` enquanto as opções carregam.',
      control: 'boolean',
    },
    required: {
      description: 'Marca o campo como obrigatório.',
      control: 'boolean',
    },
    disabled: {
      description: 'Desabilita o componente com tokens neutros e bloqueia interações.',
      control: 'boolean',
    },
    emptyMessage: {
      description: 'Mensagem exibida quando nenhuma opção corresponde à busca.',
      control: 'text',
    },
    'aria-label': {
      description: 'Rótulo acessível (`aria-label`) quando não há `<mnv-form-field>`.',
      control: 'text',
    },
    options: {
      table: { disable: true },
    },
    value: {
      table: { disable: true },
    },
    id: {
      table: { disable: true },
    },
    ariaDescribedby: {
      table: { disable: true },
    },
    class: {
      table: { disable: true },
    },
  },
};

export default meta;
type Story = StoryObj<MultiSelectStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      options: DISCIPLINE_OPTIONS,
      selectedDisciplines: signal<readonly string[]>(['algoritmos', 'banco-dados']),
      filterControl: new FormControl<readonly string[]>([], { nonNullable: true }),
    },
    template: `
      <div class="flex flex-col gap-default max-w-md">
        <mnv-form-field
          label="Disciplinas do semestre"
          description="Clique para marcar ou desmarcar múltiplas opções sem fechar a lista."
        >
          <mnv-multi-select
            [options]="options"
            [(value)]="selectedDisciplines"
            [searchable]="true"
            placeholder="Selecione as disciplinas..."
          />
        </mnv-form-field>

        <mnv-form-field
          label="Áreas complementares"
          description="Exemplo integrado com Reactive Forms."
        >
          <mnv-multi-select
            [options]="options"
            [formControl]="filterControl"
            placeholder="Filtrar por áreas..."
          />
        </mnv-form-field>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MnvFormFieldComponent,
  MnvMultiSelectComponent,
  MnvMultiSelectOption,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-multi-select-basic-usage',
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvMultiSelectComponent],
  template: \`
    <div class="flex flex-col gap-default max-w-md">
      <mnv-form-field
        label="Disciplinas do semestre"
        description="Clique para marcar ou desmarcar múltiplas opções sem fechar a lista."
      >
        <mnv-multi-select
          [options]="options"
          [(value)]="selectedDisciplines"
          [searchable]="true"
          placeholder="Selecione as disciplinas..."
        />
      </mnv-form-field>

      <mnv-form-field
        label="Áreas complementares"
        description="Exemplo integrado com Reactive Forms."
      >
        <mnv-multi-select
          [options]="options"
          [formControl]="filterControl"
          placeholder="Filtrar por áreas..."
        />
      </mnv-form-field>
    </div>
  \`,
})
export class MultiSelectBasicUsageComponent {
  readonly options: readonly MnvMultiSelectOption<string>[] = [
    { value: 'algoritmos', label: 'Algoritmos e Estruturas de Dados', icon: 'code' },
    { value: 'banco-dados', label: 'Banco de Dados', icon: 'database' },
    { value: 'sistemas-op', label: 'Sistemas Operacionais', icon: 'cpu' },
    { value: 'redes', label: 'Redes de Computadores', icon: 'globe' },
    { value: 'ia', label: 'Inteligência Artificial', icon: 'brain' },
  ];

  readonly selectedDisciplines = signal<readonly string[]>(['algoritmos', 'banco-dados']);
  readonly filterControl = new FormControl<readonly string[]>([], { nonNullable: true });
}`,
      },
    },
  },
};

export const SizesAndStates: Story = {
  render: () => ({
    props: {
      sizes: MULTI_SELECT_SIZES,
      options: DISCIPLINE_OPTIONS,
      invalidControls: createInvalidControls(),
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">tamanho</th>
              <th class="py-2 px-3 font-medium">default</th>
              <th class="py-2 px-3 font-medium">searchable</th>
              <th class="py-2 px-3 font-medium">loading e disabled</th>
              <th class="py-2 px-3 font-medium">invalid</th>
              <th class="py-2 pl-3 font-medium">disabled</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-3 px-3">
                  <mnv-multi-select
                    [options]="options"
                    [size]="size"
                    class="w-48"
                    [attr.aria-label]="'Multi select ' + size + ' padrão'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-multi-select
                    [options]="options"
                    [size]="size"
                    [searchable]="true"
                    [value]="['algoritmos', 'banco-dados', 'redes']"
                    class="w-48"
                    [attr.aria-label]="'Multi select ' + size + ' com busca'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-multi-select
                    [options]="[]"
                    [size]="size"
                    [loading]="true"
                    [disabled]="true"
                    [value]="['algoritmos']"
                    class="w-48"
                    [attr.aria-label]="'Multi select ' + size + ' carregando'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-multi-select
                    [options]="options"
                    [size]="size"
                    placeholder="Obrigatório"
                    [formControl]="invalidControls[size]"
                    class="w-48"
                    [attr.aria-label]="'Multi select ' + size + ' inválido'"
                  />
                </td>
                <td class="py-3 pl-3">
                  <mnv-multi-select
                    [options]="options"
                    [size]="size"
                    [value]="['algoritmos']"
                    [disabled]="true"
                    class="w-48"
                    [attr.aria-label]="'Multi select ' + size + ' desabilitado'"
                  />
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvMultiSelectComponent,
  MnvMultiSelectOption,
  MnvMultiSelectSize,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-multi-select-sizes-states',
  imports: [ReactiveFormsModule, MnvMultiSelectComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">tamanho</th>
            <th class="py-2 px-3 font-medium">default</th>
            <th class="py-2 px-3 font-medium">searchable</th>
            <th class="py-2 px-3 font-medium">loading e disabled</th>
            <th class="py-2 px-3 font-medium">invalid</th>
            <th class="py-2 pl-3 font-medium">disabled</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (size of sizes; track size) {
            <tr>
              <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
              <td class="py-3 px-3">
                <mnv-multi-select
                  [options]="options"
                  [size]="size"
                  class="w-48"
                  [attr.aria-label]="'Multi select ' + size + ' padrão'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-multi-select
                  [options]="options"
                  [size]="size"
                  [searchable]="true"
                  [value]="['algoritmos', 'banco-dados', 'redes']"
                  class="w-48"
                  [attr.aria-label]="'Multi select ' + size + ' com busca'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-multi-select
                  [options]="[]"
                  [size]="size"
                  [loading]="true"
                  [disabled]="true"
                  [value]="['algoritmos']"
                  class="w-48"
                  [attr.aria-label]="'Multi select ' + size + ' carregando'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-multi-select
                  [options]="options"
                  [size]="size"
                  placeholder="Obrigatório"
                  [formControl]="invalidControls[size]"
                  class="w-48"
                  [attr.aria-label]="'Multi select ' + size + ' inválido'"
                />
              </td>
              <td class="py-3 pl-3">
                <mnv-multi-select
                  [options]="options"
                  [size]="size"
                  [value]="['algoritmos']"
                  [disabled]="true"
                  class="w-48"
                  [attr.aria-label]="'Multi select ' + size + ' desabilitado'"
                />
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class MultiSelectSizesAndStatesComponent {
  readonly sizes: readonly MnvMultiSelectSize[] = ['sm', 'md', 'lg'];

  readonly options: readonly MnvMultiSelectOption<string>[] = [
    { value: 'algoritmos', label: 'Algoritmos e Estruturas de Dados' },
    { value: 'banco-dados', label: 'Banco de Dados' },
    { value: 'redes', label: 'Redes de Computadores' },
  ];

  readonly invalidControls: Record<MnvMultiSelectSize, FormControl<readonly string[]>> = {
    sm: new FormControl<readonly string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
    md: new FormControl<readonly string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
    lg: new FormControl<readonly string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
  };

  constructor() {
    for (const control of Object.values(this.invalidControls)) {
      control.markAsTouched();
    }
  }
}`,
      },
    },
  },
};

export const LoadingOptions: Story = {
  tags: ['!dev'],
  render: () => {
    const options = signal<readonly MnvMultiSelectOption<string>[]>([]);
    const loading = signal(true);
    const load = (): void => {
      options.set([]);
      loading.set(true);
      setTimeout(() => {
        options.set(DISCIPLINE_OPTIONS);
        loading.set(false);
      }, SIMULATED_LOADING_MS);
    };
    load();

    return {
      props: {
        options,
        loading,
        load,
        selected: signal<readonly string[]>(['algoritmos', 'redes']),
      },
      template: `
        <div class="flex flex-col gap-default max-w-md">
          <mnv-form-field label="Disciplinas">
            <mnv-multi-select
              [options]="options()"
              [(value)]="selected"
              [loading]="loading()"
              [disabled]="loading()"
              placeholder="Selecione as disciplinas..."
            />
          </mnv-form-field>

          <button
            mnvButton
            variant="secondary"
            size="sm"
            class="self-start"
            [disabled]="loading()"
            (click)="load()"
          >
            Simular o carregamento
          </button>
        </div>
      `,
    };
  },
  parameters: {
    docs: {
      source: {
        code: `import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  MnvFormFieldComponent,
  MnvMultiSelectComponent,
  MnvMultiSelectOption,
} from '@minerva-scholar/ui';
import { CatalogService } from './catalog.service';

@Component({
  selector: 'app-multi-select-loading-options',
  imports: [MnvFormFieldComponent, MnvMultiSelectComponent],
  template: \`
    <mnv-form-field label="Disciplinas">
      <mnv-multi-select
        [options]="options()"
        [(value)]="selected"
        [loading]="subjects.isLoading()"
        [disabled]="!subjects.hasValue()"
        placeholder="Selecione as disciplinas..."
      />
    </mnv-form-field>
  \`,
})
export class MultiSelectLoadingOptionsComponent {
  private readonly catalogService = inject(CatalogService);

  readonly subjects = rxResource({ stream: () => this.catalogService.listSubjects() });
  readonly options = computed<readonly MnvMultiSelectOption<string>[]>(() =>
    this.subjects.hasValue()
      ? this.subjects.value().map(({ code, name }) => ({ value: code, label: name }))
      : [],
  );
  readonly selected = signal<readonly string[]>(['algoritmos', 'redes']);
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    size: 'lg',
    placeholder: 'Selecione...',
    maxSummaryLabels: 2,
    searchable: false,
    searchPlaceholder: 'Filtrar opções...',
    clearable: true,
    loading: false,
    required: false,
    disabled: false,
    emptyMessage: 'Nenhuma opção encontrada.',
    'aria-label': 'Selecionar disciplinas',
  },
  parameters: {
    controls: {
      include: [
        'size',
        'placeholder',
        'maxSummaryLabels',
        'searchable',
        'searchPlaceholder',
        'clearable',
        'loading',
        'required',
        'disabled',
        'emptyMessage',
        'aria-label',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvMultiSelectComponent, MnvMultiSelectOption } from '@minerva-scholar/ui';

@Component({
  selector: 'app-multi-select-playground',
  imports: [MnvMultiSelectComponent],
  template: \`
    <div class="max-w-md">
      <mnv-multi-select
        [options]="options"
        [(value)]="selected"
        size="lg"
        placeholder="Selecione..."
        aria-label="Selecionar disciplinas"
      />
    </div>
  \`,
})
export class MultiSelectPlaygroundComponent {
  readonly options: readonly MnvMultiSelectOption<string>[] = [
    { value: 'algoritmos', label: 'Algoritmos e Estruturas de Dados' },
    { value: 'banco-dados', label: 'Banco de Dados' },
    { value: 'sistemas-op', label: 'Sistemas Operacionais' },
    { value: 'redes', label: 'Redes de Computadores' },
  ];

  readonly selected = signal<readonly string[]>(['algoritmos']);
}`,
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      accessibleLabel: args['aria-label'],
      options: DISCIPLINE_OPTIONS,
      selected: signal<readonly string[]>(['algoritmos']),
    },
    template: `
      <div class="max-w-md">
        <mnv-multi-select
          [options]="options"
          [(value)]="selected"
          [size]="size"
          [placeholder]="placeholder"
          [maxSummaryLabels]="maxSummaryLabels"
          [searchable]="searchable"
          [searchPlaceholder]="searchPlaceholder"
          [clearable]="clearable"
          [loading]="loading"
          [required]="required"
          [disabled]="disabled"
          [emptyMessage]="emptyMessage"
          [aria-label]="accessibleLabel || undefined"
        />
      </div>
    `,
  }),
};
