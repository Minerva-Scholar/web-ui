import { Component } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

@Component({
  selector: 'mnv-elevation-foundation',
  template: `
    <div class="min-h-screen bg-background text-foreground p-section max-w-4xl space-y-6">
      <p class="text-sm text-muted">
        Hierarquia de elevação contida para preservar a estética técnica: superfícies em repouso
        usam apenas <code class="font-mono text-xs">border-default</code> (<code
          class="font-mono text-xs"
          >shadow-none</code
        >), reservando sombras para elementos flutuantes e camadas sobrepostas.
      </p>

      @for (item of elevations; track item.cls; let last = $last) {
        <section class="space-y-3">
          <div class="flex items-baseline justify-between gap-default">
            <code class="font-mono text-sm font-semibold">{{ item.cls }}</code>
            <span class="font-mono text-xs text-muted">{{ item.value }}: {{ item.usage }}</span>
          </div>

          <div class="flex flex-wrap items-center gap-section py-2">
            <div
              class="w-48 h-24 bg-surface border border-default rounded-default p-default flex flex-col justify-between"
              [class]="item.cls"
            >
              <span class="font-mono text-xs font-semibold text-foreground">{{ item.level }}</span>
              <span class="text-xs text-muted">{{ item.sample }}</span>
            </div>

            <div
              class="w-48 h-24 bg-surface border border-default rounded-lg p-default flex flex-col justify-between"
              [class]="item.cls"
            >
              <span class="font-mono text-xs font-semibold text-foreground"
                >{{ item.level }} (overlay)</span
              >
              <span class="font-mono text-xs text-muted">rounded-lg</span>
            </div>
          </div>
        </section>
        @if (!last) {
          <hr class="border-default" />
        }
      }
    </div>
  `,
})
class ElevationFoundationComponent {
  readonly elevations = [
    {
      cls: 'shadow-none',
      level: 'Nível 0',
      value: 'none',
      usage: 'Cards, tabelas e painéis planos delimitados por borda',
      sample: 'Superfície base',
    },
    {
      cls: 'shadow-sm',
      level: 'Nível 1',
      value: '0 1px 2px rgba(0,0,0,0.08)',
      usage: 'Cartões destacados, controles elevados e barras sutis',
      sample: 'Elevação sutil',
    },
    {
      cls: 'shadow-md',
      level: 'Nível 2',
      value: '0 4px 12px rgba(0,0,0,0.16)',
      usage: 'Dropdowns, popovers, tooltips e menus contextuais',
      sample: 'Camada flutuante',
    },
    {
      cls: 'shadow-lg',
      level: 'Nível 3',
      value: '0 12px 28px rgba(0,0,0,0.28)',
      usage: 'Dialogs, modais e drawers sobrepostos à interface',
      sample: 'Sobreposição global',
    },
  ];
}

const meta: Meta<ElevationFoundationComponent> = {
  title: 'Foundations/Borders & Elevation/Elevation',
  component: ElevationFoundationComponent,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElevationFoundationComponent>;

export const Elevacao: Story = {
  name: 'Elevation',
};
