import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import { MnvDrawerService } from '../../lib/components/drawer';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import { MnvInputDirective } from '../../lib/components/input';
import { MnvPageComponent } from '../../lib/components/page';
import {
  MnvBodyDirective,
  MnvFooterDirective,
  MnvHeaderComponent,
} from '../../lib/components/section';

@Component({
  selector: 'mnv-section-subject-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MnvBodyDirective,
    MnvButtonComponent,
    MnvFooterDirective,
    MnvFormFieldComponent,
    MnvHeaderComponent,
    MnvInputDirective,
  ],
  template: `
    <header
      mnvHeader
      title="Editar disciplina"
      description="Nome da disciplina no catálogo."
    ></header>

    <form [formGroup]="form" (ngSubmit)="save.emit(form.getRawValue().name)">
      <div mnvBody>
        <mnv-form-field label="Nome">
          <input mnvInput type="text" formControlName="name" />
        </mnv-form-field>
      </div>

      <footer mnvFooter>
        <button mnvButton type="button" variant="secondary" size="sm" (click)="cancel.emit()">
          Cancelar
        </button>
        <button mnvButton type="submit" size="sm" [disabled]="!canSubmit()">Salvar</button>
      </footer>
    </form>
  `,
})
class SubjectFormComponent {
  readonly save = output<string>();
  readonly cancel = output<void>();

  protected readonly form = new FormGroup({
    name: new FormControl('Cálculo I', { nonNullable: true, validators: Validators.required }),
  });
  private readonly status = toSignal(this.form.statusChanges, { initialValue: this.form.status });
  protected readonly canSubmit = computed(() => this.status() === 'VALID');
}

@Component({
  selector: 'mnv-section-basic-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MnvButtonComponent, MnvPageComponent, SubjectFormComponent],
  template: `
    <mnv-page size="narrow">
      <mnv-section-subject-form
        (save)="result.set('Salvo: ' + $event)"
        (cancel)="result.set('Cancelado')"
      />
    </mnv-page>

    <div class="flex items-center gap-default border-t border-default p-default">
      <button mnvButton variant="secondary" (click)="openDrawer()">
        Abrir o mesmo formulário em um Drawer
      </button>
      <span class="text-sm text-muted">{{ result() }}</span>
    </div>

    <ng-template #editor let-drawer>
      <mnv-section-subject-form
        (save)="result.set('Salvo: ' + $event); drawer.close()"
        (cancel)="drawer.close()"
      />
    </ng-template>
  `,
})
class SectionBasicPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  private readonly editor = viewChild.required<TemplateRef<unknown>>('editor');

  protected readonly result = signal('');

  openDrawer(): void {
    this.drawerService.open(this.editor());
  }
}

@Component({
  selector: 'mnv-section-playground-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MnvBodyDirective, MnvButtonComponent, MnvFooterDirective, MnvHeaderComponent],
  template: `
    <button mnvButton (click)="openDrawer()">Abrir em um Drawer</button>

    <ng-template #content let-drawer>
      <header
        mnvHeader
        [title]="title()"
        [description]="description()"
        [showClose]="showClose()"
        [closeLabel]="closeLabel()"
      ></header>
      <div mnvBody>Conteúdo com rolagem própria.</div>
      <footer mnvFooter>
        <button mnvButton variant="secondary" size="sm" (click)="drawer.close()">Fechar</button>
      </footer>
    </ng-template>
  `,
})
class SectionPlaygroundPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  private readonly content = viewChild.required<TemplateRef<unknown>>('content');

  readonly title = input('');
  readonly description = input('');
  readonly showClose = input(true);
  readonly closeLabel = input('');

  openDrawer(): void {
    this.drawerService.open(this.content());
  }
}

interface SectionStoryArgs {
  title: string;
  description: string;
  showClose: boolean;
  closeLabel: string;
}

const meta: Meta<SectionStoryArgs> = {
  title: 'Components/Page building/Header, Body & Footer',
  decorators: [
    moduleMetadata({
      imports: [SectionBasicPreviewComponent, SectionPlaygroundPreviewComponent],
    }),
  ],
  argTypes: {
    title: {
      description:
        'Título do cabeçalho. No **Drawer** e no **Dialog**, também é o nome acessível do painel.',
      control: 'text',
    },
    description: {
      description: 'Texto curto exibido abaixo do título.',
      control: 'text',
    },
    showClose: {
      description: 'Exibe o botão de fechar dentro de um **Drawer** ou **Dialog**.',
      control: 'boolean',
    },
    closeLabel: {
      description:
        'Rótulo acessível do botão de fechar. Sem ele, usa "Fechar painel" no **Drawer** e "Fechar diálogo" no **Dialog**.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<SectionStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      source: {
        code: `import { Component, computed, inject, output, TemplateRef, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MnvBodyDirective,
  MnvButtonComponent,
  MnvDrawerService,
  MnvFooterDirective,
  MnvFormFieldComponent,
  MnvHeaderComponent,
  MnvInputDirective,
  MnvPageComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-subject-form',
  imports: [
    ReactiveFormsModule,
    MnvBodyDirective,
    MnvButtonComponent,
    MnvFooterDirective,
    MnvFormFieldComponent,
    MnvHeaderComponent,
    MnvInputDirective,
  ],
  template: \`
    <header mnvHeader title="Editar disciplina" description="Nome da disciplina no catálogo."></header>

    <form [formGroup]="form" (ngSubmit)="save.emit(form.getRawValue().name)">
      <div mnvBody>
        <mnv-form-field label="Nome">
          <input mnvInput type="text" formControlName="name" />
        </mnv-form-field>
      </div>

      <footer mnvFooter>
        <button mnvButton type="button" variant="secondary" size="sm" (click)="cancel.emit()">
          Cancelar
        </button>
        <button mnvButton type="submit" size="sm" [disabled]="!canSubmit()">Salvar</button>
      </footer>
    </form>
  \`,
})
export class SubjectFormComponent {
  readonly save = output<string>();
  readonly cancel = output<void>();

  protected readonly form = new FormGroup({
    name: new FormControl('Cálculo I', { nonNullable: true, validators: Validators.required }),
  });
  private readonly status = toSignal(this.form.statusChanges, { initialValue: this.form.status });
  protected readonly canSubmit = computed(() => this.status() === 'VALID');
}

@Component({
  selector: 'app-subject-page',
  imports: [MnvButtonComponent, MnvPageComponent, SubjectFormComponent],
  template: \`
    <mnv-page size="narrow">
      <app-subject-form (save)="rename($event)" (cancel)="goBack()" />
    </mnv-page>

    <button mnvButton variant="secondary" (click)="openDrawer()">
      Abrir o mesmo formulário em um Drawer
    </button>

    <ng-template #editor let-drawer>
      <app-subject-form (save)="rename($event); drawer.close()" (cancel)="drawer.close()" />
    </ng-template>
  \`,
})
export class SubjectPageComponent {
  private readonly drawerService = inject(MnvDrawerService);
  private readonly editor = viewChild.required<TemplateRef<unknown>>('editor');

  openDrawer(): void {
    this.drawerService.open(this.editor());
  }

  rename(name: string): void {
    // Salvar o novo nome
  }

  goBack(): void {
    // Voltar para a listagem
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<mnv-section-basic-preview />`,
  }),
};

export const Playground: Story = {
  args: {
    title: 'Editar disciplina',
    description: 'Nome da disciplina no catálogo.',
    showClose: true,
    closeLabel: '',
  },
  parameters: {
    docs: {
      source: {
        code: `<header mnvHeader title="Editar disciplina" description="Nome da disciplina no catálogo."></header>
<div mnvBody>Conteúdo com rolagem própria.</div>
<footer mnvFooter>
  <button mnvButton variant="secondary" size="sm" (click)="drawer.close()">Fechar</button>
</footer>`,
        language: 'html',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-section-playground-preview
        [title]="title"
        [description]="description"
        [showClose]="showClose"
        [closeLabel]="closeLabel"
      />
    `,
  }),
};
