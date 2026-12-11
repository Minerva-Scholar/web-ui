import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent, MnvIconButtonComponent } from '../../lib/components/button';
import {
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuItemVariant,
  MnvMenuLabelComponent,
  MnvMenuPlacement,
  MnvMenuSeparatorComponent,
  MnvMenuTriggerDirective,
  MnvSubmenuTriggerDirective,
} from '../../lib/components/menu';

interface MenuStoryArgs {
  placement: MnvMenuPlacement;
  icon: string;
  shortcut: string;
  variant: MnvMenuItemVariant;
  disabled: boolean;
  menuClass: string;
}

const PLACEMENT_OPTIONS: MnvMenuPlacement[] = [
  'bottom-start',
  'bottom',
  'bottom-end',
  'top-start',
  'top',
  'top-end',
  'right-start',
  'right',
  'right-end',
  'left-start',
  'left',
  'left-end',
];

const STORY_ACTIONS = {
  editar: () => undefined,
  duplicar: () => undefined,
  arquivar: () => undefined,
  excluir: () => undefined,
  exportar: (_formato: string) => undefined,
};

const meta: Meta<MenuStoryArgs> = {
  title: 'Components/Overlay/Menu',
  component: MnvMenuComponent,
  decorators: [
    moduleMetadata({
      imports: [
        MnvButtonComponent,
        MnvIconButtonComponent,
        MnvMenuComponent,
        MnvMenuItemComponent,
        MnvMenuLabelComponent,
        MnvMenuSeparatorComponent,
        MnvMenuTriggerDirective,
        MnvSubmenuTriggerDirective,
      ],
    }),
  ],
  argTypes: {
    placement: {
      description:
        'Posicionamento preferencial do menu em relação ao gatilho (padrão `bottom-start`). Ajusta-se automaticamente quando não há espaço.',
      control: 'select',
      options: PLACEMENT_OPTIONS,
    },
    icon: {
      description:
        'Nome do ícone exibido à esquerda do item, o mesmo aceito por `mnv-icon` (ex.: `pencil-simple`).',
      control: 'text',
    },
    shortcut: {
      description: 'Texto do atalho de teclado exibido à direita do item, apenas informativo.',
      control: 'text',
    },
    variant: {
      description:
        'Variante visual do item: `default` (padrão) ou `destructive` para ações irreversíveis.',
      control: 'select',
      options: ['default', 'destructive'],
    },
    disabled: {
      description: 'Desabilita o item, impedindo a seleção e a navegação até ele.',
      control: 'boolean',
    },
    menuClass: {
      description: 'Classes Tailwind adicionais aplicadas ao painel `mnv-menu` via `class`.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<MenuStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvButtonComponent,
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuTriggerDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-menu-basic-usage',
  imports: [MnvButtonComponent, MnvMenuComponent, MnvMenuItemComponent, MnvMenuTriggerDirective],
  template: \`
    <button mnvButton variant="secondary" trailingIcon="caret-down" [mnvMenuTrigger]="acoesMenu">
      Ações
    </button>

    <ng-template #acoesMenu>
      <mnv-menu>
        <button mnvMenuItem (click)="editar()">Editar</button>
        <button mnvMenuItem (click)="duplicar()">Duplicar</button>
        <button mnvMenuItem (click)="arquivar()">Arquivar</button>
      </mnv-menu>
    </ng-template>
  \`,
})
export class MenuBasicUsageComponent {
  editar(): void {}
  duplicar(): void {}
  arquivar(): void {}
}`,
      },
    },
  },
  render: () => ({
    props: STORY_ACTIONS,
    template: `
      <button mnvButton variant="secondary" trailingIcon="caret-down" [mnvMenuTrigger]="acoesMenu">
        Ações
      </button>

      <ng-template #acoesMenu>
        <mnv-menu>
          <button mnvMenuItem (click)="editar()">Editar</button>
          <button mnvMenuItem (click)="duplicar()">Duplicar</button>
          <button mnvMenuItem (click)="arquivar()">Arquivar</button>
        </mnv-menu>
      </ng-template>
    `,
  }),
};

export const ItemsAndStates: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvButtonComponent,
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuLabelComponent,
  MnvMenuSeparatorComponent,
  MnvMenuTriggerDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-menu-items-and-states',
  imports: [
    MnvButtonComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuLabelComponent,
    MnvMenuSeparatorComponent,
    MnvMenuTriggerDirective,
  ],
  template: \`
    <button mnvButton variant="secondary" trailingIcon="caret-down" [mnvMenuTrigger]="planoMenu">
      Plano de ensino
    </button>

    <ng-template #planoMenu>
      <mnv-menu>
        <mnv-menu-label>Conteúdo</mnv-menu-label>
        <button mnvMenuItem icon="pencil-simple" shortcut="Ctrl+E" (click)="editar()">Editar ementa</button>
        <button mnvMenuItem icon="copy" shortcut="Ctrl+D" (click)="duplicar()">Duplicar plano</button>
        <button mnvMenuItem icon="paper-plane-tilt" disabled>Publicar (aguardando revisão)</button>
        <mnv-menu-separator />
        <mnv-menu-label>Situação</mnv-menu-label>
        <button mnvMenuItem icon="archive" shortcut="Ctrl+Shift+A" (click)="arquivar()">Arquivar plano</button>
        <button mnvMenuItem variant="destructive" icon="trash" (click)="excluir()">Excluir plano</button>
      </mnv-menu>
    </ng-template>
  \`,
})
export class MenuItemsAndStatesComponent {
  editar(): void {}
  duplicar(): void {}
  arquivar(): void {}
  excluir(): void {}
}`,
      },
    },
  },
  render: () => ({
    props: STORY_ACTIONS,
    template: `
      <button mnvButton variant="secondary" trailingIcon="caret-down" [mnvMenuTrigger]="planoMenu">
        Plano de ensino
      </button>

      <ng-template #planoMenu>
        <mnv-menu>
          <mnv-menu-label>Conteúdo</mnv-menu-label>
          <button mnvMenuItem icon="pencil-simple" shortcut="Ctrl+E" (click)="editar()">Editar ementa</button>
          <button mnvMenuItem icon="copy" shortcut="Ctrl+D" (click)="duplicar()">Duplicar plano</button>
          <button mnvMenuItem icon="paper-plane-tilt" disabled>Publicar (aguardando revisão)</button>
          <mnv-menu-separator />
          <mnv-menu-label>Situação</mnv-menu-label>
          <button mnvMenuItem icon="archive" shortcut="Ctrl+Shift+A" (click)="arquivar()">Arquivar plano</button>
          <button mnvMenuItem variant="destructive" icon="trash" (click)="excluir()">Excluir plano</button>
        </mnv-menu>
      </ng-template>
    `,
  }),
};

export const SubmenuAndTriggers: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvButtonComponent,
  MnvIconButtonComponent,
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuSeparatorComponent,
  MnvMenuTriggerDirective,
  MnvSubmenuTriggerDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-menu-submenu-and-triggers',
  imports: [
    MnvButtonComponent,
    MnvIconButtonComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuSeparatorComponent,
    MnvMenuTriggerDirective,
    MnvSubmenuTriggerDirective,
  ],
  template: \`
    <div class="flex flex-col gap-default">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">mnvIconButton + mnvSubmenuTrigger</span>
        <div class="flex w-full max-w-md items-center justify-between gap-default rounded-default border border-default bg-surface px-4 py-3">
          <div class="flex flex-col">
            <span class="text-base font-medium text-foreground">Cálculo I — Turma A</span>
            <span class="text-sm text-muted">42 alunos matriculados</span>
          </div>

          <button
            mnvIconButton="dots-three-vertical"
            variant="ghost"
            size="sm"
            aria-label="Mais ações"
            placement="bottom-end"
            [mnvMenuTrigger]="turmaMenu"
          ></button>
        </div>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">a[mnvMenuItem]</span>
        <div>
          <button mnvButton variant="secondary" trailingIcon="caret-down" [mnvMenuTrigger]="ajudaMenu">
            Ajuda
          </button>
        </div>
      </div>
    </div>

    <ng-template #turmaMenu>
      <mnv-menu>
        <button mnvMenuItem icon="pencil-simple" (click)="editar()">Editar turma</button>
        <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportarMenu">Exportar notas</button>
        <mnv-menu-separator />
        <button mnvMenuItem variant="destructive" icon="trash" (click)="excluir()">Excluir turma</button>
      </mnv-menu>
    </ng-template>

    <ng-template #exportarMenu>
      <mnv-menu>
        <button mnvMenuItem icon="file-pdf" (click)="exportar('pdf')">PDF</button>
        <button mnvMenuItem icon="file-xls" (click)="exportar('xlsx')">Planilha (XLSX)</button>
        <button mnvMenuItem icon="file-csv" (click)="exportar('csv')">CSV</button>
      </mnv-menu>
    </ng-template>

    <ng-template #ajudaMenu>
      <mnv-menu>
        <a mnvMenuItem icon="book-open" href="#guia-do-docente">Guia do docente</a>
        <a mnvMenuItem icon="question" href="#perguntas-frequentes">Perguntas frequentes</a>
        <a mnvMenuItem icon="chat-circle" href="#suporte">Falar com o suporte</a>
      </mnv-menu>
    </ng-template>
  \`,
})
export class MenuSubmenuAndTriggersComponent {
  editar(): void {}
  excluir(): void {}
  exportar(formato: 'pdf' | 'xlsx' | 'csv'): void {}
}`,
      },
    },
  },
  render: () => ({
    props: STORY_ACTIONS,
    template: `
      <div class="flex flex-col gap-default">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">mnvIconButton + mnvSubmenuTrigger</span>
          <div class="flex w-full max-w-md items-center justify-between gap-default rounded-default border border-default bg-surface px-4 py-3">
            <div class="flex flex-col">
              <span class="text-base font-medium text-foreground">Cálculo I — Turma A</span>
              <span class="text-sm text-muted">42 alunos matriculados</span>
            </div>

            <button
              mnvIconButton="dots-three-vertical"
              variant="ghost"
              size="sm"
              aria-label="Mais ações"
              placement="bottom-end"
              [mnvMenuTrigger]="turmaMenu"
            ></button>
          </div>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">a[mnvMenuItem]</span>
          <div>
            <button mnvButton variant="secondary" trailingIcon="caret-down" [mnvMenuTrigger]="ajudaMenu">
              Ajuda
            </button>
          </div>
        </div>
      </div>

      <ng-template #turmaMenu>
        <mnv-menu>
          <button mnvMenuItem icon="pencil-simple" (click)="editar()">Editar turma</button>
          <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportarMenu">Exportar notas</button>
          <mnv-menu-separator />
          <button mnvMenuItem variant="destructive" icon="trash" (click)="excluir()">Excluir turma</button>
        </mnv-menu>
      </ng-template>

      <ng-template #exportarMenu>
        <mnv-menu>
          <button mnvMenuItem icon="file-pdf" (click)="exportar('pdf')">PDF</button>
          <button mnvMenuItem icon="file-xls" (click)="exportar('xlsx')">Planilha (XLSX)</button>
          <button mnvMenuItem icon="file-csv" (click)="exportar('csv')">CSV</button>
        </mnv-menu>
      </ng-template>

      <ng-template #ajudaMenu>
        <mnv-menu>
          <a mnvMenuItem icon="book-open" href="#guia-do-docente">Guia do docente</a>
          <a mnvMenuItem icon="question" href="#perguntas-frequentes">Perguntas frequentes</a>
          <a mnvMenuItem icon="chat-circle" href="#suporte">Falar com o suporte</a>
        </mnv-menu>
      </ng-template>
    `,
  }),
};

export const Playground: Story = {
  args: {
    placement: 'bottom-start',
    icon: 'pencil-simple',
    shortcut: 'Ctrl+E',
    variant: 'default',
    disabled: false,
    menuClass: 'min-w-48',
  },
  parameters: {
    controls: {
      include: ['placement', 'icon', 'shortcut', 'variant', 'disabled', 'menuClass'],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvButtonComponent,
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuTriggerDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-menu-playground',
  imports: [MnvButtonComponent, MnvMenuComponent, MnvMenuItemComponent, MnvMenuTriggerDirective],
  template: \`
    <div class="flex items-center justify-center py-16">
      <button mnvButton variant="secondary" placement="bottom-start" [mnvMenuTrigger]="menu">
        Abrir menu
      </button>
    </div>

    <ng-template #menu>
      <mnv-menu class="min-w-48">
        <button
          mnvMenuItem
          icon="pencil-simple"
          shortcut="Ctrl+E"
          variant="default"
          [disabled]="false"
          (click)="editar()"
        >
          Editar
        </button>
        <button mnvMenuItem (click)="duplicar()">Duplicar</button>
      </mnv-menu>
    </ng-template>
  \`,
})
export class MenuPlaygroundComponent {
  editar(): void {}
  duplicar(): void {}
}`,
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...STORY_ACTIONS },
    template: `
      <div class="flex items-center justify-center py-16">
        <button mnvButton variant="secondary" [placement]="placement" [mnvMenuTrigger]="menu">
          Abrir menu
        </button>
      </div>

      <ng-template #menu>
        <mnv-menu [class]="menuClass">
          <button
            mnvMenuItem
            [icon]="icon"
            [shortcut]="shortcut"
            [variant]="variant"
            [disabled]="disabled"
            (click)="editar()"
          >
            Editar
          </button>
          <button mnvMenuItem (click)="duplicar()">Duplicar</button>
        </mnv-menu>
      </ng-template>
    `,
  }),
};
