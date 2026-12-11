import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvAvatarShape } from '../../lib/components/avatar/avatar.component';
import { MnvInputDirective } from '../../lib/components/input';
import {
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuTriggerDirective,
  MnvSubmenuTriggerDirective,
} from '../../lib/components/menu';
import {
  MnvSidebarComponent,
  MnvSidebarControlComponent,
  MnvSidebarFooterComponent,
  MnvSidebarGroupComponent,
  MnvSidebarItemComponent,
  MnvSidebarMode,
  MnvSidebarProfileComponent,
} from '../../lib/components/sidebar';

const PLAYGROUND_SECTION_TITLES: Record<string, string> = {
  dashboard: 'Painel',
  courses: 'Disciplinas',
  calendar: 'Calendário',
  classes: 'Turmas',
};

const SELECT_CONTROL_CLASSES =
  'w-full h-control-sm px-2.5 rounded-default border border-default bg-surface text-sm text-foreground focus-visible:focus-ring';

interface SidebarStoryArgs {
  mode: MnvSidebarMode;
  collapsed: boolean;
  collapsible: boolean;
  title: string;
  avatarSrc: string;
  avatarName: string;
  avatarIcon: string;
  avatarShape: MnvAvatarShape;
  ariaLabel: string;
  mobileOpen?: boolean;
  ariaLabelAttr?: string;
  collapseLabel?: string;
  expandLabel?: string;
  openMenuLabel?: string;
  closeMenuLabel?: string;
  class?: string;
}

const meta: Meta<SidebarStoryArgs> = {
  title: 'Components/Page building/Sidebar',
  component: MnvSidebarComponent,
  decorators: [
    moduleMetadata({
      imports: [
        MnvSidebarComponent,
        MnvSidebarControlComponent,
        MnvSidebarGroupComponent,
        MnvSidebarItemComponent,
        MnvSidebarFooterComponent,
        MnvSidebarProfileComponent,
        MnvInputDirective,
        MnvMenuComponent,
        MnvMenuItemComponent,
        MnvMenuTriggerDirective,
        MnvSubmenuTriggerDirective,
      ],
    }),
  ],
  argTypes: {
    mode: {
      description:
        'Comportamento da barra lateral: `responsive` (padrão), `desktop` ou `mobile`.',
      control: 'select',
      options: ['responsive', 'desktop', 'mobile'],
    },
    collapsed: {
      description: 'Recolhe a barra lateral desktop para o modo compacto apenas com ícones.',
      control: 'boolean',
    },
    collapsible: {
      description: 'Exibe o botão de alternância para recolher e expandir no desktop.',
      control: 'boolean',
    },
    title: {
      description: 'Título exibido ao lado do avatar no topo da barra lateral e na navbar mobile.',
      control: 'text',
    },
    avatarSrc: {
      description: 'URL da imagem exibida no avatar do cabeçalho.',
      control: 'text',
    },
    avatarName: {
      description: 'Nome usado para gerar iniciais no avatar do cabeçalho (fallback para `title`).',
      control: 'text',
    },
    avatarIcon: {
      description: 'Nome do ícone Phosphor exibido no avatar do cabeçalho.',
      control: 'text',
    },
    avatarShape: {
      description: 'Formato do avatar do cabeçalho: `rounded` (padrão) ou `circle`.',
      control: 'select',
      options: ['rounded', 'circle'],
    },
    ariaLabel: {
      description: 'Rótulo acessível aplicado ao landmark `<nav>` da barra lateral.',
      control: 'text',
    },
    mobileOpen: { table: { disable: true } },
    ariaLabelAttr: { table: { disable: true } },
    collapseLabel: { table: { disable: true } },
    expandLabel: { table: { disable: true } },
    openMenuLabel: { table: { disable: true } },
    closeMenuLabel: { table: { disable: true } },
    class: { table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<SidebarStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvInputDirective,
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuTriggerDirective,
  MnvSidebarComponent,
  MnvSidebarControlComponent,
  MnvSidebarFooterComponent,
  MnvSidebarGroupComponent,
  MnvSidebarItemComponent,
  MnvSidebarProfileComponent,
  MnvSubmenuTriggerDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-sidebar-basic-usage',
  imports: [
    MnvInputDirective,
    MnvSidebarComponent,
    MnvSidebarControlComponent,
    MnvSidebarGroupComponent,
    MnvSidebarItemComponent,
    MnvSidebarFooterComponent,
    MnvSidebarProfileComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuTriggerDirective,
    MnvSubmenuTriggerDirective,
  ],
  template: \`
    <div class="h-112 flex border border-default rounded-default overflow-hidden bg-background">
      <mnv-sidebar mode="desktop" title="Minerva" avatarIcon="graduation-cap">
        <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
          <input mnvInput type="search" size="sm" placeholder="Buscar..." />
        </mnv-sidebar-control>

        <mnv-sidebar-control icon="buildings" label="Selecionar campus">
          <select
            aria-label="Selecionar campus"
            class="${SELECT_CONTROL_CLASSES}"
          >
            <option value="central">Campus Central</option>
            <option value="norte">Campus Norte</option>
          </select>
        </mnv-sidebar-control>

        <mnv-sidebar-group label="Acadêmico">
          <a mnvSidebarItem href="/painel" icon="house" active>
            Painel
          </a>
          <a mnvSidebarItem href="/disciplinas" icon="books">
            Disciplinas
          </a>
          <a mnvSidebarItem href="/calendario" icon="calendar">
            Calendário
          </a>
        </mnv-sidebar-group>

        <mnv-sidebar-group label="Gestão" collapsible>
          <a mnvSidebarItem href="/turmas" icon="users">
            Turmas
          </a>
          <button mnvSidebarItem icon="gear" disabled>
            Configurações
          </button>
          <button
            mnvSidebarItem
            icon="dots-three"
            placement="right-start"
            [mnvMenuTrigger]="moreMenu"
          >
            Mais opções
          </button>
        </mnv-sidebar-group>

        <mnv-sidebar-footer>
          <button
            mnvSidebarProfile
            name="Ana Clara Souza"
            subtitle="ana.souza@minerva.edu.br"
            meta="Coordenadora Acadêmica"
            placement="right-end"
            [mnvMenuTrigger]="accountMenu"
          ></button>
          <button mnvSidebarItem icon="sign-out">
            Sair
          </button>
        </mnv-sidebar-footer>
      </mnv-sidebar>

      <main class="flex-1 min-w-0 p-4 bg-background">
        <p class="text-base font-semibold text-foreground">Painel acadêmico</p>
        <p class="mt-1 text-sm text-muted">
          Resumo do semestre, disciplinas em andamento e atividades recentes.
        </p>
      </main>

      <ng-template #moreMenu>
        <mnv-menu>
          <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportMenu">
            Exportar dados
          </button>
          <button mnvMenuItem icon="archive">Turmas arquivadas</button>
          <button mnvMenuItem icon="question">Central de ajuda</button>
        </mnv-menu>
      </ng-template>

      <ng-template #exportMenu>
        <mnv-menu>
          <button mnvMenuItem>Planilha (CSV)</button>
          <button mnvMenuItem>Relatório (PDF)</button>
        </mnv-menu>
      </ng-template>

      <ng-template #accountMenu>
        <mnv-menu>
          <button mnvMenuItem icon="user-circle">Meu perfil</button>
          <button mnvMenuItem icon="bell">Notificações</button>
          <button mnvMenuItem icon="sliders-horizontal">Preferências</button>
        </mnv-menu>
      </ng-template>
    </div>
  \`,
})
export class SidebarBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="h-112 flex border border-default rounded-default overflow-hidden bg-background">
        <mnv-sidebar mode="desktop" title="Minerva" avatarIcon="graduation-cap">
          <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
            <input mnvInput type="search" size="sm" placeholder="Buscar..." />
          </mnv-sidebar-control>

          <mnv-sidebar-control icon="buildings" label="Selecionar campus">
            <select
              aria-label="Selecionar campus"
              class="${SELECT_CONTROL_CLASSES}"
            >
              <option value="central">Campus Central</option>
              <option value="norte">Campus Norte</option>
            </select>
          </mnv-sidebar-control>

          <mnv-sidebar-group label="Acadêmico">
            <a mnvSidebarItem href="#painel" icon="house" active (click)="$event.preventDefault()">
              Painel
            </a>
            <a mnvSidebarItem href="#disciplinas" icon="books" (click)="$event.preventDefault()">
              Disciplinas
            </a>
            <a mnvSidebarItem href="#calendario" icon="calendar" (click)="$event.preventDefault()">
              Calendário
            </a>
          </mnv-sidebar-group>

          <mnv-sidebar-group label="Gestão" collapsible>
            <a mnvSidebarItem href="#turmas" icon="users" (click)="$event.preventDefault()">
              Turmas
            </a>
            <button mnvSidebarItem icon="gear" disabled>
              Configurações
            </button>
            <button
              mnvSidebarItem
              icon="dots-three"
              placement="right-start"
              [mnvMenuTrigger]="moreMenu"
            >
              Mais opções
            </button>
          </mnv-sidebar-group>

          <mnv-sidebar-footer>
            <button
              mnvSidebarProfile
              name="Ana Clara Souza"
              subtitle="ana.souza@minerva.edu.br"
              meta="Coordenadora Acadêmica"
              placement="right-end"
              [mnvMenuTrigger]="accountMenu"
            ></button>
            <button mnvSidebarItem icon="sign-out">
              Sair
            </button>
          </mnv-sidebar-footer>
        </mnv-sidebar>

        <main class="flex-1 min-w-0 p-4 bg-background">
          <p class="text-base font-semibold text-foreground">Painel acadêmico</p>
          <p class="mt-1 text-sm text-muted">
            Resumo do semestre, disciplinas em andamento e atividades recentes.
          </p>
        </main>

        <ng-template #moreMenu>
          <mnv-menu>
            <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportMenu">
              Exportar dados
            </button>
            <button mnvMenuItem icon="archive">Turmas arquivadas</button>
            <button mnvMenuItem icon="question">Central de ajuda</button>
          </mnv-menu>
        </ng-template>

        <ng-template #exportMenu>
          <mnv-menu>
            <button mnvMenuItem>Planilha (CSV)</button>
            <button mnvMenuItem>Relatório (PDF)</button>
          </mnv-menu>
        </ng-template>

        <ng-template #accountMenu>
          <mnv-menu>
            <button mnvMenuItem icon="user-circle">Meu perfil</button>
            <button mnvMenuItem icon="bell">Notificações</button>
            <button mnvMenuItem icon="sliders-horizontal">Preferências</button>
          </mnv-menu>
        </ng-template>
      </div>
    `,
  }),
};

export const DesktopAndCollapsed: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvInputDirective,
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuTriggerDirective,
  MnvSidebarComponent,
  MnvSidebarControlComponent,
  MnvSidebarFooterComponent,
  MnvSidebarGroupComponent,
  MnvSidebarItemComponent,
  MnvSidebarProfileComponent,
  MnvSubmenuTriggerDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-sidebar-desktop-collapsed',
  imports: [
    MnvInputDirective,
    MnvSidebarComponent,
    MnvSidebarControlComponent,
    MnvSidebarGroupComponent,
    MnvSidebarItemComponent,
    MnvSidebarFooterComponent,
    MnvSidebarProfileComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuTriggerDirective,
    MnvSubmenuTriggerDirective,
  ],
  template: \`
    <div class="flex flex-wrap items-start gap-default">
      <div class="h-112 border border-default rounded-default overflow-hidden bg-surface flex">
        <mnv-sidebar
          mode="desktop"
          title="Minerva"
          avatarIcon="graduation-cap"
          ariaLabel="Navegação expandida"
        >
          <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
            <input mnvInput type="search" size="sm" placeholder="Buscar..." />
          </mnv-sidebar-control>

          <mnv-sidebar-control icon="buildings" label="Selecionar campus">
            <select
              aria-label="Selecionar campus"
              class="${SELECT_CONTROL_CLASSES}"
            >
              <option value="central">Campus Central</option>
              <option value="norte">Campus Norte</option>
            </select>
          </mnv-sidebar-control>

          <mnv-sidebar-group label="Acadêmico">
            <a mnvSidebarItem href="/painel" icon="house" active>
              Painel
            </a>
            <a mnvSidebarItem href="/disciplinas" icon="books">
              Disciplinas
            </a>
          </mnv-sidebar-group>

          <mnv-sidebar-group label="Gestão" collapsible>
            <a mnvSidebarItem href="/turmas" icon="users">
              Turmas
            </a>
            <button mnvSidebarItem icon="gear" disabled>
              Configurações
            </button>
            <button
              mnvSidebarItem
              icon="dots-three"
              placement="right-start"
              [mnvMenuTrigger]="moreMenu"
            >
              Mais opções
            </button>
          </mnv-sidebar-group>

          <mnv-sidebar-footer>
            <button
              mnvSidebarProfile
              name="Ana Clara Souza"
              subtitle="ana.souza@minerva.edu.br"
              meta="Coordenadora Acadêmica"
              placement="right-end"
              [mnvMenuTrigger]="accountMenu"
            ></button>
            <button mnvSidebarItem icon="sign-out">
              Sair
            </button>
          </mnv-sidebar-footer>
        </mnv-sidebar>
      </div>

      <div class="h-112 border border-default rounded-default overflow-hidden bg-surface flex">
        <mnv-sidebar
          mode="desktop"
          [collapsed]="true"
          title="Minerva"
          avatarName="Minerva Scholar"
          ariaLabel="Navegação colapsada"
        >
          <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
            <input mnvInput type="search" size="sm" placeholder="Buscar..." />
          </mnv-sidebar-control>

          <mnv-sidebar-control icon="buildings" label="Selecionar campus">
            <select
              aria-label="Selecionar campus"
              class="${SELECT_CONTROL_CLASSES}"
            >
              <option value="central">Campus Central</option>
              <option value="norte">Campus Norte</option>
            </select>
          </mnv-sidebar-control>

          <mnv-sidebar-group label="Acadêmico">
            <a mnvSidebarItem href="/painel" icon="house" active tooltip="Painel inicial">
              Painel
            </a>
            <a mnvSidebarItem href="/disciplinas" icon="books">
              Disciplinas
            </a>
          </mnv-sidebar-group>

          <mnv-sidebar-group label="Gestão" collapsible>
            <a mnvSidebarItem href="/turmas" icon="users">
              Turmas
            </a>
            <button mnvSidebarItem icon="gear" disabled>
              Configurações
            </button>
            <button
              mnvSidebarItem
              icon="dots-three"
              placement="right-start"
              [mnvMenuTrigger]="moreMenu"
            >
              Mais opções
            </button>
          </mnv-sidebar-group>

          <mnv-sidebar-footer>
            <button
              mnvSidebarProfile
              name="Ana Clara Souza"
              subtitle="ana.souza@minerva.edu.br"
              meta="Coordenadora Acadêmica"
              placement="right-end"
              [mnvMenuTrigger]="accountMenu"
            ></button>
            <button mnvSidebarItem icon="sign-out">
              Sair
            </button>
          </mnv-sidebar-footer>
        </mnv-sidebar>
      </div>

      <ng-template #moreMenu>
        <mnv-menu>
          <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportMenu">
            Exportar dados
          </button>
          <button mnvMenuItem icon="archive">Turmas arquivadas</button>
          <button mnvMenuItem icon="question">Central de ajuda</button>
        </mnv-menu>
      </ng-template>

      <ng-template #exportMenu>
        <mnv-menu>
          <button mnvMenuItem>Planilha (CSV)</button>
          <button mnvMenuItem>Relatório (PDF)</button>
        </mnv-menu>
      </ng-template>

      <ng-template #accountMenu>
        <mnv-menu>
          <button mnvMenuItem icon="user-circle">Meu perfil</button>
          <button mnvMenuItem icon="bell">Notificações</button>
          <button mnvMenuItem icon="sliders-horizontal">Preferências</button>
        </mnv-menu>
      </ng-template>
    </div>
  \`,
})
export class SidebarDesktopAndCollapsedComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-default">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Expandida</span>
          <div class="h-112 border border-default rounded-default overflow-hidden bg-surface flex">
            <mnv-sidebar
              mode="desktop"
              title="Minerva"
              avatarIcon="graduation-cap"
              ariaLabel="Navegação expandida"
            >
              <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
                <input mnvInput type="search" size="sm" placeholder="Buscar..." />
              </mnv-sidebar-control>

              <mnv-sidebar-control icon="buildings" label="Selecionar campus">
                <select
                  aria-label="Selecionar campus"
                  class="${SELECT_CONTROL_CLASSES}"
                >
                  <option value="central">Campus Central</option>
                  <option value="norte">Campus Norte</option>
                </select>
              </mnv-sidebar-control>

              <mnv-sidebar-group label="Acadêmico">
                <a mnvSidebarItem href="#painel" icon="house" active (click)="$event.preventDefault()">
                  Painel
                </a>
                <a mnvSidebarItem href="#disciplinas" icon="books" (click)="$event.preventDefault()">
                  Disciplinas
                </a>
              </mnv-sidebar-group>

              <mnv-sidebar-group label="Gestão" collapsible>
                <a mnvSidebarItem href="#turmas" icon="users" (click)="$event.preventDefault()">
                  Turmas
                </a>
                <button mnvSidebarItem icon="gear" disabled>
                  Configurações
                </button>
                <button
                  mnvSidebarItem
                  icon="dots-three"
                  placement="right-start"
                  [mnvMenuTrigger]="moreMenu"
                >
                  Mais opções
                </button>
              </mnv-sidebar-group>

              <mnv-sidebar-footer>
                <button
                  mnvSidebarProfile
                  name="Ana Clara Souza"
                  subtitle="ana.souza@minerva.edu.br"
                  meta="Coordenadora Acadêmica"
                  placement="right-end"
                  [mnvMenuTrigger]="accountMenu"
                ></button>
                <button mnvSidebarItem icon="sign-out">
                  Sair
                </button>
              </mnv-sidebar-footer>
            </mnv-sidebar>
          </div>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">Colapsada</span>
          <div class="h-112 border border-default rounded-default overflow-hidden bg-surface flex">
            <mnv-sidebar
              mode="desktop"
              [collapsed]="true"
              title="Minerva"
              avatarName="Minerva Scholar"
              ariaLabel="Navegação colapsada"
            >
              <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
                <input mnvInput type="search" size="sm" placeholder="Buscar..." />
              </mnv-sidebar-control>

              <mnv-sidebar-control icon="buildings" label="Selecionar campus">
                <select
                  aria-label="Selecionar campus"
                  class="${SELECT_CONTROL_CLASSES}"
                >
                  <option value="central">Campus Central</option>
                  <option value="norte">Campus Norte</option>
                </select>
              </mnv-sidebar-control>

              <mnv-sidebar-group label="Acadêmico">
                <a
                  mnvSidebarItem
                  href="#painel"
                  icon="house"
                  active
                  tooltip="Painel inicial"
                  (click)="$event.preventDefault()"
                >
                  Painel
                </a>
                <a mnvSidebarItem href="#disciplinas" icon="books" (click)="$event.preventDefault()">
                  Disciplinas
                </a>
              </mnv-sidebar-group>

              <mnv-sidebar-group label="Gestão" collapsible>
                <a mnvSidebarItem href="#turmas" icon="users" (click)="$event.preventDefault()">
                  Turmas
                </a>
                <button mnvSidebarItem icon="gear" disabled>
                  Configurações
                </button>
                <button
                  mnvSidebarItem
                  icon="dots-three"
                  placement="right-start"
                  [mnvMenuTrigger]="moreMenu"
                >
                  Mais opções
                </button>
              </mnv-sidebar-group>

              <mnv-sidebar-footer>
                <button
                  mnvSidebarProfile
                  name="Ana Clara Souza"
                  subtitle="ana.souza@minerva.edu.br"
                  meta="Coordenadora Acadêmica"
                  placement="right-end"
                  [mnvMenuTrigger]="accountMenu"
                ></button>
                <button mnvSidebarItem icon="sign-out">
                  Sair
                </button>
              </mnv-sidebar-footer>
            </mnv-sidebar>
          </div>
        </div>

        <ng-template #moreMenu>
          <mnv-menu>
            <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportMenu">
              Exportar dados
            </button>
            <button mnvMenuItem icon="archive">Turmas arquivadas</button>
            <button mnvMenuItem icon="question">Central de ajuda</button>
          </mnv-menu>
        </ng-template>

        <ng-template #exportMenu>
          <mnv-menu>
            <button mnvMenuItem>Planilha (CSV)</button>
            <button mnvMenuItem>Relatório (PDF)</button>
          </mnv-menu>
        </ng-template>

        <ng-template #accountMenu>
          <mnv-menu>
            <button mnvMenuItem icon="user-circle">Meu perfil</button>
            <button mnvMenuItem icon="bell">Notificações</button>
            <button mnvMenuItem icon="sliders-horizontal">Preferências</button>
          </mnv-menu>
        </ng-template>
      </div>
    `,
  }),
};

export const MobileNavbar: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import {
  MnvInputDirective,
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuTriggerDirective,
  MnvSidebarComponent,
  MnvSidebarControlComponent,
  MnvSidebarFooterComponent,
  MnvSidebarGroupComponent,
  MnvSidebarItemComponent,
  MnvSidebarProfileComponent,
  MnvSubmenuTriggerDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-sidebar-mobile-navbar',
  imports: [
    MnvInputDirective,
    MnvSidebarComponent,
    MnvSidebarControlComponent,
    MnvSidebarGroupComponent,
    MnvSidebarItemComponent,
    MnvSidebarFooterComponent,
    MnvSidebarProfileComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuTriggerDirective,
    MnvSubmenuTriggerDirective,
  ],
  template: \`
    <div class="max-w-sm border border-default rounded-default overflow-hidden bg-background min-h-96 flex flex-col">
      <mnv-sidebar
        mode="mobile"
        title="Minerva"
        avatarIcon="graduation-cap"
        ariaLabel="Navegação mobile"
      >
        <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
          <input mnvInput type="search" size="sm" placeholder="Buscar..." />
        </mnv-sidebar-control>

        <mnv-sidebar-control icon="buildings" label="Selecionar campus">
          <select
            aria-label="Selecionar campus"
            class="${SELECT_CONTROL_CLASSES}"
          >
            <option value="central">Campus Central</option>
            <option value="norte">Campus Norte</option>
          </select>
        </mnv-sidebar-control>

        <mnv-sidebar-group label="Acadêmico">
          <a mnvSidebarItem href="/painel" icon="house" active>
            Painel
          </a>
          <a mnvSidebarItem href="/disciplinas" icon="books">
            Disciplinas
          </a>
          <a mnvSidebarItem href="/calendario" icon="calendar">
            Calendário
          </a>
        </mnv-sidebar-group>

        <mnv-sidebar-group label="Gestão" collapsible>
          <a mnvSidebarItem href="/turmas" icon="users">
            Turmas
          </a>
          <button mnvSidebarItem icon="gear" disabled>
            Configurações
          </button>
          <button
            mnvSidebarItem
            icon="dots-three"
            placement="bottom-start"
            [mnvMenuTrigger]="moreMenu"
          >
            Mais opções
          </button>
        </mnv-sidebar-group>

        <mnv-sidebar-footer>
          <button
            mnvSidebarProfile
            name="Ana Clara Souza"
            subtitle="ana.souza@minerva.edu.br"
            meta="Coordenadora Acadêmica"
            placement="bottom-end"
            [mnvMenuTrigger]="accountMenu"
          ></button>
          <button mnvSidebarItem icon="sign-out">
            Sair
          </button>
        </mnv-sidebar-footer>
      </mnv-sidebar>

      <main class="flex-1 p-4 flex flex-col gap-tight">
        <p class="text-base font-semibold text-foreground">Portal do aluno</p>
        <p class="text-sm text-muted">
          A barra superior exibe menu, avatar com título e o rodapé compacto à direita. Ao abrir o menu, o drawer desliza suavemente exibindo o rodapé completo no interior. O perfil e o item Mais opções abrem menus flutuantes, e escolher uma opção fecha o drawer.
        </p>
      </main>

      <ng-template #moreMenu>
        <mnv-menu>
          <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportMenu">
            Exportar dados
          </button>
          <button mnvMenuItem icon="archive">Turmas arquivadas</button>
          <button mnvMenuItem icon="question">Central de ajuda</button>
        </mnv-menu>
      </ng-template>

      <ng-template #exportMenu>
        <mnv-menu>
          <button mnvMenuItem>Planilha (CSV)</button>
          <button mnvMenuItem>Relatório (PDF)</button>
        </mnv-menu>
      </ng-template>

      <ng-template #accountMenu>
        <mnv-menu>
          <button mnvMenuItem icon="user-circle">Meu perfil</button>
          <button mnvMenuItem icon="bell">Notificações</button>
          <button mnvMenuItem icon="sliders-horizontal">Preferências</button>
        </mnv-menu>
      </ng-template>
    </div>
  \`,
})
export class SidebarMobileNavbarComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="max-w-sm border border-default rounded-default overflow-hidden bg-background min-h-96 flex flex-col">
        <mnv-sidebar
          mode="mobile"
          title="Minerva"
          avatarIcon="graduation-cap"
          ariaLabel="Navegação mobile"
        >
          <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
            <input mnvInput type="search" size="sm" placeholder="Buscar..." />
          </mnv-sidebar-control>

          <mnv-sidebar-control icon="buildings" label="Selecionar campus">
            <select
              aria-label="Selecionar campus"
              class="${SELECT_CONTROL_CLASSES}"
            >
              <option value="central">Campus Central</option>
              <option value="norte">Campus Norte</option>
            </select>
          </mnv-sidebar-control>

          <mnv-sidebar-group label="Acadêmico">
            <a mnvSidebarItem href="#painel" icon="house" active (click)="$event.preventDefault()">
              Painel
            </a>
            <a mnvSidebarItem href="#disciplinas" icon="books" (click)="$event.preventDefault()">
              Disciplinas
            </a>
            <a mnvSidebarItem href="#calendario" icon="calendar" (click)="$event.preventDefault()">
              Calendário
            </a>
          </mnv-sidebar-group>

          <mnv-sidebar-group label="Gestão" collapsible>
            <a mnvSidebarItem href="#turmas" icon="users" (click)="$event.preventDefault()">
              Turmas
            </a>
            <button mnvSidebarItem icon="gear" disabled>
              Configurações
            </button>
            <button
              mnvSidebarItem
              icon="dots-three"
              placement="bottom-start"
              [mnvMenuTrigger]="moreMenu"
            >
              Mais opções
            </button>
          </mnv-sidebar-group>

          <mnv-sidebar-footer>
            <button
              mnvSidebarProfile
              name="Ana Clara Souza"
              subtitle="ana.souza@minerva.edu.br"
              meta="Coordenadora Acadêmica"
              placement="bottom-end"
              [mnvMenuTrigger]="accountMenu"
            ></button>
            <button mnvSidebarItem icon="sign-out">
              Sair
            </button>
          </mnv-sidebar-footer>
        </mnv-sidebar>

        <main class="flex-1 p-4 flex flex-col gap-tight">
          <p class="text-base font-semibold text-foreground">Portal do aluno</p>
          <p class="text-sm text-muted">
            A barra superior exibe menu, avatar com título e o rodapé compacto à direita. Ao abrir o menu, o drawer desliza suavemente exibindo o rodapé completo no interior. O perfil e o item Mais opções abrem menus flutuantes, e escolher uma opção fecha o drawer.
          </p>
        </main>

        <ng-template #moreMenu>
          <mnv-menu>
            <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportMenu">
              Exportar dados
            </button>
            <button mnvMenuItem icon="archive">Turmas arquivadas</button>
            <button mnvMenuItem icon="question">Central de ajuda</button>
          </mnv-menu>
        </ng-template>

        <ng-template #exportMenu>
          <mnv-menu>
            <button mnvMenuItem>Planilha (CSV)</button>
            <button mnvMenuItem>Relatório (PDF)</button>
          </mnv-menu>
        </ng-template>

        <ng-template #accountMenu>
          <mnv-menu>
            <button mnvMenuItem icon="user-circle">Meu perfil</button>
            <button mnvMenuItem icon="bell">Notificações</button>
            <button mnvMenuItem icon="sliders-horizontal">Preferências</button>
          </mnv-menu>
        </ng-template>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    mode: 'responsive',
    collapsed: false,
    collapsible: true,
    title: 'Minerva',
    avatarSrc: '',
    avatarName: '',
    avatarIcon: 'graduation-cap',
    avatarShape: 'rounded',
    ariaLabel: 'Navegação principal',
  },
  parameters: {
    layout: 'fullscreen',
    controls: {
      include: [
        'mode',
        'collapsed',
        'collapsible',
        'title',
        'avatarSrc',
        'avatarName',
        'avatarIcon',
        'avatarShape',
        'ariaLabel',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvInputDirective,
  MnvMenuComponent,
  MnvMenuItemComponent,
  MnvMenuTriggerDirective,
  MnvSidebarComponent,
  MnvSidebarControlComponent,
  MnvSidebarFooterComponent,
  MnvSidebarGroupComponent,
  MnvSidebarItemComponent,
  MnvSidebarProfileComponent,
  MnvSubmenuTriggerDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-sidebar-playground',
  imports: [
    MnvInputDirective,
    MnvSidebarComponent,
    MnvSidebarControlComponent,
    MnvSidebarGroupComponent,
    MnvSidebarItemComponent,
    MnvSidebarFooterComponent,
    MnvSidebarProfileComponent,
    MnvMenuComponent,
    MnvMenuItemComponent,
    MnvMenuTriggerDirective,
    MnvSubmenuTriggerDirective,
  ],
  template: \`
    <div class="min-h-screen flex flex-col md:flex-row bg-background">
      <mnv-sidebar
        mode="responsive"
        [collapsed]="false"
        [collapsible]="true"
        title="Minerva"
        avatarIcon="graduation-cap"
        avatarShape="rounded"
        ariaLabel="Navegação principal"
      >
        <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
          <input mnvInput type="search" size="sm" placeholder="Buscar..." />
        </mnv-sidebar-control>

        <mnv-sidebar-control icon="buildings" label="Selecionar campus">
          <select
            aria-label="Selecionar campus"
            class="${SELECT_CONTROL_CLASSES}"
          >
            <option value="central">Campus Central</option>
            <option value="norte">Campus Norte</option>
          </select>
        </mnv-sidebar-control>

        <mnv-sidebar-group label="Acadêmico">
          <a
            mnvSidebarItem
            href="#dashboard"
            icon="house"
            [active]="activeItem() === 'dashboard'"
            (click)="selectItem('dashboard', $event)"
          >
            Painel
          </a>
          <a
            mnvSidebarItem
            href="#courses"
            icon="books"
            [active]="activeItem() === 'courses'"
            (click)="selectItem('courses', $event)"
          >
            Disciplinas
          </a>
          <a
            mnvSidebarItem
            href="#calendar"
            icon="calendar"
            [active]="activeItem() === 'calendar'"
            (click)="selectItem('calendar', $event)"
          >
            Calendário
          </a>
        </mnv-sidebar-group>

        <mnv-sidebar-group label="Gestão" collapsible>
          <a
            mnvSidebarItem
            href="#classes"
            icon="users"
            [active]="activeItem() === 'classes'"
            (click)="selectItem('classes', $event)"
          >
            Turmas
          </a>
          <button mnvSidebarItem icon="gear" disabled>
            Configurações
          </button>
          <button
            mnvSidebarItem
            icon="dots-three"
            placement="right-start"
            [mnvMenuTrigger]="moreMenu"
          >
            Mais opções
          </button>
        </mnv-sidebar-group>

        <mnv-sidebar-footer>
          <button
            mnvSidebarProfile
            name="Ana Clara Souza"
            subtitle="ana.souza@minerva.edu.br"
            meta="Coordenadora Acadêmica"
            placement="right-end"
            [mnvMenuTrigger]="accountMenu"
          ></button>
          <button mnvSidebarItem icon="sign-out">
            Sair
          </button>
        </mnv-sidebar-footer>
      </mnv-sidebar>

      <main class="flex-1 min-w-0 p-6 bg-background">
        <h1 class="text-xl font-semibold text-foreground">
          {{ sectionTitles[activeItem()] }}
        </h1>
        <p class="mt-1 text-sm text-muted">
          Conteúdo principal da página simulada.
        </p>
      </main>

      <ng-template #moreMenu>
        <mnv-menu>
          <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportMenu">
            Exportar dados
          </button>
          <button mnvMenuItem icon="archive">Turmas arquivadas</button>
          <button mnvMenuItem icon="question">Central de ajuda</button>
        </mnv-menu>
      </ng-template>

      <ng-template #exportMenu>
        <mnv-menu>
          <button mnvMenuItem>Planilha (CSV)</button>
          <button mnvMenuItem>Relatório (PDF)</button>
        </mnv-menu>
      </ng-template>

      <ng-template #accountMenu>
        <mnv-menu>
          <button mnvMenuItem icon="user-circle">Meu perfil</button>
          <button mnvMenuItem icon="bell">Notificações</button>
          <button mnvMenuItem icon="sliders-horizontal">Preferências</button>
        </mnv-menu>
      </ng-template>
    </div>
  \`,
})
export class SidebarPlaygroundComponent {
  readonly activeItem = signal('dashboard');
  readonly sectionTitles: Record<string, string> = {
    dashboard: 'Painel',
    courses: 'Disciplinas',
    calendar: 'Calendário',
    classes: 'Turmas',
  };

  selectItem(item: string, event: Event): void {
    event.preventDefault();
    this.activeItem.set(item);
  }
}`,
      },
    },
  },
  render: (args) => {
    const activeItem = signal('dashboard');

    return {
      props: {
        ...args,
        activeItem,
        sectionTitles: PLAYGROUND_SECTION_TITLES,
        selectItem: (item: string, event: Event) => {
          event.preventDefault();
          activeItem.set(item);
        },
      },
      template: `
        <div
          [class]="
            mode === 'mobile'
              ? 'h-screen min-h-112 flex flex-col bg-background'
              : mode === 'desktop'
                ? 'h-screen min-h-112 flex bg-background'
                : 'h-screen min-h-112 flex flex-col md:flex-row bg-background'
          "
        >
          <mnv-sidebar
            [mode]="mode"
            [collapsed]="collapsed"
            [collapsible]="collapsible"
            [title]="title"
            [avatarSrc]="avatarSrc || undefined"
            [avatarName]="avatarName || undefined"
            [avatarIcon]="avatarIcon || undefined"
            [avatarShape]="avatarShape"
            [ariaLabel]="ariaLabel"
          >
            <mnv-sidebar-control icon="magnifying-glass" label="Buscar">
              <input mnvInput type="search" size="sm" placeholder="Buscar..." />
            </mnv-sidebar-control>

            <mnv-sidebar-control icon="buildings" label="Selecionar campus">
              <select
                aria-label="Selecionar campus"
                class="${SELECT_CONTROL_CLASSES}"
              >
                <option value="central">Campus Central</option>
                <option value="norte">Campus Norte</option>
              </select>
            </mnv-sidebar-control>

            <mnv-sidebar-group label="Acadêmico">
              <a
                mnvSidebarItem
                href="#dashboard"
                icon="house"
                [active]="activeItem() === 'dashboard'"
                (click)="selectItem('dashboard', $event)"
              >
                Painel
              </a>
              <a
                mnvSidebarItem
                href="#courses"
                icon="books"
                [active]="activeItem() === 'courses'"
                (click)="selectItem('courses', $event)"
              >
                Disciplinas
              </a>
              <a
                mnvSidebarItem
                href="#calendar"
                icon="calendar"
                [active]="activeItem() === 'calendar'"
                (click)="selectItem('calendar', $event)"
              >
                Calendário
              </a>
            </mnv-sidebar-group>

            <mnv-sidebar-group label="Gestão" collapsible>
              <a
                mnvSidebarItem
                href="#classes"
                icon="users"
                [active]="activeItem() === 'classes'"
                (click)="selectItem('classes', $event)"
              >
                Turmas
              </a>
              <button mnvSidebarItem icon="gear" disabled>
                Configurações
              </button>
              <button
                mnvSidebarItem
                icon="dots-three"
                placement="right-start"
                [mnvMenuTrigger]="moreMenu"
              >
                Mais opções
              </button>
            </mnv-sidebar-group>

            <mnv-sidebar-footer>
              <button
                mnvSidebarProfile
                name="Ana Clara Souza"
                subtitle="ana.souza@minerva.edu.br"
                meta="Coordenadora Acadêmica"
                placement="right-end"
                [mnvMenuTrigger]="accountMenu"
              ></button>
              <button mnvSidebarItem icon="sign-out">
                Sair
              </button>
            </mnv-sidebar-footer>
          </mnv-sidebar>

          <main class="flex-1 min-w-0 overflow-y-auto p-6 bg-background flex flex-col gap-default">
            <header class="flex flex-col gap-1">
              <h1 class="text-xl font-semibold text-foreground">
                {{ sectionTitles[activeItem()] }}
              </h1>
              <p class="text-sm text-muted">
                Simulação em tela cheia do shell de navegação. Use as ferramentas do Storybook para validar cada cenário:
              </p>
            </header>

            <section class="max-w-2xl rounded-default border border-default bg-surface p-4 flex flex-col gap-3">
              <h2 class="text-base font-semibold text-foreground">Como testar os cenários</h2>
              <ul class="list-disc pl-5 flex flex-col gap-1.5 text-sm text-muted">
                <li>
                  <strong class="text-foreground">Viewport (barra superior):</strong> alterne entre tamanhos desktop e mobile com <code class="font-mono text-xs text-foreground">mode="responsive"</code> para ver a barra lateral se transformar em navbar superior com drawer.
                </li>
                <li>
                  <strong class="text-foreground">Controls (painel inferior):</strong> teste <code class="font-mono text-xs text-foreground">mode</code>, <code class="font-mono text-xs text-foreground">collapsed</code>, <code class="font-mono text-xs text-foreground">collapsible</code>, <code class="font-mono text-xs text-foreground">title</code> e as opções de avatar (<code class="font-mono text-xs text-foreground">avatarSrc</code>, <code class="font-mono text-xs text-foreground">avatarName</code>, <code class="font-mono text-xs text-foreground">avatarIcon</code> e <code class="font-mono text-xs text-foreground">avatarShape</code>).
                </li>
                <li>
                  <strong class="text-foreground">Marca e Tema (barra superior):</strong> alterne entre <code class="font-mono text-xs text-foreground">Base</code> / <code class="font-mono text-xs text-foreground">Minerva</code> e <code class="font-mono text-xs text-foreground">Light</code> / <code class="font-mono text-xs text-foreground">Dark</code> para validar contraste e estados de hover/foco.
                </li>
                <li>
                  <strong class="text-foreground">Interações diretas:</strong> recolha a barra no desktop e passe o cursor sobre o avatar do cabeçalho para revelar o botão de expandir; clique nos ícones de busca/campus no modo compacto para expandir; no mobile, abra o drawer e feche pelo botão, clique fora, clique em um item ou tecla <code class="font-mono text-xs text-foreground">Esc</code>.
                </li>
                <li>
                  <strong class="text-foreground">Menus flutuantes:</strong> clique no perfil do rodapé ou em <strong class="text-foreground">Mais opções</strong>; no mobile, o drawer só fecha ao escolher uma opção, e <code class="font-mono text-xs text-foreground">Esc</code> fecha primeiro o menu.
                </li>
              </ul>
            </section>
          </main>

          <ng-template #moreMenu>
            <mnv-menu>
              <button mnvMenuItem icon="download-simple" [mnvSubmenuTrigger]="exportMenu">
                Exportar dados
              </button>
              <button mnvMenuItem icon="archive">Turmas arquivadas</button>
              <button mnvMenuItem icon="question">Central de ajuda</button>
            </mnv-menu>
          </ng-template>

          <ng-template #exportMenu>
            <mnv-menu>
              <button mnvMenuItem>Planilha (CSV)</button>
              <button mnvMenuItem>Relatório (PDF)</button>
            </mnv-menu>
          </ng-template>

          <ng-template #accountMenu>
            <mnv-menu>
              <button mnvMenuItem icon="user-circle">Meu perfil</button>
              <button mnvMenuItem icon="bell">Notificações</button>
              <button mnvMenuItem icon="sliders-horizontal">Preferências</button>
            </mnv-menu>
          </ng-template>
        </div>
      `,
    };
  },
};
