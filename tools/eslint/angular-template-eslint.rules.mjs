export const angularTemplateESLintRules = {
  '@angular-eslint/template/attributes-order': [
    'error',
    {
      alphabetical: true,
    },
  ],
  '@angular-eslint/template/button-has-type': 'error',
  '@angular-eslint/template/conditional-complexity': 'warn',
  '@angular-eslint/template/cyclomatic-complexity': 'warn',
  // Accessibility config sets 'error'; downgraded here so empty semantic elements only warn.
  '@angular-eslint/template/elements-content': 'warn',
  // Allow the `x == null` / `x != null` idiom (matches null OR undefined in one check);
  // every other loose comparison stays an error. Mirror of eqeqeq `{ null: 'ignore' }` for TS.
  '@angular-eslint/template/eqeqeq': ['error', { allowNullOrUndefined: true }],
  // Kept explicitly off (with options) as documentation — we don't use $localize i18n.
  '@angular-eslint/template/i18n': [
    'off',
    {
      checkId: true,
      checkText: true,
    },
  ],
  // Accessibility config sets 'error'; downgraded here so unassociated labels only warn.
  '@angular-eslint/template/label-has-associated-control': 'warn',
  '@angular-eslint/template/no-any': 'error',
  '@angular-eslint/template/no-duplicate-attributes': 'error',
  '@angular-eslint/template/no-empty-control-flow': 'error',
  '@angular-eslint/template/no-inline-styles': ['error', { allowNgStyle: true, allowBindToStyle: true }],
  '@angular-eslint/template/no-interpolation-in-attributes': 'error',
  '@angular-eslint/template/no-nested-tags': 'error',
  '@angular-eslint/template/no-non-null-assertion': 'error',
  '@angular-eslint/template/no-positive-tabindex': 'warn',
  '@angular-eslint/template/prefer-at-else': 'error',
  '@angular-eslint/template/prefer-at-empty': 'error',
  '@angular-eslint/template/prefer-built-in-pipes': 'error',
  '@angular-eslint/template/prefer-class-binding': 'error',
  '@angular-eslint/template/prefer-contextual-for-variables': 'error',
  '@angular-eslint/template/prefer-ngsrc': 'warn',
  '@angular-eslint/template/prefer-self-closing-tags': 'error',
  '@angular-eslint/template/prefer-static-string-properties': 'error',
  '@angular-eslint/template/prefer-template-literal': 'error',
  '@angular-eslint/template/use-track-by-function': 'error',
};
