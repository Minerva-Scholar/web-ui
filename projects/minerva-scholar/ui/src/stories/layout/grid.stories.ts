import { Component, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { MnvGridDirective, MnvGridGap } from '../../lib/layout/grid.directive';

@Component({
  selector: 'mnv-grid-showcase',
  imports: [MnvGridDirective],
  template: `
    <div class="min-h-screen bg-background text-foreground p-section space-y-6">
      <div mnvGrid [gap]="gap()" [fluid]="fluid()">
        @for (col of columns; track col) {
          <div class="col-span-1 h-10 rounded-default bg-primary-soft text-primary-soft-fg font-mono text-xs font-semibold flex items-center justify-center">
            {{ col }}
          </div>
        }
      </div>

      <div mnvGrid [gap]="gap()" [fluid]="fluid()">
        <div class="col-span-4 bg-surface border border-default rounded-default p-4">
          <div class="font-mono text-xs uppercase text-muted">col-span-4</div>
          <div class="text-xl font-bold font-mono mt-1">1.284</div>
        </div>
        <div class="col-span-4 bg-surface border border-default rounded-default p-4">
          <div class="font-mono text-xs uppercase text-muted">col-span-4</div>
          <div class="text-xl font-bold font-mono mt-1">142</div>
        </div>
        <div class="col-span-4 bg-surface border border-default rounded-default p-4">
          <div class="font-mono text-xs uppercase text-muted">col-span-4</div>
          <div class="text-xl font-bold font-mono mt-1">7</div>
        </div>
      </div>
    </div>
  `,
})
class GridShowcaseComponent {
  readonly gap = input<MnvGridGap>('default');
  readonly fluid = input<boolean>(false);
  readonly columns = Array.from({ length: 12 }, (_, index) => index + 1);
}

const meta: Meta<GridShowcaseComponent> = {
  title: 'Layout/Grid (mnvGrid)',
  component: GridShowcaseComponent,
  argTypes: {
    gap: {
      control: 'select',
      options: ['tight', 'default', 'section'],
    },
    fluid: {
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<GridShowcaseComponent>;

export const Default: Story = {
  args: {
    gap: 'default',
    fluid: false,
  },
};
