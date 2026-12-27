import { Component } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

@Component({
  selector: 'mnv-grid-foundation',
  template: `
    <div class="min-h-screen bg-background text-foreground py-section space-y-10">
      <div class="w-full max-w-page-wide mx-auto px-default md:px-section space-y-10">
        <!-- Cabeçalho + indicador ao vivo do breakpoint atual -->
        <div class="flex flex-col gap-default md:flex-row md:items-center md:justify-between">
          <p class="text-sm text-muted max-w-2xl">
            Teoria do sistema de grid, breakpoints mobile-first e larguras máximas de página.
            Redimensione a janela ou alterne o <strong class="text-foreground">Viewport</strong> na
            barra superior do Storybook para ver os breakpoints, as colunas e os contêineres
            responderem ao vivo.
          </p>

          <div
            class="shrink-0 rounded-default border border-primary/40 bg-primary-soft px-3 py-2 flex items-center gap-tight"
          >
            <span class="size-2 rounded-full bg-primary"></span>
            <span class="font-mono text-xs font-semibold text-primary-soft-fg">
              Viewport atual:
              <span class="inline sm:hidden">base (&lt; 640px · 4 cols)</span>
              <span class="hidden sm:inline md:hidden">sm (640–767px · 4 cols)</span>
              <span class="hidden md:inline lg:hidden">md (768–1023px · 8 cols)</span>
              <span class="hidden lg:inline xl:hidden">lg (1024–1279px · 12 cols)</span>
              <span class="hidden xl:inline">xl (≥ 1280px · 12 cols)</span>
            </span>
          </div>
        </div>

        <!-- 1. Breakpoints (mobile-first, sem scroll horizontal) -->
        <section class="space-y-4">
          <div>
            <h2 class="text-lg font-semibold text-foreground">Breakpoints (mobile-first)</h2>
            <p class="text-sm text-muted mt-1">
              Os tokens <code class="font-mono text-xs">--mnv-breakpoint-*</code> funcionam com
              <code class="font-mono text-xs">min-width</code>: conforme a largura da tela cresce,
              cada faixa vai sendo ativada em cascata da esquerda para a direita.
            </p>
          </div>

          <div class="rounded-default border border-default bg-surface p-default space-y-4">
            <!-- base -->
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-tight">
                <div class="flex items-center gap-tight">
                  <code class="font-mono text-xs font-semibold text-foreground">base</code>
                  <span class="text-xs text-muted">4 colunas · navbar mobile</span>
                </div>
                <div class="flex items-center gap-tight">
                  <span class="font-mono text-xs text-muted">0px+</span>
                  <span
                    class="inline-flex rounded-default bg-primary-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary-soft-fg"
                  >
                    Ativo
                  </span>
                </div>
              </div>
              <div class="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                <div class="h-full w-1/4 rounded-full bg-primary"></div>
              </div>
            </div>

            <!-- sm -->
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-tight">
                <div class="flex items-center gap-tight">
                  <code class="font-mono text-xs font-semibold text-foreground">sm:</code>
                  <span class="text-xs text-muted">4 colunas · gutter padrão (16px)</span>
                </div>
                <div class="flex items-center gap-tight">
                  <span class="font-mono text-xs text-muted">40rem · 640px</span>
                  <span
                    class="hidden sm:inline-flex rounded-default bg-primary-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary-soft-fg"
                  >
                    Ativo
                  </span>
                </div>
              </div>
              <div class="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                <div
                  class="h-full w-2/5 rounded-full bg-border-hover sm:bg-primary transition-colors"
                ></div>
              </div>
            </div>

            <!-- md -->
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-tight">
                <div class="flex items-center gap-tight">
                  <code class="font-mono text-xs font-semibold text-foreground">md:</code>
                  <span class="text-xs text-muted">8 colunas · tablet e sidebar compacta</span>
                </div>
                <div class="flex items-center gap-tight">
                  <span class="font-mono text-xs text-muted">48rem · 768px</span>
                  <span
                    class="hidden md:inline-flex rounded-default bg-primary-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary-soft-fg"
                  >
                    Ativo
                  </span>
                </div>
              </div>
              <div class="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                <div
                  class="h-full w-3/5 rounded-full bg-border-hover md:bg-primary transition-colors"
                ></div>
              </div>
            </div>

            <!-- lg -->
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-tight">
                <div class="flex items-center gap-tight">
                  <code class="font-mono text-xs font-semibold text-foreground">lg:</code>
                  <span class="text-xs text-muted">12 colunas · desktop e sidebar expandida</span>
                </div>
                <div class="flex items-center gap-tight">
                  <span class="font-mono text-xs text-muted">64rem · 1024px</span>
                  <span
                    class="hidden lg:inline-flex rounded-default bg-primary-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary-soft-fg"
                  >
                    Ativo
                  </span>
                </div>
              </div>
              <div class="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                <div
                  class="h-full w-4/5 rounded-full bg-border-hover lg:bg-primary transition-colors"
                ></div>
              </div>
            </div>

            <!-- xl -->
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-tight">
                <div class="flex items-center gap-tight">
                  <code class="font-mono text-xs font-semibold text-foreground">xl:</code>
                  <span class="text-xs text-muted">12 colunas · desktop amplo</span>
                </div>
                <div class="flex items-center gap-tight">
                  <span class="font-mono text-xs text-muted">80rem · 1280px</span>
                  <span
                    class="hidden xl:inline-flex rounded-default bg-primary-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary-soft-fg"
                  >
                    Ativo
                  </span>
                </div>
              </div>
              <div class="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                <div
                  class="h-full w-full rounded-full bg-border-hover xl:bg-primary transition-colors"
                ></div>
              </div>
            </div>
          </div>
        </section>

        <hr class="border-default" />

        <!-- 2. Malha responsiva REAL ao vivo (4 / 8 / 12 colunas) -->
        <section class="space-y-4">
          <div>
            <h2 class="text-lg font-semibold text-foreground">
              Malha responsiva ao vivo (4 / 8 / 12 colunas)
            </h2>
            <p class="text-sm text-muted mt-1">
              Esta seção usa
              <code class="font-mono text-xs"
                >grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-3 sm:gap-default</code
              >
              reais. Observe as colunas e os blocos se reorganizarem ao mudar o tamanho da tela.
            </p>
          </div>

          <div class="rounded-default border border-default bg-surface p-default space-y-default">
            <!-- Régua real de colunas visíveis na viewport atual -->
            <div class="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-3 sm:gap-default">
              @for (col of mobileCols; track col) {
                <div
                  class="h-8 rounded-default bg-primary-soft text-primary-soft-fg font-mono text-xs font-semibold flex items-center justify-center"
                >
                  {{ col }}
                </div>
              }
              @for (col of tabletCols; track col) {
                <div
                  class="hidden md:flex h-8 rounded-default bg-primary-soft text-primary-soft-fg font-mono text-xs font-semibold items-center justify-center"
                >
                  {{ col }}
                </div>
              }
              @for (col of desktopCols; track col) {
                <div
                  class="hidden lg:flex h-8 rounded-default bg-primary-soft text-primary-soft-fg font-mono text-xs font-semibold items-center justify-center"
                >
                  {{ col }}
                </div>
              }
            </div>

            <!-- 3 cards que empilham no mobile, 2+1 no tablet e 3 lado a lado no desktop -->
            <div class="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-3 sm:gap-default">
              <div
                class="col-span-4 rounded-default border border-default bg-background p-3 space-y-1"
              >
                <div class="font-mono text-[11px] text-muted">col-span-4</div>
                <div class="text-sm font-semibold text-foreground">Card 1</div>
                <div class="text-xs text-muted">100% mobile · 50% md · 33% lg</div>
              </div>
              <div
                class="col-span-4 rounded-default border border-default bg-background p-3 space-y-1"
              >
                <div class="font-mono text-[11px] text-muted">col-span-4</div>
                <div class="text-sm font-semibold text-foreground">Card 2</div>
                <div class="text-xs text-muted">100% mobile · 50% md · 33% lg</div>
              </div>
              <div
                class="col-span-4 md:col-span-8 lg:col-span-4 rounded-default border border-default bg-background p-3 space-y-1"
              >
                <div class="font-mono text-[11px] text-muted">
                  col-span-4 md:col-span-8 lg:col-span-4
                </div>
                <div class="text-sm font-semibold text-foreground">Card 3</div>
                <div class="text-xs text-muted">100% mobile · 100% md · 33% lg</div>
              </div>
            </div>

            <!-- Composição assimétrica responsiva -->
            <div class="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-3 sm:gap-default">
              <div
                class="col-span-4 md:col-span-5 lg:col-span-8 rounded-default border border-default bg-background p-3 min-h-20 flex flex-col justify-between gap-tight"
              >
                <span class="font-mono text-[11px] text-muted"
                  >col-span-4 md:col-span-5 lg:col-span-8</span
                >
                <span class="text-xs text-foreground font-medium"
                  >Conteúdo principal (empilha no mobile, 5/8 no tablet, 8/12 no desktop)</span
                >
              </div>
              <div
                class="col-span-4 md:col-span-3 lg:col-span-4 rounded-default border border-default bg-surface-muted p-3 min-h-20 flex flex-col justify-between gap-tight"
              >
                <span class="font-mono text-[11px] text-muted"
                  >col-span-4 md:col-span-3 lg:col-span-4</span
                >
                <span class="text-xs text-foreground font-medium"
                  >Painel auxiliar (empilha no mobile, 3/8 no tablet, 4/12 no desktop)</span
                >
              </div>
            </div>
          </div>
        </section>

        <hr class="border-default" />

        <!-- 3. Larguras máximas reais de página -->
        <section class="space-y-4">
          <div>
            <h2 class="text-lg font-semibold text-foreground">
              Larguras máximas de página (tamanho real)
            </h2>
            <p class="text-sm text-muted mt-1">
              Os blocos abaixo aplicam as classes reais
              <code class="font-mono text-xs">max-w-page-*</code> centralizadas com
              <code class="font-mono text-xs">mx-auto</code>. Em telas pequenas, todos ocupam 100%
              com margem segura; em telas amplas, cada perfil estaciona no seu limite semântico.
            </p>
          </div>
        </section>
      </div>

      <!-- Faixa de largura total real para comparar os containers sem teto artificial -->
      <div class="w-full px-default md:px-section space-y-3">
        @for (container of containers; track container.profile) {
          <div
            class="w-full rounded-default border border-dashed border-default bg-surface-muted/60 py-tight"
          >
            <div
              class="w-full mx-auto rounded-default border border-primary/40 bg-surface px-default py-3 shadow-sm"
              [class]="container.maxWidthClass"
            >
              <div class="flex flex-wrap items-baseline justify-between gap-tight">
                <div class="flex flex-wrap items-baseline gap-tight">
                  <span class="font-mono text-xs font-semibold text-primary">{{
                    container.profile
                  }}</span>
                  <code class="font-mono text-xs text-foreground">{{
                    container.utilityLabel
                  }}</code>
                  <span class="font-mono text-[11px] text-muted">({{ container.token }})</span>
                </div>
                <span class="font-mono text-xs font-semibold text-muted">{{ container.size }}</span>
              </div>
              <p class="text-xs text-muted mt-1">{{ container.usage }}</p>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
class GridFoundationComponent {
  readonly mobileCols = [1, 2, 3, 4];
  readonly tabletCols = [5, 6, 7, 8];
  readonly desktopCols = [9, 10, 11, 12];

  readonly containers = [
    {
      profile: 'narrow',
      utilityLabel: 'max-w-page-narrow',
      maxWidthClass: 'max-w-page-narrow',
      token: '--mnv-container-narrow',
      size: '48rem (768px)',
      usage: 'Formulários focados, telas de configuração e páginas de leitura.',
    },
    {
      profile: 'default',
      utilityLabel: 'max-w-page-default',
      maxWidthClass: 'max-w-page-default',
      token: '--mnv-container-default',
      size: '72rem (1152px)',
      usage: 'Páginas padrão de conteúdo, home/overview e listagens comuns.',
    },
    {
      profile: 'wide',
      utilityLabel: 'max-w-page-wide',
      maxWidthClass: 'max-w-page-wide',
      token: '--mnv-container-wide',
      size: '90rem (1440px)',
      usage: 'Tabelas densas com muitas colunas e dashboards amplos.',
    },
    {
      profile: 'full',
      utilityLabel: 'w-full (sem limite)',
      maxWidthClass: '',
      token: '100%',
      size: '100%',
      usage: 'Telas panorâmicas: grades horárias, mapas e quadros extensos.',
    },
  ];
}

const meta: Meta<GridFoundationComponent> = {
  title: 'Foundations/Grid & Spacing/Grid',
  component: GridFoundationComponent,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<GridFoundationComponent>;

export const Grid: Story = {
  name: 'Grid',
};
