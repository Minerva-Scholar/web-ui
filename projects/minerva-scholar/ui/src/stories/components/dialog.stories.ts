import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button/button.component';
import { MNV_DIALOG_DATA, MNV_DIALOG_REF, MnvDialogService } from '../../lib/components/dialog';
import { MnvOverlayRef, MnvOverlaySize } from '../../lib/components/overlay';
import {
  MnvBodyDirective,
  MnvFooterDirective,
  MnvHeaderComponent,
} from '../../lib/components/section';

interface DialogDemoData {
  title: string;
  description: string;
  confirmLabel?: string;
  showClose?: boolean;
}

@Component({
  selector: 'app-story-dialog-content',
  imports: [
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
    MnvButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header mnvHeader [title]="data.title" [showClose]="data.showClose ?? true"></header>
    <div mnvBody>
      <p class="text-sm text-muted">{{ data.description }}</p>
    </div>
    <footer mnvFooter>
      <button mnvButton variant="secondary" size="sm" (click)="dialogRef.close(false)">
        Cancelar
      </button>
      <button mnvButton size="sm" (click)="dialogRef.close(true)">
        {{ data.confirmLabel ?? 'Confirmar' }}
      </button>
    </footer>
  `,
})
class StoryDialogContentComponent {
  readonly data = inject<DialogDemoData>(MNV_DIALOG_DATA);
  readonly dialogRef = inject<MnvOverlayRef<boolean>>(MNV_DIALOG_REF);
}

@Component({
  selector: 'app-story-dialog-basic-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-default">
      <button mnvButton (click)="openDialog()">Abrir diálogo</button>
      @if (lastResult() !== undefined) {
        <span class="text-sm text-muted">
          Resultado: <strong class="text-foreground">{{ lastResult() }}</strong>
        </span>
      }
    </div>
  `,
})
class StoryDialogBasicDemoComponent {
  private readonly dialog = inject(MnvDialogService);
  readonly lastResult = signal<string | undefined>(undefined);

  async openDialog(): Promise<void> {
    const ref = this.dialog.open<DialogDemoData, boolean>(StoryDialogContentComponent, {
      data: {
        title: 'Confirmar publicação',
        description:
          'Esta ação tornará o plano de ensino visível para todos os estudantes matriculados.',
      },
    });

    const confirmed = await ref.afterClosed();
    this.lastResult.set(confirmed ? 'Confirmado' : 'Cancelado');
  }
}

@Component({
  selector: 'app-story-dialog-sizes-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-default">
      @for (size of sizes; track size) {
        <button mnvButton variant="secondary" (click)="openSize(size)">
          Abrir {{ size }}
        </button>
      }
    </div>
  `,
})
class StoryDialogSizesDemoComponent {
  private readonly dialog = inject(MnvDialogService);
  readonly sizes: readonly MnvOverlaySize[] = ['sm', 'md', 'lg', 'xl'];

  openSize(size: MnvOverlaySize): void {
    this.dialog.open<DialogDemoData, boolean>(StoryDialogContentComponent, {
      size,
      data: {
        title: `Diálogo (${size})`,
        description: `Exemplo de diálogo aberto com largura configurada para a variante "${size}".`,
        confirmLabel: 'Entendi',
      },
    });
  }
}

@Component({
  selector: 'app-story-dialog-playground-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-default">
      <button mnvButton (click)="openDialog()">Abrir diálogo</button>
      @if (lastResult() !== undefined) {
        <span class="text-sm text-muted">
          Último fechamento: <strong class="text-foreground">{{ lastResult() }}</strong>
        </span>
      }
    </div>
  `,
})
class StoryDialogPlaygroundDemoComponent {
  private readonly dialog = inject(MnvDialogService);

  readonly size = input<MnvOverlaySize>('md');
  readonly closeOnBackdrop = input(true);
  readonly closeOnEscape = input(true);
  readonly showClose = input(true);

  readonly lastResult = signal<string | undefined>(undefined);

  async openDialog(): Promise<void> {
    const ref = this.dialog.open<DialogDemoData, boolean>(StoryDialogContentComponent, {
      size: this.size(),
      closeOnBackdrop: this.closeOnBackdrop(),
      closeOnEscape: this.closeOnEscape(),
      data: {
        title: 'Configurar avaliação',
        description:
          'Teste o comportamento do diálogo ajustando os controles de tamanho, backdrop, tecla Esc e botão de fechamento.',
        showClose: this.showClose(),
      },
    });

    const confirmed = await ref.afterClosed();
    this.lastResult.set(confirmed ? 'Confirmado' : 'Fechado sem confirmação');
  }
}

const SIMULATED_SAVE_MS = 3000;

@Component({
  selector: 'app-story-dialog-saving-content',
  imports: [
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
    MnvButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header mnvHeader title="Publicar plano de ensino"></header>
    <div mnvBody>
      <p class="text-sm text-muted">Tente fechar o diálogo durante a publicação.</p>
    </div>
    <footer mnvFooter>
      <button
        mnvButton
        variant="secondary"
        size="sm"
        [disabled]="saving()"
        (click)="dialogRef.close(false)"
      >
        Cancelar
      </button>
      <button mnvButton size="sm" [loading]="saving()" (click)="publish()">Publicar</button>
    </footer>
  `,
})
class StoryDialogSavingContentComponent {
  readonly dialogRef = inject<MnvOverlayRef<boolean>>(MNV_DIALOG_REF);
  readonly saving = signal(false);

  constructor() {
    this.dialogRef.preventCloseWhile(this.saving);
  }

  publish(): void {
    this.saving.set(true);
    setTimeout(() => {
      this.saving.set(false);
      this.dialogRef.close(true);
    }, SIMULATED_SAVE_MS);
  }
}

@Component({
  selector: 'app-story-dialog-prevent-close-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button mnvButton (click)="openDialog()">Publicar plano</button>`,
})
class StoryDialogPreventCloseDemoComponent {
  private readonly dialog = inject(MnvDialogService);

  openDialog(): void {
    this.dialog.open<unknown, boolean>(StoryDialogSavingContentComponent);
  }
}

interface DialogStoryArgs {
  size: MnvOverlaySize;
  closeOnBackdrop: boolean;
  closeOnEscape: boolean;
  showClose: boolean;
}

const meta: Meta<DialogStoryArgs> = {
  title: 'Components/Overlay/Dialog',
  decorators: [
    moduleMetadata({
      imports: [
        StoryDialogBasicDemoComponent,
        StoryDialogSizesDemoComponent,
        StoryDialogPreventCloseDemoComponent,
        StoryDialogPlaygroundDemoComponent,
      ],
    }),
  ],
  argTypes: {
    size: {
      description: 'Largura máxima do contêiner do diálogo: `sm`, `md` (padrão), `lg` ou `xl`.',
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
    },
    closeOnBackdrop: {
      description: 'Permite fechar o diálogo ao clicar fora dele (no backdrop).',
      control: 'boolean',
    },
    closeOnEscape: {
      description: 'Permite fechar o diálogo ao pressionar a tecla `Esc`.',
      control: 'boolean',
    },
    showClose: {
      description: 'Exibe o botão de fechar (`x`) em `mnvHeader`.',
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<DialogStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, inject, signal } from '@angular/core';
import {
  MNV_DIALOG_DATA,
  MNV_DIALOG_REF,
  MnvBodyDirective,
  MnvButtonComponent,
  MnvDialogService,
  MnvFooterDirective,
  MnvHeaderComponent,
  MnvOverlayRef,
} from '@minerva-scholar/ui';

interface ConfirmDialogData {
  title: string;
  description: string;
}

@Component({
  selector: 'app-confirm-dialog-content',
  imports: [
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
    MnvButtonComponent,
  ],
  template: \`
    <header mnvHeader [title]="data.title"></header>
    <div mnvBody>
      <p class="text-sm text-muted">{{ data.description }}</p>
    </div>
    <footer mnvFooter>
      <button mnvButton variant="secondary" size="sm" (click)="dialogRef.close(false)">
        Cancelar
      </button>
      <button mnvButton size="sm" (click)="dialogRef.close(true)">Confirmar</button>
    </footer>
  \`,
})
export class ConfirmDialogContentComponent {
  readonly data = inject<ConfirmDialogData>(MNV_DIALOG_DATA);
  readonly dialogRef = inject<MnvOverlayRef<boolean>>(MNV_DIALOG_REF);
}

@Component({
  selector: 'app-dialog-basic-usage',
  imports: [MnvButtonComponent],
  template: \`
    <div class="flex flex-wrap items-center gap-default">
      <button mnvButton (click)="openDialog()">Abrir diálogo</button>
      @if (lastResult() !== undefined) {
        <span class="text-sm text-muted">Resultado: {{ lastResult() }}</span>
      }
    </div>
  \`,
})
export class DialogBasicUsageComponent {
  private readonly dialog = inject(MnvDialogService);
  readonly lastResult = signal<string | undefined>(undefined);

  async openDialog(): Promise<void> {
    const ref = this.dialog.open<ConfirmDialogData, boolean>(ConfirmDialogContentComponent, {
      data: {
        title: 'Confirmar publicação',
        description:
          'Esta ação tornará o plano de ensino visível para todos os estudantes matriculados.',
      },
    });

    const confirmed = await ref.afterClosed();
    this.lastResult.set(confirmed ? 'Confirmado' : 'Cancelado');
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-dialog-basic-demo />`,
  }),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component, TemplateRef, inject, viewChild } from '@angular/core';
import {
  MnvBodyDirective,
  MnvButtonComponent,
  MnvDialogService,
  MnvFooterDirective,
  MnvHeaderComponent,
  MnvOverlaySize,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-dialog-sizes',
  imports: [
    MnvButtonComponent,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: \`
    <div class="flex flex-wrap items-center gap-default">
      @for (size of sizes; track size) {
        <button mnvButton variant="secondary" (click)="openSize(size)">Abrir {{ size }}</button>
      }
    </div>

    <ng-template #sizeDialog let-data let-dialogRef="dialogRef">
      <header mnvHeader title="Diálogo ({{ data.size }})"></header>
      <div mnvBody>
        <p class="text-sm text-muted">
          Exemplo de diálogo aberto com largura configurada para a variante "{{ data.size }}".
        </p>
      </div>
      <footer mnvFooter>
        <button mnvButton size="sm" (click)="dialogRef.close()">Entendi</button>
      </footer>
    </ng-template>
  \`,
})
export class DialogSizesComponent {
  private readonly dialog = inject(MnvDialogService);
  readonly sizeDialog = viewChild.required<TemplateRef<unknown>>('sizeDialog');
  readonly sizes: readonly MnvOverlaySize[] = ['sm', 'md', 'lg', 'xl'];

  openSize(size: MnvOverlaySize): void {
    this.dialog.open(this.sizeDialog(), {
      size,
      data: { size },
    });
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-dialog-sizes-demo />`,
  }),
};

export const PreventClose: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, inject, signal } from '@angular/core';
import {
  MNV_DIALOG_REF,
  MnvBodyDirective,
  MnvButtonComponent,
  MnvFooterDirective,
  MnvHeaderComponent,
  MnvOverlayRef,
} from '@minerva-scholar/ui';
import { TeachingPlanService } from './teaching-plan.service';

@Component({
  selector: 'app-publish-plan-dialog',
  imports: [
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
    MnvButtonComponent,
  ],
  template: \`
    <header mnvHeader title="Publicar plano de ensino"></header>
    <div mnvBody>
      <p class="text-sm text-muted">O plano ficará visível para os estudantes matriculados.</p>
    </div>
    <footer mnvFooter>
      <button
        mnvButton
        variant="secondary"
        size="sm"
        [disabled]="saving()"
        (click)="dialogRef.close(false)"
      >
        Cancelar
      </button>
      <button mnvButton size="sm" [loading]="saving()" (click)="publish()">Publicar</button>
    </footer>
  \`,
})
export class PublishPlanDialogComponent {
  private readonly teachingPlanService = inject(TeachingPlanService);
  readonly dialogRef = inject<MnvOverlayRef<boolean>>(MNV_DIALOG_REF);
  readonly saving = signal(false);

  constructor() {
    this.dialogRef.preventCloseWhile(this.saving);
  }

  publish(): void {
    this.saving.set(true);
    this.teachingPlanService.publish().subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogRef.close(true);
      },
      error: () => this.saving.set(false),
    });
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-dialog-prevent-close-demo />`,
  }),
};

export const Playground: Story = {
  args: {
    size: 'md',
    closeOnBackdrop: true,
    closeOnEscape: true,
    showClose: true,
  },
  parameters: {
    controls: {
      include: ['size', 'closeOnBackdrop', 'closeOnEscape', 'showClose'],
    },
    docs: {
      source: {
        code: `import { Component, TemplateRef, inject, viewChild } from '@angular/core';
import {
  MnvBodyDirective,
  MnvButtonComponent,
  MnvDialogService,
  MnvFooterDirective,
  MnvHeaderComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-dialog-playground',
  imports: [
    MnvButtonComponent,
    MnvHeaderComponent,
    MnvBodyDirective,
    MnvFooterDirective,
  ],
  template: \`
    <button mnvButton (click)="openDialog()">Abrir diálogo</button>

    <ng-template #playgroundDialog let-dialogRef="dialogRef">
      <header mnvHeader title="Configurar avaliação" [showClose]="true"></header>
      <div mnvBody>
        <p class="text-sm text-muted">Conteúdo interativo do diálogo.</p>
      </div>
      <footer mnvFooter>
        <button mnvButton variant="secondary" size="sm" (click)="dialogRef.close(false)">
          Cancelar
        </button>
        <button mnvButton size="sm" (click)="dialogRef.close(true)">Confirmar</button>
      </footer>
    </ng-template>
  \`,
})
export class DialogPlaygroundComponent {
  private readonly dialog = inject(MnvDialogService);
  readonly playgroundDialog = viewChild.required<TemplateRef<unknown>>('playgroundDialog');

  openDialog(): void {
    this.dialog.open(this.playgroundDialog(), {
      size: 'md',
      closeOnBackdrop: true,
      closeOnEscape: true,
    });
  }
}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <app-story-dialog-playground-demo
        [size]="size"
        [closeOnBackdrop]="closeOnBackdrop"
        [closeOnEscape]="closeOnEscape"
        [showClose]="showClose"
      />
    `,
  }),
};
