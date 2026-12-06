import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import { MnvCheckboxComponent, MnvCheckboxGroupComponent } from '../../lib/components/checkbox';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import { MnvInputDirective } from '../../lib/components/input';
import {
  MnvMultiSelectComponent,
  MnvMultiSelectOption,
} from '../../lib/components/multi-select';
import { MnvRadioComponent, MnvRadioGroupComponent } from '../../lib/components/radio';
import { MnvSearchInputComponent } from '../../lib/components/search-input/search-input.component';
import { MnvSelectComponent, MnvSelectOption } from '../../lib/components/select';
import { MnvSwitchComponent } from '../../lib/components/switch/switch.component';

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
] as const;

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
    MnvCheckboxGroupComponent,
    MnvRadioComponent,
    MnvRadioGroupComponent,
    MnvSwitchComponent,
    MnvButtonComponent,
  ],
  template: `
    <form
      [formGroup]="form"
      (ngSubmit)="onSubmit()"
      class="max-w-2xl rounded-default border border-default bg-surface p-section flex flex-col gap-default"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-default">
        <mnv-form-field label="Nome completo">
          <input mnvInput formControlName="name" placeholder="Ex.: Ana Clara Souza" />
        </mnv-form-field>

        <mnv-form-field label="Senha de acesso">
          <input mnvInput type="password" formControlName="password" placeholder="Mínimo 6 caracteres" />
        </mnv-form-field>
      </div>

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

        <mnv-form-field label="Notificações">
          <mnv-switch formControlName="notifications">Receber avisos por e-mail</mnv-switch>
        </mnv-form-field>
      </div>

      <div class="flex flex-col gap-tight">
        <mnv-form-field label="Atividades complementares">
          <mnv-search-input [(value)]="activityQuery" placeholder="Filtrar atividades..." />
        </mnv-form-field>

        <mnv-checkbox-group
          formControlName="activities"
          orientation="horizontal"
          aria-label="Atividades complementares"
        >
          @for (activity of filteredActivities(); track activity.value) {
            <mnv-checkbox [value]="activity.value">{{ activity.label }}</mnv-checkbox>
          } @empty {
            <span class="text-sm text-muted">Nenhuma atividade encontrada.</span>
          }
        </mnv-checkbox-group>
      </div>

      <mnv-form-field label="Observações" [maxLength]="120">
        <textarea mnvInput formControlName="notes" placeholder="Informações adicionais..."></textarea>
      </mnv-form-field>

      <mnv-form-field>
        <mnv-checkbox formControlName="terms">Aceito os termos de matrícula</mnv-checkbox>
      </mnv-form-field>

      <div class="flex items-center justify-end gap-tight pt-2 border-t border-default">
        <button mnvButton variant="secondary" type="button" (click)="onReset()">Limpar</button>
        <button mnvButton type="submit">Salvar cadastro</button>
      </div>

      @if (submittedValue(); as value) {
        <pre class="rounded-default bg-surface-muted border border-default p-3 font-mono text-xs text-foreground overflow-x-auto">{{ value | json }}</pre>
      }
    </form>
  `,
})
class FormsOverviewExampleComponent {
  readonly campusOptions = CAMPUS_OPTIONS;
  readonly subjectOptions = SUBJECT_OPTIONS;
  readonly activityQuery = signal('');
  readonly filteredActivities = computed(() => {
    const term = this.activityQuery().trim().toLowerCase();
    return term
      ? ACTIVITY_OPTIONS.filter((item) => item.label.toLowerCase().includes(term))
      : ACTIVITY_OPTIONS;
  });
  readonly submittedValue = signal<Record<string, unknown> | null>(null);

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    campus: new FormControl<string | null>(null, { validators: [Validators.required] }),
    subjects: new FormControl<readonly string[]>([], { nonNullable: true }),
    shift: new FormControl<string | null>('morning', { validators: [Validators.required] }),
    notifications: new FormControl(true, { nonNullable: true }),
    activities: new FormControl<readonly string[]>(['research'], { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
    terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
  });

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    this.submittedValue.set(this.form.getRawValue());
  }

  onReset(): void {
    this.activityQuery.set('');
    this.form.reset({
      name: '',
      password: '',
      campus: null,
      subjects: [],
      shift: 'morning',
      notifications: true,
      activities: ['research'],
      notes: '',
      terms: false,
    });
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
  MnvCheckboxGroupComponent,
  MnvFormFieldComponent,
  MnvInputDirective,
  MnvMultiSelectComponent,
  MnvRadioComponent,
  MnvRadioGroupComponent,
  MnvSearchInputComponent,
  MnvSelectComponent,
  MnvSwitchComponent,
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
    MnvCheckboxGroupComponent,
    MnvRadioComponent,
    MnvRadioGroupComponent,
    MnvSwitchComponent,
    MnvButtonComponent,
  ],
  template: \`
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="max-w-2xl flex flex-col gap-default">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-default">
        <mnv-form-field label="Nome completo">
          <input mnvInput formControlName="name" placeholder="Ex.: Ana Clara Souza" />
        </mnv-form-field>

        <mnv-form-field label="Senha de acesso">
          <input mnvInput type="password" formControlName="password" placeholder="Mínimo 6 caracteres" />
        </mnv-form-field>
      </div>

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

        <mnv-form-field label="Notificações">
          <mnv-switch formControlName="notifications">Receber avisos por e-mail</mnv-switch>
        </mnv-form-field>
      </div>

      <div class="flex flex-col gap-tight">
        <mnv-form-field label="Atividades complementares">
          <mnv-search-input [(value)]="activityQuery" placeholder="Filtrar atividades..." />
        </mnv-form-field>

        <mnv-checkbox-group
          formControlName="activities"
          orientation="horizontal"
          aria-label="Atividades complementares"
        >
          @for (activity of filteredActivities(); track activity.value) {
            <mnv-checkbox [value]="activity.value">{{ activity.label }}</mnv-checkbox>
          } @empty {
            <span class="text-sm text-muted">Nenhuma atividade encontrada.</span>
          }
        </mnv-checkbox-group>
      </div>

      <mnv-form-field label="Observações" [maxLength]="120">
        <textarea mnvInput formControlName="notes" placeholder="Informações adicionais..."></textarea>
      </mnv-form-field>

      <mnv-form-field>
        <mnv-checkbox formControlName="terms">Aceito os termos de matrícula</mnv-checkbox>
      </mnv-form-field>

      <div class="flex justify-end gap-tight">
        <button mnvButton type="submit">Salvar cadastro</button>
      </div>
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
  ];

  readonly activityQuery = signal('');
  readonly filteredActivities = computed(() => {
    const term = this.activityQuery().trim().toLowerCase();
    return term
      ? this.activityOptions.filter((item) => item.label.toLowerCase().includes(term))
      : this.activityOptions;
  });

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    campus: new FormControl<string | null>(null, { validators: [Validators.required] }),
    subjects: new FormControl<readonly string[]>([], { nonNullable: true }),
    shift: new FormControl<string | null>('morning', { validators: [Validators.required] }),
    notifications: new FormControl(true, { nonNullable: true }),
    activities: new FormControl<readonly string[]>(['research'], { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
    terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
  });

  onSubmit(): void {
    this.form.markAllAsTouched();
  }
}`,
      },
    },
  },
};
