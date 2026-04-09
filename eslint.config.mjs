import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier/flat';
import importPlugin from 'eslint-plugin-import';
import sortKeysPlugin from 'eslint-plugin-sort-keys';

export default defineConfig([
  ...nextVitals,
  prettier,
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: {
      import: importPlugin,
      'sort-keys': sortKeysPlugin,
    },
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
      },
    },
    rules: {
      // Example overrides:
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      // Organize imports
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
          pathGroups: [
            {
              pattern: '@/**',
              group: 'internal',
            },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
      // Sort object keys alphabetically
      'sort-keys/sort-keys-fix': 'warn',
    },
  },
  globalIgnores([
    'coverage/**',
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'jest.config.ts',
    'pnpm-lock.yaml', // optional: ignore lock files
  ]),
]);
