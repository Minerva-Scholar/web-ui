import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import {
  MnvSegmentedControlComponent,
  MnvSegmentedControlSize,
  MnvSegmentedItemComponent,
} from '../../lib/components/segmented-control';

const SEGMENTED_SIZES: readonly MnvSegmentedControlSize[] = ['sm', 'md', 'lg'];

interface SegmentedControlStoryArgs {
  value: string | null;
  size: MnvSegmentedControlSize;
  fullWidth: boolean;
  disabled: boolean;
  required: boolean;
  'aria-label': string;
  class: string;
}

const meta: Meta<SegmentedControlStoryArgs> = {
  title: 'Components/Actions/Segmented Control',
  component: MnvSegmentedControlComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        MnvFormFieldComponent,
        MnvSegmentedControlComponent,
        MnvSegmentedItemComponent,
      ],
    }),
  ],
  argTypes: {
    value: {
      description: 'Valor do item ativo no controle (suporta `[(value)]`).',
      control: 'select',
      options: ['dia', 'semana', 'mes'],
    },
    size: {
      description: 'Altura do controle: `sm`, `md` (padrão) ou `lg`.',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    fullWidth: {
      description: 'Expande o controle para largura total com itens distribuídos igualmente.',
      control: 'boolean',
    },
    disabled: {
      description: 'Desabilita todos os itens do controle com estilo neutro.',
      control: 'boolean',
    },
    required: {
      description: 'Marca o grupo como obrigatório para tecnologias assistivas e formulários.',
      control: 'boolean',
    },
    'aria-label': {
      description: 'Rótulo acessível (`aria-label`) do grupo de opções.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento do controle.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<SegmentedControlStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      period: signal<string | null>('semana'),
      viewControl: new FormControl<string | null>('lista', {
        validators: [Validators.required],
      }),
    },
    template: `
      <div class="flex flex-col gap-section max-w-md">
        <mnv-segmented-control [(value)]="period" aria-label="Período do relatório">
          <mnv-segmented-item value="dia">Dia</mnv-segmented-item>
          <mnv-segmented-item value="semana">Semana</mnv-segmented-item>
          <mnv-segmented-item value="mes">Mês</mnv-segmented-item>
        </mnv-segmented-control>

        <mnv-form-field
          label="Modo de exibição"
          description="Define como as turmas são listadas no painel."
        >
          <mnv-segmented-control [formControl]="viewControl" aria-label="Modo de exibição">
            <mnv-segmented-item value="lista" icon="list">Lista</mnv-segmented-item>
            <mnv-segmented-item value="quadro" icon="kanban">Quadro</mnv-segmented-item>
            <mnv-segmented-item value="calendario" icon="calendar">Calendário</mnv-segmented-item>
          </mnv-segmented-control>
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
  MnvSegmentedControlComponent,
  MnvSegmentedItemComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-segmented-control-basic-usage',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvSegmentedControlComponent,
    MnvSegmentedItemComponent,
  ],
  template: \`
    <div class="flex flex-col gap-section max-w-md">
      <mnv-segmented-control [(value)]="period" aria-label="Período do relatório">
        <mnv-segmented-item value="dia">Dia</mnv-segmented-item>
        <mnv-segmented-item value="semana">Semana</mnv-segmented-item>
        <mnv-segmented-item value="mes">Mês</mnv-segmented-item>
      </mnv-segmented-control>

      <mnv-form-field
        label="Modo de exibição"
        description="Define como as turmas são listadas no painel."
      >
        <mnv-segmented-control [formControl]="viewControl" aria-label="Modo de exibição">
          <mnv-segmented-item value="lista" icon="list">Lista</mnv-segmented-item>
          <mnv-segmented-item value="quadro" icon="kanban">Quadro</mnv-segmented-item>
          <mnv-segmented-item value="calendario" icon="calendar">Calendário</mnv-segmented-item>
        </mnv-segmented-control>
      </mnv-form-field>
    </div>
  \`,
})
export class SegmentedControlBasicUsageComponent {
  readonly period = signal<string | null>('semana');
  readonly viewControl = new FormControl<string | null>('lista', {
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
      sizes: SEGMENTED_SIZES,
      invalidControl: (() => {
        const control = new FormControl<string | null>(null, {
          validators: [Validators.required],
        });
        control.markAsTouched();
        return control;
      })(),
    },
    template: `
      <div class="flex flex-col gap-section">
        <div class="overflow-x-auto">
          <table class="w-auto border-collapse text-left">
            <thead>
              <tr class="border-b border-default font-mono text-xs text-muted">
                <th class="py-2 pr-3 font-medium">tamanho</th>
                <th class="py-2 px-3 font-medium">default</th>
                <th class="py-2 px-3 font-medium">focus</th>
                <th class="py-2 px-3 font-medium">item disabled</th>
                <th class="py-2 pl-3 font-medium">disabled</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              @for (size of sizes; track size) {
                <tr>
                  <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                  <td class="py-3 px-3">
                    <mnv-segmented-control
                      [size]="size"
                      value="a"
                      [aria-label]="'Controle ' + size + ' padrão'"
                    >
                      <mnv-segmented-item value="a">Ativo</mnv-segmented-item>
                      <mnv-segmented-item value="b">Inativo</mnv-segmented-item>
                    </mnv-segmented-control>
                  </td>
                  <td class="py-3 px-3">
                    <mnv-segmented-control
                      [size]="size"
                      value="a"
                      [aria-label]="'Controle ' + size + ' em foco'"
                    >
                      <mnv-segmented-item value="a" class="focus-ring">Ativo</mnv-segmented-item>
                      <mnv-segmented-item value="b">Inativo</mnv-segmented-item>
                    </mnv-segmented-control>
                  </td>
                  <td class="py-3 px-3">
                    <mnv-segmented-control
                      [size]="size"
                      value="a"
                      [aria-label]="'Controle ' + size + ' com item desabilitado'"
                    >
                      <mnv-segmented-item value="a">Ativo</mnv-segmented-item>
                      <mnv-segmented-item value="b" [disabled]="true">Bloqueado</mnv-segmented-item>
                    </mnv-segmented-control>
                  </td>
                  <td class="py-3 pl-3">
                    <mnv-segmented-control
                      [size]="size"
                      value="a"
                      [disabled]="true"
                      [aria-label]="'Controle ' + size + ' desabilitado'"
                    >
                      <mnv-segmented-item value="a">Ativo</mnv-segmented-item>
                      <mnv-segmented-item value="b">Inativo</mnv-segmented-item>
                    </mnv-segmented-control>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="max-w-sm">
          <mnv-form-field label="Estado inválido (obrigatório)">
            <mnv-segmented-control [formControl]="invalidControl" aria-label="Estado inválido">
              <mnv-segmented-item value="sim">Sim</mnv-segmented-item>
              <mnv-segmented-item value="nao">Não</mnv-segmented-item>
            </mnv-segmented-control>
          </mnv-form-field>
        </div>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvFormFieldComponent,
  MnvSegmentedControlComponent,
  MnvSegmentedControlSize,
  MnvSegmentedItemComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-segmented-control-sizes-states',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvSegmentedControlComponent,
    MnvSegmentedItemComponent,
  ],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">tamanho</th>
              <th class="py-2 px-3 font-medium">default</th>
              <th class="py-2 px-3 font-medium">focus</th>
              <th class="py-2 px-3 font-medium">item disabled</th>
              <th class="py-2 pl-3 font-medium">disabled</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-3 px-3">
                  <mnv-segmented-control
                    [size]="size"
                    value="a"
                    [aria-label]="'Controle ' + size + ' padrão'"
                  >
                    <mnv-segmented-item value="a">Ativo</mnv-segmented-item>
                    <mnv-segmented-item value="b">Inativo</mnv-segmented-item>
                  </mnv-segmented-control>
                </td>
                <td class="py-3 px-3">
                  <mnv-segmented-control
                    [size]="size"
                    value="a"
                    [aria-label]="'Controle ' + size + ' em foco'"
                  >
                    <mnv-segmented-item value="a" class="focus-ring">Ativo</mnv-segmented-item>
                    <mnv-segmented-item value="b">Inativo</mnv-segmented-item>
                  </mnv-segmented-control>
                </td>
                <td class="py-3 px-3">
                  <mnv-segmented-control
                    [size]="size"
                    value="a"
                    [aria-label]="'Controle ' + size + ' com item desabilitado'"
                  >
                    <mnv-segmented-item value="a">Ativo</mnv-segmented-item>
                    <mnv-segmented-item value="b" [disabled]="true">Bloqueado</mnv-segmented-item>
                  </mnv-segmented-control>
                </td>
                <td class="py-3 pl-3">
                  <mnv-segmented-control
                    [size]="size"
                    value="a"
                    [disabled]="true"
                    [aria-label]="'Controle ' + size + ' desabilitado'"
                  >
                    <mnv-segmented-item value="a">Ativo</mnv-segmented-item>
                    <mnv-segmented-item value="b">Inativo</mnv-segmented-item>
                  </mnv-segmented-control>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="max-w-sm">
        <mnv-form-field label="Estado inválido (obrigatório)">
          <mnv-segmented-control [formControl]="invalidControl" aria-label="Estado inválido">
            <mnv-segmented-item value="sim">Sim</mnv-segmented-item>
            <mnv-segmented-item value="nao">Não</mnv-segmented-item>
          </mnv-segmented-control>
        </mnv-form-field>
      </div>
    </div>
  \`,
})
export class SegmentedControlSizesAndStatesComponent {
  readonly sizes: readonly MnvSegmentedControlSize[] = ['sm', 'md', 'lg'];
  readonly invalidControl = (() => {
    const control = new FormControl<string | null>(null, {
      validators: [Validators.required],
    });
    control.markAsTouched();
    return control;
  })();
}`,
      },
    },
  },
};

export const IconsAndFullWidth: Story = {
  render: () => ({
    props: {
      layoutMode: signal<string | null>('grade'),
      density: signal<string | null>('confortavel'),
    },
    template: `
      <div class="flex flex-col gap-section max-w-md">
        <div class="flex items-center gap-default">
          <mnv-segmented-control [(value)]="layoutMode" aria-label="Formato de exibição">
            <mnv-segmented-item value="lista" icon="list" aria-label="Lista"></mnv-segmented-item>
            <mnv-segmented-item value="grade" icon="squares-four" aria-label="Grade"></mnv-segmented-item>
            <mnv-segmented-item value="tabela" icon="table" aria-label="Tabela"></mnv-segmented-item>
          </mnv-segmented-control>
          <span class="font-mono text-xs text-muted">Ativo: {{ layoutMode() }}</span>
        </div>

        <mnv-segmented-control
          [(value)]="density"
          [fullWidth]="true"
          aria-label="Densidade da interface"
        >
          <mnv-segmented-item value="compacto" icon="rows">Compacto</mnv-segmented-item>
          <mnv-segmented-item value="confortavel" icon="layout">Confortável</mnv-segmented-item>
          <mnv-segmented-item value="amplo" icon="arrows-out">Amplo</mnv-segmented-item>
        </mnv-segmented-control>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvSegmentedControlComponent,
  MnvSegmentedItemComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-segmented-control-icons-full-width',
  imports: [MnvSegmentedControlComponent, MnvSegmentedItemComponent],
  template: \`
    <div class="flex flex-col gap-section max-w-md">
      <mnv-segmented-control [(value)]="layoutMode" aria-label="Formato de exibição">
        <mnv-segmented-item value="lista" icon="list" aria-label="Lista"></mnv-segmented-item>
        <mnv-segmented-item value="grade" icon="squares-four" aria-label="Grade"></mnv-segmented-item>
        <mnv-segmented-item value="tabela" icon="table" aria-label="Tabela"></mnv-segmented-item>
      </mnv-segmented-control>

      <mnv-segmented-control
        [(value)]="density"
        [fullWidth]="true"
        aria-label="Densidade da interface"
      >
        <mnv-segmented-item value="compacto" icon="rows">Compacto</mnv-segmented-item>
        <mnv-segmented-item value="confortavel" icon="layout">Confortável</mnv-segmented-item>
        <mnv-segmented-item value="amplo" icon="arrows-out">Amplo</mnv-segmented-item>
      </mnv-segmented-control>
    </div>
  \`,
})
export class SegmentedControlIconsFullWidthComponent {
  readonly layoutMode = signal<string | null>('grade');
  readonly density = signal<string | null>('confortavel');
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    value: 'semana',
    size: 'md',
    fullWidth: false,
    disabled: false,
    required: false,
    'aria-label': 'Período do relatório',
    class: '',
  },
  parameters: {
    controls: {
      include: ['value', 'size', 'fullWidth', 'disabled', 'required', 'aria-label', 'class'],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvSegmentedControlComponent,
  MnvSegmentedItemComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-segmented-control-playground',
  imports: [MnvSegmentedControlComponent, MnvSegmentedItemComponent],
  template: \`
    <mnv-segmented-control
      [(value)]="value"
      size="md"
      aria-label="Período do relatório"
    >
      <mnv-segmented-item value="dia">Dia</mnv-segmented-item>
      <mnv-segmented-item value="semana">Semana</mnv-segmented-item>
      <mnv-segmented-item value="mes">Mês</mnv-segmented-item>
    </mnv-segmented-control>
  \`,
})
export class SegmentedControlPlaygroundComponent {
  readonly value = signal<string | null>('semana');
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
        <mnv-segmented-control
          [value]="value"
          [size]="size"
          [fullWidth]="fullWidth"
          [disabled]="disabled"
          [required]="required"
          [aria-label]="accessibleLabel || undefined"
          [class]="class"
          (valueChange)="value = $event"
        >
          <mnv-segmented-item value="dia">Dia</mnv-segmented-item>
          <mnv-segmented-item value="semana">Semana</mnv-segmented-item>
          <mnv-segmented-item value="mes">Mês</mnv-segmented-item>
        </mnv-segmented-control>
      </div>
    `,
  }),
};
