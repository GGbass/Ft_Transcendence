import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite"


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: 
  {
    port: 5173,
    strictPort: true,
    proxy:
    {
      "api": "http://127.0.0.1:8000",
      "/game": {
        target: "http://127.0.0.1:8080",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/game/, "")
      }
    },
    /* watch: 
    {
      ignore: ["**../storage/framework/views/**"]
    }, */
  },
})

