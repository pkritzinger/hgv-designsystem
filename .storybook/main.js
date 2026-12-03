/** @type { import('@storybook/html-vite').StorybookConfig } */
const config = {
  stories: [
    '../docs/**/*.mdx',
    '../components/**/*.mdx',
    '../components/**/*.stories.js',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/html-vite',
};
export default config;
