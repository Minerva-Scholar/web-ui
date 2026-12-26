import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

interface TokenLine {
  readonly className: string;
  readonly cssVar: string;
}

interface ColorSpecimen {
  readonly kind: 'surface' | 'text' | 'border';
  readonly description: string;
  readonly bgVar?: string;
  readonly fgVar?: string;
  readonly fgHex?: string;
  readonly borderVar?: string;
  readonly needsFrame?: boolean;
  readonly tokens: readonly TokenLine[];
}

interface ColorGroup {
  readonly title: string;
  readonly cols?: 2 | 3;
  readonly items: readonly ColorSpecimen[];
}

@Component({
  selector: 'mnv-colors-foundation',
  template: `
    <div class="min-h-screen bg-background text-foreground p-section max-w-5xl space-y-6">
      <section class="space-y-5">
        <div class="space-y-1">
          <h2 class="text-lg font-semibold">Cores semânticas</h2>
          <p class="text-sm text-muted">
            Adaptam-se à <code class="font-mono text-xs">brand</code> e ao tema (<code
              class="font-mono text-xs"
              >Light</code
            >/<code class="font-mono text-xs">Dark</code>), exceto as cores base de estado que
            permanecem constantes.
          </p>
        </div>

        @for (group of semanticGroups; track group.title; let last = $last) {
          <div class="space-y-3">
            <h3 class="text-sm font-semibold">{{ group.title }}</h3>
            <div
              [class]="
                group.cols === 2
                  ? 'grid grid-cols-1 sm:grid-cols-2 gap-default'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-default'
              "
            >
              @for (item of group.items; track item.tokens[0].className) {
                <div class="flex items-start gap-tight">
                  @if (item.kind === 'surface') {
                    <div
                      class="w-12 h-12 shrink-0 rounded-default flex items-center justify-center text-sm font-semibold"
                      [class]="
                        item.borderVar
                          ? 'border-2'
                          : item.needsFrame
                            ? 'ring-1 ring-inset ring-black/10 dark:ring-white/15'
                            : ''
                      "
                      [style.background-color]="item.bgVar ? hexOf(item.bgVar) : null"
                      [style.color]="fgOf(item)"
                      [style.border-color]="item.borderVar ? hexOf(item.borderVar) : null"
                    >
                      Aa
                    </div>
                  } @else if (item.kind === 'text') {
                    <div
                      class="w-12 h-12 shrink-0 flex items-center justify-center text-2xl font-bold"
                      [style.color]="fgOf(item)"
                    >
                      Aa
                    </div>
                  } @else {
                    <div
                      class="w-12 h-12 shrink-0 rounded-default border-2 bg-surface"
                      [style.border-color]="item.borderVar ? hexOf(item.borderVar) : null"
                    ></div>
                  }

                  <div class="min-w-0 space-y-0.5">
                    @for (t of item.tokens; track t.className) {
                      <div class="flex items-center gap-tight font-mono text-xs">
                        <span class="truncate">{{ t.className }}</span>
                        <span class="text-muted shrink-0">{{ hexOf(t.cssVar) }}</span>
                      </div>
                    }
                    <div class="text-xs text-muted pt-0.5">{{ item.description }}</div>
                  </div>
                </div>
              }
            </div>
          </div>
          @if (!last) {
            <hr class="border-default" />
          }
        }
      </section>

      <hr class="border-default" />

      <section class="space-y-4">
        <div class="space-y-1">
          <h2 class="text-lg font-semibold">Paleta auxiliar</h2>
          <p class="text-sm text-muted">
            Independente de <code class="font-mono text-xs">data-brand</code>. Sólido para ícones,
            bordas e gráficos; <code class="font-mono text-xs">-soft</code> +
            <code class="font-mono text-xs">-fg</code> para etiquetas, categorias, tipos de sala,
            turnos e avatares.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-default">
          @for (item of auxiliarySpecimens; track item.tokens[0].className) {
            <div class="flex items-center gap-tight">
              <div
                class="w-12 h-12 shrink-0 rounded-default flex items-center justify-center text-sm font-semibold"
                [style.background-color]="item.bgVar ? hexOf(item.bgVar) : null"
                [style.color]="fgOf(item)"
              >
                Aa
              </div>
              <div class="min-w-0 space-y-0.5">
                @for (t of item.tokens; track t.className) {
                  <div class="flex items-center gap-tight font-mono text-xs">
                    <span class="truncate">{{ t.className }}</span>
                    <span class="text-muted shrink-0">{{ hexOf(t.cssVar) }}</span>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
class ColorsFoundationComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly themeTick = signal(0);

  readonly semanticGroups: readonly ColorGroup[] = [
    {
      title: 'Superfícies',
      items: [
        {
          kind: 'surface',
          description: 'Fundo raiz da página',
          bgVar: '--mnv-bg',
          fgVar: '--mnv-fg',
          needsFrame: true,
          tokens: [{ className: 'bg-background', cssVar: '--mnv-bg' }],
        },
        {
          kind: 'surface',
          description: 'Cards, inputs, tabelas e modais',
          bgVar: '--mnv-surface',
          fgVar: '--mnv-fg',
          needsFrame: true,
          tokens: [{ className: 'bg-surface', cssVar: '--mnv-surface' }],
        },
        {
          kind: 'surface',
          description: 'Cabeçalhos de tabela e hover sutil',
          bgVar: '--mnv-surface-muted',
          fgVar: '--mnv-fg',
          needsFrame: true,
          tokens: [{ className: 'bg-surface-muted', cssVar: '--mnv-surface-muted' }],
        },
      ],
    },
    {
      title: 'Texto e borda',
      items: [
        {
          kind: 'text',
          description: 'Texto principal e títulos',
          fgVar: '--mnv-fg',
          tokens: [{ className: 'text-foreground', cssVar: '--mnv-fg' }],
        },
        {
          kind: 'text',
          description: 'Subtítulos, placeholders e metadados',
          fgVar: '--mnv-muted-fg',
          tokens: [{ className: 'text-muted', cssVar: '--mnv-muted-fg' }],
        },
        {
          kind: 'border',
          description: 'Separação de conteúdo: cards, painéis, divisórias e tabelas',
          borderVar: '--mnv-border',
          tokens: [{ className: 'border-default', cssVar: '--mnv-border' }],
        },
        {
          kind: 'border',
          description:
            'Contorno de controles (input, select, checkbox, radio, switch), com contraste mínimo de 3:1',
          borderVar: '--mnv-border-control',
          tokens: [{ className: 'border-control', cssVar: '--mnv-border-control' }],
        },
      ],
    },
    {
      title: 'Conjuntos fechados (fundo + texto + borda)',
      cols: 2,
      items: [
        {
          kind: 'surface',
          description: 'Moldura estrutural de contraste (ex.: sidebar)',
          bgVar: '--mnv-surface-inverted',
          fgVar: '--mnv-surface-inverted-fg',
          borderVar: '--mnv-surface-inverted-border',
          tokens: [
            { className: 'bg-inverted', cssVar: '--mnv-surface-inverted' },
            { className: 'text-inverted', cssVar: '--mnv-surface-inverted-fg' },
            { className: 'border-inverted', cssVar: '--mnv-surface-inverted-border' },
          ],
        },
        {
          kind: 'surface',
          description: 'Controles inativos (sempre neutro)',
          bgVar: '--mnv-disabled-bg',
          fgVar: '--mnv-disabled-fg',
          borderVar: '--mnv-disabled-border',
          tokens: [
            { className: 'bg-disabled', cssVar: '--mnv-disabled-bg' },
            { className: 'text-disabled', cssVar: '--mnv-disabled-fg' },
            { className: 'border-disabled', cssVar: '--mnv-disabled-border' },
          ],
        },
      ],
    },
    {
      title: 'Marca (Primary e Accent)',
      cols: 2,
      items: [
        {
          kind: 'surface',
          description: 'Ação principal (CTAs, foco e seleção)',
          bgVar: '--mnv-primary',
          fgVar: '--mnv-primary-fg',
          tokens: [
            { className: 'bg-primary', cssVar: '--mnv-primary' },
            { className: 'text-primary-fg', cssVar: '--mnv-primary-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Item ativo e badge primário',
          bgVar: '--mnv-primary-soft',
          fgVar: '--mnv-primary-soft-fg',
          tokens: [
            { className: 'bg-primary-soft', cssVar: '--mnv-primary-soft' },
            { className: 'text-primary-soft-fg', cssVar: '--mnv-primary-soft-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Destaque secundário da marca',
          bgVar: '--mnv-accent',
          fgVar: '--mnv-accent-fg',
          tokens: [
            { className: 'bg-accent', cssVar: '--mnv-accent' },
            { className: 'text-accent-fg', cssVar: '--mnv-accent-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Chips e badges institucionais',
          bgVar: '--mnv-accent-soft',
          fgVar: '--mnv-accent-soft-fg',
          tokens: [
            { className: 'bg-accent-soft', cssVar: '--mnv-accent-soft' },
            { className: 'text-accent-soft-fg', cssVar: '--mnv-accent-soft-fg' },
          ],
        },
      ],
    },
    {
      title: 'Estados / Feedback (cores base invariantes)',
      cols: 2,
      items: [
        {
          kind: 'surface',
          description: 'Confirmação e ação positiva',
          bgVar: '--mnv-success',
          fgVar: '--mnv-success-fg',
          tokens: [
            { className: 'bg-success', cssVar: '--mnv-success' },
            { className: 'text-success-fg', cssVar: '--mnv-success-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Badge/alerta de status ativo',
          bgVar: '--mnv-success-soft',
          fgVar: '--mnv-success-soft-fg',
          tokens: [
            { className: 'bg-success-soft', cssVar: '--mnv-success-soft' },
            { className: 'text-success-soft-fg', cssVar: '--mnv-success-soft-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Alerta preventivo',
          bgVar: '--mnv-warning',
          fgVar: '--mnv-warning-fg',
          tokens: [
            { className: 'bg-warning', cssVar: '--mnv-warning' },
            { className: 'text-warning-fg', cssVar: '--mnv-warning-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Badge/alerta de pendência',
          bgVar: '--mnv-warning-soft',
          fgVar: '--mnv-warning-soft-fg',
          tokens: [
            { className: 'bg-warning-soft', cssVar: '--mnv-warning-soft' },
            { className: 'text-warning-soft-fg', cssVar: '--mnv-warning-soft-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Erro crítico e exclusão irreversível',
          bgVar: '--mnv-destructive',
          fgVar: '--mnv-destructive-fg',
          tokens: [
            { className: 'bg-destructive', cssVar: '--mnv-destructive' },
            { className: 'text-destructive-fg', cssVar: '--mnv-destructive-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Badge/alerta de bloqueio ou erro',
          bgVar: '--mnv-destructive-soft',
          fgVar: '--mnv-destructive-soft-fg',
          tokens: [
            { className: 'bg-destructive-soft', cssVar: '--mnv-destructive-soft' },
            { className: 'text-destructive-soft-fg', cssVar: '--mnv-destructive-soft-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Aviso informativo',
          bgVar: '--mnv-info',
          fgVar: '--mnv-info-fg',
          tokens: [
            { className: 'bg-info', cssVar: '--mnv-info' },
            { className: 'text-info-fg', cssVar: '--mnv-info-fg' },
          ],
        },
        {
          kind: 'surface',
          description: 'Badge/alerta informativo contextual',
          bgVar: '--mnv-info-soft',
          fgVar: '--mnv-info-soft-fg',
          tokens: [
            { className: 'bg-info-soft', cssVar: '--mnv-info-soft' },
            { className: 'text-info-soft-fg', cssVar: '--mnv-info-soft-fg' },
          ],
        },
      ],
    },
  ];

  readonly auxiliarySpecimens: readonly ColorSpecimen[] = [
    'gray',
    'blue',
    'purple',
    'pink',
    'orange',
    'yellow',
    'green',
    'cyan',
  ].flatMap((name): ColorSpecimen[] => [
    {
      kind: 'surface',
      description: '',
      bgVar: `--mnv-palette-${name}`,
      fgHex: '#FFFFFF',
      tokens: [{ className: `bg-palette-${name}`, cssVar: `--mnv-palette-${name}` }],
    },
    {
      kind: 'surface',
      description: '',
      bgVar: `--mnv-palette-${name}-soft`,
      fgVar: `--mnv-palette-${name}-fg`,
      tokens: [
        { className: `bg-palette-${name}-soft`, cssVar: `--mnv-palette-${name}-soft` },
        { className: `text-palette-${name}-fg`, cssVar: `--mnv-palette-${name}-fg` },
      ],
    },
  ]);

  constructor() {
    afterNextRender(() => {
      const observer = new MutationObserver(() => this.themeTick.update((n) => n + 1));
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-brand', 'data-theme'],
      });
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  hexOf(cssVar: string): string {
    this.themeTick();
    if (typeof document === 'undefined') {
      return '';
    }
    return getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim().toUpperCase();
  }

  fgOf(item: ColorSpecimen): string {
    if (item.fgHex) {
      return item.fgHex;
    }
    return item.fgVar ? this.hexOf(item.fgVar) : '#FFFFFF';
  }
}

const meta: Meta<ColorsFoundationComponent> = {
  title: 'Foundations/Colors',
  component: ColorsFoundationComponent,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ColorsFoundationComponent>;

export const Cores: Story = {
  name: 'Colors',
};
