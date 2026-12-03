import '@fontsource/inter/400.css';
import '@fontsource/inter/400-italic.css';
import '@fontsource/inter/500.css';
import '../tokens/tokens.css';
import '../tokens/typography.css';
import '../tokens/base.css';

/** @type { import('@storybook/html-vite').Preview } */
const preview = {
  // Every component gets an auto-generated "Docs" page.
  tags: ['autodocs'],

  // Light / Dark toggle in the toolbar → sets data-theme on <html> (Figma "Mode" collection).
  globalTypes: {
    theme: {
      description: 'Color mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (storyFn, context) => {
      document.documentElement.setAttribute('data-theme', context.globals.theme || 'light');
      return storyFn();
    },
  ],

  parameters: {
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
      },
    },
    docs: {
      // Show the rendered HTML in the "Show code" panel, so devs can copy it 1:1.
      source: { type: 'dynamic', language: 'html' },
    },
    options: {
      storySort: { order: ['Introduction', 'Foundations', ['Colors', 'Typography', 'Spacing & Radius', 'Effects'], 'Components'] },
    },
  },
};

export default preview;
