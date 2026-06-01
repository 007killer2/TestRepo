// import {AliasOptions, defineConfig} from 'vite'
// import react from '@vitejs/plugin-react'
// import * as path from "path";
// import {fileURLToPath} from "node:url";
//
// // @ts-ignore
// const __filename = fileURLToPath(import.meta.url)
// const __dirname = path.dirname(__filename)
// const projectRoot = path.resolve(__dirname, 'src')
//
// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   server: {
//     port: 3001, // или любой другой
//     host: true,
//     proxy: {
//       '/api': {
//         target: 'http://127.0.0.1:3000', // твой backend
//         changeOrigin: true,
//         secure: false,
//       },
//       '/uploads': {
//         target: 'http://127.0.0.1:3000',
//         changeOrigin: true,
//       }
//     },
//   },
//   build: {
//     outDir: 'dist', // путь сборки
//   },
//   preview: {
//     port: 3001,      // любой порт
//     strictPort: true, // если порт занят → упадёт (иначе выберет свободный)
//     host: true       // доступ извне (например, с телефона в локальной сети)
//   },
//   resolve: {
//     // Эта явная настройка необходима для корректной работы Sass и JS/TS
//     alias: {
//       // Ключевой момент: алиас должен включать завершающий слеш
//       // '@/' будет разрешаться в '.../frontend/src/'
//       '@/': projectRoot + '/',
//       'src/': path.resolve(__dirname, '../shared/src') + '/'
//     } as AliasOptions,
//   },
// });

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import * as path from "path";

export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths(), // ← читает paths из tsconfig автоматически
  ],
  server: {
    port: 3001, // или любой другой
    host: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000', // твой backend
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      }
    },
  },
  preview: {
    port: 3001,      // любой порт
    strictPort: true, // если порт занят → упадёт (иначе выберет свободный)
    host: true       // доступ извне (например, с телефона в локальной сети)
  },
  resolve: {
    alias: {
      '@frontend': path.resolve(__dirname, './src'), // Укажите ваш путь
    },
  },
})
