import js from '@eslint/js';
import globals from 'globals';

// Core runs without a DOM, so browser globals such as document and window are errors here.
export default [
    {ignores: ['dist/']},
    js.configs.recommended,
    {
        files: ['**/*.js'],
        languageOptions: {ecmaVersion: 2024, sourceType: 'module', globals: {...globals.es2024, fetch: 'readonly', AbortSignal: 'readonly', URL: 'readonly', console: 'readonly'}},
        rules: {
            'no-var': 'error',
            'prefer-const': 'error',
            eqeqeq: ['error', 'always', {null: 'ignore'}],
            'no-unused-vars': ['error', {argsIgnorePattern: '^_', ignoreRestSiblings: true}],
            'no-restricted-globals': ['error', 'document', 'window', 'navigator', 'location', 'localStorage', 'sessionStorage', 'alert', 'confirm', 'prompt'],
        },
    },
    {files: ['scripts/**', 'test/**'], languageOptions: {globals: {...globals.node}}},
];
