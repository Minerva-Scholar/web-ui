import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import {
  MnvSnackbarPosition,
  MnvSnackbarService,
  MnvSnackbarVariant,
} from '../../lib/components/snackbar';

@Component({
  selector: 'app-story-snackbar-basic-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-tight">
      <button mnvButton variant="secondary" size="sm" (click)="triggerDefault()">Default</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerInfo()">Info</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerSuccess()">Success</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerWarning()">Warning</button>
      <button mnvButton variant="destructive" size="sm" (click)="triggerDestructive()">
        Destructive
      </button>
    </div>
  `,
})
class StorySnackbarBasicDemoComponent {
  private readonly snackbar = inject(MnvSnackbarService);

  triggerDefault(): void {
    this.snackbar.open({
      message: 'Rascunho atualizado.',
    });
  }

  triggerInfo(): void {
    this.snackbar.info('Nova versão do calendário acadêmico disponível.');
  }

  triggerSuccess(): void {
    this.snackbar.success('Plano de ensino salvo com sucesso.');
  }

  triggerWarning(): void {
    this.snackbar.warning('O envio das notas encerra hoje.');
  }

  triggerDestructive(): void {
    this.snackbar.destructive('Não foi possível salvar as alterações.');
  }
}

@Component({
  selector: 'app-story-snackbar-actions-persistence-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-default">
      <div class="flex flex-wrap items-center gap-tight">
        <button mnvButton variant="secondary" size="sm" (click)="showWithLabelAction()">
          Ação com label
        </button>
        <button mnvButton variant="secondary" size="sm" (click)="showWithIconAction()">
          Ação apenas com ícone
        </button>
        <button mnvButton variant="soft" size="sm" (click)="showTimedHoverPause()">
          Com duração (pausa no hover)
        </button>
        <button mnvButton size="sm" (click)="showPersistent()">Persistente (sem duração)</button>
      </div>
      @if (statusText()) {
        <span class="text-sm text-muted">{{ statusText() }}</span>
      }
    </div>
  `,
})
class StorySnackbarActionsPersistenceDemoComponent {
  private readonly snackbar = inject(MnvSnackbarService);
  readonly statusText = signal('');

  showWithLabelAction(): void {
    this.statusText.set('Disciplina arquivada.');
    this.snackbar.info('Disciplina arquivada.', {
      actionLabel: 'Desfazer',
      onAction: () => {
        this.statusText.set('Arquivamento desfeito pela ação textual.');
      },
    });
  }

  showWithIconAction(): void {
    this.statusText.set('Item movido para a lixeira.');
    this.snackbar.warning('Item movido para a lixeira.', {
      actionIcon: 'arrow-counter-clockwise',
      actionAriaLabel: 'Desfazer remoção',
      onAction: () => {
        this.statusText.set('Remoção desfeita pela ação em ícone.');
      },
    });
  }

  showTimedHoverPause(): void {
    this.statusText.set('');
    this.snackbar.success(
      'Exportação iniciada. Passe o mouse sobre a barra para pausar a contagem regressiva.',
      { duration: 5000 },
    );
  }

  showPersistent(): void {
    this.statusText.set('');
    this.snackbar.destructive('Falha na sincronização. Feche manualmente após conferir.', {
      duration: null,
      actionLabel: 'Tentar novamente',
      actionIcon: 'arrow-clockwise',
      onAction: () => {
        this.statusText.set('Nova tentativa de sincronização iniciada.');
      },
    });
  }
}

@Component({
  selector: 'app-story-snackbar-positions-queue-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-default">
      <div class="flex flex-wrap items-center gap-tight">
        <button mnvButton variant="secondary" size="sm" (click)="openAt('bottom-left')">
          bottom-left (padrão)
        </button>
        <button mnvButton variant="secondary" size="sm" (click)="openAt('bottom-center')">
          bottom-center
        </button>
        <button mnvButton variant="secondary" size="sm" (click)="openAt('bottom-right')">
          bottom-right
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-tight">
        <button mnvButton size="sm" (click)="enqueueSequence()">Enfileirar 3 avisos</button>
        <button mnvButton variant="ghost" size="sm" (click)="clearAll()">Limpar fila</button>
      </div>
    </div>
  `,
})
class StorySnackbarPositionsQueueDemoComponent {
  private readonly snackbar = inject(MnvSnackbarService);

  openAt(position: MnvSnackbarPosition): void {
    this.snackbar.info(`Aviso posicionado em "${position}".`, { position });
  }

  enqueueSequence(): void {
    this.snackbar.info('1/3 · Salvando alterações...', { duration: 2500 });
    this.snackbar.info('2/3 · Atualizando lista de matrículas...', { duration: 2500 });
    this.snackbar.success('3/3 · Tudo pronto.', {
      actionLabel: 'Concluir',
      duration: 3000,
    });
  }

  clearAll(): void {
    this.snackbar.clearAll();
  }
}

@Component({
  selector: 'app-story-snackbar-playground-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-default">
      <button mnvButton (click)="openSnackbar()">Exibir snackbar</button>
      <button mnvButton variant="secondary" (click)="dismiss()">Fechar atual</button>
      @if (actionTriggered()) {
        <span class="text-sm text-muted">Ação executada pelo usuário.</span>
      }
    </div>
  `,
})
class StorySnackbarPlaygroundDemoComponent {
  private readonly snackbar = inject(MnvSnackbarService);

  readonly message = input('Alterações publicadas no ambiente da turma.');
  readonly variant = input<MnvSnackbarVariant>('default');
  readonly actionLabel = input('Desfazer');
  readonly actionIcon = input('');
  readonly actionAriaLabel = input('');
  readonly position = input<MnvSnackbarPosition>('bottom-left');
  readonly duration = input<number | null>(4000);

  readonly actionTriggered = signal(false);

  openSnackbar(): void {
    this.actionTriggered.set(false);
    const trimmedLabel = this.actionLabel().trim();
    const trimmedIcon = this.actionIcon().trim();
    const trimmedAriaLabel = this.actionAriaLabel().trim();
    const hasAction = Boolean(trimmedLabel || trimmedIcon);
    const resolvedDuration =
      typeof this.duration() === 'number' && !Number.isNaN(this.duration())
        ? this.duration()
        : null;

    this.snackbar.open({
      message: this.message(),
      variant: this.variant(),
      actionLabel: trimmedLabel || undefined,
      actionIcon: trimmedIcon || undefined,
      actionAriaLabel: trimmedAriaLabel || undefined,
      onAction: hasAction ? () => this.actionTriggered.set(true) : undefined,
      position: this.position(),
      duration: resolvedDuration,
    });
  }

  dismiss(): void {
    this.snackbar.dismiss();
  }
}

interface SnackbarStoryArgs {
  message: string;
  variant: MnvSnackbarVariant;
  actionLabel: string;
  actionIcon: string;
  actionAriaLabel: string;
  position: MnvSnackbarPosition;
  duration: number | null;
}

const meta: Meta<SnackbarStoryArgs> = {
  title: 'Components/Feedback/Snackbar',
  decorators: [
    moduleMetadata({
      imports: [
        StorySnackbarBasicDemoComponent,
        StorySnackbarActionsPersistenceDemoComponent,
        StorySnackbarPositionsQueueDemoComponent,
        StorySnackbarPlaygroundDemoComponent,
      ],
    }),
  ],
  argTypes: {
    message: {
      description: 'Texto principal exibido no snackbar.',
      control: 'text',
    },
    variant: {
      description:
        'Variante semântica: `default` (padrão), `info`, `success`, `warning` ou `destructive`.',
      control: 'select',
      options: ['default', 'info', 'success', 'warning', 'destructive'],
    },
    actionLabel: {
      description: 'Rótulo opcional do botão de ação inline.',
      control: 'text',
    },
    actionIcon: {
      description: 'Nome opcional do ícone Phosphor exibido no botão de ação.',
      control: 'text',
    },
    actionAriaLabel: {
      description: 'Rótulo acessível usado sobretudo quando a ação possui apenas ícone.',
      control: 'text',
    },
    position: {
      description: 'Posição na janela: `bottom-left` (padrão), `bottom-center` ou `bottom-right`.',
      control: 'select',
      options: ['bottom-left', 'bottom-center', 'bottom-right'],
    },
    duration: {
      description:
        'Tempo em milissegundos antes do fechamento automático (`null` para persistente).',
      control: { type: 'number', min: 500, step: 500 },
    },
  },
};

export default meta;
type Story = StoryObj<SnackbarStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, inject } from '@angular/core';
import { MnvButtonComponent, MnvSnackbarService } from '@minerva-scholar/ui';

@Component({
  selector: 'app-snackbar-basic-usage',
  imports: [MnvButtonComponent],
  template: \`
    <div class="flex flex-wrap items-center gap-tight">
      <button mnvButton variant="secondary" size="sm" (click)="triggerDefault()">Default</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerInfo()">Info</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerSuccess()">Success</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerWarning()">Warning</button>
      <button mnvButton variant="destructive" size="sm" (click)="triggerDestructive()">
        Destructive
      </button>
    </div>
  \`,
})
export class SnackbarBasicUsageComponent {
  private readonly snackbar = inject(MnvSnackbarService);

  triggerDefault(): void {
    this.snackbar.open({
      message: 'Rascunho atualizado.',
    });
  }

  triggerInfo(): void {
    this.snackbar.info('Nova versão do calendário acadêmico disponível.');
  }

  triggerSuccess(): void {
    this.snackbar.success('Plano de ensino salvo com sucesso.');
  }

  triggerWarning(): void {
    this.snackbar.warning('O envio das notas encerra hoje.');
  }

  triggerDestructive(): void {
    this.snackbar.destructive('Não foi possível salvar as alterações.');
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-snackbar-basic-demo />`,
  }),
};

export const ActionsAndPersistence: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component, inject, signal } from '@angular/core';
import { MnvButtonComponent, MnvSnackbarService } from '@minerva-scholar/ui';

@Component({
  selector: 'app-snackbar-actions-persistence',
  imports: [MnvButtonComponent],
  template: \`
    <div class="flex flex-col gap-default">
      <div class="flex flex-wrap items-center gap-tight">
        <button mnvButton variant="secondary" size="sm" (click)="showWithLabelAction()">
          Ação com label
        </button>
        <button mnvButton variant="secondary" size="sm" (click)="showWithIconAction()">
          Ação apenas com ícone
        </button>
        <button mnvButton variant="soft" size="sm" (click)="showTimedHoverPause()">
          Com duração (pausa no hover)
        </button>
        <button mnvButton size="sm" (click)="showPersistent()">Persistente (sem duração)</button>
      </div>
      @if (statusText()) {
        <span class="text-sm text-muted">{{ statusText() }}</span>
      }
    </div>
  \`,
})
export class SnackbarActionsPersistenceComponent {
  private readonly snackbar = inject(MnvSnackbarService);
  readonly statusText = signal('');

  showWithLabelAction(): void {
    this.statusText.set('Disciplina arquivada.');
    this.snackbar.info('Disciplina arquivada.', {
      actionLabel: 'Desfazer',
      onAction: () => {
        this.statusText.set('Arquivamento desfeito pela ação textual.');
      },
    });
  }

  showWithIconAction(): void {
    this.statusText.set('Item movido para a lixeira.');
    this.snackbar.warning('Item movido para a lixeira.', {
      actionIcon: 'arrow-counter-clockwise',
      actionAriaLabel: 'Desfazer remoção',
      onAction: () => {
        this.statusText.set('Remoção desfeita pela ação em ícone.');
      },
    });
  }

  showTimedHoverPause(): void {
    this.statusText.set('');
    this.snackbar.success(
      'Exportação iniciada. Passe o mouse sobre a barra para pausar a contagem regressiva.',
      { duration: 5000 },
    );
  }

  showPersistent(): void {
    this.statusText.set('');
    this.snackbar.destructive('Falha na sincronização. Feche manualmente após conferir.', {
      duration: null,
      actionLabel: 'Tentar novamente',
      actionIcon: 'arrow-clockwise',
      onAction: () => {
        this.statusText.set('Nova tentativa de sincronização iniciada.');
      },
    });
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-snackbar-actions-persistence-demo />`,
  }),
};

export const PositionsAndQueue: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component, inject } from '@angular/core';
import {
  MnvButtonComponent,
  MnvSnackbarPosition,
  MnvSnackbarService,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-snackbar-positions-queue',
  imports: [MnvButtonComponent],
  template: \`
    <div class="flex flex-col gap-default">
      <div class="flex flex-wrap items-center gap-tight">
        <button mnvButton variant="secondary" size="sm" (click)="openAt('bottom-left')">
          bottom-left (padrão)
        </button>
        <button mnvButton variant="secondary" size="sm" (click)="openAt('bottom-center')">
          bottom-center
        </button>
        <button mnvButton variant="secondary" size="sm" (click)="openAt('bottom-right')">
          bottom-right
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-tight">
        <button mnvButton size="sm" (click)="enqueueSequence()">Enfileirar 3 avisos</button>
        <button mnvButton variant="ghost" size="sm" (click)="clearAll()">Limpar fila</button>
      </div>
    </div>
  \`,
})
export class SnackbarPositionsQueueComponent {
  private readonly snackbar = inject(MnvSnackbarService);

  openAt(position: MnvSnackbarPosition): void {
    this.snackbar.info(\`Aviso posicionado em "\${position}".\`, { position });
  }

  enqueueSequence(): void {
    this.snackbar.info('1/3 · Salvando alterações...', { duration: 2500 });
    this.snackbar.info('2/3 · Atualizando lista de matrículas...', { duration: 2500 });
    this.snackbar.success('3/3 · Tudo pronto.', {
      actionLabel: 'Concluir',
      duration: 3000,
    });
  }

  clearAll(): void {
    this.snackbar.clearAll();
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-snackbar-positions-queue-demo />`,
  }),
};

export const Playground: Story = {
  args: {
    message: 'Alterações publicadas no ambiente da turma.',
    variant: 'default',
    actionLabel: 'Desfazer',
    actionIcon: '',
    actionAriaLabel: '',
    position: 'bottom-left',
    duration: 4000,
  },
  parameters: {
    controls: {
      include: [
        'message',
        'variant',
        'actionLabel',
        'actionIcon',
        'actionAriaLabel',
        'position',
        'duration',
      ],
    },
    docs: {
      source: {
        code: `import { Component, inject } from '@angular/core';
import { MnvButtonComponent, MnvSnackbarService } from '@minerva-scholar/ui';

@Component({
  selector: 'app-snackbar-playground',
  imports: [MnvButtonComponent],
  template: \`
    <div class="flex flex-wrap items-center gap-default">
      <button mnvButton (click)="openSnackbar()">Exibir snackbar</button>
      <button mnvButton variant="secondary" (click)="dismiss()">Fechar atual</button>
    </div>
  \`,
})
export class SnackbarPlaygroundComponent {
  private readonly snackbar = inject(MnvSnackbarService);

  openSnackbar(): void {
    this.snackbar.open({
      message: 'Alterações publicadas no ambiente da turma.',
      variant: 'default',
      actionLabel: 'Desfazer',
      onAction: () => console.log('Ação executada'),
      position: 'bottom-left',
      duration: 4000,
    });
  }

  dismiss(): void {
    this.snackbar.dismiss();
  }
}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <app-story-snackbar-playground-demo
        [message]="message"
        [variant]="variant"
        [actionLabel]="actionLabel"
        [actionIcon]="actionIcon"
        [actionAriaLabel]="actionAriaLabel"
        [position]="position"
        [duration]="duration"
      />
    `,
  }),
};
