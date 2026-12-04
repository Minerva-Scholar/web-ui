import './preview.css';
import { definePreview } from '@storybook/angular-vite';

export default definePreview({
  addons: [],
  globalTypes: {
    brand: {
      description: 'Brand aplicada via data-brand',
      toolbar: {
        title: 'Brand',
        icon: 'paintbrush',
        items: [
          { value: 'base', title: 'Base' },
          { value: 'minerva', title: 'Minerva' },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: 'Modo de cor aplicado via data-theme',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    brand: 'minerva',
    theme: 'light',
  },
  decorators: [
    (storyFn, context) => {
      const root = document.documentElement;
      const brand = context.globals['brand'] ?? 'minerva';
      const theme = context.globals['theme'] ?? 'light';

      if (brand === 'base') {
        root.removeAttribute('data-brand');
      } else {
        root.setAttribute('data-brand', brand);
      }

      if (theme === 'dark') {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }

      return storyFn();
    },
  ],
  parameters: {
    layout: 'fullscreen',
    options: {
      storySort: {
        order: [
          'Foundations',
          ['Cores', 'Tipografia', 'Bordas', 'Espaçamento'],
          'Layout',
          'Components',
          '*',
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
