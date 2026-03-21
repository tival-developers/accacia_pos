import { resolve } from 'path'
import { defineConfig} from 'electron-vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {
    define: {
      'import.meta.env.MAIN_VITE_COUCHDB_URL': JSON.stringify(process.env.MAIN_VITE_COUCHDB_URL)
    }
  },
  preload: {

  },
  renderer: {
    // Keep your path aliases synced with tsconfig.app.json
    resolve: {
      alias: {
        '@': resolve('src/renderer/src')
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