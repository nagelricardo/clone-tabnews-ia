import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js'
import { totalApiUrl } from './tabnews.mjs'

export default function config(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER || process.env.VERCEL === '1') {
    return {
      async rewrites() {
        return [{ source: '/api/tabnews-total', destination: totalApiUrl }]
      },
    }
  }

  return { output: 'export' }
}
