import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';
import path from 'path';
import type { Plugin } from 'vite';

// Paketli uygulamada sayfa yalnızca kendi dosyalarını çalıştırabilir. Geliştirme sunucusunda
// (React yenileme betikleri satır içi olduğu için) eklenmez.
// Blockly simge ve sesleri static.blockly.com'dan gelir; o adres bu yüzden izinli.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://static.blockly.com",
  "media-src 'self' data: blob: https://static.blockly.com",
  "connect-src 'self' https://static.blockly.com",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-src 'none'"
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'deneyap-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`);
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    cspPlugin(),
    electron([
      {
        entry: 'src/main/electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['serialport'],
            },
          },
        },
      },
      {
        entry: 'src/main/electron/preload.ts',
        onstart(options) {
          options.reload();
        },
        vite: {
          build: {
            outDir: 'dist-electron',
          },
        },
      },
    ]),
    renderer(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
});
