import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'dist');

const truthy = new Set(['1', 'true', 'yes', 'on']);
const envFlag = String(process.env.ENABLE_VERCEL_ANALYTICS || process.env.NEXT_PUBLIC_ENABLE_ANALYTICS || '').toLowerCase();
const analyticsEnabled = truthy.has(envFlag);

async function rimraf(target) {
  await fs.rm(target, { recursive: true, force: true });
}

async function ensureDir(target) {
  await fs.mkdir(target, { recursive: true });
}

async function copyDir(src, dest) {
  const entries = await fs.readdir(src, { withFileTypes: true });
  await ensureDir(dest);
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

async function build() {
  // clean output
  await rimraf(outDir);
  await ensureDir(outDir);

  // copy static assets
  const assetsDir = path.join(rootDir, 'assets');
  try {
    await copyDir(assetsDir, path.join(outDir, 'assets'));
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      console.warn('No assets directory found, skipping.');
    } else {
      throw err;
    }
  }

  // process index.html
  const indexPath = path.join(rootDir, 'index.html');
  let html = await fs.readFile(indexPath, 'utf8');

  if (analyticsEnabled) {
    const analyticsTag = '\n  <!-- Vercel Web Analytics -->\n  <script defer src="/_vercel/insights/script.js"></script>\n';
    if (html.includes('</body>')) {
      html = html.replace('</body>', `${analyticsTag}</body>`);
    } else {
      html += analyticsTag;
    }
  }

  await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8');

  // copy any other top-level static files (excluding package/config/build files)
  const topLevel = await fs.readdir(rootDir, { withFileTypes: true });
  for (const entry of topLevel) {
    if (!entry.isFile()) continue;
    const name = entry.name;
    if (['index.html'].includes(name)) continue;
    if (name.startsWith('.')) continue;
    if (name === 'package.json' || name.endsWith('.lock') || name === 'README.md') continue;
    if (name.endsWith('.mjs') || name.endsWith('.js')) continue;
    await fs.copyFile(path.join(rootDir, name), path.join(outDir, name));
  }

  console.log(`Built to ${outDir}`);
  if (analyticsEnabled) {
    console.log('Vercel Web Analytics script injected.');
  } else {
    console.log('Vercel Web Analytics not enabled (set ENABLE_VERCEL_ANALYTICS=true to enable).');
  }
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
