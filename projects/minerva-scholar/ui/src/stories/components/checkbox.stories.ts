import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvCheckboxComponent,
  MnvCheckboxSize,
} from '../../lib/components/checkbox/checkbox.component';

const CHECKBOX_SIZES: readonly MnvCheckboxSize[] = ['sm', 'md'];

const createInvalidControls = (): Record<MnvCheckboxSize, FormControl<boolean>> => {
  const controls: Record<MnvCheckboxSize, FormControl<boolean>> = {
    sm: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    md: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
  };

  for (const control of Object.values(controls)) {
    control.markAsTouched();
  }

  return controls;
};

interface CheckboxStoryArgs {
  label: string;
  description: string;
  checked: boolean;
  indeterminate: boolean;
  size: MnvCheckboxSize;
  disabled: boolean;
  required: boolean;
  'aria-label': string;
  class: string;
}

const meta: Meta<CheckboxStoryArgs> = {
  title: 'Components/Forms & Inputs/Checkbox',
  component: MnvCheckboxComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, MnvCheckboxComponent],
    }),
  ],
  argTypes: {
    label: {
      description: 'Texto projetado ao lado da caixa de seleção.',
      control: 'text',
    },
    description: {
      description: 'Descrição auxiliar opcional exibida abaixo do rótulo.',
      control: 'text',
    },
    checked: {
      description: 'Define se o checkbox está marcado (suporta `[(checked)]`).',
      control: 'boolean',
    },
    indeterminate: {
      description: 'Define o estado intermediário (`aria-checked="mixed"`).',
      control: 'boolean',
    },
    size: {
      description: 'Tamanho da caixa de seleção: `sm` ou `md` (padrão).',
      control: 'select',
      options: ['sm', 'md'],
    },
    disabled: {
      description: 'Desabilita o controle com estilo neutro e bloqueia interações.',
      control: 'boolean',
    },
    required: {
      description: 'Marca o controle como obrigatório para tecnologias assistivas e formulários.',
      control: 'boolean',
    },
    'aria-label': {
      description: 'Rótulo acessível (`aria-label`) obrigatório quando não há texto projetado.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<CheckboxStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      acceptedTerms: signal(false),
      emailOptInControl: new FormControl(true, { nonNullable: true }),
    },
    template: `
      <div class="flex flex-col gap-tight max-w-md">
        <mnv-checkbox
          [(checked)]="acceptedTerms"
          description="Inclui normas de matrícula, biblioteca e avaliação acadêmica."
        >
          Concordo com o regulamento acadêmico
        </mnv-checkbox>

        <mnv-checkbox [formControl]="emailOptInControl">
          Receber avisos de matrícula por e-mail
        </mnv-checkbox>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MnvCheckboxComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-basic-usage',
  imports: [ReactiveFormsModule, MnvCheckboxComponent],
  template: \`
    <div class="flex flex-col gap-tight max-w-md">
      <mnv-checkbox
        [(checked)]="acceptedTerms"
        description="Inclui normas de matrícula, biblioteca e avaliação acadêmica."
      >
        Concordo com o regulamento acadêmico
      </mnv-checkbox>

      <mnv-checkbox [formControl]="emailOptInControl">
        Receber avisos de matrícula por e-mail
      </mnv-checkbox>
    </div>
  \`,
})
export class CheckboxBasicUsageComponent {
  readonly acceptedTerms = signal(false);
  readonly emailOptInControl = new FormControl(true, { nonNullable: true });
}`,
      },
    },
  },
};

export const States: Story = {
  render: () => ({
    props: {
      sizes: CHECKBOX_SIZES,
      invalidControls: createInvalidControls(),
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">tamanho</th>
              <th class="py-2 px-3 font-medium">unchecked</th>
              <th class="py-2 px-3 font-medium">checked</th>
              <th class="py-2 px-3 font-medium">indeterminate</th>
              <th class="py-2 px-3 font-medium">focus</th>
              <th class="py-2 px-3 font-medium">invalid</th>
              <th class="py-2 px-3 font-medium">disabled (unchecked)</th>
              <th class="py-2 px-3 font-medium">disabled (checked)</th>
              <th class="py-2 pl-3 font-medium">disabled (indeterminate)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-3 px-3">
                  <mnv-checkbox [size]="size" [aria-label]="'Checkbox ' + size + ' desmarcado'" />
                </td>
                <td class="py-3 px-3">
                  <mnv-checkbox
                    [size]="size"
                    [checked]="true"
                    [aria-label]="'Checkbox ' + size + ' marcado'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-checkbox
                    [size]="size"
                    [indeterminate]="true"
                    [aria-label]="'Checkbox ' + size + ' indeterminado'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-checkbox
                    [size]="size"
                    [checked]="true"
                    class="focus-ring"
                    [aria-label]="'Checkbox ' + size + ' em foco'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-checkbox
                    [size]="size"
                    [formControl]="invalidControls[size]"
                    [aria-label]="'Checkbox ' + size + ' inválido'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-checkbox
                    [size]="size"
                    [disabled]="true"
                    [aria-label]="'Checkbox ' + size + ' desabilitado e desmarcado'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-checkbox
                    [size]="size"
                    [checked]="true"
                    [disabled]="true"
                    [aria-label]="'Checkbox ' + size + ' desabilitado e marcado'"
                  />
                </td>
                <td class="py-3 pl-3">
                  <mnv-checkbox
                    [size]="size"
                    [indeterminate]="true"
                    [disabled]="true"
                    [aria-label]="'Checkbox ' + size + ' desabilitado e indeterminado'"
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
import { MnvCheckboxComponent, MnvCheckboxSize } from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-states',
  imports: [ReactiveFormsModule, MnvCheckboxComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">tamanho</th>
            <th class="py-2 px-3 font-medium">unchecked</th>
            <th class="py-2 px-3 font-medium">checked</th>
            <th class="py-2 px-3 font-medium">indeterminate</th>
            <th class="py-2 px-3 font-medium">focus</th>
            <th class="py-2 px-3 font-medium">invalid</th>
            <th class="py-2 px-3 font-medium">disabled (unchecked)</th>
            <th class="py-2 px-3 font-medium">disabled (checked)</th>
            <th class="py-2 pl-3 font-medium">disabled (indeterminate)</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (size of sizes; track size) {
            <tr>
              <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
              <td class="py-3 px-3">
                <mnv-checkbox [size]="size" [aria-label]="'Checkbox ' + size + ' desmarcado'" />
              </td>
              <td class="py-3 px-3">
                <mnv-checkbox
                  [size]="size"
                  [checked]="true"
                  [aria-label]="'Checkbox ' + size + ' marcado'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-checkbox
                  [size]="size"
                  [indeterminate]="true"
                  [aria-label]="'Checkbox ' + size + ' indeterminado'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-checkbox
                  [size]="size"
                  [checked]="true"
                  class="focus-ring"
                  [aria-label]="'Checkbox ' + size + ' em foco'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-checkbox
                  [size]="size"
                  [formControl]="invalidControls[size]"
                  [aria-label]="'Checkbox ' + size + ' inválido'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-checkbox
                  [size]="size"
                  [disabled]="true"
                  [aria-label]="'Checkbox ' + size + ' desabilitado e desmarcado'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-checkbox
                  [size]="size"
                  [checked]="true"
                  [disabled]="true"
                  [aria-label]="'Checkbox ' + size + ' desabilitado e marcado'"
                />
              </td>
              <td class="py-3 pl-3">
                <mnv-checkbox
                  [size]="size"
                  [indeterminate]="true"
                  [disabled]="true"
                  [aria-label]="'Checkbox ' + size + ' desabilitado e indeterminado'"
                />
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class CheckboxStatesComponent {
  readonly sizes: readonly MnvCheckboxSize[] = ['sm', 'md'];

  readonly invalidControls: Record<MnvCheckboxSize, FormControl<boolean>> = {
    sm: this.createTouchedRequiredControl(),
    md: this.createTouchedRequiredControl(),
  };

  private createTouchedRequiredControl(): FormControl<boolean> {
    const control = new FormControl(false, {
      nonNullable: true,
      validators: [Validators.requiredTrue],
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
    label: 'Receber notificações por e-mail',
    description: 'Envia comunicados sobre prazos, notas e alterações de turma.',
    checked: false,
    indeterminate: false,
    size: 'md',
    disabled: false,
    required: false,
    'aria-label': '',
    class: '',
  },
  parameters: {
    controls: {
      include: [
        'label',
        'description',
        'checked',
        'indeterminate',
        'size',
        'disabled',
        'required',
        'aria-label',
        'class',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvCheckboxComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-playground',
  imports: [MnvCheckboxComponent],
  template: \`
    <mnv-checkbox
      [(checked)]="checked"
      size="md"
      description="Envia comunicados sobre prazos, notas e alterações de turma."
    >
      Receber notificações por e-mail
    </mnv-checkbox>
  \`,
})
export class CheckboxPlaygroundComponent {
  readonly checked = signal(false);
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
      <mnv-checkbox
        [checked]="checked"
        [indeterminate]="indeterminate"
        [size]="size"
        [description]="description || undefined"
        [disabled]="disabled"
        [required]="required"
        [aria-label]="accessibleLabel || undefined"
        [class]="class"
        (checkedChange)="checked = $event"
        (indeterminateChange)="indeterminate = $event"
      >
        {{ label }}
      </mnv-checkbox>
    `,
  }),
};
