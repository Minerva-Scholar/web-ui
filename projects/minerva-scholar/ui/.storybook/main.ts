import { defineMain } from '@storybook/angular-vite/node';

export default defineMain({
  stories: [
    '../src/stories/foundations/colors.stories.ts',
    '../src/stories/foundations/typography.stories.ts',
    '../src/stories/foundations/borders.stories.ts',
    '../src/stories/foundations/spacing.stories.ts',
    '../src/stories/layout/grid.stories.ts',
    '../src/stories/components/icon.mdx',
    '../src/stories/components/icon.stories.ts',
    '../src/stories/components/button.mdx',
    '../src/stories/components/button.stories.ts',
    '../src/stories/components/icon-button.mdx',
    '../src/stories/components/icon-button.stories.ts',
    '../src/stories/components/form-field.mdx',
    '../src/stories/components/form-field.stories.ts',
    '../src/stories/components/input.mdx',
    '../src/stories/components/input.stories.ts',
    '../src/stories/components/checkbox.mdx',
    '../src/stories/components/checkbox.stories.ts',
    '../src/stories/components/avatar.mdx',
    '../src/stories/components/avatar.stories.ts',
    '../src/stories/components/sidebar.mdx',
    '../src/stories/components/sidebar.stories.ts',
  ],
  addons: [
    '@chromatic-com/storybook',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
  ],
  framework: '@storybook/angular-vite',
});