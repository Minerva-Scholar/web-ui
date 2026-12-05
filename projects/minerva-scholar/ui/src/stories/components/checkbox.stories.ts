import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvCheckboxComponent,
  MnvCheckboxSize,
} from '../../lib/components/checkbox/checkbox.component';

const CHECKBOX_SIZES: readonly MnvCheckboxSize[] = ['sm', 'md'];

interface CheckboxStoryArgs {
  label: string;
  checked: boolean;
  indeterminate: boolean;
  size: MnvCheckboxSize;
  disabled: boolean;
  ariaLabel: string;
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
    ariaLabel: {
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
      <div class="flex flex-col gap-tight">
        <mnv-checkbox [(checked)]="acceptedTerms">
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
    <div class="flex flex-col gap-tight">
      <mnv-checkbox [(checked)]="acceptedTerms">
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
import { MnvCheckboxComponent, MnvCheckboxSize } from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-states',
  imports: [MnvCheckboxComponent],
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
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    label: 'Receber notificações por e-mail',
    checked: false,
    indeterminate: false,
    size: 'md',
    disabled: false,
    ariaLabel: '',
    class: '',
  },
  parameters: {
    controls: {
      include: ['label', 'checked', 'indeterminate', 'size', 'disabled', 'ariaLabel', 'class'],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvCheckboxComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-playground',
  imports: [MnvCheckboxComponent],
  template: \`
    <mnv-checkbox [(checked)]="checked" size="md">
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
    props: args,
    template: `
      <mnv-checkbox
        [checked]="checked"
        [indeterminate]="indeterminate"
        [size]="size"
        [disabled]="disabled"
        [aria-label]="ariaLabel || undefined"
        [class]="class"
        (checkedChange)="checked = $event"
        (indeterminateChange)="indeterminate = $event"
      >
        {{ label }}
      </mnv-checkbox>
    `,
  }),
};
