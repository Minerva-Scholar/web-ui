import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import { MnvCheckboxComponent } from '../../lib/components/checkbox/checkbox.component';
import {
  MnvDrawerBodyComponent,
  MnvDrawerFooterComponent,
  MnvDrawerHeaderComponent,
  MnvDrawerRef,
  MnvDrawerService,
  MnvDrawerSide,
  MnvDrawerSize,
} from '../../lib/components/drawer';
import { MnvInputDirective } from '../../lib/components/input';

@Component({
  selector: 'mnv-drawer-basic-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MnvButtonComponent,
    MnvCheckboxComponent,
    MnvInputDirective,
    MnvDrawerHeaderComponent,
    MnvDrawerBodyComponent,
    MnvDrawerFooterComponent,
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
      <mnv-drawer-header>
        <h2 class="text-base font-semibold text-foreground">Filtros de disciplinas</h2>
        <p class="text-sm text-muted">Refine a listagem por termo e situação.</p>
      </mnv-drawer-header>
      <mnv-drawer-body>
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
      </mnv-drawer-body>
      <mnv-drawer-footer>
        <button mnvButton variant="ghost" size="sm" (click)="clearFilters()">Limpar</button>
        <button mnvButton size="sm" (click)="applyFilters()">Aplicar filtros</button>
      </mnv-drawer-footer>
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

  private activeRef: MnvDrawerRef<boolean> | null = null;

  openFilters(): void {
    this.draftSearch.set(this.searchTerm());
    this.draftActiveOnly.set(this.activeOnly());
    this.activeRef = this.drawerService.open<unknown, boolean>(this.filtersTemplate(), {
      ariaLabel: 'Filtros de disciplinas',
    });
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
    MnvDrawerHeaderComponent,
    MnvDrawerBodyComponent,
    MnvDrawerFooterComponent,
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
      <mnv-drawer-header>
        <h2 class="text-base font-semibold text-foreground">
          Painel {{ currentSide() === 'left' ? 'à esquerda' : 'à direita' }} · {{ currentSize() }}
        </h2>
        <p class="text-sm text-muted">
          Demonstração de posicionamento lateral e largura configurável.
        </p>
      </mnv-drawer-header>
      <mnv-drawer-body>
        <p class="text-sm text-muted">
          Painel configurado com o tamanho
          <code class="font-mono text-xs">{{ currentSize() }}</code> e abertura
          {{ currentSide() === 'left' ? 'à esquerda' : 'à direita' }}.
        </p>
      </mnv-drawer-body>
      <mnv-drawer-footer>
        <button mnvButton variant="secondary" size="sm" (click)="close()">Fechar</button>
      </mnv-drawer-footer>
    </ng-template>
  `,
})
class DrawerSidesSizesPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly sampleTemplate = viewChild.required<TemplateRef<unknown>>('sampleTemplate');

  readonly currentSide = signal<MnvDrawerSide>('right');
  readonly currentSize = signal<MnvDrawerSize>('md');

  private activeRef: MnvDrawerRef | null = null;

  open(side: MnvDrawerSide, size: MnvDrawerSize): void {
    this.currentSide.set(side);
    this.currentSize.set(size);
    this.activeRef = this.drawerService.open(this.sampleTemplate(), {
      side,
      size,
      ariaLabel: `Painel ${side} tamanho ${size}`,
    });
  }

  close(): void {
    this.activeRef?.close();
  }
}

@Component({
  selector: 'mnv-drawer-playground-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MnvButtonComponent,
    MnvDrawerHeaderComponent,
    MnvDrawerBodyComponent,
    MnvDrawerFooterComponent,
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
      <mnv-drawer-header [showClose]="showClose()">
        <h2 class="text-base font-semibold text-foreground">Detalhes da matrícula</h2>
        <p class="text-sm text-muted">Configuração interativa do painel lateral.</p>
      </mnv-drawer-header>
      <mnv-drawer-body>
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
      </mnv-drawer-body>
      <mnv-drawer-footer>
        <button mnvButton variant="secondary" size="sm" (click)="closeDrawer()">Fechar</button>
      </mnv-drawer-footer>
    </ng-template>
  `,
})
class DrawerPlaygroundPreviewComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly playgroundTemplate = viewChild.required<TemplateRef<unknown>>('playgroundTemplate');

  readonly side = input<MnvDrawerSide>('right');
  readonly size = input<MnvDrawerSize>('md');
  readonly closeOnBackdrop = input(true);
  readonly closeOnEscape = input(true);
  readonly showClose = input(true);

  private activeRef: MnvDrawerRef | null = null;

  openDrawer(): void {
    this.activeRef = this.drawerService.open(this.playgroundTemplate(), {
      side: this.side(),
      size: this.size(),
      closeOnBackdrop: this.closeOnBackdrop(),
      closeOnEscape: this.closeOnEscape(),
      ariaLabel: 'Detalhes da matrícula',
    });
  }

  closeDrawer(): void {
    this.activeRef?.close();
  }
}

interface DrawerStoryArgs {
  side: MnvDrawerSide;
  size: MnvDrawerSize;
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
        DrawerPlaygroundPreviewComponent,
      ],
    }),
  ],
  argTypes: {
    side: {
      description: 'Lado de abertura do painel lateral: `right` (padrão) ou `left`.',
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
      description: 'Exibe o botão de fechar no `mnv-drawer-header` (padrão `true`).',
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
  MnvButtonComponent,
  MnvCheckboxComponent,
  MnvDrawerBodyComponent,
  MnvDrawerFooterComponent,
  MnvDrawerHeaderComponent,
  MnvDrawerRef,
  MnvDrawerService,
  MnvInputDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-drawer-basic-usage',
  imports: [
    MnvButtonComponent,
    MnvCheckboxComponent,
    MnvInputDirective,
    MnvDrawerHeaderComponent,
    MnvDrawerBodyComponent,
    MnvDrawerFooterComponent,
  ],
  template: \`
    <button mnvButton leadingIcon="funnel" (click)="openFilters()">Filtrar disciplinas</button>

    <ng-template #filtersTemplate>
      <mnv-drawer-header>
        <h2 class="text-base font-semibold text-foreground">Filtros de disciplinas</h2>
        <p class="text-sm text-muted">Refine a listagem por termo e situação.</p>
      </mnv-drawer-header>
      <mnv-drawer-body>
        <div class="flex flex-col gap-default">
          <input mnvInput type="search" placeholder="Código ou nome" />
          <mnv-checkbox [(checked)]="activeOnly">Exibir apenas disciplinas ativas</mnv-checkbox>
        </div>
      </mnv-drawer-body>
      <mnv-drawer-footer>
        <button mnvButton variant="ghost" size="sm" (click)="close(false)">Cancelar</button>
        <button mnvButton size="sm" (click)="close(true)">Aplicar filtros</button>
      </mnv-drawer-footer>
    </ng-template>
  \`,
})
export class DrawerBasicUsageComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly filtersTemplate = viewChild.required<TemplateRef<unknown>>('filtersTemplate');
  readonly activeOnly = signal(true);
  private drawerRef: MnvDrawerRef<boolean> | null = null;

  openFilters(): void {
    this.drawerRef = this.drawerService.open<unknown, boolean>(this.filtersTemplate(), {
      ariaLabel: 'Filtros de disciplinas',
    });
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
  MnvButtonComponent,
  MnvDrawerBodyComponent,
  MnvDrawerFooterComponent,
  MnvDrawerHeaderComponent,
  MnvDrawerRef,
  MnvDrawerService,
  MnvDrawerSide,
  MnvDrawerSize,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-drawer-sides-and-sizes',
  imports: [
    MnvButtonComponent,
    MnvDrawerHeaderComponent,
    MnvDrawerBodyComponent,
    MnvDrawerFooterComponent,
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
      <mnv-drawer-header>
        <h2 class="text-base font-semibold text-foreground">Painel lateral</h2>
      </mnv-drawer-header>
      <mnv-drawer-body>
        <p class="text-sm text-muted">Conteúdo estruturado no corpo do painel.</p>
      </mnv-drawer-body>
      <mnv-drawer-footer>
        <button mnvButton variant="secondary" size="sm" (click)="close()">Fechar</button>
      </mnv-drawer-footer>
    </ng-template>
  \`,
})
export class DrawerSidesAndSizesComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panelTemplate');
  private drawerRef: MnvDrawerRef | null = null;

  open(side: MnvDrawerSide, size: MnvDrawerSize): void {
    this.drawerRef = this.drawerService.open(this.panelTemplate(), {
      side,
      size,
      ariaLabel: \`Painel \${side} tamanho \${size}\`,
    });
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
  MnvButtonComponent,
  MnvDrawerBodyComponent,
  MnvDrawerFooterComponent,
  MnvDrawerHeaderComponent,
  MnvDrawerRef,
  MnvDrawerService,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-drawer-playground',
  imports: [
    MnvButtonComponent,
    MnvDrawerHeaderComponent,
    MnvDrawerBodyComponent,
    MnvDrawerFooterComponent,
  ],
  template: \`
    <button mnvButton (click)="openDrawer()">Abrir painel</button>

    <ng-template #drawerTemplate>
      <mnv-drawer-header [showClose]="true">
        <h2 class="text-base font-semibold text-foreground">Detalhes da matrícula</h2>
      </mnv-drawer-header>
      <mnv-drawer-body>
        <p class="text-sm text-muted">Conteúdo principal com rolagem independente.</p>
      </mnv-drawer-body>
      <mnv-drawer-footer>
        <button mnvButton variant="secondary" size="sm" (click)="closeDrawer()">Fechar</button>
      </mnv-drawer-footer>
    </ng-template>
  \`,
})
export class DrawerPlaygroundComponent {
  private readonly drawerService = inject(MnvDrawerService);
  readonly drawerTemplate = viewChild.required<TemplateRef<unknown>>('drawerTemplate');
  private drawerRef: MnvDrawerRef | null = null;

  openDrawer(): void {
    this.drawerRef = this.drawerService.open(this.drawerTemplate(), {
      side: 'right',
      size: 'md',
      closeOnBackdrop: true,
      closeOnEscape: true,
      ariaLabel: 'Detalhes da matrícula',
    });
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
