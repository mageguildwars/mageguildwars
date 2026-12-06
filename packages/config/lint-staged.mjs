/** @type {import('lint-staged').Configuration} */
const config = {
  '*.{ts,tsx,mjs}': ['eslint --fix --no-warn-ignored', 'prettier --write'],
  '*.{json,css,md,yml,yaml}': 'prettier --write',
};

export default config;
