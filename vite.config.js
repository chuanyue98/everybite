import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'generate-sw-manifest',
      closeBundle() {
        const dist = path.resolve('dist')
        if (!fs.existsSync(dist)) return

        const files = ['/index.html', '/manifest.json']

        // Root-level assets
        for (const f of fs.readdirSync(dist)) {
          if (/\.(js|css|svg|woff2|woff|ttf)$/.test(f)) {
            files.push('/' + f)
          }
        }

        // assets/ subdirectory (Vite default)
        const assetsDir = path.join(dist, 'assets')
        if (fs.existsSync(assetsDir)) {
          for (const f of fs.readdirSync(assetsDir)) {
            if (/\.(js|css|svg|woff2|woff|ttf)$/.test(f)) {
              files.push('/assets/' + f)
            }
          }
        }

        // icons/
        const iconsDir = path.join(dist, 'icons')
        if (fs.existsSync(iconsDir)) {
          for (const f of fs.readdirSync(iconsDir)) {
            files.push('/icons/' + f)
          }
        }

        // sample-foods/
        const sampleDir = path.join(dist, 'sample-foods')
        if (fs.existsSync(sampleDir)) {
          for (const f of fs.readdirSync(sampleDir)) {
            files.push('/sample-foods/' + f)
          }
        }

        fs.writeFileSync(path.join(dist, 'build-assets.json'), JSON.stringify(files))
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'echarts': ['echarts/core', 'echarts/charts', 'echarts/components', 'echarts/renderers'],
        },
      },
    },
  },
})
