// Save still frames of scenes to ./preview/ so you can look at them before spending minutes on a render.
// Usage: node preview.mjs "1:0.5,1.5,6;2:4"     (scene:seconds,seconds;scene:seconds)
//        SHOWCASE_LANG=vi node preview.mjs "1:3"   |   add --sheet to also build preview/sheet.png (needs ffmpeg)
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(path.join(here, 'video.config.json'), 'utf8'));
const LANG = process.env.SHOWCASE_LANG || cfg.langs[0];
const spec = process.argv[2];
if (!spec) { console.error('usage: node preview.mjs "1:0.5,3;2:4" [--sheet]'); process.exit(1); }
const outDir = path.join(here, 'preview');
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const files = [];
for (const part of spec.split(';')) {
  const [n, ts] = part.split(':');
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('PAGE ERROR', n, e.message));
  p.on('console', m => m.type() === 'error' && console.log('CONSOLE', n, m.text()));
  await p.goto(pathToFileURL(path.join(here, 'index.html')).href + `?scene=${n}&lang=${LANG}`);
  const fam = cfg.font.family, probes = Object.values(cfg.font.probe);
  await p.evaluate(([fam, probes]) => Promise.all([400, 500, 700].flatMap(w => probes.map(s => document.fonts.load(`${w} 48px "${fam}"`, s)))), [fam, probes]);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  for (const t of ts.split(',')) {
    await p.evaluate(t => window.seek(t), Number(t));
    const f = path.join(outDir, `f-${LANG}-${n}-${t}.png`);
    await p.screenshot({ path: f });
    files.push(f);
    console.log('saved', f);
  }
  await p.close();
}
await browser.close();
if (process.argv.includes('--sheet') && files.length > 1) {
  const cols = Math.min(3, files.length), rows = Math.ceil(files.length / cols);
  const args = ['-y', '-loglevel', 'error', ...files.flatMap(f => ['-i', f])];
  const scaled = files.map((_, i) => `[${i}]scale=640:-1[s${i}]`).join(';');
  const rowsF = Array.from({ length: rows }, (_, r) => {
    const ids = files.slice(r * cols, r * cols + cols).map((_, k) => `[s${r * cols + k}]`).join('');
    const n = Math.min(cols, files.length - r * cols);
    return `${ids}hstack=inputs=${n}[r${r}]`;
  }).join(';');
  const stack = rows > 1 ? `;${Array.from({ length: rows }, (_, r) => `[r${r}]`).join('')}vstack=inputs=${rows}` : '';
  execFileSync('ffmpeg', [...args, '-filter_complex', `${scaled};${rowsF}${stack}`.replace(/\[r0\]$/, ''), path.join(outDir, 'sheet.png')]);
  console.log('saved', path.join(outDir, 'sheet.png'));
}
