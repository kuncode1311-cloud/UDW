import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base: './' giúp đường dẫn ảnh, CSS, JS chạy đúng khi deploy lên GitHub Pages
export default defineConfig({
  base: './',
  plugins: [react()],
});
