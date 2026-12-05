import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import { MnvToastPosition, MnvToastService, MnvToastVariant } from '../../lib/components/toast';

@Component({
  selector: 'app-story-toast-basic-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-tight">
      <button mnvButton variant="secondary" size="sm" (click)="triggerInfo()">Info</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerSuccess()">Success</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerWarning()">Warning</button>
      <button mnvButton variant="destructive" size="sm" (click)="triggerDestructive()">
        Destructive
      </button>
    </div>
  `,
})
class StoryToastBasicDemoComponent {
  private readonly toast = inject(MnvToastService);

  triggerInfo(): void {
    this.toast.info(
      'Atualização disponível',
      'Uma nova versão do calendário acadêmico foi publicada.',
    );
  }

  triggerSuccess(): void {
    this.toast.success('Plano salvo', 'As alterações da disciplina foram gravadas com sucesso.');
  }

  triggerWarning(): void {
    this.toast.warning('Prazo próximo', 'O fechamento do diário de classe ocorre hoje às 23h59.');
  }

  triggerDestructive(): void {
    this.toast.destructive(
      'Falha ao enviar',
      'Não foi possível salvar o registro. Tente novamente em instantes.',
    );
  }
}

@Component({
  selector: 'app-story-toast-positions-persistence-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-tight">
      <button mnvButton variant="secondary" size="sm" (click)="showAt('top-left')">
        Topo à esquerda
      </button>
      <button mnvButton variant="secondary" size="sm" (click)="showAt('top-center')">
        Topo ao centro
      </button>
      <button mnvButton variant="secondary" size="sm" (click)="showAt('top-right')">
        Topo à direita
      </button>
      <button mnvButton variant="soft" size="sm" (click)="showTimed()">
        Com duração (pausa no hover)
      </button>
      <button mnvButton size="sm" (click)="showPersistent()">
        Persistente (sem duração)
      </button>
      <button mnvButton variant="ghost" size="sm" (click)="clearAll()">Limpar todos</button>
    </div>
  `,
})
class StoryToastPositionsPersistenceDemoComponent {
  private readonly toast = inject(MnvToastService);

  showAt(position: MnvToastPosition): void {
    this.toast.info(
      `Posição ${position}`,
      'As notificações são agrupadas automaticamente por posição na tela.',
      { position },
    );
  }

  showTimed(): void {
    this.toast.success(
      'Exportação iniciada',
      'Passe o mouse sobre qualquer toast para pausar a contagem de todos e revelar o botão fechar.',
      { duration: 5000 },
    );
  }

  showPersistent(): void {
    this.toast.warning(
      'Confirmação pendente',
      'Este toast permanece visível até ser fechado manualmente no botão ao lado.',
      { duration: null },
    );
  }

  clearAll(): void {
    this.toast.dismissAll();
  }
}

@Component({
  selector: 'app-story-toast-playground-demo',
  imports: [MnvButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-tight">
      <button mnvButton (click)="showToast()">Disparar toast</button>
      <button mnvButton variant="ghost" size="sm" (click)="clearAll()">Limpar todos</button>
    </div>
  `,
})
class StoryToastPlaygroundDemoComponent {
  private readonly toast = inject(MnvToastService);

  readonly title = input('Alterações salvas');
  readonly description = input<string | undefined>(
    'O registro da turma foi atualizado no sistema.',
  );
  readonly variant = input<MnvToastVariant>('info');
  readonly position = input<MnvToastPosition>('top-right');
  readonly duration = input<number | null>(5000);

  showToast(): void {
    this.toast.show({
      title: this.title(),
      description: this.description() || undefined,
      variant: this.variant(),
      position: this.position(),
      duration: this.duration(),
    });
  }

  clearAll(): void {
    this.toast.dismissAll();
  }
}

interface ToastStoryArgs {
  title: string;
  description: string;
  variant: MnvToastVariant;
  position: MnvToastPosition;
  duration: number | null;
}

const meta: Meta<ToastStoryArgs> = {
  title: 'Components/Feedback/Toast',
  decorators: [
    moduleMetadata({
      imports: [
        StoryToastBasicDemoComponent,
        StoryToastPositionsPersistenceDemoComponent,
        StoryToastPlaygroundDemoComponent,
      ],
    }),
  ],
  argTypes: {
    title: {
      description: 'Título principal exibido na notificação.',
      control: 'text',
    },
    description: {
      description: 'Texto complementar opcional exibido abaixo do título.',
      control: 'text',
    },
    variant: {
      description:
        'Variante semântica do toast: `info` (padrão), `success`, `warning` ou `destructive`.',
      control: 'select',
      options: ['info', 'success', 'warning', 'destructive'],
    },
    position: {
      description: 'Posição fixa do grupo na tela: `top-left`, `top-center` ou `top-right` (padrão).',
      control: 'select',
      options: ['top-left', 'top-center', 'top-right'],
    },
    duration: {
      description:
        'Tempo em milissegundos até o fechamento automático (padrão `5000`). Defina `null` para manter persistente.',
      control: { type: 'number', min: 0, step: 500 },
    },
  },
};

export default meta;
type Story = StoryObj<ToastStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component, inject } from '@angular/core';
import { MnvButtonComponent, MnvToastService } from '@minerva-scholar/ui';

@Component({
  selector: 'app-toast-basic-usage',
  imports: [MnvButtonComponent],
  template: \`
    <div class="flex flex-wrap items-center gap-tight">
      <button mnvButton variant="secondary" size="sm" (click)="triggerInfo()">Info</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerSuccess()">Success</button>
      <button mnvButton variant="secondary" size="sm" (click)="triggerWarning()">Warning</button>
      <button mnvButton variant="destructive" size="sm" (click)="triggerDestructive()">
        Destructive
      </button>
    </div>
  \`,
})
export class ToastBasicUsageComponent {
  private readonly toast = inject(MnvToastService);

  triggerInfo(): void {
    this.toast.info(
      'Atualização disponível',
      'Uma nova versão do calendário acadêmico foi publicada.',
    );
  }

  triggerSuccess(): void {
    this.toast.success('Plano salvo', 'As alterações da disciplina foram gravadas com sucesso.');
  }

  triggerWarning(): void {
    this.toast.warning('Prazo próximo', 'O fechamento do diário de classe ocorre hoje às 23h59.');
  }

  triggerDestructive(): void {
    this.toast.destructive(
      'Falha ao enviar',
      'Não foi possível salvar o registro. Tente novamente em instantes.',
    );
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-toast-basic-demo />`,
  }),
};

export const PositionsAndPersistence: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component, inject } from '@angular/core';
import { MnvButtonComponent, MnvToastPosition, MnvToastService } from '@minerva-scholar/ui';

@Component({
  selector: 'app-toast-positions-persistence',
  imports: [MnvButtonComponent],
  template: \`
    <div class="flex flex-wrap items-center gap-tight">
      <button mnvButton variant="secondary" size="sm" (click)="showAt('top-left')">
        Topo à esquerda
      </button>
      <button mnvButton variant="secondary" size="sm" (click)="showAt('top-center')">
        Topo ao centro
      </button>
      <button mnvButton variant="secondary" size="sm" (click)="showAt('top-right')">
        Topo à direita
      </button>
      <button mnvButton variant="soft" size="sm" (click)="showTimed()">
        Com duração (pausa no hover)
      </button>
      <button mnvButton size="sm" (click)="showPersistent()">
        Persistente (sem duração)
      </button>
      <button mnvButton variant="ghost" size="sm" (click)="clearAll()">Limpar todos</button>
    </div>
  \`,
})
export class ToastPositionsPersistenceComponent {
  private readonly toast = inject(MnvToastService);

  showAt(position: MnvToastPosition): void {
    this.toast.info(
      \`Posição \${position}\`,
      'As notificações são agrupadas automaticamente por posição na tela.',
      { position },
    );
  }

  showTimed(): void {
    this.toast.success(
      'Exportação iniciada',
      'Passe o mouse sobre qualquer toast para pausar a contagem de todos e revelar o botão fechar.',
      { duration: 5000 },
    );
  }

  showPersistent(): void {
    this.toast.warning(
      'Confirmação pendente',
      'Este toast permanece visível até ser fechado manualmente no botão ao lado.',
      { duration: null },
    );
  }

  clearAll(): void {
    this.toast.dismissAll();
  }
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-toast-positions-persistence-demo />`,
  }),
};

export const Playground: Story = {
  args: {
    title: 'Alterações salvas',
    description: 'O registro da turma foi atualizado no sistema.',
    variant: 'info',
    position: 'top-right',
    duration: 5000,
  },
  parameters: {
    controls: {
      include: ['title', 'description', 'variant', 'position', 'duration'],
    },
    docs: {
      source: {
        code: `import { Component, inject } from '@angular/core';
import { MnvButtonComponent, MnvToastService } from '@minerva-scholar/ui';

@Component({
  selector: 'app-toast-playground',
  imports: [MnvButtonComponent],
  template: \`
    <button mnvButton (click)="showToast()">Disparar toast</button>
  \`,
})
export class ToastPlaygroundComponent {
  private readonly toast = inject(MnvToastService);

  showToast(): void {
    this.toast.show({
      title: 'Alterações salvas',
      description: 'O registro da turma foi atualizado no sistema.',
      variant: 'info',
      position: 'top-right',
      duration: 5000,
    });
  }
}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <app-story-toast-playground-demo
        [title]="title"
        [description]="description"
        [variant]="variant"
        [position]="position"
        [duration]="duration"
      />
    `,
  }),
};
