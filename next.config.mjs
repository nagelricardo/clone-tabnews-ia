import { totalApiUrl } from './tabnews.mjs'

const config = {
  async rewrites() {
    return [{ source: '/api/tabnews-total', destination: totalApiUrl }]
  },
}

export default config
