import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvFormFieldComponent, MnvValidationMessages } from '../../lib/components/form-field';
import { MnvInputDirective } from '../../lib/components/input';

interface FormFieldStoryArgs {
  label: string;
  description: string;
  errorMessages?: MnvValidationMessages;
  minLength: number | undefined;
  maxLength: number | undefined;
  required: boolean;
  class?: string;
}

const meta: Meta<FormFieldStoryArgs> = {
  title: 'Components/Forms & Inputs/Form Field',
  component: MnvFormFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvInputDirective],
    }),
  ],
  argTypes: {
    label: {
      description: 'Rótulo exibido na linha superior e vinculado ao `id` do controle via `for`.',
      control: 'text',
    },
    description: {
      description: 'Texto auxiliar exibido acima do campo e associado via `aria-describedby`.',
      control: 'text',
    },
    errorMessages: {
      description:
        'Mapa de mensagens de validação por chave (`required`, `email`, `minlength`, validadores customizados). Aceita `string` ou `(error) => string`.',
      control: false,
    },
    minLength: {
      description: 'Define o comprimento mínimo (`minlength`) no controle projetado.',
      control: { type: 'number', min: 1, max: 300 },
    },
    maxLength: {
      description:
        'Define o limite máximo (`maxlength`) no controle projetado e habilita automaticamente o contador de caracteres na linha do título.',
      control: { type: 'number', min: 1, max: 300 },
    },
    required: {
      description:
        'Demonstração no Playground: aplica `required` no campo projetado para exibir automaticamente `*` no rótulo.',
      control: 'boolean',
    },
    class: {
      table: { disable: true },
    },
  },
};

export default meta;
type Story = StoryObj<FormFieldStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    template: `
      <div class="max-w-md">
        <mnv-form-field
          label="E-mail institucional"
          description="Use o endereço acadêmico @minerva.edu.br."
        >
          <input
            mnvInput
            id="form-field-basic-email"
            type="email"
            placeholder="nome@minerva.edu.br"
            [formControl]="emailControl"
          />
        </mnv-form-field>
      </div>
    `,
    props: {
      emailControl: new FormControl('', { nonNullable: true }),
    },
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MnvFormFieldComponent, MnvInputDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-form-field-basic-usage',
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvInputDirective],
  template: \`
    <div class="max-w-md">
      <mnv-form-field
        label="E-mail institucional"
        description="Use o endereço acadêmico @minerva.edu.br."
      >
        <input
          mnvInput
          id="form-field-basic-email"
          type="email"
          placeholder="nome@minerva.edu.br"
          [formControl]="emailControl"
        />
      </mnv-form-field>
    </div>
  \`,
})
export class FormFieldBasicUsageComponent {
  readonly emailControl = new FormControl('', { nonNullable: true });
}`,
      },
    },
  },
};

export const WithCounter: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-default max-w-md">
        <mnv-form-field
          label="Título da publicação"
          description="Máximo de 60 caracteres."
          [maxLength]="60"
        >
          <input mnvInput [formControl]="titleControl" placeholder="Digite o título..." />
        </mnv-form-field>

        <mnv-form-field
          label="Resumo do projeto de pesquisa acadêmica em sistemas distribuídos"
          description="Também habilitado via atributo maxlength diretamente no controle."
        >
          <textarea
            mnvInput
            maxlength="160"
            [formControl]="abstractControl"
            placeholder="Escreva o resumo..."
          ></textarea>
        </mnv-form-field>
      </div>
    `,
    props: {
      titleControl: new FormControl('Arquitetura de Microsserviços Acadêmicos', {
        nonNullable: true,
      }),
      abstractControl: new FormControl(
        'Estudo aplicado sobre mensageria assíncrona e consistência eventual em sistemas universitários.',
        { nonNullable: true },
      ),
    },
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MnvFormFieldComponent, MnvInputDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-form-field-counter',
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvInputDirective],
  template: \`
    <div class="flex flex-col gap-default max-w-md">
      <mnv-form-field
        label="Título da publicação"
        description="Máximo de 60 caracteres."
        [maxLength]="60"
      >
        <input mnvInput [formControl]="titleControl" placeholder="Digite o título..." />
      </mnv-form-field>

      <mnv-form-field
        label="Resumo do projeto de pesquisa acadêmica em sistemas distribuídos"
        description="Também habilitado via atributo maxlength diretamente no controle."
      >
        <textarea
          mnvInput
          maxlength="160"
          [formControl]="abstractControl"
          placeholder="Escreva o resumo..."
        ></textarea>
      </mnv-form-field>
    </div>
  \`,
})
export class FormFieldCounterComponent {
  readonly titleControl = new FormControl('Arquitetura de Microsserviços Acadêmicos', {
    nonNullable: true,
  });

  readonly abstractControl = new FormControl(
    'Estudo aplicado sobre mensageria assíncrona e consistência eventual em sistemas universitários.',
    { nonNullable: true },
  );
}`,
      },
    },
  },
};

const createValidationForm = () => {
  const form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    city: new FormControl('Rio', {
      nonNullable: true,
      validators: [Validators.minLength(5)],
    }),
  });
  form.markAllAsTouched();
  return form;
};

export const Validation: Story = {
  render: () => ({
    template: `
      <form [formGroup]="form" class="flex flex-col gap-default max-w-md">
        <mnv-form-field label="E-mail institucional">
          <input
            mnvInput
            id="form-field-validation-email"
            type="email"
            placeholder="nome@minerva.edu.br"
            formControlName="email"
            required
          />
        </mnv-form-field>

        <mnv-form-field label="Cidade de origem">
          <input
            mnvInput
            id="form-field-validation-city"
            type="text"
            placeholder="Informe a cidade"
            formControlName="city"
          />
        </mnv-form-field>
      </form>
    `,
    props: {
      form: createValidationForm(),
    },
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MnvFormFieldComponent, MnvInputDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-form-field-validation',
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvInputDirective],
  template: \`
    <form [formGroup]="form" class="flex flex-col gap-default max-w-md">
      <mnv-form-field label="E-mail institucional">
        <input
          mnvInput
          id="form-field-validation-email"
          type="email"
          placeholder="nome@minerva.edu.br"
          formControlName="email"
          required
        />
      </mnv-form-field>

      <mnv-form-field label="Cidade de origem">
        <input
          mnvInput
          id="form-field-validation-city"
          type="text"
          placeholder="Informe a cidade"
          formControlName="city"
        />
      </mnv-form-field>
    </form>
  \`,
})
export class FormFieldValidationComponent {
  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    city: new FormControl('Rio', {
      nonNullable: true,
      validators: [Validators.minLength(5)],
    }),
  });
}`,
      },
    },
  },
};

function institutionalEmailValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }
  return value.endsWith('@minerva.edu.br') ? null : { institutionalDomain: true };
}

const createCustomMessagesForm = () => {
  const form = new FormGroup({
    name: new FormControl('Al', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    email: new FormControl('docente@externo.com', {
      nonNullable: true,
      validators: [Validators.required, institutionalEmailValidator],
    }),
  });
  form.markAllAsTouched();
  return form;
};

const customErrorMessages: MnvValidationMessages = {
  required: 'Informe o seu nome completo.',
  minlength: (error: { requiredLength?: number }) =>
    `Use pelo menos ${error?.requiredLength ?? 0} caracteres.`,
  institutionalDomain: 'O e-mail precisa terminar em @minerva.edu.br.',
};

export const CustomMessages: Story = {
  render: () => ({
    template: `
      <form [formGroup]="form" class="flex flex-col gap-default max-w-md">
        <mnv-form-field label="Nome" [errorMessages]="errorMessages">
          <input mnvInput id="form-field-custom-name" type="text" formControlName="name" required />
        </mnv-form-field>

        <mnv-form-field label="E-mail institucional" [errorMessages]="errorMessages">
          <input
            mnvInput
            id="form-field-custom-email"
            type="email"
            formControlName="email"
            required
          />
        </mnv-form-field>
      </form>
    `,
    props: {
      form: createCustomMessagesForm(),
      errorMessages: customErrorMessages,
    },
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  MnvFormFieldComponent,
  MnvInputDirective,
  MnvValidationMessages,
} from '@minerva-scholar/ui';

function institutionalEmailValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }
  return value.endsWith('@minerva.edu.br') ? null : { institutionalDomain: true };
}

@Component({
  selector: 'app-form-field-custom-messages',
  imports: [ReactiveFormsModule, MnvFormFieldComponent, MnvInputDirective],
  template: \`
    <form [formGroup]="form" class="flex flex-col gap-default max-w-md">
      <mnv-form-field label="Nome" [errorMessages]="errorMessages">
        <input mnvInput id="form-field-custom-name" type="text" formControlName="name" required />
      </mnv-form-field>

      <mnv-form-field label="E-mail institucional" [errorMessages]="errorMessages">
        <input
          mnvInput
          id="form-field-custom-email"
          type="email"
          formControlName="email"
          required
        />
      </mnv-form-field>
    </form>
  \`,
})
export class FormFieldCustomMessagesComponent {
  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, institutionalEmailValidator],
    }),
  });

  readonly errorMessages: MnvValidationMessages = {
    required: 'Informe o seu nome completo.',
    minlength: (error: { requiredLength?: number }) =>
      \`Use pelo menos \${error?.requiredLength ?? 0} caracteres.\`,
    institutionalDomain: 'O e-mail precisa terminar em @minerva.edu.br.',
  };
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    label: 'Nome da disciplina',
    description: 'Será exibido na grade horária e no histórico escolar.',
    minLength: 3,
    maxLength: 80,
    required: true,
  },
  parameters: {
    controls: {
      include: ['label', 'description', 'minLength', 'maxLength', 'required'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvFormFieldComponent, MnvInputDirective } from '@minerva-scholar/ui';

@Component({
  selector: 'app-form-field-playground',
  imports: [MnvFormFieldComponent, MnvInputDirective],
  template: \`
    <div class="max-w-md">
      <mnv-form-field
        label="Nome da disciplina"
        description="Será exibido na grade horária e no histórico escolar."
        [minLength]="3"
        [maxLength]="80"
      >
        <input
          mnvInput
          id="form-field-playground"
          placeholder="Ex.: Cálculo Diferencial I"
          required
        />
      </mnv-form-field>
    </div>
  \`,
})
export class FormFieldPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-md">
        <mnv-form-field
          [label]="label || undefined"
          [description]="description || undefined"
          [minLength]="minLength || undefined"
          [maxLength]="maxLength || undefined"
        >
          <input
            mnvInput
            id="form-field-playground"
            [required]="required"
            placeholder="Ex.: Cálculo Diferencial I"
          />
        </mnv-form-field>
      </div>
    `,
  }),
};
