import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Shared rules for React and TypeScript projects.
 *
 * Expects the feature folder layout: code in one feature may import another
 * feature only through its index file (`@/features/cart`).
 *
 * @param {{ tsconfigRootDir: string, ignores?: string[] }} options
 */
export function reactConfig({ tsconfigRootDir, ignores = [] }) {
  return tseslint.config(
    { ignores: ['dist', 'coverage', 'playwright-report', 'test-results', ...ignores] },
    js.configs.recommended,
    {
      files: ['**/*.{ts,tsx}'],
      extends: [
        tseslint.configs.strictTypeChecked,
        reactHooks.configs.flat.recommended,
        jsxA11y.flatConfigs.strict,
      ],
      languageOptions: {
        globals: globals.browser,
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      rules: {
        // A switch counts once, since a list of cases is easy to read.
        complexity: ['error', { max: 10, variant: 'modified' }],
        'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
        'no-console': 'error',
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@/features/*/*'],
                message: 'Import a feature through its index file.',
              },
            ],
          },
        ],
        '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true }],
        '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
        '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      },
    },
    {
      files: ['src/shared/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          { patterns: [{ group: ['@/features/**'], message: 'Shared code cannot use features.' }] },
        ],
      },
    },
    {
      files: ['**/*.js'],
      languageOptions: { globals: globals.node },
    },
  );
}
