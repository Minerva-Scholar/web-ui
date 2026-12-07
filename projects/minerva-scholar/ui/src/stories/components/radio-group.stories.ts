import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import {
  MnvRadioComponent,
  MnvRadioGroupComponent,
  MnvRadioOrientation,
  MnvRadioSize,
} from '../../lib/components/radio';

const RADIO_SIZES: readonly MnvRadioSize[] = ['sm', 'md'];

interface RadioGroupStoryArgs {
  value: string | null;
  orientation: MnvRadioOrientation;
  size: MnvRadioSize;
  disabled: boolean;
  required: boolean;
  description: string;
  'aria-label': string;
  class: string;
}

const meta: Meta<RadioGroupStoryArgs> = {
  title: 'Components/Forms & Inputs/Radio Group',
  component: MnvRadioGroupComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        MnvFormFieldComponent,
        MnvRadioGroupComponent,
        MnvRadioComponent,
      ],
    }),
  ],
  argTypes: {
    value: {
      description: 'Valor da opção selecionada no grupo (suporta `[(value)]`).',
      control: 'select',
      options: ['presencial', 'hibrido', 'ead'],
    },
    orientation: {
      description: 'Disposição das opções: `vertical` (padrão) ou `horizontal`.',
      control: 'select',
      options: ['vertical', 'horizontal'],
    },
    size: {
      description: 'Tamanho do indicador circular das opções: `sm` ou `md` (padrão).',
      control: 'select',
      options: ['sm', 'md'],
    },
    disabled: {
      description: 'Desabilita todas as opções do grupo com estilo neutro.',
      control: 'boolean',
    },
    required: {
      description: 'Marca o grupo como obrigatório para tecnologias assistivas e formulários.',
      control: 'boolean',
    },
    description: {
      description: 'Descrição auxiliar exibida na primeira opção no Playground.',
      control: 'text',
    },
    'aria-label': {
      description: 'Rótulo acessível (`aria-label`) do grupo de opções.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento do grupo.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<RadioGroupStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      modality: signal<string | null>('presencial'),
      shiftControl: new FormControl<string | null>('noturno', {
        validators: [Validators.required],
      }),
    },
    template: `
      <div class="flex flex-col gap-section max-w-md">
        <mnv-radio-group [(value)]="modality" aria-label="Modalidade de ensino">
          <mnv-radio
            value="presencial"
            description="Encontros semanais no campus com acesso aos laboratórios."
          >
            Presencial
          </mnv-radio>
          <mnv-radio
            value="hibrido"
            description="Aulas teóricas on-line e práticas presenciais quinzenais."
          >
            Híbrido
          </mnv-radio>
          <mnv-radio value="ead">
            Ensino a distância
          </mnv-radio>
        </mnv-radio-group>

        <mnv-form-field
          label="Turno preferencial"
          description="Usado na alocação automática de turmas."
        >
          <mnv-radio-group
            [formControl]="shiftControl"
            orientation="horizontal"
            aria-label="Turno preferencial"
          >
            <mnv-radio value="matutino">Matutino</mnv-radio>
            <mnv-radio value="vespertino">Vespertino</mnv-radio>
            <mnv-radio value="noturno">Noturno</mnv-radio>
          </mnv-radio-group>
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
  MnvRadioComponent,
  MnvRadioGroupComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-radio-group-basic-usage',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvRadioGroupComponent,
    MnvRadioComponent,
  ],
  template: \`
    <div class="flex flex-col gap-section max-w-md">
      <mnv-radio-group [(value)]="modality" aria-label="Modalidade de ensino">
        <mnv-radio
          value="presencial"
          description="Encontros semanais no campus com acesso aos laboratórios."
        >
          Presencial
        </mnv-radio>
        <mnv-radio
          value="hibrido"
          description="Aulas teóricas on-line e práticas presenciais quinzenais."
        >
          Híbrido
        </mnv-radio>
        <mnv-radio value="ead">
          Ensino a distância
        </mnv-radio>
      </mnv-radio-group>

      <mnv-form-field
        label="Turno preferencial"
        description="Usado na alocação automática de turmas."
      >
        <mnv-radio-group
          [formControl]="shiftControl"
          orientation="horizontal"
          aria-label="Turno preferencial"
        >
          <mnv-radio value="matutino">Matutino</mnv-radio>
          <mnv-radio value="vespertino">Vespertino</mnv-radio>
          <mnv-radio value="noturno">Noturno</mnv-radio>
        </mnv-radio-group>
      </mnv-form-field>
    </div>
  \`,
})
export class RadioGroupBasicUsageComponent {
  readonly modality = signal<string | null>('presencial');
  readonly shiftControl = new FormControl<string | null>('noturno', {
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
      sizes: RADIO_SIZES,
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
                <th class="py-2 px-3 font-medium">unchecked</th>
                <th class="py-2 px-3 font-medium">checked</th>
                <th class="py-2 px-3 font-medium">focus</th>
                <th class="py-2 px-3 font-medium">disabled (unchecked)</th>
                <th class="py-2 pl-3 font-medium">disabled (checked)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              @for (size of sizes; track size) {
                <tr>
                  <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                  <td class="py-3 px-3">
                    <mnv-radio-group [aria-label]="'Grupo ' + size + ' desmarcado'">
                      <mnv-radio [size]="size" value="a">Opção</mnv-radio>
                    </mnv-radio-group>
                  </td>
                  <td class="py-3 px-3">
                    <mnv-radio-group value="a" [aria-label]="'Grupo ' + size + ' marcado'">
                      <mnv-radio [size]="size" value="a">Opção</mnv-radio>
                    </mnv-radio-group>
                  </td>
                  <td class="py-3 px-3">
                    <mnv-radio-group value="a" [aria-label]="'Grupo ' + size + ' em foco'">
                      <mnv-radio [size]="size" value="a" class="focus-ring">Opção</mnv-radio>
                    </mnv-radio-group>
                  </td>
                  <td class="py-3 px-3">
                    <mnv-radio-group [disabled]="true" [aria-label]="'Grupo ' + size + ' desabilitado'">
                      <mnv-radio [size]="size" value="a">Opção</mnv-radio>
                    </mnv-radio-group>
                  </td>
                  <td class="py-3 pl-3">
                    <mnv-radio-group
                      value="a"
                      [disabled]="true"
                      [aria-label]="'Grupo ' + size + ' desabilitado e marcado'"
                    >
                      <mnv-radio [size]="size" value="a">Opção</mnv-radio>
                    </mnv-radio-group>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="max-w-sm">
          <mnv-form-field label="Estado inválido (obrigatório)">
            <mnv-radio-group
              [formControl]="invalidControl"
              orientation="horizontal"
              aria-label="Estado inválido"
            >
              <mnv-radio value="sim">Sim</mnv-radio>
              <mnv-radio value="nao">Não</mnv-radio>
            </mnv-radio-group>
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
  MnvRadioComponent,
  MnvRadioGroupComponent,
  MnvRadioSize,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-radio-group-sizes-states',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvRadioGroupComponent,
    MnvRadioComponent,
  ],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">tamanho</th>
              <th class="py-2 px-3 font-medium">unchecked</th>
              <th class="py-2 px-3 font-medium">checked</th>
              <th class="py-2 px-3 font-medium">focus</th>
              <th class="py-2 px-3 font-medium">disabled (unchecked)</th>
              <th class="py-2 pl-3 font-medium">disabled (checked)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-3 pr-3 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-3 px-3">
                  <mnv-radio-group [aria-label]="'Grupo ' + size + ' desmarcado'">
                    <mnv-radio [size]="size" value="a">Opção</mnv-radio>
                  </mnv-radio-group>
                </td>
                <td class="py-3 px-3">
                  <mnv-radio-group value="a" [aria-label]="'Grupo ' + size + ' marcado'">
                    <mnv-radio [size]="size" value="a">Opção</mnv-radio>
                  </mnv-radio-group>
                </td>
                <td class="py-3 px-3">
                  <mnv-radio-group value="a" [aria-label]="'Grupo ' + size + ' em foco'">
                    <mnv-radio [size]="size" value="a" class="focus-ring">Opção</mnv-radio>
                  </mnv-radio-group>
                </td>
                <td class="py-3 px-3">
                  <mnv-radio-group [disabled]="true" [aria-label]="'Grupo ' + size + ' desabilitado'">
                    <mnv-radio [size]="size" value="a">Opção</mnv-radio>
                  </mnv-radio-group>
                </td>
                <td class="py-3 pl-3">
                  <mnv-radio-group
                    value="a"
                    [disabled]="true"
                    [aria-label]="'Grupo ' + size + ' desabilitado e marcado'"
                  >
                    <mnv-radio [size]="size" value="a">Opção</mnv-radio>
                  </mnv-radio-group>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="max-w-sm">
        <mnv-form-field label="Estado inválido (obrigatório)">
          <mnv-radio-group
            [formControl]="invalidControl"
            orientation="horizontal"
            aria-label="Estado inválido"
          >
            <mnv-radio value="sim">Sim</mnv-radio>
            <mnv-radio value="nao">Não</mnv-radio>
          </mnv-radio-group>
        </mnv-form-field>
      </div>
    </div>
  \`,
})
export class RadioGroupSizesAndStatesComponent {
  readonly sizes: readonly MnvRadioSize[] = ['sm', 'md'];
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

export const Playground: Story = {
  args: {
    value: 'presencial',
    orientation: 'vertical',
    size: 'md',
    disabled: false,
    required: false,
    description: 'Encontros semanais presenciais com monitoria.',
    'aria-label': 'Modalidade do curso',
    class: '',
  },
  parameters: {
    controls: {
      include: [
        'value',
        'orientation',
        'size',
        'disabled',
        'required',
        'description',
        'aria-label',
        'class',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvRadioComponent, MnvRadioGroupComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-radio-group-playground',
  imports: [MnvRadioGroupComponent, MnvRadioComponent],
  template: \`
    <mnv-radio-group
      [(value)]="value"
      orientation="vertical"
      aria-label="Modalidade do curso"
    >
      <mnv-radio
        value="presencial"
        size="md"
        description="Encontros semanais presenciais com monitoria."
      >
        Presencial
      </mnv-radio>
      <mnv-radio value="hibrido" size="md">Híbrido</mnv-radio>
      <mnv-radio value="ead" size="md">Ensino a distância</mnv-radio>
    </mnv-radio-group>
  \`,
})
export class RadioGroupPlaygroundComponent {
  readonly value = signal<string | null>('presencial');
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
      <mnv-radio-group
        [value]="value"
        [orientation]="orientation"
        [disabled]="disabled"
        [required]="required"
        [aria-label]="accessibleLabel || undefined"
        [class]="class"
        (valueChange)="value = $event"
      >
        <mnv-radio value="presencial" [size]="size" [description]="description || undefined">
          Presencial
        </mnv-radio>
        <mnv-radio value="hibrido" [size]="size">Híbrido</mnv-radio>
        <mnv-radio value="ead" [size]="size">Ensino a distância</mnv-radio>
      </mnv-radio-group>
    `,
  }),
};
