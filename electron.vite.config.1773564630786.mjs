// electron.vite.config.ts
import { resolve } from "path";
import { defineConfig } from "electron-vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";




var electron_vite_config_default = defineConfig({
  main: {},
  preload: {},
  renderer: {
    // Keep your path aliases synced with tsconfig.app.json
    resolve: {
      alias: {
        "@": resolve("src/renderer/src")
      }
    },
    base: "./",
    plugins: [
      tailwindcss(),
      react({
        babel: {
          plugins: [["babel-plugin-react-compiler"]]
        }
      })
    ]
  }
});
export {
  electron_vite_config_default as default
};
