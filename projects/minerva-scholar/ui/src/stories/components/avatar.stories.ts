import { type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  MnvAvatarComponent,
  MnvAvatarShape,
  MnvAvatarSize,
} from '../../lib/components/avatar/avatar.component';

const AVATAR_SIZES: readonly MnvAvatarSize[] = ['sm', 'md', 'lg'];
const AVATAR_SHAPES: readonly MnvAvatarShape[] = ['circle', 'rounded'];

const SAMPLE_PHOTO_SRC =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="24" r="11" fill="#eff6ff"/><path d="M14 56c2-11 10-16 18-16s16 5 18 16" fill="#eff6ff"/></svg>',
  );

const meta: Meta<MnvAvatarComponent> = {
  title: 'Components/Data Display/Avatar',
  component: MnvAvatarComponent,
  argTypes: {
    src: {
      description: 'URL da imagem exibida no avatar. Quando falha, faz fallback automático.',
      control: 'text',
    },
    name: {
      description: 'Nome completo usado para gerar iniciais e rótulo acessível.',
      control: 'text',
    },
    alt: {
      description: 'Texto alternativo personalizado para a imagem ou rótulo acessível.',
      control: 'text',
    },
    icon: {
      description:
        'Nome do ícone Phosphor exibido quando não há imagem nem iniciais. Padrão: `user`.',
      control: 'text',
    },
    size: {
      description: 'Tamanho do avatar: `sm`, `md` (padrão) ou `lg`.',
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    shape: {
      description: 'Formato do avatar: `circle` (padrão) ou `rounded`.',
      control: 'select',
      options: ['circle', 'rounded'],
    },
    class: {
      description: 'Classes utilitárias extras aplicadas ao elemento host.',
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<MnvAvatarComponent>;

export const BasicUsage: Story = {
  tags: ['!dev'],
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvAvatarComponent } from '@minerva-scholar/ui';

const SAMPLE_PHOTO_SRC =
  '${SAMPLE_PHOTO_SRC}';

@Component({
  selector: 'app-avatar-basic-usage',
  imports: [MnvAvatarComponent],
  template: \`
    <div class="flex items-center gap-default">
      <mnv-avatar [src]="photoSrc" name="Ana Clara Souza" />
      <mnv-avatar name="Ana Clara Souza" />
      <mnv-avatar icon="graduation-cap" alt="Perfil acadêmico" />
      <mnv-avatar />
    </div>
  \`,
})
export class AvatarBasicUsageComponent {
  readonly photoSrc = SAMPLE_PHOTO_SRC;
}`,
      },
    },
  },
  render: () => ({
    props: {
      photoSrc: SAMPLE_PHOTO_SRC,
    },
    template: `
      <div class="flex items-center gap-default">
        <mnv-avatar [src]="photoSrc" name="Ana Clara Souza" />
        <mnv-avatar name="Ana Clara Souza" />
        <mnv-avatar icon="graduation-cap" alt="Perfil acadêmico" />
        <mnv-avatar />
      </div>
    `,
  }),
};

export const SizesAndShapes: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvAvatarComponent, MnvAvatarShape, MnvAvatarSize } from '@minerva-scholar/ui';

const SAMPLE_PHOTO_SRC =
  '${SAMPLE_PHOTO_SRC}';

@Component({
  selector: 'app-avatar-sizes-shapes',
  imports: [MnvAvatarComponent],
  template: \`
    <div class="overflow-x-auto">
      <table class="w-auto border-collapse text-left">
        <thead>
          <tr class="border-b border-default font-mono text-xs text-muted">
            <th class="py-2 pr-3 font-medium">formato</th>
            <th class="py-2 px-3 font-medium">conteúdo</th>
            <th class="py-2 px-3 font-medium">sm</th>
            <th class="py-2 px-3 font-medium">md</th>
            <th class="py-2 pl-3 font-medium">lg</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          @for (shape of shapes; track shape) {
            <tr>
              <td class="py-2 pr-3 font-mono text-xs text-muted">{{ shape }}</td>
              <td class="py-2 px-3 font-mono text-xs text-muted">foto</td>
              @for (size of sizes; track size) {
                <td class="py-2 px-3 last:pr-0">
                  <mnv-avatar [src]="photoSrc" name="Ana Clara Souza" [size]="size" [shape]="shape" />
                </td>
              }
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono text-xs text-muted">{{ shape }}</td>
              <td class="py-2 px-3 font-mono text-xs text-muted">iniciais</td>
              @for (size of sizes; track size) {
                <td class="py-2 px-3 last:pr-0">
                  <mnv-avatar name="Ana Clara Souza" [size]="size" [shape]="shape" />
                </td>
              }
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono text-xs text-muted">{{ shape }}</td>
              <td class="py-2 px-3 font-mono text-xs text-muted">ícone</td>
              @for (size of sizes; track size) {
                <td class="py-2 px-3 last:pr-0">
                  <mnv-avatar icon="graduation-cap" [size]="size" [shape]="shape" />
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  \`,
})
export class AvatarSizesAndShapesComponent {
  readonly shapes: readonly MnvAvatarShape[] = ['circle', 'rounded'];
  readonly sizes: readonly MnvAvatarSize[] = ['sm', 'md', 'lg'];
  readonly photoSrc = SAMPLE_PHOTO_SRC;
}`,
      },
    },
  },
  render: () => ({
    props: {
      shapes: AVATAR_SHAPES,
      sizes: AVATAR_SIZES,
      photoSrc: SAMPLE_PHOTO_SRC,
    },
    template: `
      <div class="overflow-x-auto">
        <table class="w-auto border-collapse text-left">
          <thead>
            <tr class="border-b border-default font-mono text-xs text-muted">
              <th class="py-2 pr-3 font-medium">formato</th>
              <th class="py-2 px-3 font-medium">conteúdo</th>
              <th class="py-2 px-3 font-medium">sm</th>
              <th class="py-2 px-3 font-medium">md</th>
              <th class="py-2 pl-3 font-medium">lg</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @for (shape of shapes; track shape) {
              <tr>
                <td class="py-2 pr-3 font-mono text-xs text-muted">{{ shape }}</td>
                <td class="py-2 px-3 font-mono text-xs text-muted">foto</td>
                @for (size of sizes; track size) {
                  <td class="py-2 px-3 last:pr-0">
                    <mnv-avatar [src]="photoSrc" name="Ana Clara Souza" [size]="size" [shape]="shape" />
                  </td>
                }
              </tr>
              <tr>
                <td class="py-2 pr-3 font-mono text-xs text-muted">{{ shape }}</td>
                <td class="py-2 px-3 font-mono text-xs text-muted">iniciais</td>
                @for (size of sizes; track size) {
                  <td class="py-2 px-3 last:pr-0">
                    <mnv-avatar name="Ana Clara Souza" [size]="size" [shape]="shape" />
                  </td>
                }
              </tr>
              <tr>
                <td class="py-2 pr-3 font-mono text-xs text-muted">{{ shape }}</td>
                <td class="py-2 px-3 font-mono text-xs text-muted">ícone</td>
                @for (size of sizes; track size) {
                  <td class="py-2 px-3 last:pr-0">
                    <mnv-avatar icon="graduation-cap" [size]="size" [shape]="shape" />
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
};

export const Playground: Story = {
  args: {
    src: '',
    name: 'Ana Clara Souza',
    alt: '',
    icon: '',
    size: 'md',
    shape: 'circle',
    class: '',
  },
  parameters: {
    controls: { include: ['src', 'name', 'alt', 'icon', 'size', 'shape', 'class'] },
    docs: {
      source: {
        code: `import { Component } from '@angular/core';
import { MnvAvatarComponent } from '@minerva-scholar/ui';

@Component({
  selector: 'app-avatar-playground',
  imports: [MnvAvatarComponent],
  template: \`<mnv-avatar name="Ana Clara Souza" size="md" shape="circle" />\`,
})
export class AvatarPlaygroundComponent {}`,
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <mnv-avatar
        [src]="src || undefined"
        [name]="name"
        [alt]="alt || undefined"
        [icon]="icon || undefined"
        [size]="size"
        [shape]="shape"
        [class]="class"
      />
    `,
  }),
};
