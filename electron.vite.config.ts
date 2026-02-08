import { resolve } from 'path'
import { defineConfig} from 'electron-vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {

  },
  preload: {

  },
  renderer: {
    // Keep your path aliases synced with tsconfig.app.json
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src')
      }
    },
    base: './',
    plugins: [
      tailwindcss(),
      react({
        babel: {
          plugins: [['babel-plugin-react-compiler']],
        },
      }),
    ],
  }
})