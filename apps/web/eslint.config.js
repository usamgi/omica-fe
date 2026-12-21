import { dirname, join } from 'node:path';

import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const SRC = join(import.meta.dirname, 'src');

// 같은 폴더와 그 아래의 파일을 '@/'로 가져오면 막는다(.claude/rules/imports.md)
const sameFolderAlias = {
  meta: {
    type: 'problem',
    schema: [],
    messages: { useRelative: "같은 폴더와 그 아래의 파일은 '@/' 대신 './'로 가져온다." },
  },
  create(context) {
    const folder = dirname(context.filename);

    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        if (typeof source !== 'string' || !source.startsWith('@/')) return;

        const target = join(SRC, source.slice(2));
        if (target === folder || target.startsWith(`${folder}/`)) {
          context.report({ node, messageId: 'useRelative' });
        }
      },
    };
  },
};

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: { local: { rules: { 'same-folder-alias': sameFolderAlias } } },
    rules: {
      'local/same-folder-alias': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ group: ['..', '../**'], message: "'../' 상대 경로 대신 '@/' 별칭을 쓴다." }],
        },
      ],
    },
  },
]);
