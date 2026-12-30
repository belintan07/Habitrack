import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function precacheBuildAssets() {
  return {
    name: 'precache-build-assets',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const assetsDir = path.join(distDir, 'assets');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(assetsDir) || !fs.existsSync(swPath)) return;

      const assetUrls = fs
        .readdirSync(assetsDir)
        .filter((file) => /\.(js|css)$/i.test(file))
        .sort()
        .map((file) => `/assets/${file}`);

      const swSource = fs.readFileSync(swPath, 'utf8');
      const updated = swSource.replace(
        'const BUILD_ASSETS = [];',
        `const BUILD_ASSETS = ${JSON.stringify(assetUrls, null, 2)};`
      );
      if (updated === swSource) {
        throw new Error('Could not inject BUILD_ASSETS into dist/sw.js');
      }
      fs.writeFileSync(swPath, updated, 'utf8');
    }
  };
}

export default defineConfig({
  plugins: [react(), precacheBuildAssets()],
  server: {
    port: 3000,
    open: false
  }
});
