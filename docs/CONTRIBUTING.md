# Guia de Implementação, Testes e Storybook (`web-ui`)

Este documento reúne apenas as convenções específicas do pacote **`@minerva-scholar/ui`**. As regras comuns aos repositórios web ficam nas páginas do `platform-docs`:

- **[Engenharia Frontend](https://minerva-scholar.github.io/platform-docs/engineering/frontend/):** stack, estilo Angular (componentes *standalone* com `OnPush`, APIs de Signals, uso de `effect()`, propriedade `host`, limite de template inline e comentários) e testes (constantes nomeadas e asserções RFC 9457).
- **[Gitflow e Padrões de Pull Request](https://minerva-scholar.github.io/platform-docs/contributing/gitflow/):** branches, Conventional Commits, Pull Requests e versionamento.

---

## 1. Estrutura de Arquivos e Exports

- **Localização do código:** `projects/minerva-scholar/ui/src/lib/`
  - `components/<nome>/` — componentes e diretivas de UI (ex.: `button/`, `input/`, `page/`).
  - `utils/` — funções e serviços auxiliares (ex.: `cn`, `breakpoints`, `theme`).
- **Arquivos por componente:**
  - `<nome>.component.ts` ou `<nome>.directive.ts`, com template inline ou em `.component.html` conforme o limite da [Engenharia Frontend](https://minerva-scholar.github.io/platform-docs/engineering/frontend/#estilo-angular).
  - `<nome>.spec.ts` co-localizado.
  - `index.ts` local apenas quando o diretório exportar múltiplos subcomponentes/tipos.
  - **Não** criar `.component.css` por componente.
- **Entry point único:** toda API pública deve ser reexportada em `projects/minerva-scholar/ui/src/public-api.ts`.
- **Stories e documentação:** centralizadas em `projects/minerva-scholar/ui/src/stories/` (`foundations/`, `components/`, `utilities/`).

---

## 2. Pacote e Dependências

- **Desacoplamento:** zero acoplamento com `@angular/router`. As `peerDependencies` ficam restritas a `@angular/core`, `@angular/common` e `@angular/forms`.
- **Entry points de estilo separados:** `full.css`, `theme.css`, `fonts.css`, `icons.css` e `tokens.css`, para atender tanto apps *standalone* quanto Micro Frontends.
- **Versões diferentes na mesma tela:** quando a versão da `ui` do `web-shell` não atende à que um módulo declara, o módulo usa a própria cópia. Assim, o shell pode estar em uma versão mais nova do que a do módulo. A divisão completa está em [Contratos Frontend](https://minerva-scholar.github.io/platform-docs/architecture/frontend-contracts/).
  - **O que vem sempre do shell:** os tokens, os ícones e as classes de overlay, que são as do que a biblioteca monta no `document.body`: o fundo e o painel do `Drawer` e do `Dialog`, o `Menu`, o `Tooltip` e as listas do `Select` e do `MultiSelect`. Toasts e snackbars são inteiramente do shell, porque o módulo só os pede por um contrato. As classes dos demais componentes vêm da cópia do módulo.
  - **Acrescentar é livre:** uma classe de overlay, um token ou um ícone novo não quebra os módulos publicados. O shell adota primeiro a versão que o traz, e os módulos depois.
  - **Remover ou renomear é incompatível:** um módulo já publicado que dependa de uma classe de overlay, de um token ou de um ícone que saiu pode ficar sem estilo.
    - Uma classe conta como removida, com ou sem substituta, quando nada mais na biblioteca a usa.
    - O commit leva `!` no título e descreve em `BREAKING CHANGE` o que saiu e o que usar no lugar.
    - O shell só adota essa versão quando nenhum módulo publicado depender do que saiu.
  - **A configuração do shell não chega à cópia do módulo:** o que o shell configura na `ui` não vale nela. O módulo que quiser mudar algo, como um texto de validação com `provideMnvValidationMessages`, configura nos `providers` das rotas que ele expõe. O conteúdo de um `Drawer` ou `Dialog` só recebe essa configuração quando o painel é aberto com `viewContainerRef` ou `injector`.

---

## 3. Componentes Angular e `ng-primitives`

- **Seletores:** prefixo obrigatório **`mnv`**.
  - Elementos nativos estendidos via atributo: `button[mnvButton]`, `input[mnvInput]`, `a[mnvButton]`.
  - Componentes compostos via elemento: `mnv-card`, `mnv-dialog`, `mnv-checkbox`.
- **Acessibilidade e comportamento (`ng-primitives`):**
  - Delegar comportamento interativo, navegação por teclado, gestão de foco e atributos WAI-ARIA ao **`ng-primitives`** compondo via `hostDirectives` (ex.: `NgpButton`, `NgpCheckbox`, `NgpSwitch`).
  - Nunca reimplementar manualmente overlays, *focus trap* ou máquinas de estado já cobertos por `ng-primitives`.
- **Overlays:** `Tooltip`, `Select` e `MultiSelect` são renderizados em Portal no `document.body` (`ng-primitives/portal` com posicionamento do `@floating-ui/dom`, `strategy: 'fixed'`, `flip` e `shift`).
- **Busca e filtro de texto:** todo filtro feito no navegador ignora acentos, maiúsculas e espaços repetidos, porque quem busca raramente digita os acentos (`calculo` encontra `Cálculo I`). Usar `normalizeForSearch`, exportada pela biblioteca, no termo e no texto comparado, nunca só `toLowerCase()`. Os exemplos das stories seguem a mesma regra, porque servem de modelo para as aplicações.
- **Ordenação de texto:** toda ordenação feita no navegador segue a ordem alfabética do português (`Álgebra` antes de `Biologia`), com `Intl.Collator('pt-BR', { numeric: true })`, nunca com `<`, `>` ou `sort()` sem comparador.
- **Formulários:** controles implementam `ControlValueAccessor` + `MNV_FORM_FIELD_CONTROL` + o helper `createFormControlSync`. As mensagens de validação globais vêm de `MNV_VALIDATION_MESSAGES` / `provideMnvValidationMessages`.

---

## 4. Estilização (Tailwind CSS v4 + Tokens)

- **Mapas tipados + `cn()`:** definir variantes e tamanhos em constantes tipadas (`VARIANT_CLASSES`, `SIZE_CLASSES`) e compor a string final no `computed()` usando `cn(..., this.class())`, permitindo que o consumidor sobrescreva classes sem conflito.
- **Tokens semânticos obrigatórios:** usar exclusivamente as classes expostas em `styles/theme.css` (`bg-surface`, `bg-primary`, `text-primary-fg`, `border-default`, `gap-default`, `rounded-default`, `h-control-lg`, etc.) — nunca usar cores literais do Tailwind (`bg-blue-600`, `text-gray-500`).
- **Contraste:** todo par de texto e fundo tem no mínimo 4,5:1, e ícones e contornos de controles têm no mínimo 3:1, nos dois temas. O texto na cor de um estado usa a classe `-soft-fg` (ex.: `text-destructive-soft-fg`), porque a cor base não atinge 4,5:1 no tema escuro. O texto na cor primária que pode ficar sobre `bg-surface-hover` usa `text-primary-soft-fg`, porque a cor base não atinge 4,5:1 nessa superfície no tema Minerva claro. O ícone na cor de um estado que pode ficar sobre `bg-surface-hover` também usa `-soft-fg`, para manter 3:1 no tema escuro.
- **Breakpoints:** usar os tokens `--mnv-breakpoint-{sm,md,lg,xl}` com os utilitários `readMnvBreakpoint` / `getMnvMinWidthQuery`, sem breakpoints literais.
- **Regras visuais transversais:**
  - **Raio padrão:** `rounded-default` (`2px`); overlays/dialogs usam `rounded-lg` (`4px`).
  - **Altura padrão de controles (`Button`, `Input`, `Select`):** `h-control-lg` (`40px`), oferecendo também `sm` (`32px`) e `md` (`36px`).
  - **Foco acessível:** anel sólido unificado via `focus-visible:focus-ring` (ou `focus-visible:focus-ring-destructive` em estado de erro).
  - **Estado `disabled`:** sempre em cinza neutro (`bg-disabled text-disabled border-disabled cursor-not-allowed`) — nunca apenas reduzindo opacidade da cor primária.
  - **Estados de feedback (`success`, `warning`, `destructive`, `info`):** cores base invariantes entre Light e Dark; variantes `-soft` / `-soft-fg` para badges e alertas.

---

## 5. Documentação no Storybook (Híbrida: CSF v3 + MDX em `pt-BR`)

- **Ordenação da sidebar:** `Introduction` → `Foundations` (`Colors`, `Typography`, `Grid & Spacing` [`Spacing`, `Grid`], `Borders & Elevation` [`Borders`, `Elevation`]) → `Components` (`Forms & Inputs`, `Actions`, `Content`, `Feedback`, `Overlay`, `Page building`) → `Utilities` → `Pages` → `Legacy`.
- **Separação entre `Foundations` e API pública:** `Foundations` documenta exclusivamente teoria, escalas visuais e tokens conceituais — nunca componentes ou diretivas reais exportadas em `public-api.ts`. Tudo o que é exportado pela API pública deve ser documentado em `Components` ou `Utilities`.
- **Código limpo, documentação no Storybook:** não usar Compodoc nem JSDoc obrigatório no código `.ts`; a documentação oficial em `pt-BR` vive nos arquivos da pasta `stories/`.
- **Estrutura por componente (`src/stories/components/`):**
  - **`<nome>.stories.ts` (CSF v3):**
    - `title: 'Components/<Nome>'`
    - `argTypes` com descrições curtas e diretas em `pt-BR` e controles adequados (`select`, `boolean`, `text`).
    - Nunca nomear um arg como `ariaLabel` quando o componente expõe o alias `'aria-label'`: o arg usa o mesmo nome do alias.
    - Stories obrigatórias:
      1. **`BasicUsage`** (`tags: ['!dev']`) — exibida exclusivamente na seção `## Uso básico` do `.mdx` com `<Canvas sourceState="shown" />`, sem gerar item extra na sidebar.
      2. **Variantes / Estados / Tamanhos** — matrizes compactas (`w-auto`) cobrindo `default`, `focus` (`focus-ring`), `loading`, `disabled` (cinza), `error` e `indeterminate` (*half-state*) quando aplicável.
      3. **`Playground`** — sempre por último, interativa com controles para todas as props.
    - **Sidebar:** reservada ao `Playground` e às stories que comparam variações lado a lado (como `SizesAndStates`). As que ilustram uma orientação ou um caso de uso levam `tags: ['!dev']` e aparecem só no `.mdx`.
  - **`<nome>.mdx` (enxuto em `pt-BR`):**
    - Usa blocos do `@storybook/addon-docs/blocks` (`Meta`, `Controls`, `Canvas`) com o estritamente necessário: **quando usar**, **quando não usar**, **regras de acessibilidade** e **exemplos de código reais** (exibindo classes Tailwind, nunca variáveis CSS `--mnv-*`).
    - Nunca usar tabelas pipe do GFM: usar listas.
    - **Não revelar implementação interna:** as stories e os `.mdx` documentam exclusivamente a API pública e o comportamento esperado pelo consumidor — nunca cite detalhes internos (como `ng-primitives`, `hostDirectives`, `tailwind-merge`, etc.). A única exceção é `Icon`, que referencia o catálogo oficial do Phosphor Icons para consulta dos nomes de ícones.
    - **Sem referências externas:** as stories e os `.mdx` nunca linkam nem citam sites externos (como a documentação da plataforma) nem rotas de aplicações (como `/settings`). O conteúdo necessário é escrito no próprio Storybook. A única exceção é o catálogo do Phosphor Icons no `Icon`, por ser a fonte dos ícones. Valores de exemplo que exigem um endereço, como o de um campo do tipo URL, e o `xmlns` de SVGs não contam como referência.
    - **Não citar tamanhos em pixels** nas stories de `Components/` — pixels pertencem apenas a `Foundations/`; em componentes, use apenas nomes de variantes/tamanhos (`sm`, `md`, `lg`, `xl`) e classes.
  - **Código copiável e completo nos exemplos:** todo exemplo documentado na story/MDX deve disponibilizar sua **versão em código completa e diretamente copiável** pelo consumidor (incluindo o template real de uso e os imports necessários, via `parameters.docs.source.code` ou bloco de código explícito no `.mdx`, sem expor wrappers internos de demonstração nem trechos truncados).
- **Tipos das stories:** o Storybook compila as stories sem conferir os tipos, e `pnpm build` e `pnpm test` não as incluem. Rodar `pnpm typecheck` antes de cada commit, junto com `pnpm test`, `pnpm build` e `pnpm build-storybook`. O comando não confere os exemplos em texto (`parameters.docs.source.code` e blocos dos `.mdx`) nem o `template` do `render`: esses são conferidos na revisão.
- **Revisão visual obrigatória:** testar todas as stories nas 4 combinações da toolbar (`Base` / `Minerva` × `Light` / `Dark`), também nos viewports Mobile, Tablet e Desktop, e verificar o painel de acessibilidade (`addon-a11y`) sem violações.

---

## 6. Testes Unitários (Vitest 5)

- **Host Component Pattern obrigatório:** todo componente ou diretiva deve ser testado dentro de um `HostComponent` standalone usando `signal()` para controlar inputs reativamente, validando o uso real no template e `<ng-content>`.
- **Checklist mínimo por componente:**
  - Renderização e valores *default*.
  - Aplicação correta de classes/atributos para cada variante e tamanho.
  - Atributos WAI-ARIA e estados `data-*` expostos pelo `ng-primitives`.
  - Emissão de eventos/outputs e bloqueio no estado `disabled` (incluindo classes neutras `bg-disabled`/`text-disabled`).
  - Projeção de conteúdo (`<ng-content>`).
  - Para controles de formulário: dois hosts dedicados testando **Reactive Forms** (`FormControl`) e **Template-driven** (`ngModel`).

---

## 7. Pull Requests de Release

- **Storybook publicado:** a descrição inclui um link clicável para o [Storybook](https://minerva-scholar.github.io/web-ui/).
- **Escopo:** o PR contém apenas mudanças da `web-ui`.
