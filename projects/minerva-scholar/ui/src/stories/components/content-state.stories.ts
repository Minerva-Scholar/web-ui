import { ChangeDetectionStrategy, Component, resource, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { MnvButtonComponent } from '../../lib/components/button';
import {
  MnvContentStateComponent,
  MnvContentStateKind,
  MnvEmptyState,
  MnvErrorState,
  MnvResourceDirective,
} from '../../lib/components/content-state';
import {
  MnvSegmentedControlComponent,
  MnvSegmentedItemComponent,
} from '../../lib/components/segmented-control';
import { MnvSkeletonComponent } from '../../lib/components/skeleton/skeleton.component';

type StoryLoadOutcome = 'success' | 'empty' | 'error' | 'forbidden';

interface StoryCourse {
  readonly code: string;
  readonly name: string;
  readonly workload: number;
}

class StoryHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const STORY_COURSES: readonly StoryCourse[] = [
  { code: 'MAT101', name: 'Cálculo I', workload: 80 },
  { code: 'FIS101', name: 'Física I', workload: 80 },
  { code: 'CMP110', name: 'Algoritmos e Programação', workload: 60 },
];
const STORY_FORBIDDEN_STATUS = 403;
const STORY_SERVER_ERROR_STATUS = 500;
const STORY_LOAD_DELAY_MS = 1200;
const STORY_SKELETON_ROWS: readonly number[] = [0, 1, 2];
const CONTENT_STATE_KINDS: readonly MnvContentStateKind[] = ['empty', 'error'];
const ICON_OPTIONS = ['', 'tray', 'warning-circle', 'books', 'users', 'calendar', 'wifi-slash'];
const ACTION_ICON_OPTIONS = ['', 'plus', 'arrow-clockwise', 'upload-simple', 'funnel-x'];

function simulateCourseLoad(outcome: StoryLoadOutcome): Promise<readonly StoryCourse[]> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (outcome === 'forbidden') {
        reject(new StoryHttpError(STORY_FORBIDDEN_STATUS, 'Acesso negado.'));
        return;
      }
      if (outcome === 'error') {
        reject(new StoryHttpError(STORY_SERVER_ERROR_STATUS, 'Erro interno.'));
        return;
      }
      resolve(outcome === 'empty' ? [] : STORY_COURSES);
    }, STORY_LOAD_DELAY_MS);
  });
}

function isForbidden(error: Error | undefined): boolean {
  return error instanceof StoryHttpError && error.status === STORY_FORBIDDEN_STATUS;
}

@Component({
  selector: 'app-story-content-state-resource-demo',
  imports: [
    MnvButtonComponent,
    MnvResourceDirective,
    MnvSegmentedControlComponent,
    MnvSegmentedItemComponent,
    MnvSkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-xl flex-col gap-default">
      <div class="flex flex-wrap items-center gap-tight">
        <mnv-segmented-control
          [(value)]="outcome"
          size="sm"
          aria-label="Resultado da próxima carga"
        >
          <mnv-segmented-item value="success">Sucesso</mnv-segmented-item>
          <mnv-segmented-item value="empty">Vazio</mnv-segmented-item>
          <mnv-segmented-item value="error">Erro</mnv-segmented-item>
          <mnv-segmented-item value="forbidden">Sem permissão</mnv-segmented-item>
        </mnv-segmented-control>
        <button
          mnvButton
          variant="secondary"
          size="sm"
          leadingIcon="arrow-clockwise"
          [loading]="courses.isLoading()"
          (click)="courses.reload()"
        >
          Recarregar
        </button>
      </div>

      <ng-template #skeleton>
        <div class="flex flex-col gap-tight p-4" aria-hidden="true">
          @for (row of skeletonRows; track row) {
            <mnv-skeleton variant="rect" class="h-10 w-full" />
          }
        </div>
      </ng-template>

      <ng-template #stateActions let-kind let-error="error">
        @if (kind === 'empty') {
          <button mnvButton size="sm" leadingIcon="plus" (click)="create()">Nova disciplina</button>
        } @else if (isForbidden(error)) {
          <button
            mnvButton
            variant="secondary"
            size="sm"
            leadingIcon="key"
            (click)="requestAccess()"
          >
            Solicitar acesso
          </button>
        } @else {
          <button
            mnvButton
            variant="secondary"
            size="sm"
            leadingIcon="lifebuoy"
            (click)="openTicket()"
          >
            Abrir chamado
          </button>
        }
      </ng-template>

      <div class="rounded-default border border-default bg-surface">
        <ul
          *mnvResource="
            courses;
            let items;
            loading: skeleton;
            empty: emptyState;
            error: errorStateFor;
            actions: stateActions
          "
          class="divide-y divide-default"
        >
          @for (course of items; track course.code) {
            <li class="flex items-center justify-between gap-default px-4 py-3 text-sm">
              <span class="font-medium text-foreground">{{ course.name }}</span>
              <span class="text-muted">{{ course.code }} · {{ course.workload }}h</span>
            </li>
          }
        </ul>
      </div>
    </div>
  `,
})
class StoryContentStateResourceDemoComponent {
  readonly outcome = signal<StoryLoadOutcome>('success');
  readonly skeletonRows = STORY_SKELETON_ROWS;
  readonly emptyState: MnvEmptyState = {
    title: 'Nenhuma disciplina cadastrada',
    description: 'Cadastre a primeira disciplina para montar a grade do semestre.',
    icon: 'books',
  };
  readonly courses = resource({ loader: () => simulateCourseLoad(this.outcome()) });

  readonly errorStateFor = (error: Error): MnvErrorState =>
    isForbidden(error)
      ? {
          title: 'Você não tem acesso às disciplinas',
          description: 'Solicite acesso à coordenação do curso.',
          icon: 'lock',
          retryable: false,
        }
      : {
          title: 'Não foi possível carregar as disciplinas',
          description: 'Tente novamente. Se o problema continuar, abra um chamado.',
        };

  protected readonly isForbidden = isForbidden;

  create(): void {}

  requestAccess(): void {}

  openTicket(): void {}
}

interface ContentStateStoryArgs {
  kind: MnvContentStateKind;
  title: string;
  description: string;
  icon: string;
  actionLabel: string;
  actionIcon: string;
  actionLoading: boolean;
  class: string;
}

const meta: Meta<ContentStateStoryArgs> = {
  title: 'Components/Feedback/Content State',
  component: MnvContentStateComponent,
  decorators: [
    moduleMetadata({
      imports: [
        MnvButtonComponent,
        MnvContentStateComponent,
        StoryContentStateResourceDemoComponent,
      ],
    }),
  ],
  argTypes: {
    kind: {
      description:
        'Estado exibido: `empty` (padrão), quando a carga teve sucesso sem dados, ou `error`, quando a carga falhou. Define cores, ícone, título padrão, variante da ação e papel acessível.',
      control: 'select',
      options: CONTENT_STATE_KINDS,
    },
    title: {
      description: 'Título do estado. Vazio usa o título padrão do `kind`.',
      control: 'text',
    },
    description: {
      description: 'Texto de apoio opcional exibido abaixo do título.',
      control: 'text',
    },
    icon: {
      description: 'Substitui o ícone padrão do `kind`. Vazio mantém o ícone padrão.',
      control: 'select',
      options: ICON_OPTIONS,
    },
    actionLabel: {
      description:
        'Texto da ação principal, que emite `action` ao clicar. Vazio oculta a ação. A variante é `primary` no estado vazio e `secondary` no erro.',
      control: 'text',
    },
    actionIcon: {
      description: 'Ícone opcional exibido antes do texto da ação principal.',
      control: 'select',
      options: ACTION_ICON_OPTIONS,
    },
    actionLoading: {
      description:
        'Mantém a ação principal em carregamento e bloqueia novos cliques enquanto a operação que ela disparou acontece.',
      control: 'boolean',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<ContentStateStoryArgs>;
export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  MnvButtonComponent,
  MnvEmptyState,
  MnvErrorState,
  MnvResourceDirective,
  MnvSkeletonComponent,
} from '@minerva-scholar/ui';
import { CourseApi } from './course-api';

const FORBIDDEN_STATUS = 403;

function isForbidden(error: Error | undefined): boolean {
  return error instanceof HttpErrorResponse && error.status === FORBIDDEN_STATUS;
}

@Component({
  selector: 'app-course-list',
  imports: [MnvButtonComponent, MnvResourceDirective, MnvSkeletonComponent],
  template: \`
    <ng-template #skeleton>
      <div class="flex flex-col gap-tight p-4" aria-hidden="true">
        <mnv-skeleton variant="rect" class="h-10 w-full" />
        <mnv-skeleton variant="rect" class="h-10 w-full" />
        <mnv-skeleton variant="rect" class="h-10 w-full" />
      </div>
    </ng-template>

    <ng-template #stateActions let-kind let-error="error">
      @if (kind === 'empty') {
        <button mnvButton size="sm" leadingIcon="plus" (click)="create()">Nova disciplina</button>
      } @else if (isForbidden(error)) {
        <button mnvButton variant="secondary" size="sm" leadingIcon="key" (click)="requestAccess()">
          Solicitar acesso
        </button>
      } @else {
        <button mnvButton variant="secondary" size="sm" leadingIcon="lifebuoy" (click)="openTicket()">
          Abrir chamado
        </button>
      }
    </ng-template>

    <div class="rounded-default border border-default bg-surface">
      <ul
        *mnvResource="
          courses;
          let items;
          loading: skeleton;
          empty: emptyState;
          error: errorStateFor;
          actions: stateActions
        "
        class="divide-y divide-default"
      >
        @for (course of items; track course.code) {
          <li class="flex items-center justify-between gap-default px-4 py-3 text-sm">
            <span class="font-medium text-foreground">{{ course.name }}</span>
            <span class="text-muted">{{ course.code }} · {{ course.workload }}h</span>
          </li>
        }
      </ul>
    </div>
  \`,
})
export class CourseListComponent {
  private readonly courseApi = inject(CourseApi);

  readonly courses = rxResource({ stream: () => this.courseApi.list() });

  readonly emptyState: MnvEmptyState = {
    title: 'Nenhuma disciplina cadastrada',
    description: 'Cadastre a primeira disciplina para montar a grade do semestre.',
    icon: 'books',
  };

  readonly errorStateFor = (error: Error): MnvErrorState =>
    isForbidden(error)
      ? {
          title: 'Você não tem acesso às disciplinas',
          description: 'Solicite acesso à coordenação do curso.',
          icon: 'lock',
          retryable: false,
        }
      : {
          title: 'Não foi possível carregar as disciplinas',
          description: 'Tente novamente. Se o problema continuar, abra um chamado.',
        };

  protected readonly isForbidden = isForbidden;

  create(): void {}

  requestAccess(): void {}

  openTicket(): void {}
}`,
      },
    },
  },
  render: () => ({
    template: `<app-story-content-state-resource-demo />`,
  }),
};

export const KindsAndContent: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvButtonComponent, MnvContentStateComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-content-state-kinds-and-content',
  imports: [MnvButtonComponent, MnvContentStateComponent],
  template: \`
    <div class="grid gap-default md:grid-cols-2">
      <mnv-content-state class="rounded-default border border-default bg-surface" />
      <mnv-content-state kind="error" class="rounded-default border border-default bg-surface" />

      <mnv-content-state
        title="Nenhuma disciplina cadastrada"
        description="Cadastre a primeira disciplina para montar a grade do semestre."
        icon="books"
        actionLabel="Nova disciplina"
        actionIcon="plus"
        class="rounded-default border border-default bg-surface"
        (action)="create()"
      />
      <mnv-content-state
        kind="error"
        title="Não foi possível carregar as disciplinas"
        description="Tente novamente. Se o problema continuar, abra um chamado."
        actionLabel="Tentar novamente"
        actionIcon="arrow-clockwise"
        class="rounded-default border border-default bg-surface"
        (action)="reload()"
      >
        <button mnvButton variant="secondary" size="sm" leadingIcon="lifebuoy" (click)="openTicket()">
          Abrir chamado
        </button>
      </mnv-content-state>
    </div>
  \`,
})
export class ContentStateKindsAndContentComponent {
  create(): void {}

  reload(): void {}

  openTicket(): void {}
}`,
      },
    },
  },
  render: () => ({
    props: {
      create: () => undefined,
      reload: () => undefined,
      openTicket: () => undefined,
    },
    template: `
      <div class="grid gap-default md:grid-cols-2">
        <mnv-content-state class="rounded-default border border-default bg-surface" />
        <mnv-content-state kind="error" class="rounded-default border border-default bg-surface" />

        <mnv-content-state
          title="Nenhuma disciplina cadastrada"
          description="Cadastre a primeira disciplina para montar a grade do semestre."
          icon="books"
          actionLabel="Nova disciplina"
          actionIcon="plus"
          class="rounded-default border border-default bg-surface"
          (action)="create()"
        />
        <mnv-content-state
          kind="error"
          title="Não foi possível carregar as disciplinas"
          description="Tente novamente. Se o problema continuar, abra um chamado."
          actionLabel="Tentar novamente"
          actionIcon="arrow-clockwise"
          class="rounded-default border border-default bg-surface"
          (action)="reload()"
        >
          <button mnvButton variant="secondary" size="sm" leadingIcon="lifebuoy" (click)="openTicket()">
            Abrir chamado
          </button>
        </mnv-content-state>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    kind: 'error',
    title: 'Não foi possível carregar as disciplinas',
    description: 'Verifique sua conexão e tente novamente.',
    icon: '',
    actionLabel: 'Tentar novamente',
    actionIcon: 'arrow-clockwise',
    actionLoading: false,
    class: '',
  },
  parameters: {
    controls: {
      include: [
        'kind',
        'title',
        'description',
        'icon',
        'actionLabel',
        'actionIcon',
        'actionLoading',
        'class',
      ],
    },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvContentStateComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-content-state-playground',
  imports: [MnvContentStateComponent],
  template: \`
    <mnv-content-state
      kind="error"
      title="Não foi possível carregar as disciplinas"
      description="Verifique sua conexão e tente novamente."
      actionLabel="Tentar novamente"
      actionIcon="arrow-clockwise"
      (action)="reload()"
    />
  \`,
})
export class ContentStatePlaygroundComponent {
  reload(): void {}
}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-content-state
        [kind]="kind"
        [title]="title"
        [description]="description"
        [icon]="icon || undefined"
        [actionLabel]="actionLabel"
        [actionIcon]="actionIcon || undefined"
        [actionLoading]="actionLoading"
        [class]="class"
      />
    `,
  }),
};
