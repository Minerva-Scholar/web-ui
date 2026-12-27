import { Component } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

@Component({
  selector: 'mnv-spacing-foundation',
  template: `
    <div class="min-h-screen bg-background text-foreground p-section max-w-4xl space-y-6">
      <p class="text-sm text-muted">
        Escala semântica para manter ritmo consistente sem memorizar números. Os tokens funcionam em
        <code class="font-mono text-xs">gap-*</code>, <code class="font-mono text-xs">p-*</code>,
        <code class="font-mono text-xs">m-*</code> e
        <code class="font-mono text-xs">space-y-*</code>.
      </p>

      @for (item of spaces; track item.gapClass; let last = $last) {
        <section class="space-y-3">
          <div class="flex items-baseline justify-between gap-default">
            <code class="font-mono text-sm font-semibold"
              >{{ item.gapClass }} / {{ item.padClass }}</code
            >
            <span class="font-mono text-xs text-muted">{{ item.px }}: {{ item.usage }}</span>
          </div>

          <div
            class="inline-block border border-default bg-surface-muted rounded-default"
            [class]="item.padClass"
          >
            <div class="grid grid-cols-2" [class]="item.gapClass">
              <div
                class="w-28 h-16 bg-surface border border-default rounded-default flex items-center justify-center font-mono text-xs text-muted"
              >
                Bloco 1
              </div>
              <div
                class="w-28 h-16 bg-surface border border-default rounded-default flex items-center justify-center font-mono text-xs text-muted"
              >
                Bloco 2
              </div>
              <div
                class="w-28 h-16 bg-surface border border-default rounded-default flex items-center justify-center font-mono text-xs text-muted"
              >
                Bloco 3
              </div>
              <div
                class="w-28 h-16 bg-surface border border-default rounded-default flex items-center justify-center font-mono text-xs text-muted"
              >
                Bloco 4
              </div>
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
class SpacingFoundationComponent {
  readonly spaces = [
    {
      gapClass: 'gap-tight',
      padClass: 'p-tight',
      px: '8px',
      usage: 'Elementos intimamente relacionados (ícone + texto, label + input, botões em grupo)',
    },
    {
      gapClass: 'gap-default',
      padClass: 'p-default',
      px: '16px',
      usage: 'Padrão de grid (gutter), cards lado a lado e campos de formulário',
    },
    {
      gapClass: 'gap-section',
      padClass: 'p-section',
      px: '24px',
      usage: 'Separação entre seções principais e padding externo das páginas em desktop',
    },
  ];
}

const meta: Meta<SpacingFoundationComponent> = {
  title: 'Foundations/Grid & Spacing/Spacing',
  component: SpacingFoundationComponent,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<SpacingFoundationComponent>;

export const Espacamento: Story = {
  name: 'Spacing',
};
