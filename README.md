# web-ui (`@minerva-scholar/ui`)

Biblioteca de Design System do **Minerva-Scholar**, construída em **Angular 22** (*standalone* + Signals), **Angular Primitives (`ng-primitives`)**, **Tailwind CSS v4** e **Design Tokens semânticos**.

## Fundamentos

- **Prefixo de seletores:** `mnv` (`mnv-page`, `mnvPageContainer`, `mnvButton`, etc.).
- **Theming e multi-brand:**
  - `:root` — base monocromática em cinza (Light) e preto sólido (`[data-theme="dark"]`).
  - `[data-brand="minerva"]` — Turquesa Primário + Índigo Estrutural (Light) e preto sólido com acentos Turquesa/Índigo (Dark).
- **Tipografia:** `Inter` (`--mnv-font-sans`) + `JetBrains Mono` (`--mnv-font-mono`, `tabular-nums`) carregadas localmente via `@fontsource-variable`.
- **Geometria e densidade:** `border-radius` padrão `2px`, altura padrão de controles `40px` (`lg`), foco sólido unificado (`focus-ring`) e estado `disabled` sempre em cinza neutro.
- **Layout:** contêineres e páginas semânticas (`<mnv-page>`, `[mnvPageContainer]`) com perfis de largura (`narrow`, `default`, `wide`, `full`) e espaçamentos semânticos (`gap-tight`, `gap-default`, `gap-section`).

## Estrutura

- `docs/CONTRIBUTING.md` — regras oficiais de implementação, estilização, testes e documentação no Storybook.
- `projects/minerva-scholar/ui/styles/` — `tokens.css` (variáveis `--mnv-*`) e `theme.css` (mapeamento `@theme` do Tailwind v4 com nomes limpos).
- `projects/minerva-scholar/ui/src/lib/` — utilitários (`cn`, `breakpoints`, `theme`) e componentes/diretivas do Design System.
- `projects/minerva-scholar/ui/src/stories/` e `.storybook/` — documentação viva e vitrine interativa no **Storybook**.

## Comandos

```bash
# Instalar dependências
pnpm install

# Build da biblioteca (@minerva-scholar/ui)
pnpm build

# Testes unitários (Vitest)
pnpm test

# Tipos da biblioteca e das stories
pnpm typecheck

# Storybook local (http://localhost:6006)
pnpm storybook

# Build estático do Storybook
pnpm build-storybook
```
