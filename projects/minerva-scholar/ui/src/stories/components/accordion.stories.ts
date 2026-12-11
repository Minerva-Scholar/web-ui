import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvAccordionComponent,
  MnvAccordionHeadingLevel,
  MnvAccordionItemComponent,
  MnvAccordionTitleDirective,
  MnvAccordionType,
  MnvAccordionVariant,
} from '../../lib/components/accordion';
import { MnvIconComponent } from '../../lib/components/icon/icon.component';
import { MnvTagComponent } from '../../lib/components/tag/tag.component';

interface AccordionStoryArgs {
  type: MnvAccordionType;
  collapsible: boolean;
  disabled: boolean;
  variant: MnvAccordionVariant;
  headingLevel: MnvAccordionHeadingLevel;
  class: string;
  itemTitle: string;
  itemDisabled: boolean;
}

const meta: Meta<AccordionStoryArgs> = {
  title: 'Components/Page building/Accordion',
  component: MnvAccordionComponent,
  decorators: [
    moduleMetadata({
      imports: [
        MnvAccordionComponent,
        MnvAccordionItemComponent,
        MnvAccordionTitleDirective,
        MnvIconComponent,
        MnvTagComponent,
      ],
    }),
  ],
  argTypes: {
    type: {
      description:
        'Modo de expansão: `single` (padrão) mantém um item aberto por vez; `multiple` permite vários.',
      control: 'select',
      options: ['single', 'multiple'],
    },
    collapsible: {
      description: 'No modo `single`, permite fechar o item aberto e deixar todos recolhidos.',
      control: 'boolean',
    },
    disabled: {
      description: 'Desabilita todos os itens do accordion.',
      control: 'boolean',
    },
    variant: {
      description:
        'Estilo visual: `default` (itens separados por divisores) ou `contained` (borda externa).',
      control: 'select',
      options: ['default', 'contained'],
    },
    headingLevel: {
      description: 'Nível de título (1 a 6) aplicado ao cabeçalho de cada item. Padrão: `3`.',
      control: 'select',
      options: [1, 2, 3, 4, 5, 6],
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento `<mnv-accordion>`.',
      control: 'text',
    },
    itemTitle: {
      description: '`title` do primeiro `<mnv-accordion-item>`: texto exibido no cabeçalho.',
      control: 'text',
    },
    itemDisabled: {
      description: '`disabled` do último `<mnv-accordion-item>`: bloqueia apenas aquele item.',
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<AccordionStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: { openItem: signal<string | null>('syllabus') },
    template: `
      <mnv-accordion [(value)]="openItem">
        <mnv-accordion-item value="syllabus" title="Ementa da disciplina">
          Tópicos abordados ao longo do semestre, com bibliografia básica e complementar.
        </mnv-accordion-item>
        <mnv-accordion-item value="schedule" title="Cronograma de aulas">
          Datas das aulas, entregas de trabalhos e semanas de avaliação.
        </mnv-accordion-item>
        <mnv-accordion-item value="grading" title="Critérios de avaliação">
          Pesos das provas, trabalhos em grupo e participação em sala.
        </mnv-accordion-item>
      </mnv-accordion>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvAccordionComponent, MnvAccordionItemComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-accordion-basic-usage',
  imports: [MnvAccordionComponent, MnvAccordionItemComponent],
  template: \`
    <mnv-accordion [(value)]="openItem">
      <mnv-accordion-item value="syllabus" title="Ementa da disciplina">
        Tópicos abordados ao longo do semestre, com bibliografia básica e complementar.
      </mnv-accordion-item>
      <mnv-accordion-item value="schedule" title="Cronograma de aulas">
        Datas das aulas, entregas de trabalhos e semanas de avaliação.
      </mnv-accordion-item>
      <mnv-accordion-item value="grading" title="Critérios de avaliação">
        Pesos das provas, trabalhos em grupo e participação em sala.
      </mnv-accordion-item>
    </mnv-accordion>
  \`,
})
export class AccordionBasicUsageComponent {
  readonly openItem = signal<string | null>('syllabus');
}`,
      },
    },
  },
};

export const ModesAndStates: Story = {
  render: () => ({
    props: {
      singleItem: signal<string | null>('enrollment'),
      multipleItems: signal<string[]>(['enrollment', 'cancellation']),
      collapsibleItem: signal<string | null>('objectives'),
    },
    template: `
      <div class="flex flex-col gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">type="single" · valor: {{ singleItem() ?? 'nenhum' }}</span>
          <mnv-accordion [(value)]="singleItem">
            <mnv-accordion-item value="enrollment" title="Como faço minha matrícula?">
              Acesse o portal acadêmico no período indicado no calendário e selecione as disciplinas.
            </mnv-accordion-item>
            <mnv-accordion-item value="cancellation" title="Posso trancar uma disciplina?">
              Sim, até a data limite divulgada pela secretaria, sem prejuízo no histórico.
            </mnv-accordion-item>
          </mnv-accordion>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">type="multiple" · valor: {{ multipleItems().join(', ') || 'nenhum' }}</span>
          <mnv-accordion type="multiple" [(value)]="multipleItems">
            <mnv-accordion-item value="enrollment" title="Como faço minha matrícula?">
              Acesse o portal acadêmico no período indicado no calendário e selecione as disciplinas.
            </mnv-accordion-item>
            <mnv-accordion-item value="cancellation" title="Posso trancar uma disciplina?">
              Sim, até a data limite divulgada pela secretaria, sem prejuízo no histórico.
            </mnv-accordion-item>
          </mnv-accordion>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">collapsible · valor: {{ collapsibleItem() ?? 'nenhum' }}</span>
          <mnv-accordion collapsible [(value)]="collapsibleItem">
            <mnv-accordion-item value="objectives" title="Objetivos de aprendizagem">
              Ao final do curso, o estudante será capaz de modelar e analisar problemas reais.
            </mnv-accordion-item>
            <mnv-accordion-item value="prerequisites" title="Pré-requisitos">
              Cálculo I e Introdução à Programação concluídas com aprovação.
            </mnv-accordion-item>
          </mnv-accordion>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">item disabled</span>
          <mnv-accordion value="current">
            <mnv-accordion-item value="current" title="Semestre atual">
              Disciplinas em andamento e notas parciais.
            </mnv-accordion-item>
            <mnv-accordion-item value="next" title="Próximo semestre" disabled>
              Disponível após a abertura do período de matrícula.
            </mnv-accordion-item>
          </mnv-accordion>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">accordion disabled</span>
          <mnv-accordion disabled>
            <mnv-accordion-item value="history" title="Histórico escolar">
              Conteúdo indisponível no momento.
            </mnv-accordion-item>
            <mnv-accordion-item value="documents" title="Documentos">
              Conteúdo indisponível no momento.
            </mnv-accordion-item>
          </mnv-accordion>
        </div>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvAccordionComponent, MnvAccordionItemComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-accordion-modes-and-states',
  imports: [MnvAccordionComponent, MnvAccordionItemComponent],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">type="single" · valor: {{ singleItem() ?? 'nenhum' }}</span>
        <mnv-accordion [(value)]="singleItem">
          <mnv-accordion-item value="enrollment" title="Como faço minha matrícula?">
            Acesse o portal acadêmico no período indicado no calendário e selecione as disciplinas.
          </mnv-accordion-item>
          <mnv-accordion-item value="cancellation" title="Posso trancar uma disciplina?">
            Sim, até a data limite divulgada pela secretaria, sem prejuízo no histórico.
          </mnv-accordion-item>
        </mnv-accordion>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">type="multiple" · valor: {{ multipleItems().join(', ') || 'nenhum' }}</span>
        <mnv-accordion type="multiple" [(value)]="multipleItems">
          <mnv-accordion-item value="enrollment" title="Como faço minha matrícula?">
            Acesse o portal acadêmico no período indicado no calendário e selecione as disciplinas.
          </mnv-accordion-item>
          <mnv-accordion-item value="cancellation" title="Posso trancar uma disciplina?">
            Sim, até a data limite divulgada pela secretaria, sem prejuízo no histórico.
          </mnv-accordion-item>
        </mnv-accordion>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">collapsible · valor: {{ collapsibleItem() ?? 'nenhum' }}</span>
        <mnv-accordion collapsible [(value)]="collapsibleItem">
          <mnv-accordion-item value="objectives" title="Objetivos de aprendizagem">
            Ao final do curso, o estudante será capaz de modelar e analisar problemas reais.
          </mnv-accordion-item>
          <mnv-accordion-item value="prerequisites" title="Pré-requisitos">
            Cálculo I e Introdução à Programação concluídas com aprovação.
          </mnv-accordion-item>
        </mnv-accordion>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">item disabled</span>
        <mnv-accordion value="current">
          <mnv-accordion-item value="current" title="Semestre atual">
            Disciplinas em andamento e notas parciais.
          </mnv-accordion-item>
          <mnv-accordion-item value="next" title="Próximo semestre" disabled>
            Disponível após a abertura do período de matrícula.
          </mnv-accordion-item>
        </mnv-accordion>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">accordion disabled</span>
        <mnv-accordion disabled>
          <mnv-accordion-item value="history" title="Histórico escolar">
            Conteúdo indisponível no momento.
          </mnv-accordion-item>
          <mnv-accordion-item value="documents" title="Documentos">
            Conteúdo indisponível no momento.
          </mnv-accordion-item>
        </mnv-accordion>
      </div>
    </div>
  \`,
})
export class AccordionModesAndStatesComponent {
  readonly singleItem = signal<string | null>('enrollment');
  readonly multipleItems = signal<string[]>(['enrollment', 'cancellation']);
  readonly collapsibleItem = signal<string | null>('objectives');
}`,
      },
    },
  },
};

export const VariantsAndTitles: Story = {
  render: () => ({
    props: {
      defaultItem: signal<string | null>('personal'),
      containedItem: signal<string | null>('personal'),
      richTitleItem: signal<string | null>('assignments'),
    },
    template: `
      <div class="flex flex-col gap-section">
        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">variant="default"</span>
          <mnv-accordion [(value)]="defaultItem">
            <mnv-accordion-item value="personal" title="Dados pessoais">
              Nome social, data de nascimento e documentos de identificação.
            </mnv-accordion-item>
            <mnv-accordion-item value="contact" title="Contato">
              E-mail institucional, telefone e endereço de correspondência.
            </mnv-accordion-item>
          </mnv-accordion>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">variant="contained"</span>
          <mnv-accordion variant="contained" [(value)]="containedItem">
            <mnv-accordion-item value="personal" title="Dados pessoais">
              Nome social, data de nascimento e documentos de identificação.
            </mnv-accordion-item>
            <mnv-accordion-item value="contact" title="Contato">
              E-mail institucional, telefone e endereço de correspondência.
            </mnv-accordion-item>
          </mnv-accordion>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="font-mono text-xs text-muted">mnvAccordionTitle</span>
          <mnv-accordion variant="contained" collapsible [(value)]="richTitleItem">
            <mnv-accordion-item value="assignments">
              <span mnvAccordionTitle>
                <mnv-icon name="clipboard-text" size="md" />
                Trabalhos pendentes
                <mnv-tag variant="warning" size="sm">3 entregas</mnv-tag>
              </span>
              Relatório de laboratório, lista de exercícios 4 e resenha crítica.
            </mnv-accordion-item>
            <mnv-accordion-item value="messages">
              <span mnvAccordionTitle>
                <mnv-icon name="chat-circle-text" size="md" />
                Mensagens da coordenação
                <mnv-tag variant="info" size="sm">Nova</mnv-tag>
              </span>
              O prazo de revisão de notas foi prorrogado até sexta-feira.
            </mnv-accordion-item>
          </mnv-accordion>
        </div>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvAccordionComponent,
  MnvAccordionItemComponent,
  MnvAccordionTitleDirective,
  MnvIconComponent,
  MnvTagComponent,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-accordion-variants-and-titles',
  imports: [
    MnvAccordionComponent,
    MnvAccordionItemComponent,
    MnvAccordionTitleDirective,
    MnvIconComponent,
    MnvTagComponent,
  ],
  template: \`
    <div class="flex flex-col gap-section">
      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">variant="default"</span>
        <mnv-accordion [(value)]="defaultItem">
          <mnv-accordion-item value="personal" title="Dados pessoais">
            Nome social, data de nascimento e documentos de identificação.
          </mnv-accordion-item>
          <mnv-accordion-item value="contact" title="Contato">
            E-mail institucional, telefone e endereço de correspondência.
          </mnv-accordion-item>
        </mnv-accordion>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">variant="contained"</span>
        <mnv-accordion variant="contained" [(value)]="containedItem">
          <mnv-accordion-item value="personal" title="Dados pessoais">
            Nome social, data de nascimento e documentos de identificação.
          </mnv-accordion-item>
          <mnv-accordion-item value="contact" title="Contato">
            E-mail institucional, telefone e endereço de correspondência.
          </mnv-accordion-item>
        </mnv-accordion>
      </div>

      <div class="flex flex-col gap-tight">
        <span class="font-mono text-xs text-muted">mnvAccordionTitle</span>
        <mnv-accordion variant="contained" collapsible [(value)]="richTitleItem">
          <mnv-accordion-item value="assignments">
            <span mnvAccordionTitle>
              <mnv-icon name="clipboard-text" size="md" />
              Trabalhos pendentes
              <mnv-tag variant="warning" size="sm">3 entregas</mnv-tag>
            </span>
            Relatório de laboratório, lista de exercícios 4 e resenha crítica.
          </mnv-accordion-item>
          <mnv-accordion-item value="messages">
            <span mnvAccordionTitle>
              <mnv-icon name="chat-circle-text" size="md" />
              Mensagens da coordenação
              <mnv-tag variant="info" size="sm">Nova</mnv-tag>
            </span>
            O prazo de revisão de notas foi prorrogado até sexta-feira.
          </mnv-accordion-item>
        </mnv-accordion>
      </div>
    </div>
  \`,
})
export class AccordionVariantsAndTitlesComponent {
  readonly defaultItem = signal<string | null>('personal');
  readonly containedItem = signal<string | null>('personal');
  readonly richTitleItem = signal<string | null>('assignments');
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    type: 'single',
    collapsible: true,
    disabled: false,
    variant: 'default',
    headingLevel: 3,
    class: '',
    itemTitle: 'Ementa da disciplina',
    itemDisabled: true,
  },
  parameters: {
    controls: {
      include: [
        'type',
        'collapsible',
        'disabled',
        'variant',
        'headingLevel',
        'class',
        'itemTitle',
        'itemDisabled',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvAccordionComponent, MnvAccordionItemComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-accordion-playground',
  imports: [MnvAccordionComponent, MnvAccordionItemComponent],
  template: \`
    <mnv-accordion type="single" collapsible variant="default" headingLevel="3" [(value)]="openItem">
      <mnv-accordion-item value="syllabus" title="Ementa da disciplina">
        Tópicos abordados ao longo do semestre, com bibliografia básica e complementar.
      </mnv-accordion-item>
      <mnv-accordion-item value="schedule" title="Cronograma de aulas">
        Datas das aulas, entregas de trabalhos e semanas de avaliação.
      </mnv-accordion-item>
      <mnv-accordion-item value="grading" title="Critérios de avaliação" disabled>
        Pesos das provas, trabalhos em grupo e participação em sala.
      </mnv-accordion-item>
    </mnv-accordion>
  \`,
})
export class AccordionPlaygroundComponent {
  readonly openItem = signal<string | null>(null);
}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-accordion
        [type]="type"
        [collapsible]="collapsible"
        [disabled]="disabled"
        [variant]="variant"
        [headingLevel]="headingLevel"
        [class]="class"
      >
        <mnv-accordion-item value="syllabus" [title]="itemTitle">
          Tópicos abordados ao longo do semestre, com bibliografia básica e complementar.
        </mnv-accordion-item>
        <mnv-accordion-item value="schedule" title="Cronograma de aulas">
          Datas das aulas, entregas de trabalhos e semanas de avaliação.
        </mnv-accordion-item>
        <mnv-accordion-item value="grading" title="Critérios de avaliação" [disabled]="itemDisabled">
          Pesos das provas, trabalhos em grupo e participação em sala.
        </mnv-accordion-item>
      </mnv-accordion>
    `,
  }),
};
