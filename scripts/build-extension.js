import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const srcDir = path.resolve(__dirname, '..', 'src');
const publicDir = path.resolve(__dirname, '..', 'public');

// Copy content.css to dist
const contentCssSource = path.join(srcDir, 'styles', 'content.css');
const contentCssDest = path.join(distDir, 'content.css');
if (fs.existsSync(contentCssSource)) {
  fs.copyFileSync(contentCssSource, contentCssDest);
  console.log('✅ Copied content.css to dist');
} else {
  console.warn('⚠️  content.css not found in src/styles/');
}

// Copy manifest.json to dist
const manifestSource = path.join(publicDir, 'manifest.json');
const manifestDest = path.join(distDir, 'manifest.json');
if (fs.existsSync(manifestSource)) {
  fs.copyFileSync(manifestSource, manifestDest);
  console.log('✅ Copied manifest.json to dist');
} else {
  console.warn('⚠️  manifest.json not found in public/');
}

// Copy icons to dist
const iconsDir = path.join(publicDir, 'icons');
const iconsDestDir = path.join(distDir, 'icons');
if (fs.existsSync(iconsDir)) {
  if (!fs.existsSync(iconsDestDir)) {
    fs.mkdirSync(iconsDestDir, { recursive: true });
  }
  const iconFiles = fs.readdirSync(iconsDir);
  iconFiles.forEach(file => {
    fs.copyFileSync(path.join(iconsDir, file), path.join(iconsDestDir, file));
  });
  console.log('✅ Copied icons to dist');
} else {
  console.warn('⚠️  icons directory not found in public/');
}

console.log('✅ Extension build complete!');
