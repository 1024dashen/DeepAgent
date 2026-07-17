import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'

export default defineConfig({
  plugins: [
    vue(),
    // vite-plugin-electron: 同时编译 electron 主进程和 preload 脚本
    // dev 时自动启动 Electron，build 时自动打包
    electron([
      {
        // 编译 electron/main.ts -> dist-electron/main.js
        entry: 'electron/main.ts',
      },
      {
        // 编译 electron/preload.ts -> dist-electron/preload.js
        entry: 'electron/preload.ts',
        onstart({ reload }) {
          // preload 脚本更新后自动刷新页面
          reload()
        },
      },
    ]),
    // 让 renderer 进程可以使用 Node.js 模块（如 @anthropic-ai/sdk）
    renderer(),
  ],
})
