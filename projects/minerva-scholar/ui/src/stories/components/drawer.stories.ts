import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvAlertComponent } from '../../lib/components/alert';
import { MnvButtonComponent, MnvIconButtonComponent } from '../../lib/components/button';
import { MnvCheckboxComponent } from '../../lib/components/checkbox/checkbox.component';
import { MnvDrawerService, MnvDrawerSide } from '../../lib/components/drawer';
import { MnvOverlayRef, MnvOverlaySize } from '../../lib/components/overlay';
import {
  MnvBodyDirective,
  MnvFooterDirective,
  MnvHeaderComponent,
} from '../../lib/components/section';
import { MnvFormFieldComponent } from '../../lib/components/form-field';
import { MnvInputDirective } from '../../lib/components/input';

@Component({
  selector: 'mnv-drawer-basic-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MnvButtonComponent,
    MnvCheckboxComponent,
    MnvInputDirective,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: `
    <div class="flex flex-wrap items-center gap-default">
      <button mnvButton leadingIcon="funnel" (click)="openFilters()">Filtrar disciplinas</button>
      <span class="text-sm text-muted">
        Situação: {{ activeOnly() ? 'Somente ativas' : 'Todas' }}
        @if (searchTerm()) {
          · Busca: "{{ searchTerm() }}"
        }
      </span>
    </div>

    <ng-template #filtersTemplate>
      <header mnvHeader
        title="Filtros de disciplinas"
        description="Refine a listagem por termo e situação."></header>
      <div mnvBody>
        <div class="flex flex-col gap-default">
          <div class="flex flex-col gap-tight">
            <label for="drawer-basic-search" class="text-sm font-medium text-foreground">
              Código ou nome
            </label>
            <input
              id="drawer-basic-search"
              mnvInput
              type="search"
              placeholder="Ex.: MAT101 ou Cálculo"
              [value]="draftSearch()"
              (input)="draftSearch.set($any($event.target).value)"
            />
          </div>

          <mnv-checkbox [(checked)]="draftActiveOnly">
            Exibir apenas disciplinas ativas
          </mnv-checkbox>
        </div>
      </div>
      <footer mnvFooter>
        <button mnvButton variant="ghost" size="sm" (click)="clearFilters()">Limpar</button>
        <button mnvButton size="sm" (click)="applyFilters()">Aplicar filtros</button>
      </footer>
    </ng-template>
  `,
})
class DrawerBasicPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly filtersTemplate = viewChild.required<TemplateRef<unknown>>('filtersTemplate');

  readonly searchTerm = signal('');
  readonly activeOnly = signal(true);
  readonly draftSearch = signal('');
  readonly draftActiveOnly = signal(true);

  private activeRef: MnvOverlayRef<boolean> | null = null;

  openFilters(): void {
    this.draftSearch.set(this.searchTerm());
    this.draftActiveOnly.set(this.activeOnly());
    this.activeRef = this.drawerService.open<unknown, boolean>(this.filtersTemplate());
    void this.activeRef.afterClosed().then((applied) => {
      if (applied) {
        this.searchTerm.set(this.draftSearch().trim());
        this.activeOnly.set(this.draftActiveOnly());
      }
    });
  }

  clearFilters(): void {
    this.draftSearch.set('');
    this.draftActiveOnly.set(false);
    this.activeRef?.close(true);
  }

  applyFilters(): void {
    this.activeRef?.close(true);
  }
}

@Component({
  selector: 'mnv-drawer-sides-sizes-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MnvButtonComponent,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: `
    <div class="flex flex-col gap-default">
      <div class="flex flex-wrap items-center gap-tight">
        <button mnvButton variant="secondary" size="sm" (click)="open('left', 'md')">
          Esquerda (md)
        </button>
        <button mnvButton variant="secondary" size="sm" (click)="open('right', 'md')">
          Direita (md)
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-tight">
        <button mnvButton variant="soft" size="sm" (click)="open('right', 'sm')">
          Tamanho sm
        </button>
        <button mnvButton variant="soft" size="sm" (click)="open('right', 'md')">
          Tamanho md
        </button>
        <button mnvButton variant="soft" size="sm" (click)="open('right', 'lg')">
          Tamanho lg
        </button>
        <button mnvButton variant="soft" size="sm" (click)="open('right', 'xl')">
          Tamanho xl
        </button>
      </div>
    </div>

    <ng-template #sampleTemplate>
      <header mnvHeader
        title="Painel {{ currentSide() === 'left' ? 'à esquerda' : 'à direita' }} · {{ currentSize() }}"
        description="Demonstração de posicionamento lateral e largura configurável."></header>
      <div mnvBody>
        <p class="text-sm text-muted">
          Painel configurado com o tamanho
          <code class="font-mono text-xs">{{ currentSize() }}</code> e abertura
          {{ currentSide() === 'left' ? 'à esquerda' : 'à direita' }}.
        </p>
      </div>
      <footer mnvFooter>
        <button mnvButton variant="secondary" size="sm" (click)="close()">Fechar</button>
      </footer>
    </ng-template>
  `,
})
class DrawerSidesSizesPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly sampleTemplate = viewChild.required<TemplateRef<unknown>>('sampleTemplate');

  readonly currentSide = signal<MnvDrawerSide>('right');
  readonly currentSize = signal<MnvOverlaySize>('md');

  private activeRef: MnvOverlayRef | null = null;

  open(side: MnvDrawerSide, size: MnvOverlaySize): void {
    this.currentSide.set(side);
    this.currentSize.set(size);
    this.activeRef = this.drawerService.open(this.sampleTemplate(), { size }, { side });
  }

  close(): void {
    this.activeRef?.close();
  }
}

const SIMULATED_SAVE_MS = 3000;

@Component({
  selector: 'mnv-drawer-prevent-close-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MnvAlertComponent,
    MnvButtonComponent,
    MnvCheckboxComponent,
    MnvInputDirective,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: `
    <button mnvButton leadingIcon="pencil-simple" (click)="openEditor()">Editar disciplina</button>

    <ng-template #editorTemplate>
      <header mnvHeader
        title="Editar disciplina"
        description="Tente fechar o painel durante o salvamento."></header>
      <div mnvBody>
        <div class="flex flex-col gap-default">
          @if (failed()) {
            <mnv-alert variant="destructive" title="Não foi possível salvar">
              O nome digitado continua aqui. Tente novamente.
            </mnv-alert>
          }
          <div class="flex flex-col gap-tight">
            <label for="drawer-prevent-close-name" class="text-sm font-medium text-foreground">
              Nome
            </label>
            <input
              id="drawer-prevent-close-name"
              mnvInput
              [value]="name()"
              (input)="name.set($any($event.target).value)"
            />
          </div>
          <mnv-checkbox [(checked)]="simulateFailure">Simular falha no salvamento</mnv-checkbox>
        </div>
      </div>
      <footer mnvFooter>
        <button mnvButton variant="secondary" size="sm" [disabled]="saving()" (click)="cancel()">
          Cancelar
        </button>
        <button mnvButton size="sm" [loading]="saving()" (click)="save()">Salvar</button>
      </footer>
    </ng-template>
  `,
})
class DrawerPreventClosePreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly editorTemplate = viewChild.required<TemplateRef<unknown>>('editorTemplate');

  readonly name = signal('Cálculo I');
  readonly simulateFailure = signal(true);
  readonly saving = signal(false);
  readonly failed = signal(false);

  private activeRef: MnvOverlayRef | null = null;

  openEditor(): void {
    this.failed.set(false);
    this.activeRef = this.drawerService.open(this.editorTemplate());
    this.activeRef.preventCloseWhile(this.saving);
  }

  save(): void {
    this.failed.set(false);
    this.saving.set(true);
    setTimeout(() => {
      this.saving.set(false);
      if (this.simulateFailure()) {
        this.failed.set(true);
        return;
      }
      this.activeRef?.close();
    }, SIMULATED_SAVE_MS);
  }

  cancel(): void {
    this.activeRef?.close();
  }
}

@Component({
  selector: 'mnv-drawer-subject-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MnvBodyDirective,
    MnvButtonComponent,
    MnvFooterDirective,
    MnvFormFieldComponent,
    MnvHeaderComponent,
    MnvInputDirective,
  ],
  template: `
    <header mnvHeader title="Editar disciplina"></header>
    <form (submit)="$event.preventDefault(); save.emit(field.value)">
      <div mnvBody>
        <mnv-form-field label="Nome">
          <input #field mnvInput type="text" [value]="name()" />
        </mnv-form-field>
      </div>
      <footer mnvFooter>
        <button
          mnvButton
          type="button"
          variant="secondary"
          size="sm"
          [disabled]="saving()"
          (click)="cancel.emit()"
        >
          Cancelar
        </button>
        <button mnvButton type="submit" size="sm" [loading]="saving()">Salvar</button>
      </footer>
    </form>
  `,
})
class DrawerSubjectFormComponent {
  readonly name = input('');
  readonly saving = input(false);

  readonly save = output<string>();
  readonly cancel = output<void>();
}

@Component({
  selector: 'mnv-drawer-inputs-outputs-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MnvButtonComponent],
  template: `
    <div class="flex flex-wrap items-center gap-default">
      <button mnvButton leadingIcon="pencil-simple" (click)="edit()">Editar disciplina</button>
      <span class="text-sm text-muted">Nome: {{ name() }}</span>
    </div>
  `,
})
class DrawerInputsOutputsPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);

  readonly name = signal('Cálculo I');

  edit(): void {
    const saving = signal(false);
    const drawer = this.drawerService.open(DrawerSubjectFormComponent, {
      inputs: { name: this.name(), saving },
      outputs: {
        save: (name) => {
          saving.set(true);
          setTimeout(() => {
            this.name.set(name);
            saving.set(false);
            drawer.close();
          }, SIMULATED_SAVE_MS);
        },
        cancel: () => drawer.close(),
      },
    });
    drawer.preventCloseWhile(saving);
  }
}

@Component({
  selector: 'mnv-drawer-header-actions-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MnvButtonComponent,
    MnvIconButtonComponent,
    MnvHeaderComponent,
    MnvBodyDirective,
  ],
  template: `
    <button mnvButton (click)="open()">Ver disciplina</button>

    <ng-template #detailsTemplate>
      <header mnvHeader title="Cálculo I" description="MAT101 · 6 créditos">
        <div mnvHeaderActions class="flex items-center gap-tight">
          <button
            mnvIconButton="pencil-simple"
            variant="ghost"
            size="sm"
            aria-label="Editar disciplina"
          ></button>
          <button
            mnvIconButton="trash"
            variant="ghost"
            size="sm"
            aria-label="Excluir disciplina"
          ></button>
        </div>
      </header>
      <div mnvBody>
        <p class="text-sm text-muted">Limites, derivadas e integrais de funções de uma variável.</p>
      </div>
    </ng-template>
  `,
})
class DrawerHeaderActionsPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly detailsTemplate = viewChild.required<TemplateRef<unknown>>('detailsTemplate');

  open(): void {
    this.drawerService.open(this.detailsTemplate());
  }
}

@Component({
  selector: 'mnv-drawer-playground-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MnvButtonComponent,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: `
    <div class="flex flex-wrap items-center gap-default">
      <button mnvButton (click)="openDrawer()">Abrir painel</button>
      <span class="font-mono text-xs text-muted">
        side={{ side() }} · size={{ size() }} · closeOnBackdrop={{ closeOnBackdrop() }} ·
        closeOnEscape={{ closeOnEscape() }} · showClose={{ showClose() }}
      </span>
    </div>

    <ng-template #playgroundTemplate>
      <header mnvHeader
        title="Detalhes da matrícula"
        description="Configuração interativa do painel lateral."
        [showClose]="showClose()"></header>
      <div mnvBody>
        <div class="flex flex-col gap-default">
          <div class="rounded-default border border-default bg-surface-muted p-default">
            <p class="text-xs font-mono text-muted">Disciplina</p>
            <p class="mt-1 text-sm font-semibold text-foreground">
              INF202 · Algoritmos e Estruturas de Dados
            </p>
          </div>
          <p class="text-sm text-muted">
            Altere as propriedades nos controles do Storybook para testar lado de abertura, largura e
            regras de fechamento pelo backdrop, tecla Escape ou botão de fechar.
          </p>
        </div>
      </div>
      <footer mnvFooter>
        <button mnvButton variant="secondary" size="sm" (click)="closeDrawer()">Fechar</button>
      </footer>
    </ng-template>
  `,
})
class DrawerPlaygroundPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly playgroundTemplate = viewChild.required<TemplateRef<unknown>>('playgroundTemplate');

  readonly side = input<MnvDrawerSide>('right');
  readonly size = input<MnvOverlaySize>('md');
  readonly closeOnBackdrop = input(true);
  readonly closeOnEscape = input(true);
  readonly showClose = input(true);

  private activeRef: MnvOverlayRef | null = null;

  openDrawer(): void {
    this.activeRef = this.drawerService.open(
      this.playgroundTemplate(),
      {
        size: this.size(),
        closeOnBackdrop: this.closeOnBackdrop(),
        closeOnEscape: this.closeOnEscape(),
      },
      { side: this.side() },
    );
  }

  closeDrawer(): void {
    this.activeRef?.close();
  }
}

interface DrawerStoryArgs {
  side: MnvDrawerSide;
  size: MnvOverlaySize;
  closeOnBackdrop: boolean;
  closeOnEscape: boolean;
  showClose: boolean;
}

const meta: Meta<DrawerStoryArgs> = {
  title: 'Components/Overlay/Drawer',
  component: DrawerPlaygroundPreviewComponent,
  decorators: [
    moduleMetadata({
      imports: [
        DrawerBasicPreviewComponent,
        DrawerSidesSizesPreviewComponent,
        DrawerPreventClosePreviewComponent,
        DrawerInputsOutputsPreviewComponent,
        DrawerHeaderActionsPreviewComponent,
        DrawerPlaygroundPreviewComponent,
      ],
    }),
  ],
  argTypes: {
    side: {
      description: 'Lado de abertura, no terceiro argumento de `open()`: `right` (padrão) ou `left`.',
      control: 'select',
      options: ['left', 'right'],
    },
    size: {
      description: 'Largura do painel em desktop: `sm`, `md` (padrão), `lg` ou `xl`.',
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
    },
    closeOnBackdrop: {
      description: 'Fecha o painel ao clicar no fundo escurecido (padrão `true`).',
      control: 'boolean',
    },
    closeOnEscape: {
      description: 'Fecha o painel ao pressionar a tecla `Escape` (padrão `true`).',
      control: 'boolean',
    },
    showClose: {
      description: 'Exibe o botão de fechar no `mnvHeader` (padrão `true`).',
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<DrawerStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, TemplateRef, inject, signal, viewChild } from '@angular/core';
import {
  MnvBodyDirective,
  MnvButtonComponent,
  MnvCheckboxComponent,
  MnvDrawerService,
  MnvFooterDirective,
  MnvHeaderComponent,
  MnvInputDirective,
  MnvOverlayRef,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-drawer-basic-usage',
  imports: [
    MnvButtonComponent,
    MnvCheckboxComponent,
    MnvInputDirective,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: \`
    <button mnvButton leadingIcon="funnel" (click)="openFilters()">Filtrar disciplinas</button>

    <ng-template #filtersTemplate>
      <header mnvHeader
        title="Filtros de disciplinas"
        description="Refine a listagem por termo e situação."></header>
      <div mnvBody>
        <div class="flex flex-col gap-default">
          <input mnvInput type="search" placeholder="Código ou nome" />
          <mnv-checkbox [(checked)]="activeOnly">Exibir apenas disciplinas ativas</mnv-checkbox>
        </div>
      </div>
      <footer mnvFooter>
        <button mnvButton variant="ghost" size="sm" (click)="close(false)">Cancelar</button>
        <button mnvButton size="sm" (click)="close(true)">Aplicar filtros</button>
      </footer>
    </ng-template>
  \`,
})
export class DrawerBasicUsageComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly filtersTemplate = viewChild.required<TemplateRef<unknown>>('filtersTemplate');
  readonly activeOnly = signal(true);
  private drawerRef: MnvOverlayRef<boolean> | null = null;

  openFilters(): void {
    this.drawerRef = this.drawerService.open<unknown, boolean>(this.filtersTemplate());
    void this.drawerRef.afterClosed().then((applied) => {
      if (applied) {
        // Atualizar listagem com os filtros aplicados
      }
    });
  }

  close(applied: boolean): void {
    this.drawerRef?.close(applied);
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<mnv-drawer-basic-preview />`,
  }),
};

export const SidesAndSizes: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component, TemplateRef, inject, viewChild } from '@angular/core';
import {
  MnvBodyDirective,
  MnvButtonComponent,
  MnvDrawerService,
  MnvDrawerSide,
  MnvFooterDirective,
  MnvHeaderComponent,
  MnvOverlayRef,
  MnvOverlaySize,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-drawer-sides-and-sizes',
  imports: [
    MnvButtonComponent,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: \`
    <div class="flex flex-wrap gap-tight">
      <button mnvButton variant="secondary" size="sm" (click)="open('left', 'md')">Esquerda (md)</button>
      <button mnvButton variant="secondary" size="sm" (click)="open('right', 'sm')">Direita (sm)</button>
      <button mnvButton variant="secondary" size="sm" (click)="open('right', 'md')">Direita (md)</button>
      <button mnvButton variant="secondary" size="sm" (click)="open('right', 'lg')">Direita (lg)</button>
      <button mnvButton variant="secondary" size="sm" (click)="open('right', 'xl')">Direita (xl)</button>
    </div>

    <ng-template #panelTemplate>
      <header mnvHeader title="Painel lateral"></header>
      <div mnvBody>
        <p class="text-sm text-muted">Conteúdo estruturado no corpo do painel.</p>
      </div>
      <footer mnvFooter>
        <button mnvButton variant="secondary" size="sm" (click)="close()">Fechar</button>
      </footer>
    </ng-template>
  \`,
})
export class DrawerSidesAndSizesComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panelTemplate');
  private drawerRef: MnvOverlayRef | null = null;

  open(side: MnvDrawerSide, size: MnvOverlaySize): void {
    this.drawerRef = this.drawerService.open(this.panelTemplate(), { size }, { side });
  }

  close(): void {
    this.drawerRef?.close();
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<mnv-drawer-sides-sizes-preview />`,
  }),
};

export const PreventClose: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, TemplateRef, inject, signal, viewChild } from '@angular/core';
import {
  MnvBodyDirective,
  MnvButtonComponent,
  MnvDrawerService,
  MnvFooterDirective,
  MnvHeaderComponent,
  MnvInputDirective,
  MnvOverlayRef,
} from '@minerva-scholar/ui';
import { SubjectService } from './subject.service';

@Component({
  selector: 'app-drawer-prevent-close',
  imports: [
    MnvButtonComponent,
    MnvInputDirective,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: \`
    <button mnvButton leadingIcon="pencil-simple" (click)="openEditor()">Editar disciplina</button>

    <ng-template #editorTemplate>
      <header mnvHeader title="Editar disciplina"></header>
      <div mnvBody>
        <input
          mnvInput
          aria-label="Nome"
          [value]="name()"
          (input)="name.set($any($event.target).value)"
        />
      </div>
      <footer mnvFooter>
        <button mnvButton variant="secondary" size="sm" [disabled]="saving()" (click)="cancel()">
          Cancelar
        </button>
        <button mnvButton size="sm" [loading]="saving()" (click)="save()">Salvar</button>
      </footer>
    </ng-template>
  \`,
})
export class DrawerPreventCloseComponent {
  private readonly drawerService = inject(MnvDrawerService);
  private readonly subjectService = inject(SubjectService);
  readonly editorTemplate = viewChild.required<TemplateRef<unknown>>('editorTemplate');
  readonly name = signal('Cálculo I');
  readonly saving = signal(false);
  private drawerRef: MnvOverlayRef | null = null;

  openEditor(): void {
    this.drawerRef = this.drawerService.open(this.editorTemplate());
    this.drawerRef.preventCloseWhile(this.saving);
  }

  save(): void {
    this.saving.set(true);
    this.subjectService.rename(this.name()).subscribe({
      next: () => {
        this.saving.set(false);
        this.drawerRef?.close();
      },
      error: () => this.saving.set(false),
    });
  }

  cancel(): void {
    this.drawerRef?.close();
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<mnv-drawer-prevent-close-preview />`,
  }),
};

export const InputsAndOutputs: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, Injectable, inject, input, output, signal } from '@angular/core';
import {
  MnvBodyDirective,
  MnvButtonComponent,
  MnvDrawerService,
  MnvFooterDirective,
  MnvFormFieldComponent,
  MnvHeaderComponent,
  MnvInputDirective,
} from '@minerva-scholar/ui';
import { SubjectService } from './subject.service';

@Component({
  selector: 'app-subject-form',
  imports: [
    MnvBodyDirective,
    MnvButtonComponent,
    MnvFooterDirective,
    MnvFormFieldComponent,
    MnvHeaderComponent,
    MnvInputDirective,
  ],
  template: \`
    <header mnvHeader title="Editar disciplina"></header>
    <form (submit)="$event.preventDefault(); save.emit(field.value)">
      <div mnvBody>
        <mnv-form-field label="Nome">
          <input #field mnvInput type="text" [value]="name()" />
        </mnv-form-field>
      </div>
      <footer mnvFooter>
        <button
          mnvButton
          type="button"
          variant="secondary"
          size="sm"
          [disabled]="saving()"
          (click)="cancel.emit()"
        >
          Cancelar
        </button>
        <button mnvButton type="submit" size="sm" [loading]="saving()">Salvar</button>
      </footer>
    </form>
  \`,
})
export class SubjectFormComponent {
  readonly name = input('');
  readonly saving = input(false);

  readonly save = output<string>();
  readonly cancel = output<void>();
}

@Injectable({ providedIn: 'root' })
export class SubjectDrawerService {
  private readonly drawerService = inject(MnvDrawerService);
  private readonly subjectService = inject(SubjectService);

  edit(currentName: string): void {
    const saving = signal(false);
    const drawer = this.drawerService.open(SubjectFormComponent, {
      inputs: { name: currentName, saving },
      outputs: {
        save: (name) => {
          saving.set(true);
          this.subjectService.rename(name).subscribe({
            next: () => {
              saving.set(false);
              drawer.close();
            },
            error: () => saving.set(false),
          });
        },
        cancel: () => drawer.close(),
      },
    });
    drawer.preventCloseWhile(saving);
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<mnv-drawer-inputs-outputs-preview />`,
  }),
};

export const HeaderActions: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `<header mnvHeader title="Cálculo I" description="MAT101 · 6 créditos">
  <div mnvHeaderActions class="flex items-center gap-tight">
    <button
      mnvIconButton="pencil-simple"
      variant="ghost"
      size="sm"
      aria-label="Editar disciplina"
      (click)="edit()"
    ></button>
    <button
      mnvIconButton="trash"
      variant="ghost"
      size="sm"
      aria-label="Excluir disciplina"
      (click)="remove()"
    ></button>
  </div>
</header>`,
        language: 'html',
      },
    },
  },
  render: () => ({
    template: `<mnv-drawer-header-actions-preview />`,
  }),
};

export const Playground: Story = {
  args: {
    side: 'right',
    size: 'md',
    closeOnBackdrop: true,
    closeOnEscape: true,
    showClose: true,
  },
  parameters: {
    controls: {
      include: ['side', 'size', 'closeOnBackdrop', 'closeOnEscape', 'showClose'],
    },
    docs: {
      source: {
        code: `import { Component, TemplateRef, inject, viewChild } from '@angular/core';
import {
  MnvBodyDirective,
  MnvButtonComponent,
  MnvDrawerService,
  MnvFooterDirective,
  MnvHeaderComponent,
  MnvOverlayRef,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-drawer-playground',
  imports: [
    MnvButtonComponent,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: \`
    <button mnvButton (click)="openDrawer()">Abrir painel</button>

    <ng-template #drawerTemplate>
      <header mnvHeader title="Detalhes da matrícula" [showClose]="true"></header>
      <div mnvBody>
        <p class="text-sm text-muted">Conteúdo principal com rolagem independente.</p>
      </div>
      <footer mnvFooter>
        <button mnvButton variant="secondary" size="sm" (click)="closeDrawer()">Fechar</button>
      </footer>
    </ng-template>
  \`,
})
export class DrawerPlaygroundComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly drawerTemplate = viewChild.required<TemplateRef<unknown>>('drawerTemplate');
  private drawerRef: MnvOverlayRef | null = null;

  openDrawer(): void {
    this.drawerRef = this.drawerService.open(
      this.drawerTemplate(),
      { size: 'md', closeOnBackdrop: true, closeOnEscape: true },
      { side: 'right' },
    );
  }

  closeDrawer(): void {
    this.drawerRef?.close();
  }
}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-drawer-playground-preview
        [side]="side"
        [size]="size"
        [closeOnBackdrop]="closeOnBackdrop"
        [closeOnEscape]="closeOnEscape"
        [showClose]="showClose"
      />
    `,
  }),
};
