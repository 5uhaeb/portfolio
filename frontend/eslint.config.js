import react from 'eslint-plugin-react';
import globals from 'globals';

const checks = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
  'no-unreachable': 'error',
  'no-dupe-keys': 'error',
};

export default [
  { ignores: ['dist/**', 'test-results/**', 'playwright-report/**', 'src/**/*.ts'] },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { react },
    rules: { ...checks, 'react/jsx-uses-vars': 'error' },
  },
  {
    files: ['*.js', 'tests/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: checks,
  },
];
