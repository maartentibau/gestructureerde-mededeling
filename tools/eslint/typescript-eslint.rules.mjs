export const typescriptESLintRules = {
  '@typescript-eslint/prefer-readonly': 'error',
  '@typescript-eslint/promise-function-async': 'error',
  // Disable the base rule so the type-aware @typescript-eslint version can take over.
  'no-unused-vars': 'off',
  '@typescript-eslint/no-unused-vars': [
    'error',
    {
      args: 'after-used',
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
      destructuredArrayIgnorePattern: '^_',
      caughtErrors: 'all',
      caughtErrorsIgnorePattern: '^_',
    },
  ],
  // House rule: `type` over `interface`. Augmenting a third-party/Angular declaration
  // still needs `interface` (declaration merging) — disable inline in those rare spots.
  '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
  '@typescript-eslint/consistent-type-exports': 'error',
  '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
  '@typescript-eslint/default-param-last': 'error',
  '@typescript-eslint/dot-notation': 'off',
  '@typescript-eslint/explicit-function-return-type': 'error',
  // 'no-public' forbids the redundant `public` keyword but doesn't require an explicit
  // modifier on every member (Angular treats unmarked members as public for templates).
  '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
  '@typescript-eslint/explicit-module-boundary-types': 'error',
  '@typescript-eslint/max-params': ['warn', { max: 4 }],
  '@typescript-eslint/member-ordering': [
    'error',
    {
      default: [
        'signature',
        'call-signature',
        ['static-field', 'static-initialization'],
        ['static-get', 'static-set'],
        'decorated-field',
        ['decorated-get', 'decorated-set'],
        'instance-field',
        ['instance-get', 'instance-set'],
        'abstract-field',
        ['abstract-get', 'abstract-set'],
        'constructor',
        'public-method',
        'private-method',
      ],
    },
  ],
  '@typescript-eslint/method-signature-style': ['error', 'property'],
  '@typescript-eslint/naming-convention': [
    'error',
    {
      selector: ['enumMember'],
      format: ['UPPER_CASE'],
    },
    {
      selector: ['classProperty'],
      modifiers: ['static', 'readonly'],
      format: ['UPPER_CASE'],
    },
  ],
  // Off (overrides preset 'error') so explicit annotations are always allowed; required types
  // are enforced via the `typedef` rule instead.
  '@typescript-eslint/no-inferrable-types': 'off',
  '@typescript-eslint/no-loop-func': 'error',
  '@typescript-eslint/no-unnecessary-parameter-property-assignment': 'error',
  // `functions: false`: function declarations hoist, and the house rules put module-level
  // helpers below the class so the exported class comes first in the file.
  '@typescript-eslint/no-use-before-define': ['error', { functions: false }],
  '@typescript-eslint/no-useless-empty-export': 'error',
  // Off (overrides preset 'error'): it prefers `!`, which we ban via no-non-null-assertion.
  '@typescript-eslint/non-nullable-type-assertion-style': 'off',
  // Interpolating numbers/booleans into template literals is intentional and safe here.
  '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true, allowBoolean: true }],
  '@typescript-eslint/no-shadow': [
    'error',
    {
      hoist: 'all',
    },
  ],
  '@typescript-eslint/require-array-sort-compare': ['error', { ignoreStringArrays: true }],
  // Enforce boolean conditions, but allow nullable booleans/objects (`if (maybeBool)`, `if (obj)`)
  // to avoid the most verbose churn; strings/numbers still require explicit checks.
  '@typescript-eslint/strict-boolean-expressions': ['error', { allowNullableBoolean: true, allowNullableObject: true }],
  '@typescript-eslint/strict-void-return': 'error',
  '@typescript-eslint/switch-exhaustiveness-check': 'error',
};
