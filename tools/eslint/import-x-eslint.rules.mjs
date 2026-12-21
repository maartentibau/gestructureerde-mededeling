export const importXESLintRules = {
  'import-x/consistent-type-specifier-style': ['error', 'prefer-inline'],
  'import-x/first': 'error',
  'import-x/order': [
    'error',
    {
      groups: ['builtin', 'external', ['internal', 'parent', 'sibling', 'index', 'object', 'type']],
      pathGroupsExcludedImportTypes: ['builtin'],
      alphabetize: {
        order: 'asc',
        caseInsensitive: true,
      },
      'newlines-between': 'always',
    },
  ],
  // TypeScript already validates these import references; disable to avoid duplicate, slow work.
  'import-x/default': 'off',
  'import-x/named': 'off',
  'import-x/namespace': 'off',
  // Overrides recommended 'warn': always merge duplicate imports, collapsing a value import and a
  // same-module type import into one inline `import { X, type Y }` statement (auto-fixable).
  'import-x/no-duplicates': ['error', { 'prefer-inline': true }],
  'import-x/no-mutable-exports': 'error',
  'import-x/no-self-import': 'error',
  'import-x/no-useless-path-segments': 'error',
};
