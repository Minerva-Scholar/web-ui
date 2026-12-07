import { signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import { MnvInputSize } from '../../lib/components/input';
import { MnvSearchInputComponent } from '../../lib/components/search-input/search-input.component';

const SEARCH_INPUT_SIZES: readonly MnvInputSize[] = ['sm', 'md', 'lg'];

const createInvalidControls = (): Record<MnvInputSize, FormControl<string>> => {
  const controls: Record<MnvInputSize, FormControl<string>> = {
    sm: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    md: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lg: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  };

  for (const control of Object.values(controls)) {
    control.markAsTouched();
  }

  return controls;
};

interface SearchInputStoryArgs {
  value: string;
  size: MnvInputSize;
  placeholder: string;
  clearable: boolean;
  loading: boolean;
  debounceMs: number;
  required: boolean;
  disabled: boolean;
  'aria-label': string;
  id?: string;
  ariaDescribedby?: string;
  class?: string;
}

const meta: Meta<SearchInputStoryArgs> = {
  title: 'Components/Forms & Inputs/Search Input',
  component: MnvSearchInputComponent,
  decorators: [
    moduleMetadata({
      imports: [FormsModule, ReactiveFormsModule, MnvFormFieldComponent, MnvSearchInputComponent],
    }),
  ],
  argTypes: {
    value: {
      description: 'Valor textual atual da busca (suporta `[(value)]`).',
      control: 'text',
    },
    size: {
      description: 'Tamanho do controle: `sm`, `md` ou `lg` (padrão).',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    placeholder: {
      description: 'Texto auxiliar exibido quando o campo está vazio.',
      control: 'text',
    },
    clearable: {
      description: 'Exibe botão para limpar quando há texto e permite limpar com `Escape`.',
      control: 'boolean',
    },
    loading: {
      description: 'Exibe indicador giratório no lugar da lupa e define `aria-busy="true"`.',
      control: 'boolean',
    },
    debounceMs: {
      description: 'Atraso em milissegundos antes de emitir `searchChange`.',
      control: { type: 'number', min: 0, max: 2000, step: 50 },
    },
    required: {
      description: 'Marca o campo como obrigatório.',
      control: 'boolean',
    },
    disabled: {
      description: 'Desabilita o campo com estilo neutro e bloqueia interações.',
      control: 'boolean',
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
    class: {
      table: { disable: true },
    },
  },
};

export default meta;
type Story = StoryObj<SearchInputStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      query: signal(''),
      lastSearch: signal(''),
      courseControl: new FormControl('', { nonNullable: true }),
    },
    template: `
      <div class="flex flex-col gap-default max-w-md">
        <div class="flex flex-col gap-tight">
          <mnv-search-input
            [(value)]="query"
            placeholder="Buscar no catálogo acadêmico..."
            aria-label="Buscar no catálogo acadêmico"
            [debounceMs]="250"
            (searchChange)="lastSearch.set($event)"
          />
          <p class="font-mono text-xs text-muted">
            Termo aplicado: {{ lastSearch() || '(nenhum)' }}
          </p>
        </div>

        <mnv-form-field
          label="Pesquisar disciplina"
          description="Busque por código ou nome da disciplina."
        >
          <mnv-search-input
            placeholder="Ex.: Cálculo I"
            [formControl]="courseControl"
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
import { MnvFormFieldComponent, MnvSearchInputComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-search-input-basic-usage',
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvSearchInputComponent],
  template: \`
    <div class="flex flex-col gap-default max-w-md">
      <div class="flex flex-col gap-tight">
        <mnv-search-input
          [(value)]="query"
          placeholder="Buscar no catálogo acadêmico..."
          aria-label="Buscar no catálogo acadêmico"
          [debounceMs]="250"
          (searchChange)="lastSearch.set($event)"
        />
        <p class="font-mono text-xs text-muted">
          Termo aplicado: {{ lastSearch() || '(nenhum)' }}
        </p>
      </div>

      <mnv-form-field
        label="Pesquisar disciplina"
        description="Busque por código ou nome da disciplina."
      >
        <mnv-search-input
          placeholder="Ex.: Cálculo I"
          [formControl]="courseControl"
        />
      </mnv-form-field>
    </div>
  \`,
})
export class SearchInputBasicUsageComponent {
  readonly query = signal('');
  readonly lastSearch = signal('');
  readonly courseControl = new FormControl('', { nonNullable: true });
}`,
      },
    },
  },
};

export const SizesAndStates: Story = {
  render: () => ({
    props: {
      sizes: SEARCH_INPUT_SIZES,
      invalidControls: createInvalidControls(),
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">tamanho</th>
              <th class="py-2 px-3 font-medium">default</th>
              <th class="py-2 px-3 font-medium">filled</th>
              <th class="py-2 px-3 font-medium">loading</th>
              <th class="py-2 px-3 font-medium">invalid</th>
              <th class="py-2 pl-3 font-medium">disabled</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-3 px-3">
                  <mnv-search-input
                    [size]="size"
                    class="w-44"
                    [attr.aria-label]="'Busca ' + size + ' padrão'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-search-input
                    [size]="size"
                    class="w-44"
                    value="Algoritmos"
                    [attr.aria-label]="'Busca ' + size + ' preenchida'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-search-input
                    [size]="size"
                    class="w-44"
                    [loading]="true"
                    value="Buscando..."
                    [attr.aria-label]="'Busca ' + size + ' carregando'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-search-input
                    [size]="size"
                    class="w-44"
                    placeholder="Obrigatório"
                    [formControl]="invalidControls[size]"
                    [attr.aria-label]="'Busca ' + size + ' inválida'"
                  />
                </td>
                <td class="py-3 pl-3">
                  <mnv-search-input
                    [size]="size"
                    class="w-44"
                    value="Desabilitado"
                    [disabled]="true"
                    [attr.aria-label]="'Busca ' + size + ' desabilitada'"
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
import { MnvInputSize, MnvSearchInputComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-search-input-sizes-states',
  imports: [ReactiveFormsModule, MnvSearchInputComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">tamanho</th>
            <th class="py-2 px-3 font-medium">default</th>
            <th class="py-2 px-3 font-medium">filled</th>
            <th class="py-2 px-3 font-medium">loading</th>
            <th class="py-2 px-3 font-medium">invalid</th>
            <th class="py-2 pl-3 font-medium">disabled</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (size of sizes; track size) {
            <tr>
              <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
              <td class="py-3 px-3">
                <mnv-search-input
                  [size]="size"
                  class="w-44"
                  [attr.aria-label]="'Busca ' + size + ' padrão'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-search-input
                  [size]="size"
                  class="w-44"
                  value="Algoritmos"
                  [attr.aria-label]="'Busca ' + size + ' preenchida'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-search-input
                  [size]="size"
                  class="w-44"
                  [loading]="true"
                  value="Buscando..."
                  [attr.aria-label]="'Busca ' + size + ' carregando'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-search-input
                  [size]="size"
                  class="w-44"
                  placeholder="Obrigatório"
                  [formControl]="invalidControls[size]"
                  [attr.aria-label]="'Busca ' + size + ' inválida'"
                />
              </td>
              <td class="py-3 pl-3">
                <mnv-search-input
                  [size]="size"
                  class="w-44"
                  value="Desabilitado"
                  [disabled]="true"
                  [attr.aria-label]="'Busca ' + size + ' desabilitada'"
                />
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class SearchInputSizesAndStatesComponent {
  readonly sizes: readonly MnvInputSize[] = ['sm', 'md', 'lg'];

  readonly invalidControls: Record<MnvInputSize, FormControl<string>> = {
    sm: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    md: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lg: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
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

export const Playground: Story = {
  args: {
    value: '',
    size: 'lg',
    placeholder: 'Buscar...',
    clearable: true,
    loading: false,
    debounceMs: 0,
    required: false,
    disabled: false,
    'aria-label': 'Buscar registros',
  },
  parameters: {
    controls: {
      include: [
        'value',
        'size',
        'placeholder',
        'clearable',
        'loading',
        'debounceMs',
        'required',
        'disabled',
        'aria-label',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvSearchInputComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-search-input-playground',
  imports: [MnvSearchInputComponent],
  template: \`
    <div class="max-w-md">
      <mnv-search-input
        [(value)]="query"
        size="lg"
        placeholder="Buscar..."
        aria-label="Buscar registros"
      />
    </div>
  \`,
})
export class SearchInputPlaygroundComponent {
  readonly query = signal('');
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
        <mnv-search-input
          [value]="value"
          [size]="size"
          [placeholder]="placeholder"
          [clearable]="clearable"
          [loading]="loading"
          [debounceMs]="debounceMs"
          [required]="required"
          [disabled]="disabled"
          [aria-label]="accessibleLabel || undefined"
          (valueChange)="value = $event"
        />
      </div>
    `,
  }),
};
