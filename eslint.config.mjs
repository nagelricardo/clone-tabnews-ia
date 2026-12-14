import vitest from '@vitest/eslint-plugin'
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import prettier from 'eslint-config-prettier/flat'

export default defineConfig([
  ...nextVitals,
  {
    files: ['**/*.{test,spec}.{js,jsx,cjs,mjs,ts,tsx,cts,mts}'],
    extends: [vitest.configs.recommended],
  },
  prettier,
  globalIgnores(['dist/**']),
])
