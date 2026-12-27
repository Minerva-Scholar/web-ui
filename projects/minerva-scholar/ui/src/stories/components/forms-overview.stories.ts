import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import {
  MnvCheckboxComponent,
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
} from '../../lib/components/checkbox';
import { MnvChipComponent } from '../../lib/components/chip/chip.component';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import { MnvInputDirective } from '../../lib/components/input';
import { MnvMultiSelectComponent, MnvMultiSelectOption } from '../../lib/components/multi-select';
import { MnvRadioComponent, MnvRadioGroupComponent } from '../../lib/components/radio';
import { MnvSearchInputComponent } from '../../lib/components/search-input/search-input.component';
import {
  MnvSegmentedControlComponent,
  MnvSegmentedItemComponent,
} from '../../lib/components/segmented-control';
import { MnvSelectComponent, MnvSelectOption } from '../../lib/components/select';
import {
  MnvRangeSliderComponent,
  MnvRangeSliderValue,
  MnvSliderComponent,
  MnvSliderDisplayFn,
} from '../../lib/components/slider';
import {
  MnvStepComponent,
  MnvStepperComponent,
  MnvStepperNextDirective,
  MnvStepperPreviousDirective,
} from '../../lib/components/stepper';
import { MnvSwitchComponent } from '../../lib/components/switch/switch.component';
import { normalizeForSearch } from '../../lib/utils/text-search';

const CAMPUS_OPTIONS: readonly MnvSelectOption<string>[] = [
  { value: 'central', label: 'Campus Central' },
  { value: 'norte', label: 'Campus Norte' },
  { value: 'sul', label: 'Campus Sul' },
];

const SUBJECT_OPTIONS: readonly MnvMultiSelectOption<string>[] = [
  { value: 'mat101', label: 'Cálculo I' },
  { value: 'fis101', label: 'Física I' },
  { value: 'esw201', label: 'Engenharia de Software' },
  { value: 'alg102', label: 'Algoritmos e Estruturas' },
];

const ACTIVITY_OPTIONS = [
  { value: 'research', label: 'Iniciação científica' },
  { value: 'mentoring', label: 'Monitoria' },
  { value: 'extension', label: 'Extensão universitária' },
  { value: 'junior', label: 'Empresa júnior' },
  { value: 'athletics', label: 'Associação atlética' },
  { value: 'academic-center', label: 'Centro acadêmico' },
  { value: 'debate', label: 'Clube de debate' },
  { value: 'robotics', label: 'Equipe de robótica' },
  { value: 'hackathon', label: 'Maratona de programação' },
  { value: 'volunteering', label: 'Voluntariado' },
  { value: 'languages', label: 'Grupo de idiomas' },
  { value: 'choir', label: 'Coral universitário' },
  { value: 'theater', label: 'Grupo de teatro' },
  { value: 'journal', label: 'Jornal estudantil' },
  { value: 'entrepreneurship', label: 'Núcleo de empreendedorismo' },
  { value: 'study-group', label: 'Grupo de estudos' },
  { value: 'olympiad', label: 'Olimpíadas de conhecimento' },
  { value: 'sustainability', label: 'Comissão de sustentabilidade' },
  { value: 'events', label: 'Organização de eventos' },
  { value: 'freshman-tutoring', label: 'Tutoria de calouros' },
  { value: 'internship', label: 'Estágio não obrigatório' },
  { value: 'exchange', label: 'Intercâmbio acadêmico' },
] as const;

const LAST_STEP_INDEX = 2;

const formatHours: MnvSliderDisplayFn = (value) => `${value}h`;

function createEnrollmentForm() {
  return new FormGroup({
    personal: new FormGroup({
      name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(6)],
      }),
    }),
    enrollment: new FormGroup({
      campus: new FormControl<string | null>(null, { validators: [Validators.required] }),
      subjects: new FormControl<readonly string[]>([], { nonNullable: true }),
      shift: new FormControl('morning', { nonNullable: true, validators: [Validators.required] }),
      modality: new FormControl('onsite', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      workload: new FormControl(20, { nonNullable: true }),
      availability: new FormControl<MnvRangeSliderValue>([8, 18], { nonNullable: true }),
    }),
    preferences: new FormGroup({
      notifications: new FormControl(true, { nonNullable: true }),
      activities: new FormControl<readonly string[]>(['research'], { nonNullable: true }),
      notes: new FormControl('', { nonNullable: true }),
      terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    }),
  });
}

@Component({
  selector: 'mnv-forms-overview-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvInputDirective,
    MnvSearchInputComponent,
    MnvSelectComponent,
    MnvMultiSelectComponent,
    MnvCheckboxComponent,
    MnvCheckboxGroupDirective,
    MnvCheckboxOptionDirective,
    MnvChipComponent,
    MnvRadioComponent,
    MnvRadioGroupComponent,
    MnvSwitchComponent,
    MnvSegmentedControlComponent,
    MnvSegmentedItemComponent,
    MnvSliderComponent,
    MnvRangeSliderComponent,
    MnvStepperComponent,
    MnvStepComponent,
    MnvStepperNextDirective,
    MnvStepperPreviousDirective,
    MnvButtonComponent,
  ],
  template: `
    <form
      [formGroup]="form"
      (ngSubmit)="onSubmit()"
      class="max-w-2xl rounded-default border border-default bg-surface p-section flex flex-col gap-default"
    >
      <mnv-stepper [(activeIndex)]="activeStep">
        <mnv-step label="Dados pessoais" [stepControl]="form.controls.personal">
          <div formGroupName="personal" class="grid grid-cols-1 md:grid-cols-2 gap-default">
            <mnv-form-field label="Nome completo">
              <input mnvInput formControlName="name" placeholder="Ex.: Ana Clara Souza" />
            </mnv-form-field>

            <mnv-form-field label="Senha de acesso">
              <input
                mnvInput
                type="password"
                formControlName="password"
                placeholder="Mínimo 6 caracteres"
              />
            </mnv-form-field>
          </div>
        </mnv-step>

        <mnv-step label="Matrícula" [stepControl]="form.controls.enrollment">
          <div formGroupName="enrollment" class="flex flex-col gap-default">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-default">
              <mnv-form-field label="Campus">
                <mnv-select formControlName="campus" [options]="campusOptions" clearable />
              </mnv-form-field>

              <mnv-form-field label="Disciplinas">
                <mnv-multi-select
                  formControlName="subjects"
                  [options]="subjectOptions"
                  searchable
                />
              </mnv-form-field>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-default">
              <mnv-form-field label="Turno">
                <mnv-radio-group formControlName="shift" orientation="horizontal">
                  <mnv-radio value="morning">Manhã</mnv-radio>
                  <mnv-radio value="evening">Noite</mnv-radio>
                </mnv-radio-group>
              </mnv-form-field>

              <mnv-form-field label="Modalidade">
                <mnv-segmented-control formControlName="modality" aria-label="Modalidade">
                  <mnv-segmented-item value="onsite">Presencial</mnv-segmented-item>
                  <mnv-segmented-item value="hybrid">Híbrida</mnv-segmented-item>
                  <mnv-segmented-item value="online">Online</mnv-segmented-item>
                </mnv-segmented-control>
              </mnv-form-field>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-default">
              <mnv-form-field label="Carga horária semanal">
                <mnv-slider
                  formControlName="workload"
                  [max]="40"
                  [step]="4"
                  [displayWith]="formatHours"
                  aria-label="Carga horária semanal"
                  showValue
                />
              </mnv-form-field>

              <mnv-form-field label="Horário disponível">
                <mnv-range-slider
                  formControlName="availability"
                  [min]="7"
                  [max]="22"
                  [displayWith]="formatHours"
                  aria-label="Horário disponível"
                  showValue
                />
              </mnv-form-field>
            </div>
          </div>
        </mnv-step>

        <mnv-step label="Preferências" [stepControl]="form.controls.preferences">
          <div formGroupName="preferences" class="flex flex-col gap-default">
            <mnv-form-field label="Notificações">
              <mnv-switch formControlName="notifications">Receber avisos por e-mail</mnv-switch>
            </mnv-form-field>

            <div class="flex flex-col gap-tight">
              <mnv-form-field label="Atividades complementares">
                <mnv-search-input [(value)]="activityQuery" placeholder="Filtrar atividades..." />
              </mnv-form-field>

              <div
                mnvCheckboxGroup
                formControlName="activities"
                aria-label="Atividades complementares"
                class="flex max-h-40 flex-wrap content-start gap-tight overflow-y-auto scrollbar-subtle rounded-default border border-default p-3"
              >
                @for (activity of filteredActivities(); track activity.value) {
                  <mnv-chip mnvCheckboxOption [value]="activity.value">{{
                    activity.label
                  }}</mnv-chip>
                } @empty {
                  <span class="text-sm text-muted">Nenhuma atividade encontrada.</span>
                }
              </div>
            </div>

            <mnv-form-field label="Observações" [maxLength]="120">
              <textarea
                mnvInput
                formControlName="notes"
                placeholder="Informações adicionais..."
              ></textarea>
            </mnv-form-field>

            <mnv-form-field>
              <mnv-checkbox formControlName="terms">Aceito os termos de matrícula</mnv-checkbox>
            </mnv-form-field>
          </div>
        </mnv-step>

        <div class="flex items-center justify-between gap-tight pt-2 border-t border-default">
          <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>

          <div class="flex items-center gap-tight">
            <button mnvButton variant="ghost" (click)="onReset()">Limpar</button>
            @if (isLastStep()) {
              <button mnvButton type="submit">Salvar cadastro</button>
            } @else {
              <button mnvButton mnvStepperNext>Próximo</button>
            }
          </div>
        </div>
      </mnv-stepper>

      @if (submittedValue(); as value) {
        <pre
          class="rounded-default bg-surface-muted border border-default p-3 font-mono text-xs text-foreground overflow-x-auto"
          >{{ value | json }}</pre>
      }
    </form>
  `,
})
class FormsOverviewExampleComponent {
  readonly campusOptions = CAMPUS_OPTIONS;
  readonly subjectOptions = SUBJECT_OPTIONS;
  readonly formatHours = formatHours;
  readonly activeStep = signal(0);
  readonly isLastStep = computed(() => this.activeStep() === LAST_STEP_INDEX);
  readonly activityQuery = signal('');
  readonly filteredActivities = computed(() => {
    const term = normalizeForSearch(this.activityQuery());
    return ACTIVITY_OPTIONS.filter((item) => normalizeForSearch(item.label).includes(term));
  });
  readonly submittedValue = signal<Record<string, unknown> | null>(null);

  readonly form = createEnrollmentForm();

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    this.submittedValue.set(this.form.getRawValue());
  }

  onReset(): void {
    this.activityQuery.set('');
    this.form.reset();
    this.activeStep.set(0);
    this.submittedValue.set(null);
  }
}

const meta: Meta<FormsOverviewExampleComponent> = {
  title: 'Components/Forms & Inputs/Overview',
  component: FormsOverviewExampleComponent,
};

export default meta;
type Story = StoryObj<FormsOverviewExampleComponent>;

export const Overview: Story = {
  name: 'Overview',
  parameters: {
    docs: {
      source: {
        code: `import { Component, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvButtonComponent,
  MnvCheckboxComponent,
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
  MnvChipComponent,
  MnvFormFieldComponent,
  MnvInputDirective,
  MnvMultiSelectComponent,
  MnvRadioComponent,
  MnvRadioGroupComponent,
  MnvRangeSliderComponent,
  MnvRangeSliderValue,
  MnvSearchInputComponent,
  MnvSegmentedControlComponent,
  MnvSegmentedItemComponent,
  MnvSelectComponent,
  MnvSliderComponent,
  MnvSliderDisplayFn,
  MnvStepComponent,
  MnvStepperComponent,
  MnvStepperNextDirective,
  MnvStepperPreviousDirective,
  MnvSwitchComponent,
  normalizeForSearch,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-enrollment-form',
  imports: [
    ReactiveFormsModule,
    MnvFormFieldComponent,
    MnvInputDirective,
    MnvSearchInputComponent,
    MnvSelectComponent,
    MnvMultiSelectComponent,
    MnvCheckboxComponent,
    MnvCheckboxGroupDirective,
    MnvCheckboxOptionDirective,
    MnvChipComponent,
    MnvRadioComponent,
    MnvRadioGroupComponent,
    MnvSwitchComponent,
    MnvSegmentedControlComponent,
    MnvSegmentedItemComponent,
    MnvSliderComponent,
    MnvRangeSliderComponent,
    MnvStepperComponent,
    MnvStepComponent,
    MnvStepperNextDirective,
    MnvStepperPreviousDirective,
    MnvButtonComponent,
  ],
  template: \`
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="max-w-2xl">
      <mnv-stepper [(activeIndex)]="activeStep">
        <mnv-step label="Dados pessoais" [stepControl]="form.controls.personal">
          <div formGroupName="personal" class="grid grid-cols-1 md:grid-cols-2 gap-default">
            <mnv-form-field label="Nome completo">
              <input mnvInput formControlName="name" placeholder="Ex.: Ana Clara Souza" />
            </mnv-form-field>

            <mnv-form-field label="Senha de acesso">
              <input mnvInput type="password" formControlName="password" placeholder="Mínimo 6 caracteres" />
            </mnv-form-field>
          </div>
        </mnv-step>

        <mnv-step label="Matrícula" [stepControl]="form.controls.enrollment">
          <div formGroupName="enrollment" class="flex flex-col gap-default">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-default">
              <mnv-form-field label="Campus">
                <mnv-select formControlName="campus" [options]="campusOptions" clearable />
              </mnv-form-field>

              <mnv-form-field label="Disciplinas">
                <mnv-multi-select formControlName="subjects" [options]="subjectOptions" searchable />
              </mnv-form-field>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-default">
              <mnv-form-field label="Turno">
                <mnv-radio-group formControlName="shift" orientation="horizontal">
                  <mnv-radio value="morning">Manhã</mnv-radio>
                  <mnv-radio value="evening">Noite</mnv-radio>
                </mnv-radio-group>
              </mnv-form-field>

              <mnv-form-field label="Modalidade">
                <mnv-segmented-control formControlName="modality" aria-label="Modalidade">
                  <mnv-segmented-item value="onsite">Presencial</mnv-segmented-item>
                  <mnv-segmented-item value="hybrid">Híbrida</mnv-segmented-item>
                  <mnv-segmented-item value="online">Online</mnv-segmented-item>
                </mnv-segmented-control>
              </mnv-form-field>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-default">
              <mnv-form-field label="Carga horária semanal">
                <mnv-slider
                  formControlName="workload"
                  [max]="40"
                  [step]="4"
                  [displayWith]="formatHours"
                  aria-label="Carga horária semanal"
                  showValue
                />
              </mnv-form-field>

              <mnv-form-field label="Horário disponível">
                <mnv-range-slider
                  formControlName="availability"
                  [min]="7"
                  [max]="22"
                  [displayWith]="formatHours"
                  aria-label="Horário disponível"
                  showValue
                />
              </mnv-form-field>
            </div>
          </div>
        </mnv-step>

        <mnv-step label="Preferências" [stepControl]="form.controls.preferences">
          <div formGroupName="preferences" class="flex flex-col gap-default">
            <mnv-form-field label="Notificações">
              <mnv-switch formControlName="notifications">Receber avisos por e-mail</mnv-switch>
            </mnv-form-field>

            <div class="flex flex-col gap-tight">
              <mnv-form-field label="Atividades complementares">
                <mnv-search-input [(value)]="activityQuery" placeholder="Filtrar atividades..." />
              </mnv-form-field>

              <div
                mnvCheckboxGroup
                formControlName="activities"
                aria-label="Atividades complementares"
                class="flex max-h-40 flex-wrap content-start gap-tight overflow-y-auto scrollbar-subtle rounded-default border border-default p-3"
              >
                @for (activity of filteredActivities(); track activity.value) {
                  <mnv-chip mnvCheckboxOption [value]="activity.value">{{ activity.label }}</mnv-chip>
                } @empty {
                  <span class="text-sm text-muted">Nenhuma atividade encontrada.</span>
                }
              </div>
            </div>

            <mnv-form-field label="Observações" [maxLength]="120">
              <textarea mnvInput formControlName="notes" placeholder="Informações adicionais..."></textarea>
            </mnv-form-field>

            <mnv-form-field>
              <mnv-checkbox formControlName="terms">Aceito os termos de matrícula</mnv-checkbox>
            </mnv-form-field>
          </div>
        </mnv-step>

        <div class="flex items-center justify-between gap-tight">
          <button mnvButton variant="secondary" mnvStepperPrevious>Voltar</button>
          @if (isLastStep()) {
            <button mnvButton type="submit">Salvar cadastro</button>
          } @else {
            <button mnvButton mnvStepperNext>Próximo</button>
          }
        </div>
      </mnv-stepper>
    </form>
  \`,
})
export class EnrollmentFormComponent {
  readonly campusOptions = [
    { value: 'central', label: 'Campus Central' },
    { value: 'norte', label: 'Campus Norte' },
    { value: 'sul', label: 'Campus Sul' },
  ];

  readonly subjectOptions = [
    { value: 'mat101', label: 'Cálculo I' },
    { value: 'fis101', label: 'Física I' },
    { value: 'esw201', label: 'Engenharia de Software' },
    { value: 'alg102', label: 'Algoritmos e Estruturas' },
  ];

  readonly activityOptions = [
    { value: 'research', label: 'Iniciação científica' },
    { value: 'mentoring', label: 'Monitoria' },
    { value: 'extension', label: 'Extensão universitária' },
    { value: 'junior', label: 'Empresa júnior' },
    { value: 'athletics', label: 'Associação atlética' },
    { value: 'academic-center', label: 'Centro acadêmico' },
    { value: 'debate', label: 'Clube de debate' },
    { value: 'robotics', label: 'Equipe de robótica' },
    { value: 'hackathon', label: 'Maratona de programação' },
    { value: 'volunteering', label: 'Voluntariado' },
    { value: 'languages', label: 'Grupo de idiomas' },
    { value: 'choir', label: 'Coral universitário' },
    { value: 'theater', label: 'Grupo de teatro' },
    { value: 'journal', label: 'Jornal estudantil' },
    { value: 'entrepreneurship', label: 'Núcleo de empreendedorismo' },
    { value: 'study-group', label: 'Grupo de estudos' },
    { value: 'olympiad', label: 'Olimpíadas de conhecimento' },
    { value: 'sustainability', label: 'Comissão de sustentabilidade' },
    { value: 'events', label: 'Organização de eventos' },
    { value: 'freshman-tutoring', label: 'Tutoria de calouros' },
    { value: 'internship', label: 'Estágio não obrigatório' },
    { value: 'exchange', label: 'Intercâmbio acadêmico' },
  ];

  readonly formatHours: MnvSliderDisplayFn = (value) => \`\${value}h\`;

  readonly activeStep = signal(0);
  readonly isLastStep = computed(() => this.activeStep() === 2);

  readonly activityQuery = signal('');
  readonly filteredActivities = computed(() => {
    const term = normalizeForSearch(this.activityQuery());
    return this.activityOptions.filter((item) => normalizeForSearch(item.label).includes(term));
  });

  readonly form = new FormGroup({
    personal: new FormGroup({
      name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(6)],
      }),
    }),
    enrollment: new FormGroup({
      campus: new FormControl<string | null>(null, { validators: [Validators.required] }),
      subjects: new FormControl<readonly string[]>([], { nonNullable: true }),
      shift: new FormControl('morning', { nonNullable: true, validators: [Validators.required] }),
      modality: new FormControl('onsite', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      workload: new FormControl(20, { nonNullable: true }),
      availability: new FormControl<MnvRangeSliderValue>([8, 18], { nonNullable: true }),
    }),
    preferences: new FormGroup({
      notifications: new FormControl(true, { nonNullable: true }),
      activities: new FormControl<readonly string[]>(['research'], { nonNullable: true }),
      notes: new FormControl('', { nonNullable: true }),
      terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    }),
  });

  onSubmit(): void {
    this.form.markAllAsTouched();
  }
}`,
      },
    },
  },
};
