import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, join } from 'path';
import { fileURLToPath } from 'url';
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'fs';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

// Plugin to copy _locales folder to dist
function copyLocalesPlugin() {
  return {
    name: 'copy-locales',
    writeBundle() {
      const srcDir = resolve(__dirname, '_locales');
      const destDir = resolve(__dirname, 'dist/_locales');

      function copyDir(src: string, dest: string) {
        mkdirSync(dest, { recursive: true });
        const entries = readdirSync(src);

        for (const entry of entries) {
          const srcPath = join(src, entry);
          const destPath = join(dest, entry);

          if (statSync(srcPath).isDirectory()) {
            copyDir(srcPath, destPath);
          } else {
            copyFileSync(srcPath, destPath);
          }
        }
      }

      copyDir(srcDir, destDir);
      console.log('✓ Copied _locales folder to dist');
    }
  };
}

export default defineConfig({
  plugins: [react(), copyLocalesPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'popup.html'),
        content: resolve(__dirname, 'src/content.ts'),
        background: resolve(__dirname, 'src/background.ts')
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
        // Force inline all dependencies for content and background to avoid ES6 imports
        manualChunks: id => {
          // For content and background, we need to inline everything
          // Check if this file is a dependency of content or background
          const isContentDep = id.includes('utils/i18n') ||
                               id.includes('services/storage') ||
                               id.includes('utils/linkedin-extractor') ||
                               id.includes('types/index') ||
                               id.includes('src/content.ts') ||
                               id.includes('src/background.ts');

          if (isContentDep) {
            return undefined; // Inline - no separate chunk
          }

          // For popup, allow vendor chunks
          if (id.includes('node_modules')) {
            return 'vendor';
          }

          return undefined;
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  }
});
