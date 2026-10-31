// vite.config.js —— metanum 包的 main 字段无 ./ 前缀，rollup 无法解析裸子路径，
// 用别名直接指向包内 UMD 文件（dev 与 build 均生效）。
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const r = (p) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  base: './',
  server: {
    open: true
  },
  resolve: {
    alias: {
      'metanum/metanum.js': r('./node_modules/metanum/metanum.js'),
      'metanum/format-metanum.js': r('./node_modules/metanum/format-metanum.js')
    }
  }
})
