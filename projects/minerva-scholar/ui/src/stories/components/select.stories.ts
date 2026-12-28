import { signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button/button.component';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import { MnvSelectComponent, MnvSelectOption, MnvSelectSize } from '../../lib/components/select';

const SELECT_SIZES: readonly MnvSelectSize[] = ['sm', 'md', 'lg'];
const SIMULATED_LOADING_MS = 2000;

const COURSE_OPTIONS: readonly MnvSelectOption<string>[] = [
  {
    value: 'cc',
    label: 'Ciência da Computação',
    description: 'Bacharelado integral',
    icon: 'laptop',
  },
  {
    value: 'es',
    label: 'Engenharia de Software',
    description: 'Ênfase em arquitetura',
    icon: 'code',
  },
  {
    value: 'si',
    label: 'Sistemas de Informação',
    description: 'Período noturno',
    icon: 'database',
  },
  {
    value: 'ia',
    label: 'Inteligência Artificial',
    description: 'Vagas esgotadas neste semestre',
    icon: 'cpu',
    disabled: true,
  },
];

const SIMPLE_OPTIONS: readonly MnvSelectOption<string>[] = [
  { value: 'graduacao', label: 'Graduação' },
  { value: 'mestrado', label: 'Mestrado' },
  { value: 'doutorado', label: 'Doutorado' },
];

const createInvalidControls = (): Record<MnvSelectSize, FormControl<string | null>> => {
  const controls: Record<MnvSelectSize, FormControl<string | null>> = {
    sm: new FormControl<string | null>(null, { validators: [Validators.required] }),
    md: new FormControl<string | null>(null, { validators: [Validators.required] }),
    lg: new FormControl<string | null>(null, { validators: [Validators.required] }),
  };

  for (const control of Object.values(controls)) {
    control.markAsTouched();
  }

  return controls;
};

interface SelectStoryArgs {
  options: readonly MnvSelectOption<string>[];
  value: string | null;
  size: MnvSelectSize;
  placeholder: string;
  searchable: boolean;
  searchPlaceholder: string;
  clearable: boolean;
  loading: boolean;
  disabled: boolean;
  required: boolean;
  emptyMessage: string;
  'aria-label': string;
  id?: string;
  ariaDescribedby?: string;
  compareWith?: unknown;
  class?: string;
}

const meta: Meta<SelectStoryArgs> = {
  title: 'Components/Forms & Inputs/Select',
  component: MnvSelectComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FormsModule,
        ReactiveFormsModule,
        MnvButtonComponent,
        MnvFormFieldComponent,
        MnvSelectComponent,
      ],
    }),
  ],
  argTypes: {
    options: {
      description:
        'Lista de opções disponíveis (`label`, `value`, `description`, `icon`, `disabled`).',
      control: false,
    },
    value: {
      description: 'Valor selecionado atualmente (suporta `[(value)]`).',
      control: 'select',
      options: [null, 'cc', 'es', 'si'],
    },
    size: {
      description: 'Tamanho do controle: `sm`, `md` ou `lg` (padrão).',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    placeholder: {
      description: 'Texto exibido quando nenhuma opção está selecionada.',
      control: 'text',
    },
    searchable: {
      description: 'Habilita campo de busca interno para filtrar opções.',
      control: 'boolean',
    },
    searchPlaceholder: {
      description: 'Texto auxiliar do campo de busca interno.',
      control: 'text',
    },
    clearable: {
      description: 'Exibe botão para limpar a seleção atual quando preenchido.',
      control: 'boolean',
    },
    loading: {
      description:
        'Exibe indicador giratório no gatilho e define `aria-busy="true"`. Não bloqueia o campo: combine com `disabled` enquanto as opções carregam.',
      control: 'boolean',
    },
    disabled: {
      description: 'Desabilita o controle com estilo neutro e bloqueia abertura.',
      control: 'boolean',
    },
    required: {
      description: 'Marca o campo como obrigatório.',
      control: 'boolean',
    },
    emptyMessage: {
      description: 'Mensagem exibida quando a busca não encontra correspondências.',
      control: 'text',
    },
    'aria-label': {
      description: 'Rótulo acessível (`aria-label`) quando não há `<label>` associado.',
      control: 'text',
    },
    id: {
      table: { disable: true },
    },
    ariaDescribedby: {
      table: { disable: true },
    },
    compareWith: {
      table: { disable: true },
    },
    class: {
      table: { disable: true },
    },
  },
};

export default meta;
type Story = StoryObj<SelectStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      options: COURSE_OPTIONS,
      selectedCourse: signal<string | null>('cc'),
      levelControl: new FormControl<string | null>(null, { validators: [Validators.required] }),
    },
    template: `
      <div class="flex flex-col gap-default max-w-md">
        <div class="flex flex-col gap-tight">
          <mnv-select
            [options]="options"
            [(value)]="selectedCourse"
            searchable
            clearable
            placeholder="Selecione um curso..."
            aria-label="Curso de graduação"
          />
          <p class="font-mono text-xs text-muted">
            Selecionado: {{ selectedCourse() ?? '(nenhum)' }}
          </p>
        </div>

        <mnv-form-field
          label="Curso pretendido"
          description="Escolha a graduação principal para a matrícula."
        >
          <mnv-select
            [options]="options"
            [formControl]="levelControl"
            placeholder="Selecione uma opção..."
          />
        </mnv-form-field>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvFormFieldComponent,
  MnvSelectComponent,
  MnvSelectOption,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-select-basic-usage',
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvSelectComponent],
  template: \`
    <div class="flex flex-col gap-default max-w-md">
      <div class="flex flex-col gap-tight">
        <mnv-select
          [options]="options"
          [(value)]="selectedCourse"
          searchable
          clearable
          placeholder="Selecione um curso..."
          aria-label="Curso de graduação"
        />
        <p class="font-mono text-xs text-muted">
          Selecionado: {{ selectedCourse() ?? '(nenhum)' }}
        </p>
      </div>

      <mnv-form-field
        label="Curso pretendido"
        description="Escolha a graduação principal para a matrícula."
      >
        <mnv-select
          [options]="options"
          [formControl]="levelControl"
          placeholder="Selecione uma opção..."
        />
      </mnv-form-field>
    </div>
  \`,
})
export class SelectBasicUsageComponent {
  readonly options: readonly MnvSelectOption<string>[] = [
    {
      value: 'cc',
      label: 'Ciência da Computação',
      description: 'Bacharelado integral',
      icon: 'laptop',
    },
    {
      value: 'es',
      label: 'Engenharia de Software',
      description: 'Ênfase em arquitetura',
      icon: 'code',
    },
    {
      value: 'si',
      label: 'Sistemas de Informação',
      description: 'Período noturno',
      icon: 'database',
    },
    {
      value: 'ia',
      label: 'Inteligência Artificial',
      description: 'Vagas esgotadas neste semestre',
      icon: 'cpu',
      disabled: true,
    },
  ];

  readonly selectedCourse = signal<string | null>('cc');
  readonly levelControl = new FormControl<string | null>(null, {
    validators: [Validators.required],
  });
}`,
      },
    },
  },
};

export const SizesAndStates: Story = {
  render: () => ({
    props: {
      sizes: SELECT_SIZES,
      options: SIMPLE_OPTIONS,
      invalidControls: createInvalidControls(),
    },
    template: `
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">tamanho</th>
            <th class="py-2 px-3 font-medium">default</th>
            <th class="py-2 px-3 font-medium">clearable</th>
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
                <mnv-select
                  [size]="size"
                  [options]="options"
                  class="w-40"
                  [attr.aria-label]="'Seleção ' + size + ' padrão'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-select
                  [size]="size"
                  [options]="options"
                  value="graduacao"
                  clearable
                  class="w-44"
                  [attr.aria-label]="'Seleção ' + size + ' limpável'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-select
                  [size]="size"
                  [options]="options"
                  searchable
                  placeholder="Com busca..."
                  class="w-40"
                  [attr.aria-label]="'Seleção ' + size + ' com busca'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-select
                  [size]="size"
                  [options]="[]"
                  loading
                  disabled
                  placeholder="Carregando..."
                  class="w-40"
                  [attr.aria-label]="'Seleção ' + size + ' carregando'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-select
                  [size]="size"
                  [options]="options"
                  placeholder="Obrigatório"
                  [formControl]="invalidControls[size]"
                  class="w-40"
                  [attr.aria-label]="'Seleção ' + size + ' inválida'"
                />
              </td>
              <td class="py-3 pl-3">
                <mnv-select
                  [size]="size"
                  [options]="options"
                  value="graduacao"
                  disabled
                  class="w-40"
                  [attr.aria-label]="'Seleção ' + size + ' desabilitada'"
                />
              </td>
            </tr>
          }
        </tbody>
      </table>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvSelectComponent,
  MnvSelectOption,
  MnvSelectSize,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-select-sizes-states',
  imports: [ReactiveFormsModule, MnvSelectComponent],
  template: \`
    <table class="w-auto border-collapse text-left">
      <thead>
        <tr class="border-b border-default font-mono text-xs text-muted">
          <th class="py-2 pr-3 font-medium">tamanho</th>
          <th class="py-2 px-3 font-medium">default</th>
          <th class="py-2 px-3 font-medium">clearable</th>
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
              <mnv-select
                [size]="size"
                [options]="options"
                class="w-40"
                [attr.aria-label]="'Seleção ' + size + ' padrão'"
              />
            </td>
            <td class="py-3 px-3">
              <mnv-select
                [size]="size"
                [options]="options"
                value="graduacao"
                clearable
                class="w-44"
                [attr.aria-label]="'Seleção ' + size + ' limpável'"
              />
            </td>
            <td class="py-3 px-3">
              <mnv-select
                [size]="size"
                [options]="options"
                searchable
                placeholder="Com busca..."
                class="w-40"
                [attr.aria-label]="'Seleção ' + size + ' com busca'"
              />
            </td>
            <td class="py-3 px-3">
              <mnv-select
                [size]="size"
                [options]="[]"
                loading
                disabled
                placeholder="Carregando..."
                class="w-40"
                [attr.aria-label]="'Seleção ' + size + ' carregando'"
              />
            </td>
            <td class="py-3 px-3">
              <mnv-select
                [size]="size"
                [options]="options"
                placeholder="Obrigatório"
                [formControl]="invalidControls[size]"
                class="w-40"
                [attr.aria-label]="'Seleção ' + size + ' inválida'"
              />
            </td>
            <td class="py-3 pl-3">
              <mnv-select
                [size]="size"
                [options]="options"
                value="graduacao"
                disabled
                class="w-40"
                [attr.aria-label]="'Seleção ' + size + ' desabilitada'"
              />
            </td>
          </tr>
        }
      </tbody>
    </table>
  \`,
})
export class SelectSizesAndStatesComponent {
  readonly sizes: readonly MnvSelectSize[] = ['sm', 'md', 'lg'];
  readonly options: readonly MnvSelectOption<string>[] = [
    { value: 'graduacao', label: 'Graduação' },
    { value: 'mestrado', label: 'Mestrado' },
    { value: 'doutorado', label: 'Doutorado' },
  ];

  readonly invalidControls: Record<MnvSelectSize, FormControl<string | null>> = {
    sm: new FormControl<string | null>(null, { validators: [Validators.required] }),
    md: new FormControl<string | null>(null, { validators: [Validators.required] }),
    lg: new FormControl<string | null>(null, { validators: [Validators.required] }),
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
    const options = signal<readonly MnvSelectOption<string>[]>([]);
    const loading = signal(true);
    const load = (): void => {
      options.set([]);
      loading.set(true);
      setTimeout(() => {
        options.set(COURSE_OPTIONS);
        loading.set(false);
      }, SIMULATED_LOADING_MS);
    };
    load();

    return {
      props: { options, loading, load, selected: signal<string | null>('cc') },
      template: `
        <div class="flex flex-col gap-default max-w-md">
          <mnv-form-field label="Curso">
            <mnv-select
              [options]="options()"
              [(value)]="selected"
              [loading]="loading()"
              [disabled]="loading()"
              placeholder="Selecione um curso..."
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
  MnvSelectComponent,
  MnvSelectOption,
} from '@minerva-scholar/ui';
import { CatalogService } from './catalog.service';

@Component({
  selector: 'app-select-loading-options',
  imports: [MnvFormFieldComponent, MnvSelectComponent],
  template: \`
    <mnv-form-field label="Curso">
      <mnv-select
        [options]="options()"
        [(value)]="selected"
        [loading]="courses.isLoading()"
        [disabled]="!courses.hasValue()"
        placeholder="Selecione um curso..."
      />
    </mnv-form-field>
  \`,
})
export class SelectLoadingOptionsComponent {
  private readonly catalogService = inject(CatalogService);

  readonly courses = rxResource({ stream: () => this.catalogService.listCourses() });
  readonly options = computed<readonly MnvSelectOption<string>[]>(() =>
    this.courses.hasValue()
      ? this.courses.value().map(({ code, name }) => ({ value: code, label: name }))
      : [],
  );
  readonly selected = signal<string | null>('cc');
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    options: COURSE_OPTIONS,
    value: null,
    size: 'lg',
    placeholder: 'Selecione...',
    searchable: false,
    searchPlaceholder: 'Filtrar opções...',
    clearable: true,
    loading: false,
    disabled: false,
    required: false,
    emptyMessage: 'Nenhuma opção encontrada.',
    'aria-label': 'Curso acadêmico',
  },
  parameters: {
    controls: {
      include: [
        'value',
        'size',
        'placeholder',
        'searchable',
        'searchPlaceholder',
        'clearable',
        'loading',
        'disabled',
        'required',
        'emptyMessage',
        'aria-label',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvSelectComponent, MnvSelectOption } from '@minerva-scholar/ui';

@Component({
  selector: 'app-select-playground',
  imports: [MnvSelectComponent],
  template: \`
    <div class="max-w-md">
      <mnv-select
        [options]="options"
        [(value)]="selected"
        size="lg"
        clearable
        placeholder="Selecione..."
        aria-label="Curso acadêmico"
      />
    </div>
  \`,
})
export class SelectPlaygroundComponent {
  readonly options: readonly MnvSelectOption<string>[] = [
    {
      value: 'cc',
      label: 'Ciência da Computação',
      description: 'Bacharelado integral',
      icon: 'laptop',
    },
    {
      value: 'es',
      label: 'Engenharia de Software',
      description: 'Ênfase em arquitetura',
      icon: 'code',
    },
    {
      value: 'si',
      label: 'Sistemas de Informação',
      description: 'Período noturno',
      icon: 'database',
    },
  ];

  readonly selected = signal<string | null>(null);
}`,
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      accessibleLabel: args['aria-label'],
    },
    template: `
      <div class="max-w-md">
        <mnv-select
          [options]="options"
          [value]="value"
          [size]="size"
          [placeholder]="placeholder"
          [searchable]="searchable"
          [searchPlaceholder]="searchPlaceholder"
          [clearable]="clearable"
          [loading]="loading"
          [disabled]="disabled"
          [required]="required"
          [emptyMessage]="emptyMessage"
          [aria-label]="accessibleLabel || undefined"
          (valueChange)="value = $event"
        />
      </div>
    `,
  }),
};
