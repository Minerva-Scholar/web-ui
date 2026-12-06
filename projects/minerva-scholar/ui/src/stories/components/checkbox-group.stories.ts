import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvCheckboxComponent,
  MnvCheckboxGroupComponent,
  MnvCheckboxGroupOrientation,
} from '../../lib/components/checkbox';
import { MnvFormFieldComponent } from '../../lib/components/form-field';

const createTouchedRequiredGroupControl = (): FormControl<readonly string[]> => {
  const control = new FormControl<readonly string[]>([], {
    nonNullable: true,
    validators: [Validators.required],
  });
  control.markAsTouched();
  return control;
};

interface CheckboxGroupStoryArgs {
  orientation: MnvCheckboxGroupOrientation;
  disabled: boolean;
  required: boolean;
  'aria-label': string;
  class: string;
}

const meta: Meta<CheckboxGroupStoryArgs> = {
  title: 'Components/Forms & Inputs/Checkbox Group',
  component: MnvCheckboxGroupComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        MnvFormFieldComponent,
        MnvCheckboxGroupComponent,
        MnvCheckboxComponent,
      ],
    }),
  ],
  argTypes: {
    orientation: {
      description: 'Direção do layout dos itens: `vertical` (padrão) ou `horizontal`.',
      control: 'select',
      options: ['vertical', 'horizontal'],
    },
    disabled: {
      description: 'Desabilita todo o grupo e seus checkboxes filhos.',
      control: 'boolean',
    },
    required: {
      description: 'Marca o grupo como obrigatório no formulário.',
      control: 'boolean',
    },
    'aria-label': {
      description: 'Rótulo acessível (`aria-label`) do grupo quando não há `aria-labelledby`.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<CheckboxGroupStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      channelsControl: new FormControl<readonly string[]>(['email'], { nonNullable: true }),
    },
    template: `
      <div class="max-w-md flex flex-col gap-default">
        <mnv-form-field
          label="Canais de notificação"
          description="Escolha como deseja receber avisos de notas e prazos."
        >
          <mnv-checkbox-group
            [formControl]="channelsControl"
            aria-label="Canais de notificação"
          >
            <mnv-checkbox
              value="email"
              description="Resumo diário enviado para seu endereço institucional."
            >
              E-mail institucional
            </mnv-checkbox>
            <mnv-checkbox
              value="portal"
              description="Alertas exibidos no painel inicial do estudante."
            >
              Notificações no portal
            </mnv-checkbox>
            <mnv-checkbox value="sms">Mensagens SMS urgentes</mnv-checkbox>
          </mnv-checkbox-group>
        </mnv-form-field>

        <div class="rounded-default bg-surface-muted p-tight font-mono text-xs text-muted">
          Selecionados: {{ channelsControl.value.join(', ') || 'nenhum' }}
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
  MnvCheckboxComponent,
  MnvCheckboxGroupComponent,
  MnvFormFieldComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-group-basic-usage',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvCheckboxGroupComponent,
    MnvCheckboxComponent,
  ],
  template: \`
    <div class="max-w-md flex flex-col gap-default">
      <mnv-form-field
        label="Canais de notificação"
        description="Escolha como deseja receber avisos de notas e prazos."
      >
        <mnv-checkbox-group
          [formControl]="channelsControl"
          aria-label="Canais de notificação"
        >
          <mnv-checkbox
            value="email"
            description="Resumo diário enviado para seu endereço institucional."
          >
            E-mail institucional
          </mnv-checkbox>
          <mnv-checkbox
            value="portal"
            description="Alertas exibidos no painel inicial do estudante."
          >
            Notificações no portal
          </mnv-checkbox>
          <mnv-checkbox value="sms">Mensagens SMS urgentes</mnv-checkbox>
        </mnv-checkbox-group>
      </mnv-form-field>
    </div>
  \`,
})
export class CheckboxGroupBasicUsageComponent {
  readonly channelsControl = new FormControl<readonly string[]>(['email'], {
    nonNullable: true,
  });
}`,
      },
    },
  },
};

export const OrientationsAndStates: Story = {
  render: () => ({
    props: {
      verticalSelected: signal<readonly string[]>(['algorithms']),
      horizontalSelected: signal<readonly string[]>(['mon', 'wed']),
      invalidControl: createTouchedRequiredGroupControl(),
      disabledSelected: signal<readonly string[]>(['option-a']),
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">variação</th>
              <th class="py-2 pl-4 font-medium">exemplo</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr>
              <td class="py-3 pr-4 align-top font-mono text-xs text-muted">vertical</td>
              <td class="py-3 pl-4">
                <mnv-checkbox-group
                  [(value)]="verticalSelected"
                  aria-label="Disciplinas obrigatórias"
                >
                  <mnv-checkbox value="algorithms">Algoritmos</mnv-checkbox>
                  <mnv-checkbox value="databases">Banco de Dados</mnv-checkbox>
                </mnv-checkbox-group>
              </td>
            </tr>
            <tr>
              <td class="py-3 pr-4 align-top font-mono text-xs text-muted">horizontal</td>
              <td class="py-3 pl-4">
                <mnv-checkbox-group
                  orientation="horizontal"
                  [(value)]="horizontalSelected"
                  aria-label="Dias da semana"
                >
                  <mnv-checkbox value="mon">Seg</mnv-checkbox>
                  <mnv-checkbox value="wed">Qua</mnv-checkbox>
                  <mnv-checkbox value="fri">Sex</mnv-checkbox>
                </mnv-checkbox-group>
              </td>
            </tr>
            <tr>
              <td class="py-3 pr-4 align-top font-mono text-xs text-muted">invalid</td>
              <td class="py-3 pl-4">
                <mnv-form-field label="Termos obrigatórios">
                  <mnv-checkbox-group
                    [formControl]="invalidControl"
                    aria-label="Termos obrigatórios"
                  >
                    <mnv-checkbox value="terms">Regulamento acadêmico</mnv-checkbox>
                    <mnv-checkbox value="privacy">Política de dados</mnv-checkbox>
                  </mnv-checkbox-group>
                </mnv-form-field>
              </td>
            </tr>
            <tr>
              <td class="py-3 pr-4 align-top font-mono text-xs text-muted">disabled</td>
              <td class="py-3 pl-4">
                <mnv-checkbox-group
                  [(value)]="disabledSelected"
                  [disabled]="true"
                  aria-label="Opções desabilitadas"
                >
                  <mnv-checkbox value="option-a">Marcado e desabilitado</mnv-checkbox>
                  <mnv-checkbox value="option-b">Desmarcado e desabilitado</mnv-checkbox>
                </mnv-checkbox-group>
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
        code: `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvCheckboxComponent,
  MnvCheckboxGroupComponent,
  MnvFormFieldComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-group-states',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvCheckboxGroupComponent,
    MnvCheckboxComponent,
  ],
  template: \`
    <div class="flex flex-col gap-section">
      <mnv-checkbox-group [(value)]="verticalSelected" aria-label="Disciplinas obrigatórias">
        <mnv-checkbox value="algorithms">Algoritmos</mnv-checkbox>
        <mnv-checkbox value="databases">Banco de Dados</mnv-checkbox>
      </mnv-checkbox-group>

      <mnv-checkbox-group
        orientation="horizontal"
        [(value)]="horizontalSelected"
        aria-label="Dias da semana"
      >
        <mnv-checkbox value="mon">Seg</mnv-checkbox>
        <mnv-checkbox value="wed">Qua</mnv-checkbox>
        <mnv-checkbox value="fri">Sex</mnv-checkbox>
      </mnv-checkbox-group>

      <mnv-form-field label="Termos obrigatórios">
        <mnv-checkbox-group [formControl]="invalidControl" aria-label="Termos obrigatórios">
          <mnv-checkbox value="terms">Regulamento acadêmico</mnv-checkbox>
          <mnv-checkbox value="privacy">Política de dados</mnv-checkbox>
        </mnv-checkbox-group>
      </mnv-form-field>

      <mnv-checkbox-group
        [(value)]="disabledSelected"
        [disabled]="true"
        aria-label="Opções desabilitadas"
      >
        <mnv-checkbox value="option-a">Marcado e desabilitado</mnv-checkbox>
        <mnv-checkbox value="option-b">Desmarcado e desabilitado</mnv-checkbox>
      </mnv-checkbox-group>
    </div>
  \`,
})
export class CheckboxGroupStatesComponent {
  readonly verticalSelected = signal<readonly string[]>(['algorithms']);
  readonly horizontalSelected = signal<readonly string[]>(['mon', 'wed']);
  readonly disabledSelected = signal<readonly string[]>(['option-a']);
  readonly invalidControl = this.createTouchedRequiredControl();

  private createTouchedRequiredControl(): FormControl<readonly string[]> {
    const control = new FormControl<readonly string[]>([], {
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
    orientation: 'vertical',
    disabled: false,
    required: false,
    'aria-label': 'Áreas de interesse acadêmico',
    class: '',
  },
  parameters: {
    controls: {
      include: ['orientation', 'disabled', 'required', 'aria-label', 'class'],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvCheckboxComponent, MnvCheckboxGroupComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-checkbox-group-playground',
  imports: [MnvCheckboxGroupComponent, MnvCheckboxComponent],
  template: \`
    <mnv-checkbox-group
      [(value)]="selected"
      orientation="vertical"
      aria-label="Áreas de interesse acadêmico"
    >
      <mnv-checkbox value="ai">Inteligência Artificial</mnv-checkbox>
      <mnv-checkbox value="systems">Sistemas Distribuídos</mnv-checkbox>
      <mnv-checkbox value="hci">Interação Humano-Computador</mnv-checkbox>
    </mnv-checkbox-group>
  \`,
})
export class CheckboxGroupPlaygroundComponent {
  readonly selected = signal<readonly string[]>(['ai']);
}`,
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      accessibleLabel: args['aria-label'],
      selected: signal<readonly string[]>(['ai']),
    },
    template: `
      <mnv-checkbox-group
        [(value)]="selected"
        [orientation]="orientation"
        [disabled]="disabled"
        [required]="required"
        [aria-label]="accessibleLabel || undefined"
        [class]="class"
      >
        <mnv-checkbox value="ai">Inteligência Artificial</mnv-checkbox>
        <mnv-checkbox value="systems">Sistemas Distribuídos</mnv-checkbox>
        <mnv-checkbox value="hci">Interação Humano-Computador</mnv-checkbox>
      </mnv-checkbox-group>
    `,
  }),
};
