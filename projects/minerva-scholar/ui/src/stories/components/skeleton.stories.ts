import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvAvatarComponent } from '../../lib/components/avatar/avatar.component';
import { MnvButtonComponent } from '../../lib/components/button';
import {
  MnvSkeletonComponent,
  MnvSkeletonVariant,
} from '../../lib/components/skeleton/skeleton.component';
import { MnvTagComponent } from '../../lib/components/tag/tag.component';

interface SkeletonStoryArgs {
  variant: MnvSkeletonVariant;
  lines: number;
  animated: boolean;
  class: string;
}

const meta: Meta<SkeletonStoryArgs> = {
  title: 'Components/Feedback/Skeleton',
  component: MnvSkeletonComponent,
  decorators: [
    moduleMetadata({
      imports: [MnvSkeletonComponent, MnvAvatarComponent, MnvTagComponent, MnvButtonComponent],
    }),
  ],
  argTypes: {
    variant: {
      description: 'Formato do placeholder: `text` (padrão), `rect` ou `circle`.',
      control: 'select',
      options: ['text', 'rect', 'circle'],
    },
    lines: {
      description:
        'Quantidade de linhas exibidas na variante `text`. Quando maior que 1, a última linha usa largura reduzida (`w-3/4`).',
      control: { type: 'number', min: 1, max: 8, step: 1 },
    },
    animated: {
      description: 'Ativa a animação suave de pulso (padrão `true`).',
      control: 'boolean',
    },
    class: {
      description:
        'Classes utilitárias extras para ajustar dimensões, proporções e cantos (ex.: `w-48 h-24`, `size-12`).',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<SkeletonStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvSkeletonComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-skeleton-basic-usage',
  imports: [MnvSkeletonComponent],
  template: \`
    <div class="flex items-center gap-default max-w-md" aria-busy="true">
      <mnv-skeleton variant="circle" class="size-12" />
      <div class="flex-1">
        <mnv-skeleton [lines]="2" />
      </div>
    </div>
  \`,
})
export class SkeletonBasicUsageComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex items-center gap-default max-w-md" aria-busy="true">
        <mnv-skeleton variant="circle" class="size-12" />
        <div class="flex-1">
          <mnv-skeleton [lines]="2" />
        </div>
      </div>
    `,
  }),
};

export const LoadingExample: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvAvatarComponent,
  MnvButtonComponent,
  MnvSkeletonComponent,
  MnvTagComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-skeleton-loading-example',
  imports: [MnvSkeletonComponent, MnvAvatarComponent, MnvTagComponent, MnvButtonComponent],
  template: \`
    <div class="max-w-md flex flex-col gap-default">
      <div class="flex justify-end">
        <button
          mnvButton
          variant="secondary"
          size="sm"
          leadingIcon="arrows-clockwise"
          [disabled]="loading()"
          (click)="reload()"
        >
          Recarregar
        </button>
      </div>

      <div
        class="p-4 rounded-default border border-default bg-surface flex flex-col gap-default"
        [attr.aria-busy]="loading() ? 'true' : null"
      >
        @if (loading()) {
          <div class="flex items-center gap-default">
            <mnv-skeleton variant="circle" class="size-10" />
            <div class="flex-1 flex flex-col gap-tight">
              <mnv-skeleton class="w-1/2 h-4" />
              <mnv-skeleton class="w-1/3 h-3" />
            </div>
            <mnv-skeleton class="w-16 h-5" />
          </div>
          <mnv-skeleton [lines]="2" />
        } @else {
          <div class="flex items-center gap-default">
            <mnv-avatar name="Ana Clara Souza" size="md" />
            <div class="flex-1 min-w-0">
              <p class="text-base font-semibold text-foreground truncate">Ana Clara Souza</p>
              <p class="text-sm text-muted truncate">Engenharia de Software · 6º período</p>
            </div>
            <mnv-tag variant="success" size="sm">Ativa</mnv-tag>
          </div>
          <p class="text-sm text-muted">
            Matriculada em 5 disciplinas regulares e projeto de iniciação científica em Sistemas Distribuídos.
          </p>
        }
      </div>
    </div>
  \`,
})
export class SkeletonLoadingExampleComponent {
  readonly loading = signal(false);

  reload(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1200);
  }
}`,
      },
    },
  },
  render: () => {
    const loading = signal(false);
    const reload = () => {
      loading.set(true);
      setTimeout(() => loading.set(false), 1200);
    };

    return {
      props: { loading, reload },
      template: `
        <div class="max-w-md flex flex-col gap-default">
          <div class="flex justify-end">
            <button
              mnvButton
              variant="secondary"
              size="sm"
              leadingIcon="arrows-clockwise"
              [disabled]="loading()"
              (click)="reload()"
            >
              Recarregar
            </button>
          </div>

          <div
            class="p-4 rounded-default border border-default bg-surface flex flex-col gap-default"
            [attr.aria-busy]="loading() ? 'true' : null"
          >
            @if (loading()) {
              <div class="flex items-center gap-default">
                <mnv-skeleton variant="circle" class="size-10" />
                <div class="flex-1 flex flex-col gap-tight">
                  <mnv-skeleton class="w-1/2 h-4" />
                  <mnv-skeleton class="w-1/3 h-3" />
                </div>
                <mnv-skeleton class="w-16 h-5" />
              </div>
              <mnv-skeleton [lines]="2" />
            } @else {
              <div class="flex items-center gap-default">
                <mnv-avatar name="Ana Clara Souza" size="md" />
                <div class="flex-1 min-w-0">
                  <p class="text-base font-semibold text-foreground truncate">Ana Clara Souza</p>
                  <p class="text-sm text-muted truncate">Engenharia de Software · 6º período</p>
                </div>
                <mnv-tag variant="success" size="sm">Ativa</mnv-tag>
              </div>
              <p class="text-sm text-muted">
                Matriculada em 5 disciplinas regulares e projeto de iniciação científica em Sistemas Distribuídos.
              </p>
            }
          </div>
        </div>
      `,
    };
  },
};

export const VariantsAndComposition: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvSkeletonComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-skeleton-variants-composition',
  imports: [MnvSkeletonComponent],
  template: \`
    <div class="flex flex-col gap-section max-w-md" aria-busy="true">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">text (linha única)</span>
        <mnv-skeleton />
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">text (múltiplas linhas)</span>
        <mnv-skeleton [lines]="3" />
      </div>

      <div class="flex flex-wrap items-center gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">rect</span>
          <mnv-skeleton variant="rect" class="w-48 h-24" />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">circle</span>
          <mnv-skeleton variant="circle" class="size-12" />
        </div>
      </div>

      <div class="flex flex-col gap-default p-4 rounded-default border border-default bg-surface">
        <div class="flex items-center gap-default">
          <mnv-skeleton variant="circle" class="size-10" />
          <div class="flex-1 flex flex-col gap-tight">
            <mnv-skeleton class="w-1/2 h-4" />
            <mnv-skeleton class="w-1/3 h-3" />
          </div>
        </div>
        <mnv-skeleton variant="rect" class="w-full h-32" />
        <mnv-skeleton [lines]="3" />
      </div>
    </div>
  \`,
})
export class SkeletonVariantsCompositionComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex flex-col gap-section max-w-md" aria-busy="true">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">text (linha única)</span>
          <mnv-skeleton />
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">text (múltiplas linhas)</span>
          <mnv-skeleton [lines]="3" />
        </div>

        <div class="flex flex-wrap items-center gap-section">
          <div class="flex flex-col gap-tight">
            <span class="font-mono text-xs text-muted">rect</span>
            <mnv-skeleton variant="rect" class="w-48 h-24" />
          </div>

          <div class="flex flex-col gap-tight">
            <span class="font-mono text-xs text-muted">circle</span>
            <mnv-skeleton variant="circle" class="size-12" />
          </div>
        </div>

        <div class="flex flex-col gap-default p-4 rounded-default border border-default bg-surface">
          <div class="flex items-center gap-default">
            <mnv-skeleton variant="circle" class="size-10" />
            <div class="flex-1 flex flex-col gap-tight">
              <mnv-skeleton class="w-1/2 h-4" />
              <mnv-skeleton class="w-1/3 h-3" />
            </div>
          </div>
          <mnv-skeleton variant="rect" class="w-full h-32" />
          <mnv-skeleton [lines]="3" />
        </div>
      </div>
    `,
  }),
};

export const StaticWithoutAnimation: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvSkeletonComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-skeleton-static',
  imports: [MnvSkeletonComponent],
  template: \`
    <div class="flex items-center gap-default max-w-md" aria-busy="true">
      <mnv-skeleton variant="circle" [animated]="false" class="size-10" />
      <div class="flex-1">
        <mnv-skeleton [lines]="2" [animated]="false" />
      </div>
    </div>
  \`,
})
export class SkeletonStaticComponent {}`,
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex items-center gap-default max-w-md" aria-busy="true">
        <mnv-skeleton variant="circle" [animated]="false" class="size-10" />
        <div class="flex-1">
          <mnv-skeleton [lines]="2" [animated]="false" />
        </div>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    variant: 'text',
    lines: 3,
    animated: true,
    class: '',
  },
  parameters: {
    controls: { include: ['variant', 'lines', 'animated', 'class'] },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvSkeletonComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-skeleton-playground',
  imports: [MnvSkeletonComponent],
  template: \`<mnv-skeleton variant="text" [lines]="3" />\`,
})
export class SkeletonPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-md w-full" aria-busy="true">
        <mnv-skeleton
          [variant]="variant"
          [lines]="lines"
          [animated]="animated"
          [class]="class"
        />
      </div>
    `,
  }),
};
