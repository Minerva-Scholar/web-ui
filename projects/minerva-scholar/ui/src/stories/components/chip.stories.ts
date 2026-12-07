import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
} from '../../lib/components/checkbox';
import { MnvChipComponent, MnvChipSize } from '../../lib/components/chip/chip.component';
import { MnvRadioGroupDirective, MnvRadioOptionDirective } from '../../lib/components/radio';

const CHIP_SIZES: readonly MnvChipSize[] = ['sm', 'md'];
const ICON_OPTIONS = ['', 'funnel', 'tag', 'calendar', 'book-open', 'check'];
const MODALITY_FILTERS = ['Presencial', 'EAD', 'Híbrido', 'Laboratório'] as const;
const PERIOD_OPTIONS = ['2025.2', '2026.1', '2026.2'] as const;

interface ChipStoryArgs {
  content: string;
  selected: boolean;
  selectable: boolean;
  removable: boolean;
  removeLabel: string;
  size: MnvChipSize;
  icon: string;
  disabled: boolean;
  class: string;
}

const meta: Meta<ChipStoryArgs> = {
  title: 'Components/Content/Chip',
  component: MnvChipComponent,
  decorators: [
    moduleMetadata({
      imports: [
        MnvChipComponent,
        MnvCheckboxGroupDirective,
        MnvCheckboxOptionDirective,
        MnvRadioGroupDirective,
        MnvRadioOptionDirective,
      ],
    }),
  ],
  argTypes: {
    content: {
      description: 'Texto exibido dentro do chip.',
      control: 'text',
    },
    selected: {
      description: 'Define se o chip está selecionado (suporta `[(selected)]`).',
      control: 'boolean',
    },
    selectable: {
      description: 'Ativa alternância de seleção por clique, `Space` ou `Enter`.',
      control: 'boolean',
    },
    removable: {
      description: 'Exibe o botão interno de remoção e emite `removed`.',
      control: 'boolean',
    },
    removeLabel: {
      description: 'Rótulo acessível (`aria-label`) do botão de remoção. Padrão: `Remover`.',
      control: 'text',
    },
    size: {
      description: 'Tamanho do chip: `sm` ou `md` (padrão).',
      control: 'select',
      options: ['sm', 'md'],
    },
    icon: {
      description: 'Nome do ícone opcional exibido à esquerda do rótulo.',
      control: 'select',
      options: ICON_OPTIONS,
    },
    disabled: {
      description: 'Desabilita o chip com estilo neutro e bloqueia seleção e remoção.',
      control: 'boolean',
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<ChipStoryArgs>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  render: () => ({
    props: {
      onlyActive: signal(true),
      appliedTags: signal<string[]>(['Algoritmos', 'Noturno']),
      removeTag(tagsSignal: ReturnType<typeof signal<string[]>>, tag: string): void {
        tagsSignal.update((current) => current.filter((item) => item !== tag));
      },
      resetTags(tagsSignal: ReturnType<typeof signal<string[]>>): void {
        tagsSignal.set(['Algoritmos', 'Noturno']);
      },
    },
    template: `
      <div class="flex flex-wrap items-center gap-tight">
        <mnv-chip selectable [(selected)]="onlyActive" icon="funnel">
          Somente turmas abertas
        </mnv-chip>

        @for (tag of appliedTags(); track tag) {
          <mnv-chip
            removable
            [removeLabel]="'Remover filtro ' + tag"
            (removed)="removeTag(appliedTags, tag)"
          >
            {{ tag }}
          </mnv-chip>
        }

        @if (appliedTags().length === 0) {
          <button
            type="button"
            class="text-xs font-medium text-primary underline cursor-pointer"
            (click)="resetTags(appliedTags)"
          >
            Restaurar filtros
          </button>
        }
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvChipComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-chip-basic-usage',
  imports: [MnvChipComponent],
  template: \`
    <div class="flex flex-wrap items-center gap-tight">
      <mnv-chip selectable [(selected)]="onlyActive" icon="funnel">
        Somente turmas abertas
      </mnv-chip>

      @for (tag of appliedTags(); track tag) {
        <mnv-chip
          removable
          [removeLabel]="'Remover filtro ' + tag"
          (removed)="removeTag(tag)"
        >
          {{ tag }}
        </mnv-chip>
      }
    </div>
  \`,
})
export class ChipBasicUsageComponent {
  readonly onlyActive = signal(true);
  readonly appliedTags = signal<string[]>(['Algoritmos', 'Noturno']);

  removeTag(tag: string): void {
    this.appliedTags.update((current) => current.filter((item) => item !== tag));
  }
}`,
      },
    },
  },
};

export const StatesAndSizes: Story = {
  render: () => ({
    props: {
      sizes: CHIP_SIZES,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-4 font-medium">size</th>
              <th class="py-2 px-4 font-medium">default</th>
              <th class="py-2 px-4 font-medium">selected</th>
              <th class="py-2 px-4 font-medium">focus</th>
              <th class="py-2 px-4 font-medium">removable</th>
              <th class="py-2 pl-4 font-medium">disabled</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (size of sizes; track size) {
              <tr>
                <td class="py-3 pr-4 font-mono text-xs text-muted">{{ size }}</td>
                <td class="py-3 px-4">
                  <mnv-chip selectable [size]="size" icon="tag">Filtro</mnv-chip>
                </td>
                <td class="py-3 px-4">
                  <mnv-chip selectable [selected]="true" [size]="size" icon="check">Ativo</mnv-chip>
                </td>
                <td class="py-3 px-4">
                  <mnv-chip selectable [size]="size" class="focus-ring">Em foco</mnv-chip>
                </td>
                <td class="py-3 px-4">
                  <mnv-chip removable [size]="size">Turma A</mnv-chip>
                </td>
                <td class="py-3 pl-4">
                  <mnv-chip selectable removable [disabled]="true" [size]="size">Indisponível</mnv-chip>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvChipComponent, MnvChipSize } from '@minerva-scholar/ui';

@Component({
  selector: 'app-chip-states-and-sizes',
  imports: [MnvChipComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-4 font-medium">size</th>
            <th class="py-2 px-4 font-medium">default</th>
            <th class="py-2 px-4 font-medium">selected</th>
            <th class="py-2 px-4 font-medium">focus</th>
            <th class="py-2 px-4 font-medium">removable</th>
            <th class="py-2 pl-4 font-medium">disabled</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (size of sizes; track size) {
            <tr>
              <td class="py-3 pr-4 font-mono text-xs text-muted">{{ size }}</td>
              <td class="py-3 px-4">
                <mnv-chip selectable [size]="size" icon="tag">Filtro</mnv-chip>
              </td>
              <td class="py-3 px-4">
                <mnv-chip selectable [selected]="true" [size]="size" icon="check">Ativo</mnv-chip>
              </td>
              <td class="py-3 px-4">
                <mnv-chip selectable [size]="size" class="focus-ring">Em foco</mnv-chip>
              </td>
              <td class="py-3 px-4">
                <mnv-chip removable [size]="size">Turma A</mnv-chip>
              </td>
              <td class="py-3 pl-4">
                <mnv-chip selectable removable [disabled]="true" [size]="size">Indisponível</mnv-chip>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class ChipStatesAndSizesComponent {
  readonly sizes: readonly MnvChipSize[] = ['sm', 'md'];
}`,
      },
    },
  },
};

export const FilterChipsGroup: Story = {
  render: () => ({
    props: {
      modalities: MODALITY_FILTERS,
      periods: PERIOD_OPTIONS,
      selectedModalities: signal<readonly string[]>(['Presencial']),
      selectedPeriod: signal<string | null>('2026.1'),
    },
    template: `
      <div class="flex flex-col gap-section max-w-xl">
        <div class="flex flex-col gap-tight">
          <span class="text-sm font-medium text-foreground">
            Filtros múltiplos (mnvCheckboxGroup + mnvCheckboxOption)
          </span>
          <div
            mnvCheckboxGroup
            [(value)]="selectedModalities"
            aria-label="Modalidades de oferta"
            class="flex flex-wrap gap-tight"
          >
            @for (modality of modalities; track modality) {
              <mnv-chip mnvCheckboxOption [value]="modality" icon="funnel">
                {{ modality }}
              </mnv-chip>
            }
          </div>
          <div class="font-mono text-xs text-muted">
            Selecionadas: {{ selectedModalities().join(', ') || 'nenhuma' }}
          </div>
        </div>

        <div class="flex flex-col gap-tight">
          <span class="text-sm font-medium text-foreground">
            Seleção única (mnvRadioGroup + mnvRadioOption)
          </span>
          <div
            mnvRadioGroup
            [(value)]="selectedPeriod"
            orientation="horizontal"
            aria-label="Período letivo"
            class="flex flex-wrap gap-tight"
          >
            @for (period of periods; track period) {
              <mnv-chip mnvRadioOption [value]="period" icon="calendar">
                {{ period }}
              </mnv-chip>
            }
          </div>
          <div class="font-mono text-xs text-muted">
            Período ativo: {{ selectedPeriod() }}
          </div>
        </div>
      </div>
    `,
  }),
  parameters: {
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import {
  MnvCheckboxGroupDirective,
  MnvCheckboxOptionDirective,
  MnvChipComponent,
  MnvRadioGroupDirective,
  MnvRadioOptionDirective,
} from '@minerva-scholar/ui';

@Component({
  selector: 'app-chip-filter-group',
  imports: [
    MnvChipComponent,
    MnvCheckboxGroupDirective,
    MnvCheckboxOptionDirective,
    MnvRadioGroupDirective,
    MnvRadioOptionDirective,
  ],
  template: \`
    <div class="flex flex-col gap-section max-w-xl">
      <div
        mnvCheckboxGroup
        [(value)]="selectedModalities"
        aria-label="Modalidades de oferta"
        class="flex flex-wrap gap-tight"
      >
        @for (modality of modalities; track modality) {
          <mnv-chip mnvCheckboxOption [value]="modality" icon="funnel">
            {{ modality }}
          </mnv-chip>
        }
      </div>

      <div
        mnvRadioGroup
        [(value)]="selectedPeriod"
        orientation="horizontal"
        aria-label="Período letivo"
        class="flex flex-wrap gap-tight"
      >
        @for (period of periods; track period) {
          <mnv-chip mnvRadioOption [value]="period" icon="calendar">
            {{ period }}
          </mnv-chip>
        }
      </div>
    </div>
  \`,
})
export class ChipFilterGroupComponent {
  readonly modalities = ['Presencial', 'EAD', 'Híbrido', 'Laboratório'] as const;
  readonly periods = ['2025.2', '2026.1', '2026.2'] as const;

  readonly selectedModalities = signal<readonly string[]>(['Presencial']);
  readonly selectedPeriod = signal<string | null>('2026.1');
}`,
      },
    },
  },
};

export const Playground: Story = {
  args: {
    content: 'Engenharia de Software',
    selected: false,
    selectable: true,
    removable: false,
    removeLabel: 'Remover',
    size: 'md',
    icon: 'funnel',
    disabled: false,
    class: '',
  },
  parameters: {
    controls: {
      include: [
        'content',
        'selected',
        'selectable',
        'removable',
        'removeLabel',
        'size',
        'icon',
        'disabled',
        'class',
      ],
    },
    docs: {
      source: {
        code: `import { Component, signal } from '@angular/core';
import { MnvChipComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-chip-playground',
  imports: [MnvChipComponent],
  template: \`
    <mnv-chip selectable [(selected)]="selected" icon="funnel">
      Engenharia de Software
    </mnv-chip>
  \`,
})
export class ChipPlaygroundComponent {
  readonly selected = signal(false);
}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-chip
        [selected]="selected"
        [selectable]="selectable"
        [removable]="removable"
        [removeLabel]="removeLabel"
        [size]="size"
        [icon]="icon || undefined"
        [disabled]="disabled"
        [class]="class"
        (selectedChange)="selected = $event"
      >
        {{ content }}
      </mnv-chip>
    `,
  }),
};
