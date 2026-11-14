/**
 * StoryForge - Build Script
 * Uses esbuild to bundle JS, minify CSS, and copy assets
 */

import { build } from 'esbuild';
import { mkdir, copyFile, cp, rm } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = 'dist';
const SRC = '.';

async function buildProject() {
  console.log('[Build] Starting...');

  // Clean dist
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  // Bundle JS
  await build({
    entryPoints: ['js/app.js'],
    bundle: true,
    minify: true,
    outfile: join(DIST, 'app.js'),
    format: 'esm',
    target: 'es2020',
    sourcemap: false,
    treeShaking: true
  });
  console.log('[Build] JS bundled');

  // Minify CSS (concat all imports into one)
  await build({
    entryPoints: ['css/main.css'],
    bundle: true,
    minify: true,
    outfile: join(DIST, 'app.css'),
    loader: { '.css': 'css' }
  });
  console.log('[Build] CSS bundled');

  // Copy HTML (update paths)
  let html = await import('node:fs/promises').then(fs => fs.readFile('index.html', 'utf-8'));
  html = html
    .replace('css/main.css', 'app.css')
    .replace('js/app.js', 'app.js')
    .replace('assets/logo.svg', 'assets/logo.svg');
  await import('node:fs/promises').then(fs => fs.writeFile(join(DIST, 'index.html'), html));
  console.log('[Build] HTML processed');

  // Copy assets
  await mkdir(join(DIST, 'assets'), { recursive: true });
  await copyFile('assets/logo.svg', join(DIST, 'assets/logo.svg'));
  console.log('[Build] Assets copied');

  // Generate manifest
  const manifest = {
    name: 'StoryForge',
    version: '1.0.0',
    builtAt: new Date().toISOString(),
    files: ['index.html', 'app.js', 'app.css', 'assets/logo.svg']
  };
  await import('node:fs/promises').then(fs => fs.writeFile(join(DIST, 'manifest.json'), JSON.stringify(manifest, null, 2)));
  console.log('[Build] Manifest generated');

  // Show sizes
  const { size: jsSize } = await import('node:fs/promises').then(fs => fs.stat(join(DIST, 'app.js')));
  const { size: cssSize } = await import('node:fs/promises').then(fs => fs.stat(join(DIST, 'app.css')));
  const { size: htmlSize } = await import('node:fs/promises').then(fs => fs.stat(join(DIST, 'index.html')));

  console.log(`[Build] Complete!`);
  console.log(`  app.js:  ${(jsSize / 1024).toFixed(1)} KB`);
  console.log(`  app.css: ${(cssSize / 1024).toFixed(1)} KB`);
  console.log(`  index.html: ${(htmlSize / 1024).toFixed(1)} KB`);
}

buildProject().catch(err => {
  console.error('[Build] Failed:', err);
  process.exit(1);
});