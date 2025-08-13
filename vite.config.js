import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        { src: 'content.js', dest: '.' },
        { src: 'background.js', dest: '.' },
        { src: 'manifest.json', dest: '.' },
        { src: '16.png', dest: '.' },
        { src: '48.png', dest: '.' },
        { src: '128.png', dest: '.' }
      ]
    })
  ],
  build: {
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'index.html')
      }
    }
  }
})
