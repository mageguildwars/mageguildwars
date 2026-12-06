import { defineConfig } from 'eslint/config';
import drizzle from 'eslint-plugin-drizzle';
import globals from 'globals';

import { baseConfig } from './base.mjs';

const DRIZZLE_OBJECTS = { drizzleObjectName: ['db', 'tx'] };

/** @param {string} tsconfigRootDir directory of the consuming package (pass `import.meta.dirname`) */
export const nestConfig = (tsconfigRootDir) =>
  defineConfig(baseConfig(tsconfigRootDir), {
    languageOptions: { globals: globals.node },
    plugins: { drizzle },
    rules: {
      // Nest DI reads constructor parameter types at runtime (emitDecoratorMetadata), so `import type` would break injection
      '@typescript-eslint/consistent-type-imports': 'off',
      'drizzle/enforce-delete-with-where': ['error', DRIZZLE_OBJECTS],
      'drizzle/enforce-update-with-where': ['error', DRIZZLE_OBJECTS],
    },
  });
