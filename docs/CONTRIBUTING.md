# Guia de Implementação, Testes e Storybook (`web-ui`)

Este documento define as convenções obrigatórias para criar componentes, diretivas, testes e documentação no pacote **`@minerva-scholar/ui`**.

---

## 1. Estrutura de Arquivos e Exports

- **Localização do código:** `projects/minerva-scholar/ui/src/lib/`
  - `components/<nome>/` — componentes e diretivas de UI (ex.: `button/`, `input/`, `page/`).
  - `utils/` — funções e serviços auxiliares (ex.: `cn`, `breakpoints`, `theme`).
- **Arquivos por componente:**
  - `<nome>.component.ts` ou `<nome>.directive.ts` (template inline até ~25 linhas; separar em `.html` quando ultrapassar).
  - `<nome>.spec.ts` co-localizado.
  - `index.ts` local apenas quando o diretório exportar múltiplos subcomponentes/tipos.
  - **Não** criar `.component.css` por componente.
- **Entry point único:** toda API pública deve ser reexportada em `projects/minerva-scholar/ui/src/public-api.ts`.
- **Stories e documentação:** centralizadas em `projects/minerva-scholar/ui/src/stories/` (`foundations/`, `components/`, `utilities/`).

---

## 2. Padrão Angular 22 e `ng-primitives`

- **Seletores:** prefixo obrigatório **`mnv`**.
  - Elementos nativos estendidos via atributo: `button[mnvButton]`, `input[mnvInput]`, `a[mnvButton]`.
  - Componentes compostos via elemento: `mnv-card`, `mnv-dialog`, `mnv-checkbox`.
- **Reatividade e API (Angular 22 puro):**
  - `ChangeDetectionStrategy.OnPush` obrigatório em todos os componentes.
  - Usar exclusivamente `input()` (com `transform: booleanAttribute` para booleanos), `output()`, `model()`, `signal()` e `computed()`. **Nunca** usar `@Input`, `@Output`, `@HostBinding` ou `@NgModule`.
  - Vincular classes e atributos no host via propriedade `host: { ... }` do decorator.
- **Acessibilidade e comportamento (`ng-primitives`):**
  - Delegar comportamento interativo, navegação por teclado, gestão de foco e atributos WAI-ARIA ao **`ng-primitives`** compondo via `hostDirectives` (ex.: `NgpButton`, `NgpCheckbox`, `NgpSwitch`).
  - Nunca reimplementar manualmente overlays, *focus trap* ou máquinas de estado já cobertos por `ng-primitives`.
- **Idioma e comentários:** código, tipos e identificadores sempre em inglês; evitar JSDoc ou comentários narrativos (o código deve ser auto-explicativo).

---

## 3. Estilização (Tailwind CSS v4 + Tokens)

- **Mapas tipados + `cn()`:** definir variantes e tamanhos em constantes tipadas (`VARIANT_CLASSES`, `SIZE_CLASSES`) e compor a string final no `computed()` usando `cn(..., this.class())`, permitindo que o consumidor sobrescreva classes sem conflito.
- **Tokens semânticos obrigatórios:** usar exclusivamente as classes expostas em `styles/theme.css` (`bg-surface`, `bg-primary`, `text-primary-fg`, `border-default`, `gap-default`, `rounded-default`, `h-control-lg`, etc.) — nunca usar cores literais do Tailwind (`bg-blue-600`, `text-gray-500`).
- **Regras visuais transversais:**
  - **Raio padrão:** `rounded-default` (`2px`); overlays/dialogs usam `rounded-lg` (`4px`).
  - **Altura padrão de controles (`Button`, `Input`, `Select`):** `h-control-lg` (`40px`), oferecendo também `sm` (`32px`) e `md` (`36px`).
  - **Foco acessível:** anel sólido unificado via `focus-visible:focus-ring` (ou `focus-visible:focus-ring-destructive` em estado de erro).
  - **Estado `disabled`:** sempre em cinza neutro (`bg-disabled text-disabled border-disabled cursor-not-allowed`) — nunca apenas reduzindo opacidade da cor primária.
  - **Estados de feedback (`success`, `warning`, `destructive`, `info`):** cores base invariantes entre Light e Dark; variantes `-soft` / `-soft-fg` para badges e alertas.

---

## 4. Documentação no Storybook (Híbrida: CSF v3 + MDX em `pt-BR`)

- **Ordenação da sidebar:** `Introduction` → `Foundations` (`Colors`, `Typography`, `Grid & Spacing` [`Spacing`, `Grid`], `Borders & Elevation` [`Borders`, `Elevation`]) → `Components` (`Forms & Inputs`, `Actions`, `Content`, `Feedback`, `Overlay`, `Page building`) → `Utilities` → `Pages` → `Legacy`.
- **Separação entre `Foundations` e API pública:** `Foundations` documenta exclusivamente teoria, escalas visuais e tokens conceituais — nunca componentes ou diretivas reais exportadas em `public-api.ts`. Tudo o que é exportado pela API pública deve ser documentado em `Components` ou `Utilities`.
- **Código limpo, documentação no Storybook:** não usar Compodoc nem JSDoc obrigatório no código `.ts`; a documentação oficial em `pt-BR` vive nos arquivos da pasta `stories/`.
- **Estrutura por componente (`src/stories/components/`):**
  - **`<nome>.stories.ts` (CSF v3):**
    - `title: 'Components/<Nome>'`
    - `argTypes` com descrições curtas e diretas em `pt-BR` e controles adequados (`select`, `boolean`, `text`).
    - Stories obrigatórias:
      1. **`BasicUsage`** (`tags: ['!dev']`) — exibida exclusivamente na seção `## Uso básico` do `.mdx` com `<Canvas sourceState="shown" />`, sem gerar item extra na sidebar.
      2. **Variantes / Estados / Tamanhos** — matrizes compactas (`w-auto`) cobrindo `default`, `focus` (`focus-ring`), `loading`, `disabled` (cinza), `error` e `indeterminate` (*half-state*) quando aplicável.
      3. **`Playground`** — sempre por último, interativa com controles para todas as props.
  - **`<nome>.mdx` (enxuto em `pt-BR`):**
    - Usa blocos do `@storybook/addon-docs/blocks` (`Meta`, `Controls`, `Canvas`) com o estritamente necessário: **quando usar**, **quando não usar**, **regras de acessibilidade** e **exemplos de código reais** (exibindo classes Tailwind, nunca variáveis CSS `--mnv-*`).
    - **Não revelar implementação interna:** as stories e os `.mdx` documentam exclusivamente a API pública e o comportamento esperado pelo consumidor — nunca cite detalhes internos (como `ng-primitives`, `hostDirectives`, `tailwind-merge`, etc.). A única exceção é `Icon`, que referencia o catálogo oficial do Phosphor Icons para consulta dos nomes de ícones.
    - **Não citar tamanhos em pixels** nas stories de `Components/` — pixels pertencem apenas a `Foundations/`; em componentes, use apenas nomes de variantes/tamanhos (`sm`, `md`, `lg`, `xl`) e classes.
  - **Código copiável e completo nos exemplos:** todo exemplo documentado na story/MDX deve disponibilizar sua **versão em código completa e diretamente copiável** pelo consumidor (incluindo o template real de uso e os imports necessários, via `parameters.docs.source.code` ou bloco de código explícito no `.mdx`, sem expor wrappers internos de demonstração nem trechos truncados).
- **Validação visual obrigatória:** testar todas as stories nas 4 combinações da toolbar (`Base` / `Minerva` × `Light` / `Dark`) e verificar o painel de acessibilidade (`addon-a11y`) sem violações.

---

## 5. Testes Unitários (Vitest 5)

- **Host Component Pattern obrigatório:** todo componente ou diretiva deve ser testado dentro de um `HostComponent` standalone usando `signal()` para controlar inputs reativamente, validando o uso real no template e `<ng-content>`.
- **Constantes nomeadas:** usar constantes (`const ...`) no topo do spec para valores reutilizados nos testes.
- **Checklist mínimo por componente:**
  - Renderização e valores *default*.
  - Aplicação correta de classes/atributos para cada variante e tamanho.
  - Atributos WAI-ARIA e estados `data-*` expostos pelo `ng-primitives`.
  - Emissão de eventos/outputs e bloqueio no estado `disabled` (incluindo classes neutras `bg-disabled`/`text-disabled`).
  - Projeção de conteúdo (`<ng-content>`).
  - Para controles de formulário: dois hosts dedicados testando **Reactive Forms** (`FormControl`) e **Template-driven** (`ngModel`).
