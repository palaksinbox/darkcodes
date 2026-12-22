// Lint rules that keep the architecture honest. Only boundary and safety rules:
// formatting is Prettier's job and type errors are tsc's.
import tseslint from 'typescript-eslint';

const deepImports = { group: ['@darkcodes/*/*'], message: 'Import a package through its public entry, e.g. @darkcodes/core.' };
const nodeBuiltins = { group: ['node:*', 'fs', 'path', 'os', 'crypto', 'http'], message: 'This package must not use Node APIs.' };
const uiLibs = { group: ['react', 'react-*', 'react/*', 'preact', 'preact/*', 'zustand', 'idb'], message: 'This package must not depend on the UI shell.' };
const serverLibs = { group: ['fastify', '@fastify/*', 'ws'], message: 'Server libraries belong in apps/server only.' };

/** One boundary block: these files may not import the listed patterns. */
const boundary = (files, patterns, ignores = []) => ({
  files,
  ignores,
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

export default [
  { ignores: ['**/node_modules/**', '**/dist/**', 'coverage/**', 'test-results/**', 'playwright-report/**'] },
  {
    files: ['**/*.{ts,tsx,js}'],
    languageOptions: { parser: tseslint.parser, ecmaVersion: 2023, sourceType: 'module' },
    rules: {
      'no-restricted-imports': ['error', { patterns: [deepImports] }],
      // Document text must never be parsed as HTML.
      'no-restricted-syntax': [
        'error',
        { selector: "AssignmentExpression[left.property.name='innerHTML']", message: 'Use textContent; never write text as HTML.' },
        { selector: "AssignmentExpression[left.property.name='outerHTML']", message: 'Use textContent; never write text as HTML.' },
        { selector: "CallExpression[callee.property.name='insertAdjacentHTML']", message: 'Use textContent; never write text as HTML.' },
        { selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']", message: 'Never write text as HTML.' },
      ],
    },
  },
  // core: the engine. Depends on nothing.
  boundary(['packages/core/src/**'], [deepImports, nodeBuiltins, uiLibs, serverLibs, { group: ['@darkcodes/*'], message: 'core depends on no other package.' }, { group: ['zod'], message: 'core has no dependencies.' }]),
  // ot: depends on core only.
  boundary(['packages/ot/src/**'], [deepImports, nodeBuiltins, uiLibs, serverLibs, { group: ['@darkcodes/editor', '@darkcodes/protocol'], message: 'ot depends on core only.' }]),
  // protocol: message schemas, shared by both apps. Depends on zod only.
  boundary(['packages/protocol/src/**'], [deepImports, nodeBuiltins, uiLibs, serverLibs, { group: ['@darkcodes/*'], message: 'protocol depends on no other package.' }]),
  // editor: DOM editor on top of core. No network, no shell, no collaboration.
  boundary(['packages/editor/src/**'], [deepImports, nodeBuiltins, uiLibs, serverLibs, { group: ['@darkcodes/ot', '@darkcodes/protocol'], message: 'editor knows nothing about collaboration.' }]),
  // server: never imports the browser side.
  boundary(['apps/server/**'], [deepImports, uiLibs, { group: ['@darkcodes/editor'], message: 'The server does not use the editor.' }, { group: ['**/apps/web/**', '**/web/src/**'], message: 'Apps never import each other.' }]),
  // web: never imports the server side.
  boundary(['apps/web/src/**'], [deepImports, nodeBuiltins, serverLibs, { group: ['**/apps/server/**', '**/server/src/**'], message: 'Apps never import each other.' }]),
];
