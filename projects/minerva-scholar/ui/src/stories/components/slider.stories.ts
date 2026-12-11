import { FormControl, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import {
  MnvRangeSliderComponent,
  MnvRangeSliderValue,
  MnvSliderComponent,
  MnvSliderDisplayFn,
} from '../../lib/components/slider';

const MIN_ATTENDANCE = 75;
const MAX_TUITION_SPREAD = 500;

const formatPercent: MnvSliderDisplayFn = (value) => `${value}%`;

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});
const formatCurrency: MnvSliderDisplayFn = (value) => currencyFormatter.format(value);

const formatHours: MnvSliderDisplayFn = (value) =>
  `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} h`;

const DISPLAY_FORMATS: Record<string, MnvSliderDisplayFn | undefined> = {
  'Sem formatação': undefined,
  Percentual: formatPercent,
  'Moeda (BRL)': formatCurrency,
  Horas: formatHours,
};

const maxRangeSpread =
  (limit: number): ValidatorFn =>
  (control) => {
    const [low, high] = control.value as MnvRangeSliderValue;
    return high - low > limit ? { maxSpread: { limit } } : null;
  };

const createInvalidControls = () => {
  const attendance = new FormControl(60, {
    nonNullable: true,
    validators: [Validators.min(MIN_ATTENDANCE)],
  });
  const tuition = new FormControl<MnvRangeSliderValue>([200, 1000], {
    nonNullable: true,
    validators: [maxRangeSpread(MAX_TUITION_SPREAD)],
  });

  attendance.markAsTouched();
  tuition.markAsTouched();

  return { attendance, tuition };
};

interface SliderStoryArgs {
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  showValue: boolean;
  displayWith?: MnvSliderDisplayFn;
  'aria-label': string;
  class: string;
}

const meta: Meta<SliderStoryArgs> = {
  title: 'Components/Forms & Inputs/Slider',
  component: MnvSliderComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        MnvFormFieldComponent,
        MnvSliderComponent,
        MnvRangeSliderComponent,
      ],
    }),
  ],
  argTypes: {
    value: {
      description: 'Valor atual do slider (suporta `[(value)]`).',
      control: 'number',
    },
    min: {
      description: 'Valor mínimo permitido (padrão `0`).',
      control: 'number',
    },
    max: {
      description: 'Valor máximo permitido (padrão `100`).',
      control: 'number',
    },
    step: {
      description: 'Intervalo entre valores selecionáveis, inclusive decimais (padrão `1`).',
      control: 'number',
    },
    disabled: {
      description: 'Desabilita o controle com estilo neutro e bloqueia interações.',
      control: 'boolean',
    },
    showValue: {
      description: 'Exibe o valor atual como texto ao lado do trilho.',
      control: 'boolean',
    },
    displayWith: {
      description:
        'Função `(value: number) => string` que formata o texto exibido e o valor anunciado.',
      control: 'select',
      options: Object.keys(DISPLAY_FORMATS),
      mapping: DISPLAY_FORMATS,
    },
    'aria-label': {
      description:
        'Rótulo acessível do marcador; obrigatório, inclusive dentro de `mnv-form-field`.',
      control: 'text',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<SliderStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      workloadControl: new FormControl(40, { nonNullable: true }),
      tuitionControl: new FormControl<MnvRangeSliderValue>([200, 800], { nonNullable: true }),
      formatCurrency,
    },
    template: `
      <div class="flex flex-col gap-default max-w-md">
        <mnv-form-field label="Carga horária semanal">
          <mnv-slider
            [formControl]="workloadControl"
            [max]="60"
            [step]="5"
            aria-label="Carga horária semanal"
            showValue
          />
        </mnv-form-field>

        <mnv-form-field label="Faixa de mensalidade">
          <mnv-range-slider
            [formControl]="tuitionControl"
            [max]="1500"
            [step]="50"
            [displayWith]="formatCurrency"
            aria-label="Faixa de mensalidade"
            showValue
          />
        </mnv-form-field>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MnvFormFieldComponent,
  MnvRangeSliderComponent,
  MnvRangeSliderValue,
  MnvSliderComponent,
  MnvSliderDisplayFn,
} from '@minerva-scholar/ui';

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

@Component({
  selector: 'app-slider-basic-usage',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvSliderComponent,
    MnvRangeSliderComponent,
  ],
  template: \`
    <div class="flex flex-col gap-default max-w-md">
      <mnv-form-field label="Carga horária semanal">
        <mnv-slider
          [formControl]="workloadControl"
          [max]="60"
          [step]="5"
          aria-label="Carga horária semanal"
          showValue
        />
      </mnv-form-field>

      <mnv-form-field label="Faixa de mensalidade">
        <mnv-range-slider
          [formControl]="tuitionControl"
          [max]="1500"
          [step]="50"
          [displayWith]="formatCurrency"
          aria-label="Faixa de mensalidade"
          showValue
        />
      </mnv-form-field>
    </div>
  \`,
})
export class SliderBasicUsageComponent {
  readonly workloadControl = new FormControl(40, { nonNullable: true });
  readonly tuitionControl = new FormControl<MnvRangeSliderValue>([200, 800], {
    nonNullable: true,
  });
  readonly formatCurrency: MnvSliderDisplayFn = (value) => currencyFormatter.format(value);
}`,
      },
    },
  },
};

export const VariantsAndStates: Story = {
  render: () => ({
    props: {
      invalidControls: createInvalidControls(),
      tuitionRange: [300, 900] satisfies MnvRangeSliderValue,
      tuitionErrorMessages: { maxSpread: 'Escolha uma faixa de até R$ 500.' },
      formatPercent,
      formatCurrency,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-6 font-medium">estado</th>
              <th class="py-2 px-6 font-medium">slider</th>
              <th class="py-2 pl-6 font-medium">range</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr class="align-top">
              <td class="py-3 pr-6">
                <span class="flex min-h-control-lg items-center font-mono text-xs text-muted">default</span>
              </td>
              <td class="py-3 px-6">
                <mnv-slider
                  [value]="60"
                  [displayWith]="formatPercent"
                  class="w-64"
                  aria-label="Frequência mínima padrão"
                  showValue
                />
              </td>
              <td class="py-3 pl-6">
                <mnv-range-slider
                  [value]="tuitionRange"
                  [max]="1500"
                  [step]="50"
                  [displayWith]="formatCurrency"
                  class="w-85"
                  aria-label="Faixa de mensalidade padrão"
                  showValue
                />
              </td>
            </tr>
            <tr class="align-top">
              <td class="py-3 pr-6">
                <span class="flex min-h-control-lg items-center font-mono text-xs text-muted">focus</span>
              </td>
              <td class="py-3 px-6">
                <mnv-slider
                  [value]="60"
                  [displayWith]="formatPercent"
                  class="w-64 [&_[role=slider]:last-of-type]:focus-ring"
                  aria-label="Frequência mínima em foco"
                  showValue
                />
              </td>
              <td class="py-3 pl-6">
                <mnv-range-slider
                  [value]="tuitionRange"
                  [max]="1500"
                  [step]="50"
                  [displayWith]="formatCurrency"
                  class="w-85 [&_[role=slider]:last-of-type]:focus-ring"
                  aria-label="Faixa de mensalidade em foco"
                  showValue
                />
              </td>
            </tr>
            <tr class="align-top">
              <td class="py-3 pr-6">
                <span class="flex min-h-control-lg items-center font-mono text-xs text-muted">disabled</span>
              </td>
              <td class="py-3 px-6">
                <mnv-slider
                  [value]="60"
                  [displayWith]="formatPercent"
                  class="w-64"
                  aria-label="Frequência mínima desabilitada"
                  showValue
                  disabled
                />
              </td>
              <td class="py-3 pl-6">
                <mnv-range-slider
                  [value]="tuitionRange"
                  [max]="1500"
                  [step]="50"
                  [displayWith]="formatCurrency"
                  class="w-85"
                  aria-label="Faixa de mensalidade desabilitada"
                  showValue
                  disabled
                />
              </td>
            </tr>
            <tr class="align-top">
              <td class="py-3 pr-6">
                <span class="flex min-h-control-lg items-center font-mono text-xs text-muted">error</span>
              </td>
              <td class="py-3 px-6">
                <mnv-form-field class="w-64">
                  <mnv-slider
                    [formControl]="invalidControls.attendance"
                    [displayWith]="formatPercent"
                    aria-label="Frequência mínima inválida"
                    showValue
                  />
                </mnv-form-field>
              </td>
              <td class="py-3 pl-6">
                <mnv-form-field class="w-85" [errorMessages]="tuitionErrorMessages">
                  <mnv-range-slider
                    [formControl]="invalidControls.tuition"
                    [max]="1500"
                    [step]="50"
                    [displayWith]="formatCurrency"
                    aria-label="Faixa de mensalidade inválida"
                    showValue
                  />
                </mnv-form-field>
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
import { FormControl, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import {
  MnvFormFieldComponent,
  MnvRangeSliderComponent,
  MnvRangeSliderValue,
  MnvSliderComponent,
  MnvSliderDisplayFn,
  MnvValidationMessages,
} from '@minerva-scholar/ui';

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const maxRangeSpread =
  (limit: number): ValidatorFn =>
  (control) => {
    const [low, high] = control.value as MnvRangeSliderValue;
    return high - low > limit ? { maxSpread: { limit } } : null;
  };

@Component({
  selector: 'app-slider-variants-states',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvSliderComponent,
    MnvRangeSliderComponent,
  ],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-6 font-medium">estado</th>
            <th class="py-2 px-6 font-medium">slider</th>
            <th class="py-2 pl-6 font-medium">range</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          <tr class="align-top">
            <td class="py-3 pr-6">
              <span class="flex min-h-control-lg items-center font-mono text-xs text-muted">default</span>
            </td>
            <td class="py-3 px-6">
              <mnv-slider
                [value]="60"
                [displayWith]="formatPercent"
                class="w-64"
                aria-label="Frequência mínima padrão"
                showValue
              />
            </td>
            <td class="py-3 pl-6">
              <mnv-range-slider
                [value]="tuitionRange"
                [max]="1500"
                [step]="50"
                [displayWith]="formatCurrency"
                class="w-85"
                aria-label="Faixa de mensalidade padrão"
                showValue
              />
            </td>
          </tr>
          <tr class="align-top">
            <td class="py-3 pr-6">
              <span class="flex min-h-control-lg items-center font-mono text-xs text-muted">focus</span>
            </td>
            <td class="py-3 px-6">
              <mnv-slider
                [value]="60"
                [displayWith]="formatPercent"
                class="w-64 [&_[role=slider]:last-of-type]:focus-ring"
                aria-label="Frequência mínima em foco"
                showValue
              />
            </td>
            <td class="py-3 pl-6">
              <mnv-range-slider
                [value]="tuitionRange"
                [max]="1500"
                [step]="50"
                [displayWith]="formatCurrency"
                class="w-85 [&_[role=slider]:last-of-type]:focus-ring"
                aria-label="Faixa de mensalidade em foco"
                showValue
              />
            </td>
          </tr>
          <tr class="align-top">
            <td class="py-3 pr-6">
              <span class="flex min-h-control-lg items-center font-mono text-xs text-muted">disabled</span>
            </td>
            <td class="py-3 px-6">
              <mnv-slider
                [value]="60"
                [displayWith]="formatPercent"
                class="w-64"
                aria-label="Frequência mínima desabilitada"
                showValue
                disabled
              />
            </td>
            <td class="py-3 pl-6">
              <mnv-range-slider
                [value]="tuitionRange"
                [max]="1500"
                [step]="50"
                [displayWith]="formatCurrency"
                class="w-85"
                aria-label="Faixa de mensalidade desabilitada"
                showValue
                disabled
              />
            </td>
          </tr>
          <tr class="align-top">
            <td class="py-3 pr-6">
              <span class="flex min-h-control-lg items-center font-mono text-xs text-muted">error</span>
            </td>
            <td class="py-3 px-6">
              <mnv-form-field class="w-64">
                <mnv-slider
                  [formControl]="attendanceControl"
                  [displayWith]="formatPercent"
                  aria-label="Frequência mínima inválida"
                  showValue
                />
              </mnv-form-field>
            </td>
            <td class="py-3 pl-6">
              <mnv-form-field class="w-85" [errorMessages]="tuitionErrorMessages">
                <mnv-range-slider
                  [formControl]="tuitionControl"
                  [max]="1500"
                  [step]="50"
                  [displayWith]="formatCurrency"
                  aria-label="Faixa de mensalidade inválida"
                  showValue
                />
              </mnv-form-field>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  \`,
})
export class SliderVariantsAndStatesComponent {
  readonly tuitionRange: MnvRangeSliderValue = [300, 900];
  readonly tuitionErrorMessages: MnvValidationMessages = {
    maxSpread: 'Escolha uma faixa de até R$ 500.',
  };

  readonly attendanceControl = new FormControl(60, {
    nonNullable: true,
    validators: [Validators.min(75)],
  });
  readonly tuitionControl = new FormControl<MnvRangeSliderValue>([200, 1000], {
    nonNullable: true,
    validators: [maxRangeSpread(500)],
  });

  readonly formatPercent: MnvSliderDisplayFn = (value) => \`\${value}%\`;
  readonly formatCurrency: MnvSliderDisplayFn = (value) => currencyFormatter.format(value);

  constructor() {
    this.attendanceControl.markAsTouched();
    this.tuitionControl.markAsTouched();
  }
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    value: 30,
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
    showValue: true,
    'aria-label': 'Nível de dificuldade',
    class: '',
  },
  parameters: {
    controls: {
      include: [
        'value',
        'min',
        'max',
        'step',
        'disabled',
        'showValue',
        'displayWith',
        'aria-label',
        'class',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvSliderComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-slider-playground',
  imports: [MnvSliderComponent],
  template: \`
    <div class="max-w-md">
      <mnv-slider
        [(value)]="value"
        [min]="0"
        [max]="100"
        [step]="1"
        aria-label="Nível de dificuldade"
        showValue
      />
    </div>
  \`,
})
export class SliderPlaygroundComponent {
  readonly value = signal(30);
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
        <mnv-slider
          [value]="value"
          [min]="min"
          [max]="max"
          [step]="step"
          [disabled]="disabled"
          [showValue]="showValue"
          [displayWith]="displayWith"
          [aria-label]="accessibleLabel || undefined"
          [class]="class"
          (valueChange)="value = $event"
        />
      </div>
    `,
  }),
};
