/** Static build for the Claude app: relative paths, steady file names, no server needed. */
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const ABOUT = 'A Thai and English party-based fantasy RPG in pixel art, played with a d20 like a tabletop game. Create a hero, make story choices with real consequences, recruit nine companions, fight monsters in turn-based battles, shop, forge weapons and hunt. Dark wooden panels with painted pixel scenes. Saves by itself.';

export default defineConfig({
  mode: 'app', base: './',
  plugins: [react(), tailwindcss(), {
    name: 'app-page',
    transformIndexHtml: html => html
      .replace(/<meta (property|name)="(og:|twitter:|description)[^>]*>\s*/g, '')
      .replace('</title>', `</title>\n    <meta name="claude:search" content="${ABOUT}" />`)
      .replace('<div id="root"></div>', '<div id="root"><p style="height:100vh;margin:0;display:grid;place-items:center;font-size:18px;color:#fcd34d">กำลังเปิดเกม…</p></div>')
  }],
  build: {
    outDir: 'dist-app',
    rolldownOptions: { output: {
      entryFileNames: 'assets/[name].js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]',
      codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }, { name: 'game-data', test: /src[\\/]data/ }] }
    } }
  }
});
