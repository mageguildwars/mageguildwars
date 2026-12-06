import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import jest from 'eslint-plugin-jest';
import perfectionist from 'eslint-plugin-perfectionist';
import tseslint from 'typescript-eslint';

const TEST_FILES = ['**/*.spec.{ts,tsx}', '**/*.test.{ts,tsx}', '**/*.e2e-spec.ts'];

/** @type {(tsconfigRootDir: string, options?: { internalPattern?: string[] }) => import('eslint').Linter.Config[]} */
export const baseConfig = (tsconfigRootDir, { internalPattern = [] } = {}) =>
  defineConfig(
    globalIgnores(['**/dist/**', '**/coverage/**']),
    js.configs.recommended,
    tseslint.configs.recommendedTypeChecked,
    {
      languageOptions: {
        parserOptions: {
          projectService: true,
          tsconfigRootDir,
        },
      },
      linterOptions: { reportUnusedDisableDirectives: 'error' },
      plugins: { perfectionist },
      rules: {
        '@typescript-eslint/consistent-type-imports': 'error',
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/no-unused-vars': [
          'error',
          { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_', varsIgnorePattern: '^_' },
        ],
        eqeqeq: ['error', 'smart'],
        'func-style': ['error', 'expression'],
        'no-console': ['error', { allow: ['warn', 'error'] }],
        'no-var': 'error',
        'perfectionist/sort-exports': ['error', { type: 'natural' }],
        'perfectionist/sort-imports': [
          'error',
          {
            groups: [
              'side-effect',
              'builtin',
              'external',
              'internal',
              ['parent', 'sibling', 'index'],
              'side-effect-style',
              'style',
              'unknown',
            ],
            internalPattern: ['^@mageguildwars/.+', ...internalPattern],
            type: 'natural',
          },
        ],
        'perfectionist/sort-named-exports': ['error', { type: 'natural' }],
        'perfectionist/sort-named-imports': ['error', { type: 'natural' }],
        'prefer-arrow-callback': 'error',
        'prefer-const': 'error',
      },
    },
    {
      // Tool config files (jest, drizzle-kit) live outside tsconfig projects
      files: ['**/*.{js,mjs,cjs}', '**/*.config.ts'],
      extends: [tseslint.configs.disableTypeChecked],
    },
    {
      files: TEST_FILES,
      extends: [jest.configs['flat/recommended']],
      rules: {
        '@typescript-eslint/unbound-method': 'off',
        'jest/expect-expect': ['error', { assertFunctionNames: ['expect', 'request.**.expect'] }],
        'jest/unbound-method': 'error',
      },
    },
    prettier,
  );
