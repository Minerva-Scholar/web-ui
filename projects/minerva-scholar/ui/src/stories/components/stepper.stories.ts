import { signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import { MnvInputDirective } from '../../lib/components/input';
import {
  MnvStepComponent,
  MnvStepperComponent,
  MnvStepperNextDirective,
  MnvStepperOrientation,
  MnvStepperPreviousDirective,
} from '../../lib/components/stepper';

interface StepperStoryArgs {
  activeIndex: number;
  linear: boolean;
  orientation: MnvStepperOrientation;
  class: string;
}

function createEnrollmentForm() {
  return new FormGroup({
    personal: new FormGroup({
      name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
    }),
    address: new FormGroup({
      street: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    }),
  });
}

function createRegistrationControl() {
  return new FormControl('', { nonNullable: true, validators: [Validators.required] });
}

const meta: Meta<StepperStoryArgs> = {
  title: 'Components/Forms & Inputs/Stepper',
  component: MnvStepperComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        MnvButtonComponent,
        MnvFormFieldComponent,
        MnvInputDirective,
        MnvStepperComponent,
        MnvStepComponent,
        MnvStepperNextDirective,
        MnvStepperPreviousDirective,
      ],
    }),
  ],
  argTypes: {
    activeIndex: {
      description:
        'Índice (base zero) do passo ativo, com suporte a two-way binding via `[(activeIndex)]`.',
      control: { type: 'number', min: 0, max: 3, step: 1 },
    },
    linear: {
      description:
        'Exige que o passo atual seja válido antes de avançar e limita os cabeçalhos clicáveis aos passos já visitados (padrão `true`).',
      control: 'boolean',
    },
    orientation: {
      description: 'Disposição dos passos: `horizontal` (padrão) ou `vertical`.',
      control: 'select',
      options: ['horizontal', 'vertical'],
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento `<mnv-stepper>`.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<StepperStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      activeIndex: signal(0),
    },
    template: `
      <mnv-stepper [(activeIndex)]="activeIndex">
        <mnv-step label="Disciplina">
          <p class="text-sm text-foreground">Escolha a disciplina que receberá a nova turma.</p>
        </mnv-step>
        <mnv-step label="Turma">
          <p class="text-sm text-foreground">Defina horário, sala e capacidade da turma.</p>
        </mnv-step>
        <mnv-step label="Confirmação">
          <p class="text-sm text-foreground">Revise as informações e publique a turma.</p>
        </mnv-step>

        <div class="flex items-center justify-between gap-tight">
          <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
          <button mnvButton mnvStepperNext>Próximo</button>
        </div>
      </mnv-stepper>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvButtonComponent,
  MnvStepComponent,
  MnvStepperComponent,
  MnvStepperNextDirective,
  MnvStepperPreviousDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-stepper-basic-usage',
  imports: [
    MnvButtonComponent,
    MnvStepperComponent,
    MnvStepComponent,
    MnvStepperNextDirective,
    MnvStepperPreviousDirective,
  ],
  template: \`
    <mnv-stepper [(activeIndex)]="activeIndex">
      <mnv-step label="Disciplina">
        <p class="text-sm text-foreground">Escolha a disciplina que receberá a nova turma.</p>
      </mnv-step>
      <mnv-step label="Turma">
        <p class="text-sm text-foreground">Defina horário, sala e capacidade da turma.</p>
      </mnv-step>
      <mnv-step label="Confirmação">
        <p class="text-sm text-foreground">Revise as informações e publique a turma.</p>
      </mnv-step>

      <div class="flex items-center justify-between gap-tight">
        <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
        <button mnvButton mnvStepperNext>Próximo</button>
      </div>
    </mnv-stepper>
  \`,
})
export class StepperBasicUsageComponent {
  readonly activeIndex = signal(0);
}`,
      },
    },
  },
};

export const LinearAndFreeNavigation: Story = {
  render: () => ({
    props: {
      form: createEnrollmentForm(),
    },
    template: `
      <div class="flex flex-col gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">linear (padrão) · stepControl</span>
          <form [formGroup]="form" class="max-w-2xl">
            <mnv-stepper>
              <mnv-step label="Dados pessoais" [stepControl]="form.controls.personal">
                <div formGroupName="personal" class="flex flex-col gap-default">
                  <mnv-form-field label="Nome completo">
                    <input mnvInput formControlName="name" placeholder="Ex.: Ana Clara Souza" />
                  </mnv-form-field>
                  <mnv-form-field label="E-mail institucional">
                    <input
                      mnvInput
                      type="email"
                      formControlName="email"
                      placeholder="nome@minerva.edu.br"
                    />
                  </mnv-form-field>
                </div>
              </mnv-step>

              <mnv-step label="Endereço" [stepControl]="form.controls.address">
                <div formGroupName="address" class="flex flex-col gap-default">
                  <mnv-form-field label="Logradouro">
                    <input mnvInput formControlName="street" placeholder="Ex.: Rua das Acácias, 120" />
                  </mnv-form-field>
                  <mnv-form-field label="Cidade">
                    <input mnvInput formControlName="city" placeholder="Ex.: Belo Horizonte" />
                  </mnv-form-field>
                </div>
              </mnv-step>

              <mnv-step label="Revisão">
                <p class="text-sm text-foreground">
                  {{ form.controls.personal.controls.name.value }} ·
                  {{ form.controls.address.controls.city.value }}
                </p>
              </mnv-step>

              <div class="flex items-center justify-between gap-tight">
                <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
                <button mnvButton mnvStepperNext>Próximo</button>
              </div>
            </mnv-stepper>
          </form>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">[linear]="false"</span>
          <mnv-stepper [linear]="false">
            <mnv-step label="Perfil">
              <p class="text-sm text-foreground">
                Atualize foto, nome social e biografia exibidos no portal.
              </p>
            </mnv-step>
            <mnv-step label="Preferências">
              <p class="text-sm text-foreground">Escolha idioma, fuso horário e página inicial.</p>
            </mnv-step>
            <mnv-step label="Notificações">
              <p class="text-sm text-foreground">Defina quais avisos acadêmicos chegam por e-mail.</p>
            </mnv-step>
            <mnv-step label="Privacidade">
              <p class="text-sm text-foreground">
                Controle quem pode visualizar seus dados de contato.
              </p>
            </mnv-step>

            <div class="flex items-center justify-between gap-tight">
              <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
              <button mnvButton mnvStepperNext>Próximo</button>
            </div>
          </mnv-stepper>
        </div>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvButtonComponent,
  MnvFormFieldComponent,
  MnvInputDirective,
  MnvStepComponent,
  MnvStepperComponent,
  MnvStepperNextDirective,
  MnvStepperPreviousDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-stepper-linear-and-free-navigation',
  imports: [
    ReactiveFormsModule,
    MnvButtonComponent,
    MnvFormFieldComponent,
    MnvInputDirective,
    MnvStepperComponent,
    MnvStepComponent,
    MnvStepperNextDirective,
    MnvStepperPreviousDirective,
  ],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">linear (padrão) · stepControl</span>
        <form [formGroup]="form" class="max-w-2xl">
          <mnv-stepper>
            <mnv-step label="Dados pessoais" [stepControl]="form.controls.personal">
              <div formGroupName="personal" class="flex flex-col gap-default">
                <mnv-form-field label="Nome completo">
                  <input mnvInput formControlName="name" placeholder="Ex.: Ana Clara Souza" />
                </mnv-form-field>
                <mnv-form-field label="E-mail institucional">
                  <input
                    mnvInput
                    type="email"
                    formControlName="email"
                    placeholder="nome@minerva.edu.br"
                  />
                </mnv-form-field>
              </div>
            </mnv-step>

            <mnv-step label="Endereço" [stepControl]="form.controls.address">
              <div formGroupName="address" class="flex flex-col gap-default">
                <mnv-form-field label="Logradouro">
                  <input mnvInput formControlName="street" placeholder="Ex.: Rua das Acácias, 120" />
                </mnv-form-field>
                <mnv-form-field label="Cidade">
                  <input mnvInput formControlName="city" placeholder="Ex.: Belo Horizonte" />
                </mnv-form-field>
              </div>
            </mnv-step>

            <mnv-step label="Revisão">
              <p class="text-sm text-foreground">
                {{ form.controls.personal.controls.name.value }} ·
                {{ form.controls.address.controls.city.value }}
              </p>
            </mnv-step>

            <div class="flex items-center justify-between gap-tight">
              <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
              <button mnvButton mnvStepperNext>Próximo</button>
            </div>
          </mnv-stepper>
        </form>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">[linear]="false"</span>
        <mnv-stepper [linear]="false">
          <mnv-step label="Perfil">
            <p class="text-sm text-foreground">
              Atualize foto, nome social e biografia exibidos no portal.
            </p>
          </mnv-step>
          <mnv-step label="Preferências">
            <p class="text-sm text-foreground">Escolha idioma, fuso horário e página inicial.</p>
          </mnv-step>
          <mnv-step label="Notificações">
            <p class="text-sm text-foreground">Defina quais avisos acadêmicos chegam por e-mail.</p>
          </mnv-step>
          <mnv-step label="Privacidade">
            <p class="text-sm text-foreground">
              Controle quem pode visualizar seus dados de contato.
            </p>
          </mnv-step>

          <div class="flex items-center justify-between gap-tight">
            <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
            <button mnvButton mnvStepperNext>Próximo</button>
          </div>
        </mnv-stepper>
      </div>
    </div>
  \`,
})
export class StepperLinearAndFreeNavigationComponent {
  readonly form = new FormGroup({
    personal: new FormGroup({
      name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
    }),
    address: new FormGroup({
      street: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    }),
  });
}`,
      },
    },
  },
};

export const Orientations: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">horizontal (padrão)</span>
          <mnv-stepper>
            <mnv-step label="Plano de ensino">
              <p class="text-sm text-foreground">Envie o plano de ensino atualizado da disciplina.</p>
            </mnv-step>
            <mnv-step label="Bibliografia">
              <p class="text-sm text-foreground">Liste as referências básicas e complementares.</p>
            </mnv-step>
            <mnv-step label="Aprovação da coordenação">
              <p class="text-sm text-foreground">
                Encaminhe o plano para a análise da coordenação do curso.
              </p>
            </mnv-step>

            <div class="flex items-center justify-between gap-tight">
              <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
              <button mnvButton mnvStepperNext>Próximo</button>
            </div>
          </mnv-stepper>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">vertical</span>
          <mnv-stepper orientation="vertical" class="max-w-xl">
            <mnv-step label="Plano de ensino">
              <div class="flex flex-col gap-default">
                <p class="text-sm text-foreground">
                  Envie o plano de ensino atualizado da disciplina.
                </p>
                <div class="flex gap-tight">
                  <button mnvButton size="sm" mnvStepperNext>Próximo</button>
                </div>
              </div>
            </mnv-step>
            <mnv-step label="Bibliografia">
              <div class="flex flex-col gap-default">
                <p class="text-sm text-foreground">Liste as referências básicas e complementares.</p>
                <div class="flex gap-tight">
                  <button mnvButton size="sm" variant="secondary" mnvStepperPrevious>Voltar</button>
                  <button mnvButton size="sm" mnvStepperNext>Próximo</button>
                </div>
              </div>
            </mnv-step>
            <mnv-step label="Aprovação da coordenação">
              <div class="flex flex-col gap-default">
                <p class="text-sm text-foreground">
                  Encaminhe o plano para a análise da coordenação do curso.
                </p>
                <div class="flex gap-tight">
                  <button mnvButton size="sm" variant="secondary" mnvStepperPrevious>Voltar</button>
                </div>
              </div>
            </mnv-step>
          </mnv-stepper>
        </div>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvButtonComponent,
  MnvStepComponent,
  MnvStepperComponent,
  MnvStepperNextDirective,
  MnvStepperPreviousDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-stepper-orientations',
  imports: [
    MnvButtonComponent,
    MnvStepperComponent,
    MnvStepComponent,
    MnvStepperNextDirective,
    MnvStepperPreviousDirective,
  ],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">horizontal (padrão)</span>
        <mnv-stepper>
          <mnv-step label="Plano de ensino">
            <p class="text-sm text-foreground">Envie o plano de ensino atualizado da disciplina.</p>
          </mnv-step>
          <mnv-step label="Bibliografia">
            <p class="text-sm text-foreground">Liste as referências básicas e complementares.</p>
          </mnv-step>
          <mnv-step label="Aprovação da coordenação">
            <p class="text-sm text-foreground">
              Encaminhe o plano para a análise da coordenação do curso.
            </p>
          </mnv-step>

          <div class="flex items-center justify-between gap-tight">
            <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
            <button mnvButton mnvStepperNext>Próximo</button>
          </div>
        </mnv-stepper>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">vertical</span>
        <mnv-stepper orientation="vertical" class="max-w-xl">
          <mnv-step label="Plano de ensino">
            <div class="flex flex-col gap-default">
              <p class="text-sm text-foreground">
                Envie o plano de ensino atualizado da disciplina.
              </p>
              <div class="flex gap-tight">
                <button mnvButton size="sm" mnvStepperNext>Próximo</button>
              </div>
            </div>
          </mnv-step>
          <mnv-step label="Bibliografia">
            <div class="flex flex-col gap-default">
              <p class="text-sm text-foreground">Liste as referências básicas e complementares.</p>
              <div class="flex gap-tight">
                <button mnvButton size="sm" variant="secondary" mnvStepperPrevious>Voltar</button>
                <button mnvButton size="sm" mnvStepperNext>Próximo</button>
              </div>
            </div>
          </mnv-step>
          <mnv-step label="Aprovação da coordenação">
            <div class="flex flex-col gap-default">
              <p class="text-sm text-foreground">
                Encaminhe o plano para a análise da coordenação do curso.
              </p>
              <div class="flex gap-tight">
                <button mnvButton size="sm" variant="secondary" mnvStepperPrevious>Voltar</button>
              </div>
            </div>
          </mnv-step>
        </mnv-stepper>
      </div>
    </div>
  \`,
})
export class StepperOrientationsComponent {}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    activeIndex: 0,
    linear: true,
    orientation: 'horizontal',
    class: '',
  },
  parameters: {
    controls: {
      include: ['activeIndex', 'linear', 'orientation', 'class'],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvButtonComponent,
  MnvFormFieldComponent,
  MnvInputDirective,
  MnvStepComponent,
  MnvStepperComponent,
  MnvStepperNextDirective,
  MnvStepperPreviousDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-stepper-playground',
  imports: [
    ReactiveFormsModule,
    MnvButtonComponent,
    MnvFormFieldComponent,
    MnvInputDirective,
    MnvStepperComponent,
    MnvStepComponent,
    MnvStepperNextDirective,
    MnvStepperPreviousDirective,
  ],
  template: \`
    <mnv-stepper [(activeIndex)]="activeIndex" orientation="horizontal">
      <mnv-step label="Identificação" [stepControl]="registrationControl">
        <mnv-form-field label="Matrícula">
          <input mnvInput [formControl]="registrationControl" placeholder="Ex.: 2026001234" />
        </mnv-form-field>
      </mnv-step>
      <mnv-step label="Disciplinas">
        <p class="text-sm text-foreground">Selecione as disciplinas do próximo período.</p>
      </mnv-step>
      <mnv-step label="Pagamento">
        <p class="text-sm text-foreground">Confira o boleto da primeira mensalidade.</p>
      </mnv-step>
      <mnv-step label="Confirmação">
        <p class="text-sm text-foreground">Revise e confirme a rematrícula.</p>
      </mnv-step>

      <div class="flex items-center justify-between gap-tight">
        <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
        <button mnvButton mnvStepperNext>Próximo</button>
      </div>
    </mnv-stepper>
  \`,
})
export class StepperPlaygroundComponent {
  readonly activeIndex = signal(0);

  readonly registrationControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
}`,
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      registrationControl: createRegistrationControl(),
    },
    template: `
      <mnv-stepper
        [(activeIndex)]="activeIndex"
        [linear]="linear"
        [orientation]="orientation"
        [class]="class"
      >
        <mnv-step label="Identificação" [stepControl]="registrationControl">
          <mnv-form-field label="Matrícula">
            <input mnvInput [formControl]="registrationControl" placeholder="Ex.: 2026001234" />
          </mnv-form-field>
        </mnv-step>
        <mnv-step label="Disciplinas">
          <p class="text-sm text-foreground">Selecione as disciplinas do próximo período.</p>
        </mnv-step>
        <mnv-step label="Pagamento">
          <p class="text-sm text-foreground">Confira o boleto da primeira mensalidade.</p>
        </mnv-step>
        <mnv-step label="Confirmação">
          <p class="text-sm text-foreground">Revise e confirme a rematrícula.</p>
        </mnv-step>

        <div class="flex items-center justify-between gap-tight">
          <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
          <button mnvButton mnvStepperNext>Próximo</button>
        </div>
      </mnv-stepper>
    `,
  }),
};
