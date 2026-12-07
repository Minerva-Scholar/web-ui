import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvRadioGroupDirective,
  MnvRadioOptionDirective,
  MnvRadioOrientation,
} from '../../lib/components/radio';

interface RadioCardPlan {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly badge: string;
  readonly disabled?: boolean;
}

const CARD_PLANS: readonly RadioCardPlan[] = [
  {
    id: 'graduacao',
    title: 'Graduação Regular',
    summary: 'Acesso completo ao portal de matrículas, notas e biblioteca digital.',
    badge: 'Padrão',
  },
  {
    id: 'pesquisa',
    title: 'Iniciação Científica',
    summary: 'Inclui submissão de projetos, relatórios semestrais e bolsa de pesquisa.',
    badge: 'Destaque',
  },
  {
    id: 'extensao',
    title: 'Extensão Comunitária',
    summary: 'Inscrição temporariamente indisponível para o semestre letivo atual.',
    badge: 'Encerrado',
    disabled: true,
  },
];

interface RadioDirectiveStoryArgs {
  value: string | null;
  orientation: MnvRadioOrientation;
  disabled: boolean;
  required: boolean;
  'aria-label': string;
}

const meta: Meta<RadioDirectiveStoryArgs> = {
  title: 'Utilities/Radio Group Directive',
  component: MnvRadioGroupDirective,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, MnvRadioGroupDirective, MnvRadioOptionDirective],
    }),
  ],
  argTypes: {
    value: {
      description: 'Valor da opção selecionada (suporta `[(value)]` e formulários Angular).',
      control: 'select',
      options: ['graduacao', 'pesquisa', 'extensao'],
    },
    orientation: {
      description: 'Orientação exposta em `aria-orientation`: `vertical` ou `horizontal`.',
      control: 'select',
      options: ['vertical', 'horizontal'],
    },
    disabled: {
      description: 'Desabilita todas as opções vinculadas ao grupo.',
      control: 'boolean',
    },
    required: {
      description: 'Define `aria-required="true"` no contêiner do grupo.',
      control: 'boolean',
    },
    'aria-label': {
      description: 'Rótulo acessível (`aria-label`) do grupo.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<RadioDirectiveStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      plans: CARD_PLANS,
      selectedPlan: signal<string | null>('graduacao'),
      cardClass:
        'cursor-pointer rounded-default border border-default bg-surface p-default transition-colors hover:border-hover focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[disabled]:cursor-not-allowed data-[disabled]:border-disabled data-[disabled]:bg-disabled data-[disabled]:text-disabled',
    },
    template: `
      <div
        mnvRadioGroup
        [(value)]="selectedPlan"
        orientation="vertical"
        aria-label="Perfil de vínculo acadêmico"
        class="flex flex-col gap-tight max-w-lg"
      >
        @for (plan of plans; track plan.id) {
          <div
            mnvRadioOption
            [value]="plan.id"
            [disabled]="!!plan.disabled"
            [class]="cardClass"
          >
            <div class="flex items-center justify-between gap-default">
              <span class="font-semibold text-base">{{ plan.title }}</span>
              <span class="rounded-default bg-surface-muted px-2 py-0.5 font-mono text-xs text-muted">
                {{ plan.badge }}
              </span>
            </div>
            <p class="mt-1 text-sm text-muted">{{ plan.summary }}</p>
          </div>
        }
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvRadioGroupDirective, MnvRadioOptionDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-radio-cards-basic',
  imports: [MnvRadioGroupDirective, MnvRadioOptionDirective],
  template: \`
    <div
      mnvRadioGroup
      [(value)]="selectedPlan"
      orientation="vertical"
      aria-label="Perfil de vínculo acadêmico"
      class="flex flex-col gap-tight max-w-lg"
    >
      @for (plan of plans; track plan.id) {
        <div
          mnvRadioOption
          [value]="plan.id"
          [disabled]="!!plan.disabled"
          class="cursor-pointer rounded-default border border-default bg-surface p-default transition-colors hover:border-hover focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[disabled]:cursor-not-allowed data-[disabled]:border-disabled data-[disabled]:bg-disabled data-[disabled]:text-disabled"
        >
          <div class="flex items-center justify-between gap-default">
            <span class="font-semibold text-base">{{ plan.title }}</span>
            <span class="rounded-default bg-surface-muted px-2 py-0.5 font-mono text-xs text-muted">
              {{ plan.badge }}
            </span>
          </div>
          <p class="mt-1 text-sm text-muted">{{ plan.summary }}</p>
        </div>
      }
    </div>
  \`,
})
export class RadioCardsBasicComponent {
  readonly selectedPlan = signal<string | null>('graduacao');
  readonly plans = [
    {
      id: 'graduacao',
      title: 'Graduação Regular',
      summary: 'Acesso completo ao portal de matrículas, notas e biblioteca digital.',
      badge: 'Padrão',
      disabled: false,
    },
    {
      id: 'pesquisa',
      title: 'Iniciação Científica',
      summary: 'Inclui submissão de projetos, relatórios semestrais e bolsa de pesquisa.',
      badge: 'Destaque',
      disabled: false,
    },
    {
      id: 'extensao',
      title: 'Extensão Comunitária',
      summary: 'Inscrição temporariamente indisponível para o semestre letivo atual.',
      badge: 'Encerrado',
      disabled: true,
    },
  ];
}`,
      },
    },
  },
};

export const HorizontalGridCards: Story = {
  render: () => ({
    props: {
      planControl: new FormControl<string | null>('pesquisa'),
      plans: CARD_PLANS.slice(0, 2),
      cardClass:
        'cursor-pointer rounded-default border border-default bg-surface p-default transition-colors hover:border-hover focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft',
    },
    template: `
      <div
        mnvRadioGroup
        [formControl]="planControl"
        orientation="horizontal"
        aria-label="Plano selecionado via FormControl"
        class="grid grid-cols-1 sm:grid-cols-2 gap-default max-w-2xl"
      >
        @for (plan of plans; track plan.id) {
          <div mnvRadioOption [value]="plan.id" [class]="cardClass">
            <div class="flex items-center justify-between gap-default">
              <span class="font-semibold text-base text-foreground">{{ plan.title }}</span>
              <span class="rounded-default bg-surface-muted px-2 py-0.5 font-mono text-xs text-muted">
                {{ plan.badge }}
              </span>
            </div>
            <p class="mt-1 text-sm text-muted">{{ plan.summary }}</p>
          </div>
        }
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MnvRadioGroupDirective, MnvRadioOptionDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-radio-cards-horizontal',
  imports: [ReactiveFormsModule, MnvRadioGroupDirective, MnvRadioOptionDirective],
  template: \`
    <div
      mnvRadioGroup
      [formControl]="planControl"
      orientation="horizontal"
      aria-label="Plano selecionado via FormControl"
      class="grid grid-cols-1 sm:grid-cols-2 gap-default max-w-2xl"
    >
      <div
        mnvRadioOption
        value="graduacao"
        class="cursor-pointer rounded-default border border-default bg-surface p-default transition-colors hover:border-hover focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft"
      >
        <div class="font-semibold text-base text-foreground">Graduação Regular</div>
        <p class="mt-1 text-sm text-muted">
          Acesso completo ao portal de matrículas, notas e biblioteca digital.
        </p>
      </div>

      <div
        mnvRadioOption
        value="pesquisa"
        class="cursor-pointer rounded-default border border-default bg-surface p-default transition-colors hover:border-hover focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft"
      >
        <div class="font-semibold text-base text-foreground">Iniciação Científica</div>
        <p class="mt-1 text-sm text-muted">
          Inclui submissão de projetos, relatórios semestrais e bolsa de pesquisa.
        </p>
      </div>
    </div>
  \`,
})
export class RadioCardsHorizontalComponent {
  readonly planControl = new FormControl<string | null>('pesquisa');
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    value: 'graduacao',
    orientation: 'vertical',
    disabled: false,
    required: false,
    'aria-label': 'Seleção de vínculo',
  },
  parameters: {
    controls: {
      include: ['value', 'orientation', 'disabled', 'required', 'aria-label'],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvRadioGroupDirective, MnvRadioOptionDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-radio-directive-playground',
  imports: [MnvRadioGroupDirective, MnvRadioOptionDirective],
  template: \`
    <div
      mnvRadioGroup
      [(value)]="value"
      orientation="vertical"
      aria-label="Seleção de vínculo"
      class="flex flex-col gap-tight max-w-md"
    >
      <div
        mnvRadioOption
        value="graduacao"
        class="cursor-pointer rounded-default border border-default bg-surface p-default focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft"
      >
        Graduação Regular
      </div>
      <div
        mnvRadioOption
        value="pesquisa"
        class="cursor-pointer rounded-default border border-default bg-surface p-default focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft"
      >
        Iniciação Científica
      </div>
    </div>
  \`,
})
export class RadioDirectivePlaygroundComponent {
  readonly value = signal<string | null>('graduacao');
}`,
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      accessibleLabel: args['aria-label'],
      plans: CARD_PLANS,
      cardClass:
        'cursor-pointer rounded-default border border-default bg-surface p-default transition-colors hover:border-hover focus-visible:focus-ring data-[checked]:border-primary data-[checked]:bg-primary-soft data-[disabled]:cursor-not-allowed data-[disabled]:border-disabled data-[disabled]:bg-disabled data-[disabled]:text-disabled',
    },
    template: `
      <div
        mnvRadioGroup
        [value]="value"
        [orientation]="orientation"
        [disabled]="disabled"
        [required]="required"
        [aria-label]="accessibleLabel || undefined"
        [class]="orientation === 'horizontal' ? 'grid grid-cols-1 sm:grid-cols-3 gap-default max-w-2xl' : 'flex flex-col gap-tight max-w-lg'"
        (valueChange)="value = $event"
      >
        @for (plan of plans; track plan.id) {
          <div
            mnvRadioOption
            [value]="plan.id"
            [disabled]="!!plan.disabled"
            [class]="cardClass"
          >
            <div class="font-semibold text-base">{{ plan.title }}</div>
            <p class="mt-1 text-sm text-muted">{{ plan.summary }}</p>
          </div>
        }
      </div>
    `,
  }),
};
