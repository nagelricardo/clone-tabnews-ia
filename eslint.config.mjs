import js from '@eslint/js'
import vitest from '@vitest/eslint-plugin'
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import prettier from 'eslint-config-prettier/flat'

export default defineConfig([
  {
    files: ['**/*.{js,jsx,cjs,mjs}'],
    plugins: { js },
    extends: ['js/recommended'],
  },
  ...nextVitals,
  {
    files: ['**/*.{test,spec}.{js,jsx,cjs,mjs,ts,tsx,cts,mts}'],
    extends: [vitest.configs.recommended],
    rules: {
      'vitest/no-mocks-import': 'error',
      'vitest/no-restricted-vi-methods': [
        'error',
        {
          mock: null,
          doMock: null,
          importMock: null,
          fn: null,
          spyOn: null,
          stubGlobal: null,
          stubEnv: null,
          useFakeTimers: null,
          mocked: null,
        },
      ],
    },
  },
  prettier,
  globalIgnores(['dist/**']),
])
