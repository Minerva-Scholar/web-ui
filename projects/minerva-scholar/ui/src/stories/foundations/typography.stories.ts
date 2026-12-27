import { Component } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

@Component({
  selector: 'mnv-typography-foundation',
  template: `
    <div class="min-h-screen bg-background text-foreground p-section max-w-4xl space-y-6">
      <section class="space-y-3">
        <div class="space-y-1">
          <h2 class="text-lg font-semibold">
            Inter: <code class="font-mono text-sm">font-sans</code>
          </h2>
          <p class="text-sm text-muted">
            Fonte padrão de interface: use em títulos, parágrafos, nomes próprios, formulários e
            textos corridos para leitura confortável.
          </p>
        </div>
        <div class="space-y-2 font-sans">
          @for (size of sizes; track size.cls) {
            <div class="flex items-baseline justify-between gap-default">
              <span [class]="size.cls">Gestão Acadêmica Minerva 0123456789</span>
              <code class="font-mono text-xs text-muted shrink-0"
                >{{ size.cls }} ({{ size.px }}) · {{ size.usage }}</code
              >
            </div>
          }
        </div>
      </section>

      <hr class="border-default" />

      <section class="space-y-3">
        <div class="space-y-1">
          <h2 class="text-lg font-semibold">
            JetBrains Mono: <code class="font-mono text-sm">font-mono</code>
          </h2>
          <p class="text-sm text-muted">
            Fonte técnica de largura fixa (<code class="font-mono text-xs">tabular-nums</code>): use
            em etiquetas, badges, cabeçalhos de tabela, números e metadados.
          </p>
        </div>
        <div class="space-y-2 font-mono">
          @for (size of sizes; track size.cls) {
            <div class="flex items-baseline justify-between gap-default">
              <span [class]="size.cls">Gestão Acadêmica Minerva 0123456789</span>
              <code class="font-mono text-xs text-muted shrink-0"
                >{{ size.cls }} ({{ size.px }}) · {{ size.usage }}</code
              >
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
class TypographyFoundationComponent {
  readonly sizes = [
    { cls: 'text-2xl', px: '24px', usage: 'Título de página' },
    { cls: 'text-xl', px: '20px', usage: 'Seção de destaque / KPI' },
    { cls: 'text-lg', px: '16px', usage: 'Cabeçalho de card/modal' },
    { cls: 'text-base', px: '14px', usage: 'Corpo padrão de UI' },
    { cls: 'text-sm', px: '12px', usage: 'Rótulos e metadados' },
    { cls: 'text-xs', px: '10px', usage: 'Etiquetas e badges' },
  ];
}

const meta: Meta<TypographyFoundationComponent> = {
  title: 'Foundations/Typography',
  component: TypographyFoundationComponent,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<TypographyFoundationComponent>;

export const Tipografia: Story = {
  name: 'Typography',
};
