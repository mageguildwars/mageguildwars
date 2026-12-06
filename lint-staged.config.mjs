/** @type {import('lint-staged').Configuration} */
const config = {
  '*.{json,md,yml,yaml,css,mjs}': 'prettier --write',
};

export default config;
