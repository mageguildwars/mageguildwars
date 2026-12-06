/** @type {import('prettier').Config} */
const config = {
  arrowParens: 'always',
  endOfLine: 'lf',
  printWidth: 100,
  semi: true,
  singleQuote: true,
  trailingComma: 'all',
  plugins: ['prettier-plugin-tailwindcss'],
  overrides: [
    {
      files: 'apps/web/**',
      options: {
        tailwindFunctions: ['cn', 'cva'],
        tailwindStylesheet: './apps/web/src/app/globals.css',
      },
    },
  ],
};

export default config;
