import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
    root: path.resolve(__dirname, '..', '..'),
    base: './',
    resolve: {
        alias: {
            '@': path.resolve(__dirname, '..', '..', 'src'),
        },
    },
    plugins: [
        react(),
    ],
    server: {
        host: '0.0.0.0',
        port: 8080
    }
})
