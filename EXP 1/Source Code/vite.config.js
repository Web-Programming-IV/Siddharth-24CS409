import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const webAppDir = path.resolve(__dirname, '../..')
const exp1WebDir = path.resolve(webAppDir, 'Experiment 1 - Introduction to MERN Stack/web')
const exp10DistDir = path.resolve(webAppDir, 'Experiment 10 - Deployment of MERN Application on Cloud/web/dist')

// https://vite.dev/config/
export default defineConfig({
  root: exp1WebDir,
  publicDir: path.resolve(exp1WebDir, 'public'),
  cacheDir: path.resolve(__dirname, 'node_modules/.vite'),
  plugins: [react()],
  css: {
    postcss: {
      plugins: [],
    },
  },
  resolve: {
    alias: {
      react: path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
    },
  },
  server: {
    fs: {
      allow: [webAppDir],
    },
  },
  build: {
    outDir: exp10DistDir,
    emptyOutDir: true,
  },
})
