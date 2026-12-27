import { Component } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

@Component({
  selector: 'mnv-borders-foundation',
  template: `
    <div class="min-h-screen bg-background text-foreground p-section max-w-4xl space-y-6">
      <p class="text-sm text-muted">
        Estética reta e técnica: <code class="font-mono text-xs">rounded-default</code> (2px) é o
        padrão de toda a interface. Evite valores maiores fora de overlays (<code
          class="font-mono text-xs"
          >rounded-lg</code
        >) ou elementos circulares (avatares/radios).
      </p>

      @for (item of radii; track item.cls; let last = $last) {
        <section class="space-y-3">
          <div class="flex items-baseline justify-between gap-default">
            <code class="font-mono text-sm font-semibold">{{ item.cls }}</code>
            <span class="font-mono text-xs text-muted">{{ item.px }}: {{ item.usage }}</span>
          </div>
          <div class="flex flex-wrap items-center gap-default">
            <div
              class="w-24 h-16 bg-surface border border-default flex items-center justify-center text-xs text-muted"
              [class]="item.cls"
            >
              Card
            </div>
            <button
              type="button"
              class="px-4 py-2 bg-primary text-primary-fg text-xs font-semibold"
              [class]="item.cls"
            >
              Botão
            </button>
            <input
              type="text"
              readonly
              value="Campo de texto"
              class="px-3 py-2 bg-surface border border-default text-xs w-40 outline-none"
              [class]="item.cls"
            />
            <span
              class="px-2 py-0.5 bg-primary-soft text-primary-soft-fg font-mono text-xs font-semibold"
              [class]="item.cls"
            >
              Badge
            </span>
          </div>
        </section>
        @if (!last) {
          <hr class="border-default" />
        }
      }
    </div>
  `,
})
class BordersFoundationComponent {
  readonly radii = [
    { cls: 'rounded-none', px: '0px', usage: 'Divisores, tabelas full-bleed e bordas puras' },
    {
      cls: 'rounded-default',
      px: '2px',
      usage: 'Padrão geral: botões, inputs, cards, badges e checkboxes',
    },
    { cls: 'rounded-lg', px: '4px', usage: 'Containers flutuantes: dialogs, popovers e modais' },
  ];
}

const meta: Meta<BordersFoundationComponent> = {
  title: 'Foundations/Borders & Elevation/Borders',
  component: BordersFoundationComponent,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<BordersFoundationComponent>;

export const Bordas: Story = {
  name: 'Borders',
};
