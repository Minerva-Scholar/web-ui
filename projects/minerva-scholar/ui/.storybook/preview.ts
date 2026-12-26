import './preview.css';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/angular-vite';

export default definePreview({
  addons: [addonDocs(), addonA11y()],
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
      const body = document.body;
      const brand = context.globals['brand'] ?? 'minerva';
      const theme = context.globals['theme'] ?? 'light';

      for (const target of [root, body]) {
        if (brand === 'base') {
          target.removeAttribute('data-brand');
        } else {
          target.setAttribute('data-brand', brand);
        }

        if (theme === 'dark') {
          target.setAttribute('data-theme', 'dark');
        } else {
          target.removeAttribute('data-theme');
        }
      }

      return storyFn();
    },
  ],
  parameters: {
    layout: 'padded',
    docs: {
      source: {
        language: 'typescript',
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
