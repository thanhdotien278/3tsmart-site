// Render the intro video: every scene -> one mp4 clip (frame-exact, via Chrome screenshots piped to ffmpeg),
// then concat the clips, synthesise + mix the music and write poster + chapter JSON.
//
// Usage (from this folder):
//   node render.mjs [scene_number]            render everything (or one scene; re-concats if all clips exist)
//   SHOWCASE_LANG=vi node render.mjs          render another language (index.html?lang=vi)
//   SHOWCASE_WORKERS=6 node render.mjs        scenes rendered in parallel (default 3) - see sysinfo.mjs
// Needs: Google Chrome, ffmpeg (libx264), `npm i` in this folder. Settings live in video.config.json.
import { chromium } from 'playwright-core';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(path.join(here, 'video.config.json'), 'utf8'));
const FPS = cfg.fps || 30;
const defaultLang = cfg.langs[0];
const LANG = process.env.SHOWCASE_LANG || defaultLang;
if (!cfg.langs.includes(LANG)) throw new Error(`SHOWCASE_LANG=${LANG} is not in video.config.json "langs" (${cfg.langs.join(', ')})`);
// The default language has no suffix: <slug>-intro.mp4; others: <slug>-intro-<lang>.mp4
const sfx = LANG === defaultLang ? '' : `-${LANG}`;
const outDir = path.resolve(here, cfg.outDir);
const clipDir = path.join(here, `clips${sfx}`);
const only = process.argv[2] ? Number(process.argv[2]) : null;
const pageUrl = n => pathToFileURL(path.join(here, 'index.html')).href + `?scene=${n}&lang=${LANG}`;

mkdirSync(outDir, { recursive: true });
mkdirSync(clipDir, { recursive: true });

let doneFrames = 0, totalFrames = 0, WORKERS = 1;
const browser = await chromium.launch({ channel: 'chrome' });

async function meta() {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(pageUrl(1));
  const scenes = await p.evaluate(() => window.SCENES);
  await p.close();
  return scenes;
}

async function renderScene(n, dur) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { throw new Error(`page error in scene ${n}: ${e.message}`); });
  await page.goto(pageUrl(n));
  // Web fonts load lazily per unicode-range: force every weight for every language's probe text
  const fam = cfg.font.family;
  await page.evaluate(([fam, probes]) => Promise.all(
    [400, 500, 700].flatMap(w => probes.map(s => document.fonts.load(`${w} 48px "${fam}"`, s)))), [fam, Object.values(cfg.font.probe)]);
  await page.evaluate(() => document.fonts.ready);
  const okFont = await page.evaluate(([fam, probes]) => [400, 500, 700].every(w => probes.every(s => document.fonts.check(`${w} 48px "${fam}"`, s))), [fam, Object.values(cfg.font.probe)]);
  if (!okFont) throw new Error(`Font "${fam}" did not load for every probe text in video.config.json`);
  // The terminal font must exist on this machine, otherwise columns drift (fallback is proportional)
  const mono = cfg.font.mono || 'Menlo';
  const okMono = await page.evaluate(m => document.fonts.check(`17px ${m}`, '█░─'), mono);
  if (!okMono) throw new Error(`Monospace font "${mono}" is not available; install it or change font.mono (and the CSS) so box-drawing characters line up`);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  const out = path.join(clipDir, `scene-${n}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-r', String(FPS), '-g', String(FPS * 2), '-an', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));

  const frames = Math.round(dur * FPS);
  const t0 = Date.now();
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => window.seek(t), i / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    doneFrames += 1;
    if ((i + 1) % 60 === 0 && i + 1 < frames) {
      const sec = (Date.now() - t0) / 1000;
      console.log(`[progress] scene ${n}: ${i + 1}/${frames} frames · ${((i + 1) / sec).toFixed(1)} fps · total ${doneFrames}/${totalFrames} (${Math.round(100 * doneFrames / totalFrames)}%)`);
    }
  }
  ff.stdin.end();
  await done;
  await page.close();
  console.log(`scene ${n}: ${frames} frames -> ${out}`);
  return out;
}

const scenes = await meta();
const todo = scenes.map((s, i) => ({ ...s, n: i + 1 })).filter(s => !only || s.n === only);
totalFrames = todo.reduce((a, s) => a + Math.round(s.dur * FPS), 0);
const startedAt = Date.now();
console.log(`[start] ${todo.length} scenes · ${totalFrames} frames · ${LANG}`);

WORKERS = Math.max(1, Math.min(Number(process.env.SHOWCASE_WORKERS) || 3, todo.length));
console.log(`[workers] ${WORKERS}`);
const queue = [...todo];
await Promise.all(Array.from({ length: WORKERS }, async () => {
  while (queue.length) { const s = queue.shift(); await renderScene(s.n, s.dur); }
}));
await browser.close();
{
  const sec = (Date.now() - startedAt) / 1000;
  console.log(`[rendered] ${totalFrames} frames in ${sec.toFixed(0)} s · ${(totalFrames / sec).toFixed(1)} fps · ${WORKERS} workers`);
}

const allClips = scenes.every((_, i) => existsSync(path.join(clipDir, `scene-${i + 1}.mp4`)));
if (allClips) {
  writeFileSync(path.join(clipDir, 'list.txt'), scenes.map((_, i) => `file '${path.join(clipDir, `scene-${i + 1}.mp4`)}'`).join('\n'));
  const final = path.join(outDir, `${cfg.slug}-intro${sfx}.mp4`);
  let t = 0;
  const chapters = scenes.map(s => { const c = { title: s.title, start: t }; t += s.dur; return c; });

  // Music is mixed in last so per-scene clips stay silent (-an) and can be swapped for real recordings
  const music = path.join(clipDir, 'music.wav');
  execFileSync('node', [path.join(here, 'music.mjs'), String(t), chapters.slice(1).map(c => c.start).join(','), music], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(clipDir, 'list.txt'), '-i', music,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
    '-af', `afade=in:d=0.6,afade=out:st=${t - 2.5}:d=2.5,loudnorm=I=-18:TP=-2:LRA=7`, '-t', String(t), '-movflags', '+faststart', final]);
  // Poster: a frame `posterOffset` seconds into chapter `posterChapter` (1-based) - pick a frame that shows the product UI
  const pc = chapters[Math.min(chapters.length, cfg.posterChapter || 1) - 1];
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(pc.start + (cfg.posterOffset ?? 4)), '-i', final, '-frames:v', '1', '-q:v', '3', path.join(outDir, `${cfg.slug}-intro${sfx}-poster.jpg`)]);

  // The page reads chapter marks from this JSON (it must not import from public/). Every language shares the
  // same timing, so only the default language writes it; titles are an object { en, vi, ... }.
  if (LANG === defaultLang && cfg.chaptersJson) {
    mkdirSync(path.dirname(path.resolve(here, cfg.chaptersJson)), { recursive: true });
    writeFileSync(path.resolve(here, cfg.chaptersJson), JSON.stringify({ duration: t, chapters }, null, 2) + '\n');
  }
  console.log('Done:', final, 'total', t, 's');
}
