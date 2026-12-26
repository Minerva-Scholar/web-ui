import { signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvInputDirective, MnvInputSize } from '../../lib/components/input';

const INPUT_SIZES: readonly MnvInputSize[] = ['sm', 'md', 'lg'];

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

interface InputStoryArgs {
  size: MnvInputSize;
  placeholder: string;
  required: boolean;
  disabled: boolean;
  class?: string;
  id?: string;
  ariaDescribedby?: string;
}

const meta: Meta<InputStoryArgs> = {
  title: 'Components/Forms & Inputs/Input',
  component: MnvInputDirective,
  decorators: [
    moduleMetadata({
      imports: [FormsModule, ReactiveFormsModule, MnvInputDirective],
    }),
  ],
  argTypes: {
    size: {
      description: 'Tamanho do controle: `sm`, `md` ou `lg` (padrão).',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    placeholder: {
      description: 'Texto auxiliar exibido quando o campo está vazio.',
      control: 'text',
    },
    required: {
      description: 'Marca o campo como obrigatório.',
      control: 'boolean',
    },
    disabled: {
      description: 'Desabilita o campo com estilo neutro e bloqueia edição.',
      control: 'boolean',
    },
    class: {
      table: { disable: true },
    },
    id: {
      table: { disable: true },
    },
    ariaDescribedby: {
      table: { disable: true },
    },
  },
};

export default meta;
type Story = StoryObj<InputStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    template: `
      <div class="flex flex-col gap-default max-w-md">
        <div class="flex flex-col gap-1">
          <label for="input-basic-email" class="text-base font-medium text-foreground leading-snug">
            E-mail institucional
          </label>
          <input
            mnvInput
            id="input-basic-email"
            type="email"
            placeholder="nome@minerva.edu.br"
            [formControl]="emailControl"
          />
        </div>

        <div class="flex flex-col gap-1">
          <label for="input-basic-notes" class="text-base font-medium text-foreground leading-snug">
            Observações
          </label>
          <textarea
            mnvInput
            id="input-basic-notes"
            placeholder="Anotações complementares..."
            [formControl]="notesControl"
          ></textarea>
        </div>
      </div>
    `,
    props: {
      emailControl: new FormControl('', { nonNullable: true }),
      notesControl: new FormControl('', { nonNullable: true }),
    },
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MnvInputDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-input-basic-usage',
  imports: [ReactiveFormsModule, MnvInputDirective],
  template: \`
    <div class="flex flex-col gap-default max-w-md">
      <div class="flex flex-col gap-1">
        <label for="input-basic-email" class="text-base font-medium text-foreground leading-snug">
          E-mail institucional
        </label>
        <input
          mnvInput
          id="input-basic-email"
          type="email"
          placeholder="nome@minerva.edu.br"
          [formControl]="emailControl"
        />
      </div>

      <div class="flex flex-col gap-1">
        <label for="input-basic-notes" class="text-base font-medium text-foreground leading-snug">
          Observações
        </label>
        <textarea
          mnvInput
          id="input-basic-notes"
          placeholder="Anotações complementares..."
          [formControl]="notesControl"
        ></textarea>
      </div>
    </div>
  \`,
})
export class InputBasicUsageComponent {
  readonly emailControl = new FormControl('', { nonNullable: true });
  readonly notesControl = new FormControl('', { nonNullable: true });
}`,
      },
    },
  },
};

export const SizesAndStates: Story = {
  render: () => ({
    props: {
      sizes: INPUT_SIZES,
      invalidControls: createInvalidControls(),
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">Tamanho</th>
              <th class="py-2 px-3 font-medium">Default</th>
              <th class="py-2 px-3 font-medium">Focus</th>
              <th class="py-2 px-3 font-medium">Invalid</th>
              <th class="py-2 pl-3 font-medium">Disabled</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-3 px-3">
                  <input
                    mnvInput
                    [size]="size"
                    class="w-40"
                    placeholder="Digite aqui..."
                    [attr.aria-label]="'Input ' + size + ' padrão'"
                  />
                </td>
                <td class="py-3 px-3">
                  <input
                    mnvInput
                    [size]="size"
                    class="w-40 focus-ring"
                    value="Em foco"
                    [attr.aria-label]="'Input ' + size + ' em foco'"
                  />
                </td>
                <td class="py-3 px-3">
                  <input
                    mnvInput
                    [size]="size"
                    class="w-40"
                    placeholder="Obrigatório"
                    [formControl]="invalidControls[size]"
                    [attr.aria-label]="'Input ' + size + ' inválido'"
                  />
                </td>
                <td class="py-3 pl-3">
                  <input
                    mnvInput
                    [size]="size"
                    class="w-40"
                    value="Desabilitado"
                    disabled
                    [attr.aria-label]="'Input ' + size + ' desabilitado'"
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
import { MnvInputDirective, MnvInputSize } from '@minerva-scholar/ui';

@Component({
  selector: 'app-input-sizes-states',
  imports: [ReactiveFormsModule, MnvInputDirective],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">Tamanho</th>
            <th class="py-2 px-3 font-medium">Default</th>
            <th class="py-2 px-3 font-medium">Focus</th>
            <th class="py-2 px-3 font-medium">Invalid</th>
            <th class="py-2 pl-3 font-medium">Disabled</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (size of sizes; track size) {
            <tr>
              <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
              <td class="py-3 px-3">
                <input
                  mnvInput
                  [size]="size"
                  class="w-40"
                  placeholder="Digite aqui..."
                  [attr.aria-label]="'Input ' + size + ' padrão'"
                />
              </td>
              <td class="py-3 px-3">
                <input
                  mnvInput
                  [size]="size"
                  class="w-40 focus-ring"
                  value="Em foco"
                  [attr.aria-label]="'Input ' + size + ' em foco'"
                />
              </td>
              <td class="py-3 px-3">
                <input
                  mnvInput
                  [size]="size"
                  class="w-40"
                  placeholder="Obrigatório"
                  [formControl]="invalidControls[size]"
                  [attr.aria-label]="'Input ' + size + ' inválido'"
                />
              </td>
              <td class="py-3 pl-3">
                <input
                  mnvInput
                  [size]="size"
                  class="w-40"
                  value="Desabilitado"
                  disabled
                  [attr.aria-label]="'Input ' + size + ' desabilitado'"
                />
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class InputSizesAndStatesComponent {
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

interface TextualInputSample {
  readonly type: string;
  readonly label: string;
  readonly placeholder: string;
  readonly value: string;
}

const TEXTUAL_INPUT_SAMPLES: readonly TextualInputSample[] = [
  {
    type: 'text',
    label: 'Texto',
    placeholder: 'Digite um texto...',
    value: 'Cálculo Diferencial I',
  },
  {
    type: 'email',
    label: 'E-mail',
    placeholder: 'nome@minerva.edu.br',
    value: 'ana.souza@minerva.edu.br',
  },
  { type: 'password', label: 'Senha', placeholder: '••••••••', value: 'minerva-2026' },
  {
    type: 'search',
    label: 'Busca',
    placeholder: 'Pesquisar disciplinas...',
    value: 'Engenharia de Software',
  },
  {
    type: 'url',
    label: 'URL',
    placeholder: 'https://exemplo.edu.br',
    value: 'https://minerva.edu.br',
  },
  { type: 'tel', label: 'Telefone', placeholder: '(11) 99999-9999', value: '(11) 98765-4321' },
  { type: 'number', label: 'Número', placeholder: '0', value: '42' },
  { type: 'date', label: 'Data', placeholder: '', value: '2026-08-15' },
  { type: 'time', label: 'Hora', placeholder: '', value: '14:30' },
  { type: 'datetime-local', label: 'Data e hora', placeholder: '', value: '2026-08-15T14:30' },
];

export const TextualTypes: Story = {
  render: () => ({
    props: {
      samples: TEXTUAL_INPUT_SAMPLES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">Tipo</th>
              <th class="py-2 pl-4 font-medium">Exemplo</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (sample of samples; track sample.type) {
              <tr>
                <td class="py-2.5 pr-4 font-mono text-xs text-muted">{{ sample.type }}</td>
                <td class="py-2.5 pl-4">
                  <input
                    mnvInput
                    class="w-72"
                    [type]="sample.type"
                    [value]="sample.value"
                    [placeholder]="sample.placeholder"
                    [attr.aria-label]="sample.label"
                  />
                </td>
              </tr>
            }
            <tr>
              <td class="py-2.5 pr-4 align-top font-mono text-xs text-muted">textarea</td>
              <td class="py-2.5 pl-4">
                <textarea
                  mnvInput
                  class="w-72"
                  placeholder="Digite observações..."
                  aria-label="Área de texto"
                >Ementa da disciplina com carga horária de 60h.</textarea>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvInputDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-input-textual-types',
  imports: [MnvInputDirective],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-4 font-medium">Tipo</th>
            <th class="py-2 pl-4 font-medium">Exemplo</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (sample of samples; track sample.type) {
            <tr>
              <td class="py-2.5 pr-4 font-mono text-xs text-muted">{{ sample.type }}</td>
              <td class="py-2.5 pl-4">
                <input
                  mnvInput
                  class="w-72"
                  [type]="sample.type"
                  [value]="sample.value"
                  [placeholder]="sample.placeholder"
                  [attr.aria-label]="sample.label"
                />
              </td>
            </tr>
          }
          <tr>
            <td class="py-2.5 pr-4 align-top font-mono text-xs text-muted">textarea</td>
            <td class="py-2.5 pl-4">
              <textarea
                mnvInput
                class="w-72"
                placeholder="Digite observações..."
                aria-label="Área de texto"
              >Ementa da disciplina com carga horária de 60h.</textarea>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  \`,
})
export class InputTextualTypesComponent {
  readonly samples = [
    { type: 'text', label: 'Texto', placeholder: 'Digite um texto...', value: 'Cálculo Diferencial I' },
    { type: 'email', label: 'E-mail', placeholder: 'nome@minerva.edu.br', value: 'ana.souza@minerva.edu.br' },
    { type: 'password', label: 'Senha', placeholder: '••••••••', value: 'minerva-2026' },
    { type: 'search', label: 'Busca', placeholder: 'Pesquisar disciplinas...', value: 'Engenharia de Software' },
    { type: 'url', label: 'URL', placeholder: 'https://exemplo.edu.br', value: 'https://minerva.edu.br' },
    { type: 'tel', label: 'Telefone', placeholder: '(11) 99999-9999', value: '(11) 98765-4321' },
    { type: 'number', label: 'Número', placeholder: '0', value: '42' },
    { type: 'date', label: 'Data', placeholder: '', value: '2026-08-15' },
    { type: 'time', label: 'Hora', placeholder: '', value: '14:30' },
    { type: 'datetime-local', label: 'Data e hora', placeholder: '', value: '2026-08-15T14:30' },
  ];
}`,
      },
    },
  },
};

export const TemplateDriven: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-tight max-w-md">
        <div class="flex flex-col gap-1">
          <label for="input-ngmodel-name" class="text-base font-medium text-foreground leading-snug">
            Nome completo
          </label>
          <input
            mnvInput
            id="input-ngmodel-name"
            name="fullName"
            placeholder="Ex.: Ana Clara Souza"
            [(ngModel)]="fullName"
            required
            minlength="3"
            maxlength="80"
          />
        </div>

        <p class="font-mono text-xs text-muted">Valor atual: {{ fullName() || '(vazio)' }}</p>
      </div>
    `,
    props: {
      fullName: signal('Ana Clara Souza'),
    },
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MnvInputDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-input-template-driven',
  imports: [FormsModule, MnvInputDirective],
  template: \`
    <div class="flex flex-col gap-tight max-w-md">
      <div class="flex flex-col gap-1">
        <label for="input-ngmodel-name" class="text-base font-medium text-foreground leading-snug">
          Nome completo
        </label>
        <input
          mnvInput
          id="input-ngmodel-name"
          name="fullName"
          placeholder="Ex.: Ana Clara Souza"
          [(ngModel)]="fullName"
          required
          minlength="3"
          maxlength="80"
        />
      </div>

      <p class="font-mono text-xs text-muted">Valor atual: {{ fullName() || '(vazio)' }}</p>
    </div>
  \`,
})
export class InputTemplateDrivenComponent {
  readonly fullName = signal('Ana Clara Souza');
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    size: 'lg',
    placeholder: 'Ex.: Cálculo Diferencial I',
    required: false,
    disabled: false,
  },
  parameters: {
    controls: {
      include: ['size', 'placeholder', 'required', 'disabled'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvInputDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-input-playground',
  imports: [MnvInputDirective],
  template: \`
    <div class="max-w-md">
      <input
        mnvInput
        size="lg"
        placeholder="Ex.: Cálculo Diferencial I"
        aria-label="Nome da disciplina"
      />
    </div>
  \`,
})
export class InputPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-md">
        <input
          mnvInput
          id="input-playground"
          aria-label="Nome da disciplina"
          [size]="size"
          [disabled]="disabled"
          [required]="required"
          [placeholder]="placeholder"
        />
      </div>
    `,
  }),
};
