// Shared ESLint rules for every workspace. typescript-eslint parses with TypeScript 6.0 (a dependency of
// this package), because TypeScript 7, used for type checking, does not expose the compiler API it needs.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Rules for all TypeScript and JavaScript in Node workspaces. */
export const base = [
  {
    ignores: [
      '**/dist/**',
      '**/dist-e2e/**',
      '**/playwright-report/**',
      '**/test-results/**',
      '**/coverage/**',
      '**/node_modules/**',
      '**/generated/**',
      '**/dev-dist/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.node },
    rules: {
      eqeqeq: ['error', 'smart'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      // typeof import('…') is the standard way to type Vitest's importOriginal().
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports', disallowTypeAnnotations: false }],
      // Allows declare global { namespace Express { … } } augmentation.
      '@typescript-eslint/no-namespace': ['error', { allowDeclarations: true }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }],
    },
  },
];

/** Command-line scripts report progress on the console. */
export const scripts = { files: ['scripts/**', 'prisma/**'], rules: { 'no-console': 'off' } };

/** Additional rules for the React app: hooks rules and browser globals. */
export const react = [
  ...base,
  reactHooks.configs.flat.recommended,
  { files: ['**/*.{ts,tsx}'], languageOptions: { globals: { ...globals.browser } } },
];
