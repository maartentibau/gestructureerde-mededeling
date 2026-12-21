// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import importX from 'eslint-plugin-import-x';
import tseslint from 'typescript-eslint';

import { angularESLintRules } from './tools/eslint/angular-eslint.rules.mjs';
import { angularTemplateESLintRules } from './tools/eslint/angular-template-eslint.rules.mjs';
import { eslintRules } from './tools/eslint/eslint.rules.mjs';
import { importXESLintRules } from './tools/eslint/import-x-eslint.rules.mjs';
import { typescriptESLintRules } from './tools/eslint/typescript-eslint.rules.mjs';

export default defineConfig([
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.cts', '**/*.mts', '**/*.mjs'],
    extends: [importX.flatConfigs.recommended],
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          alwaysTryTypes: true,
          project: 'tsconfig.json',
        }),
      ],
    },
    rules: {
      ...importXESLintRules,
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.cts', '**/*.mts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['*.config.ts'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'ogm',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'ogm',
          style: 'kebab-case',
        },
      ],
      ...eslintRules,
      ...angularESLintRules,
      ...typescriptESLintRules,
    },
  },
  {
    // Test doubles: a mock must keep the selector of the third-party component it replaces
    // (fa-icon), a spec declares several small mock classes inline, and a mock may render its
    // inputs with JsonPipe, which no-restricted-imports only bans from production code.
    files: ['**/*.spec.ts'],
    rules: {
      '@angular-eslint/component-max-inline-declarations': 'off',
      '@angular-eslint/component-selector': 'off',
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      'max-classes-per-file': 'off',
      'no-restricted-imports': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: { ...angularTemplateESLintRules },
  },
]);
