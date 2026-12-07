import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvSwitchComponent,
  MnvSwitchLabelPosition,
  MnvSwitchSize,
} from '../../lib/components/switch/switch.component';

const SWITCH_SIZES: readonly MnvSwitchSize[] = ['sm', 'md', 'lg'];

interface SwitchStoryArgs {
  label: string;
  description: string;
  checked: boolean;
  size: MnvSwitchSize;
  labelPosition: MnvSwitchLabelPosition;
  disabled: boolean;
  required: boolean;
  'aria-label': string;
  class: string;
}

const meta: Meta<SwitchStoryArgs> = {
  title: 'Components/Forms & Inputs/Switch',
  component: MnvSwitchComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, MnvSwitchComponent],
    }),
  ],
  argTypes: {
    label: {
      description: 'Texto projetado ao lado do switch.',
      control: 'text',
    },
    description: {
      description: 'Descrição auxiliar opcional exibida abaixo do rótulo.',
      control: 'text',
    },
    checked: {
      description: 'Define se o switch está ativado (suporta `[(checked)]`).',
      control: 'boolean',
    },
    size: {
      description: 'Tamanho do controle: `sm`, `md` ou `lg` (padrão).',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    labelPosition: {
      description: 'Posição do rótulo em relação ao trilho: `right` (padrão) ou `left`.',
      control: 'select',
      options: ['right', 'left'],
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
type Story = StoryObj<SwitchStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      pushNotifications: signal(true),
      autoSaveControl: new FormControl(false, { nonNullable: true }),
    },
    template: `
      <div class="flex flex-col gap-tight max-w-md">
        <mnv-switch
          [(checked)]="pushNotifications"
          description="Receba alertas imediatos sobre prazos e avaliações."
        >
          Notificações em tempo real
        </mnv-switch>

        <mnv-switch [formControl]="autoSaveControl" labelPosition="left" class="w-full justify-between">
          Salvamento automático de rascunhos
        </mnv-switch>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MnvSwitchComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-switch-basic-usage',
  imports: [ReactiveFormsModule, MnvSwitchComponent],
  template: \`
    <div class="flex flex-col gap-tight max-w-md">
      <mnv-switch
        [(checked)]="pushNotifications"
        description="Receba alertas imediatos sobre prazos e avaliações."
      >
        Notificações em tempo real
      </mnv-switch>

      <mnv-switch
        [formControl]="autoSaveControl"
        labelPosition="left"
        class="w-full justify-between"
      >
        Salvamento automático de rascunhos
      </mnv-switch>
    </div>
  \`,
})
export class SwitchBasicUsageComponent {
  readonly pushNotifications = signal(true);
  readonly autoSaveControl = new FormControl(false, { nonNullable: true });
}`,
      },
    },
  },
};

export const SizesAndStates: Story = {
  render: () => ({
    props: {
      sizes: SWITCH_SIZES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">tamanho</th>
              <th class="py-2 px-3 font-medium">off</th>
              <th class="py-2 px-3 font-medium">on</th>
              <th class="py-2 px-3 font-medium">focus</th>
              <th class="py-2 px-3 font-medium">disabled off</th>
              <th class="py-2 pl-3 font-medium">disabled on</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-3 px-3">
                  <mnv-switch [size]="size" [aria-label]="'Switch ' + size + ' desligado'" />
                </td>
                <td class="py-3 px-3">
                  <mnv-switch
                    [size]="size"
                    [checked]="true"
                    [aria-label]="'Switch ' + size + ' ligado'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-switch
                    [size]="size"
                    [checked]="true"
                    class="focus-ring"
                    [aria-label]="'Switch ' + size + ' em foco'"
                  />
                </td>
                <td class="py-3 px-3">
                  <mnv-switch
                    [size]="size"
                    [disabled]="true"
                    [aria-label]="'Switch ' + size + ' desabilitado e desligado'"
                  />
                </td>
                <td class="py-3 pl-3">
                  <mnv-switch
                    [size]="size"
                    [checked]="true"
                    [disabled]="true"
                    [aria-label]="'Switch ' + size + ' desabilitado e ligado'"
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
import { MnvSwitchComponent, MnvSwitchSize } from '@minerva-scholar/ui';

@Component({
  selector: 'app-switch-sizes-states',
  imports: [MnvSwitchComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">tamanho</th>
            <th class="py-2 px-3 font-medium">off</th>
            <th class="py-2 px-3 font-medium">on</th>
            <th class="py-2 px-3 font-medium">focus</th>
            <th class="py-2 px-3 font-medium">disabled off</th>
            <th class="py-2 pl-3 font-medium">disabled on</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (size of sizes; track size) {
            <tr>
              <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
              <td class="py-3 px-3">
                <mnv-switch [size]="size" [aria-label]="'Switch ' + size + ' desligado'" />
              </td>
              <td class="py-3 px-3">
                <mnv-switch
                  [size]="size"
                  [checked]="true"
                  [aria-label]="'Switch ' + size + ' ligado'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-switch
                  [size]="size"
                  [checked]="true"
                  class="focus-ring"
                  [aria-label]="'Switch ' + size + ' em foco'"
                />
              </td>
              <td class="py-3 px-3">
                <mnv-switch
                  [size]="size"
                  [disabled]="true"
                  [aria-label]="'Switch ' + size + ' desabilitado e desligado'"
                />
              </td>
              <td class="py-3 pl-3">
                <mnv-switch
                  [size]="size"
                  [checked]="true"
                  [disabled]="true"
                  [aria-label]="'Switch ' + size + ' desabilitado e ligado'"
                />
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class SwitchSizesAndStatesComponent {
  readonly sizes: readonly MnvSwitchSize[] = ['sm', 'md', 'lg'];
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    label: 'Ativar modo silencioso',
    description: 'Silencia alertas durante períodos de prova.',
    checked: false,
    size: 'lg',
    labelPosition: 'right',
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
        'size',
        'labelPosition',
        'disabled',
        'required',
        'aria-label',
        'class',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvSwitchComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-switch-playground',
  imports: [MnvSwitchComponent],
  template: \`
    <mnv-switch
      [(checked)]="checked"
      size="lg"
      labelPosition="right"
      description="Silencia alertas durante períodos de prova."
    >
      Ativar modo silencioso
    </mnv-switch>
  \`,
})
export class SwitchPlaygroundComponent {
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
      <mnv-switch
        [checked]="checked"
        [size]="size"
        [labelPosition]="labelPosition"
        [description]="description || undefined"
        [disabled]="disabled"
        [required]="required"
        [aria-label]="accessibleLabel || undefined"
        [class]="class"
        (checkedChange)="checked = $event"
      >
        {{ label }}
      </mnv-switch>
    `,
  }),
};
