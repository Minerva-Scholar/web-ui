import { Component, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { MnvGridDirective, MnvGridGap } from '../../lib/layout/grid.directive';

@Component({
  selector: 'mnv-grid-foundation',
  imports: [MnvGridDirective],
  template: `
    <div class="min-h-screen bg-background text-foreground p-section max-w-5xl space-y-6">
      <p class="text-sm text-muted">
        Grid responsivo de 12 colunas aplicado via diretiva <code class="font-mono text-xs">mnvGrid</code>. Adapta automaticamente para 4 colunas em telas pequenas, 8 colunas em <code class="font-mono text-xs">md</code> e 12 colunas em <code class="font-mono text-xs">lg</code>, com espaçamento controlado por <code class="font-mono text-xs">gap</code> (<code class="font-mono text-xs">tight</code>, <code class="font-mono text-xs">default</code> ou <code class="font-mono text-xs">section</code>) e modo <code class="font-mono text-xs">fluid</code> opcional.
      </p>

      <section class="space-y-3">
        <div class="flex items-baseline justify-between gap-default">
          <code class="font-mono text-sm font-semibold">mnvGrid (12 colunas)</code>
          <span class="font-mono text-xs text-muted">gap="{{ gap() }}" · fluid={{ fluid() }}</span>
        </div>

        <div mnvGrid [gap]="gap()" [fluid]="fluid()">
          @for (col of columns; track col) {
            <div class="col-span-1 h-10 rounded-default bg-primary-soft text-primary-soft-fg font-mono text-xs font-semibold flex items-center justify-center">
              {{ col }}
            </div>
          }
        </div>
      </section>

      <hr class="border-default" />

      <section class="space-y-3">
        <div class="flex items-baseline justify-between gap-default">
          <code class="font-mono text-sm font-semibold">col-span-4 × 3</code>
          <span class="font-mono text-xs text-muted">Distribuição uniforme para indicadores e cartões de resumo</span>
        </div>

        <div mnvGrid [gap]="gap()" [fluid]="fluid()">
          <div class="col-span-4 bg-surface border border-default rounded-default p-default">
            <div class="font-mono text-xs text-muted">col-span-4</div>
            <div class="text-xl font-bold font-mono mt-1">1.284</div>
          </div>
          <div class="col-span-4 bg-surface border border-default rounded-default p-default">
            <div class="font-mono text-xs text-muted">col-span-4</div>
            <div class="text-xl font-bold font-mono mt-1">142</div>
          </div>
          <div class="col-span-4 bg-surface border border-default rounded-default p-default">
            <div class="font-mono text-xs text-muted">col-span-4</div>
            <div class="text-xl font-bold font-mono mt-1">7</div>
          </div>
        </div>
      </section>

      <hr class="border-default" />

      <section class="space-y-3">
        <div class="flex items-baseline justify-between gap-default">
          <code class="font-mono text-sm font-semibold">col-span-8 + col-span-4</code>
          <span class="font-mono text-xs text-muted">Composição principal com coluna auxiliar</span>
        </div>

        <div mnvGrid [gap]="gap()" [fluid]="fluid()">
          <div class="col-span-4 md:col-span-5 lg:col-span-8 h-24 bg-surface border border-default rounded-default p-default flex items-center font-mono text-xs text-muted">
            Conteúdo principal (col-span-8)
          </div>
          <div class="col-span-4 md:col-span-3 lg:col-span-4 h-24 bg-surface-muted border border-default rounded-default p-default flex items-center font-mono text-xs text-muted">
            Painel auxiliar (col-span-4)
          </div>
        </div>
      </section>
    </div>
  `,
})
class GridFoundationComponent {
  readonly gap = input<MnvGridGap>('default');
  readonly fluid = input<boolean>(false);
  readonly columns = Array.from({ length: 12 }, (_, index) => index + 1);
}

const meta: Meta<GridFoundationComponent> = {
  title: 'Foundations/Grid & Spacing/Grid',
  component: GridFoundationComponent,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    gap: {
      description: 'Espaçamento entre colunas e linhas do grid.',
      control: 'select',
      options: ['tight', 'default', 'section'],
    },
    fluid: {
      description: 'Remove a largura máxima centralizada, ocupando toda a largura disponível.',
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<GridFoundationComponent>;

export const Default: Story = {
  name: 'Grid',
  args: {
    gap: 'default',
    fluid: false,
  },
};
