import { defineConfig } from 'vite';

// GitHub Pages のユーザーサイト (<user>.github.io) でも
// プロジェクトサイト (<user>.github.io/<repo>/) でも動作するよう相対ベースを採用
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true
  }
});
