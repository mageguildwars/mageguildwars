import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import pluginQuery from '@tanstack/eslint-plugin-query';
import { defineConfig } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

import { baseConfig } from './base.mjs';

const MODULES_DIR = 'src/modules';
const COMMON_MODULE = 'common';

const QUERY_HOOKS_RESTRICTION = {
  importNames: [
    'useInfiniteQuery',
    'useMutation',
    'useQueries',
    'useQuery',
    'useSuspenseInfiniteQuery',
    'useSuspenseQuery',
  ],
  message:
    'Hooki TanStack Query tylko w <moduł>/api/ — opakuj zapytanie we własny hook (docs/frontend.md).',
  name: '@tanstack/react-query',
};

const readModules = (rootDir) =>
  readdirSync(join(rootDir, MODULES_DIR), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

const UI_ALIAS_PATTERN = {
  group: ['common/components/ui'],
  message:
    'Alias common/components/ui istnieje tylko dla CLI shadcn — importuj z common/components.',
};

const forbidModules = (modules, message) =>
  modules.length > 0
    ? [{ group: modules.flatMap((mod) => [mod, `${mod}/*`, `${mod}/**`]), message }]
    : [];

const restrictImports = (files, patterns, { allowQueryHooks }) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      { paths: allowQueryHooks ? [] : [QUERY_HOOKS_RESTRICTION], patterns },
    ],
  },
});

// Every glob gets one complete entry: in flat config a later object replaces `no-restricted-imports` instead of merging it
const importBoundaries = (modules) => {
  const domainModules = modules.filter((mod) => mod !== COMMON_MODULE);
  const commonBoundary = forbidModules(
    domainModules,
    'Moduł common nie może zależeć od modułu domenowego.',
  );

  const forModule = (mod) => {
    const boundary =
      mod === COMMON_MODULE
        ? commonBoundary
        : forbidModules(
            domainModules.filter((other) => other !== mod),
            'Import między modułami. Jeśli rzecz jest wspólna — przenieś ją do common/.',
          );
    const patterns = [...boundary, UI_ALIAS_PATTERN];

    return [
      restrictImports([`${MODULES_DIR}/${mod}/**`], patterns, { allowQueryHooks: false }),
      restrictImports([`${MODULES_DIR}/${mod}/api/**`], patterns, { allowQueryHooks: true }),
    ];
  };

  return [
    restrictImports(['src/**'], [UI_ALIAS_PATTERN], { allowQueryHooks: false }),
    ...modules.flatMap(forModule),
    restrictImports([`${MODULES_DIR}/${COMMON_MODULE}/components/**`], commonBoundary, {
      allowQueryHooks: false,
    }),
  ];
};

/** @param {string} tsconfigRootDir directory of the consuming app (pass `import.meta.dirname`) */
export const nextConfig = (tsconfigRootDir) => {
  const modules = readModules(tsconfigRootDir);

  return defineConfig(
    nextVitals,
    nextTypescript,
    pluginQuery.configs['flat/recommended'],
    baseConfig(tsconfigRootDir, { internalPattern: [`^(${modules.join('|')})(/|$)`] }),
    {
      rules: {
        // Components are function declarations; every other function (helpers, handlers, hooks) is an arrow
        'func-style': 'off',
        'no-restricted-syntax': [
          'error',
          {
            message:
              'Tylko komponenty (PascalCase) są deklaracjami function — helpery, handlery i hooki piszemy strzałkowo.',
            selector: 'FunctionDeclaration[id.name=/^[^A-Z]/]',
          },
          {
            message: 'Zamiast function expression użyj funkcji strzałkowej.',
            selector: 'VariableDeclarator > FunctionExpression',
          },
        ],
        'react/forbid-dom-props': ['error', { forbid: ['style'] }],
        'react/function-component-definition': [
          'error',
          { namedComponents: 'function-declaration', unnamedComponents: 'arrow-function' },
        ],
      },
    },
    ...importBoundaries(modules),
    {
      files: ['src/**'],
      rules: {
        'no-restricted-globals': [
          'error',
          {
            message: 'Zapytania HTTP tylko przez common/api (timeout + AbortSignal).',
            name: 'fetch',
          },
        ],
      },
    },
    {
      files: [`${MODULES_DIR}/${COMMON_MODULE}/api/**`],
      rules: { 'no-restricted-globals': 'off' },
    },
    {
      // Passes colors picked by users to CSS, which no class prepared in advance can do
      files: [`${MODULES_DIR}/${COMMON_MODULE}/components/HexColor/HexColor.tsx`],
      rules: { 'react/forbid-dom-props': 'off' },
    },
  );
};
