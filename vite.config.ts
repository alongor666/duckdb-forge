import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  base: '/duckdb-forge/', // GitHub Pages部署路径
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          duckdb: ['@duckdb/duckdb-wasm', '@duckdb/duckdb-wasm-app'],
          antd: ['antd'],
          charts: ['echarts', 'echarts-for-react'],
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
})