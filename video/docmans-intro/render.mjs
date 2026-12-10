// Render video DocManS: mỗi chương -> một clip mp4, rồi ghép bằng concat demuxer.
// Chạy: node render.mjs [số chương]   (không có tham số = render hết)
// Cần: Google Chrome cài trên máy, ffmpeg (libx264), `npm i` trong thư mục này.
import { chromium } from 'playwright-core';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '../../public/videos');
const clipDir = path.join(here, 'clips');
const FPS = 30;
const only = process.argv[2] ? Number(process.argv[2]) : null;
const page_url = n => pathToFileURL(path.join(here, 'index.html')).href + `?scene=${n}`;

mkdirSync(outDir, { recursive: true });
mkdirSync(clipDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });

async function meta() {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(page_url(1));
  const scenes = await p.evaluate(() => window.SCENES);
  await p.close();
  return scenes;
}

async function renderScene(n, dur) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(page_url(n));
  // Font nạp lười theo unicode-range: ép nạp đủ 3 độ đậm cho cả Latin lẫn ký tự tiếng Việt
  await page.evaluate(() => Promise.all(
    [400, 500, 700].flatMap(w => ['ệờữẫ', 'DocManS Abc 123'].map(s => document.fonts.load(`${w} 48px "Be Vietnam Pro"`, s)))));
  await page.evaluate(() => document.fonts.ready);
  const okFont = await page.evaluate(() => [400, 500, 700].every(w => document.fonts.check(`${w} 48px "Be Vietnam Pro"`, 'ệờữ')));
  if (!okFont) throw new Error('Font Be Vietnam Pro (vietnamese) chưa nạp');
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));

  const out = path.join(clipDir, `scene-${n}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-r', String(FPS), '-g', '60', '-an', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));

  const frames = Math.round(dur * FPS);
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => window.seek(t), i / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  await page.close();
  console.log(`scene ${n}: ${frames} khung -> ${out}`);
  return out;
}

const scenes = await meta();
const todo = scenes.map((s, i) => ({ ...s, n: i + 1 })).filter(s => !only || s.n === only);

// 3 chương chạy song song
const queue = [...todo];
await Promise.all(Array.from({ length: 3 }, async () => {
  while (queue.length) { const s = queue.shift(); await renderScene(s.n, s.dur); }
}));
await browser.close();

const allClips = scenes.every((_, i) => existsSync(path.join(clipDir, `scene-${i + 1}.mp4`)));
if (allClips) {
  const list = scenes.map((_, i) => `file '${path.join(clipDir, `scene-${i + 1}.mp4`)}'`).join('\n');
  writeFileSync(path.join(clipDir, 'list.txt'), list);
  const final = path.join(outDir, 'docmans-intro.mp4');
  let t = 0;
  const chapters = scenes.map(s => { const c = { title: s.title, start: t }; t += s.dur; return c; });

  // Nhạc nền chỉ ghép ở bước cuối: các clip từng chương vẫn không có tiếng (-an), thay bằng bản quay thật vẫn được
  const music = path.join(clipDir, 'music.wav');
  execFileSync('node', [path.join(here, 'music.mjs'), String(t), chapters.slice(1).map(c => c.start).join(','), music], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(clipDir, 'list.txt'), '-i', music,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
    '-af', `afade=in:d=0.6,afade=out:st=${t - 2.5}:d=2.5,loudnorm=I=-18:TP=-2:LRA=7`, '-t', String(t), '-movflags', '+faststart', final]);
  // Poster: khung hình cuối cảnh mở đầu, khi đủ 5 bước đã sáng
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '3.2', '-i', final, '-frames:v', '1', '-q:v', '3', path.join(outDir, 'docmans-intro-poster.jpg')]);

  // Trang /projects/docmans đọc mốc chương từ đây (không import từ public/)
  writeFileSync(path.resolve(here, '../../src/data/docmans-intro-chapters.json'), JSON.stringify({ duration: t, chapters }, null, 2) + '\n');
  console.log('Xong:', final, 'tổng', t, 's');
}
