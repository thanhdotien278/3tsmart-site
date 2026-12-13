// Print machine resources and suggest a worker count for render.mjs.
// Usage: node sysinfo.mjs [scene_count]   (default 8)   |   add --json for machine-readable output
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const scenes = Number(process.argv.find(a => /^\d+$/.test(a))) || 8;
const cpus = os.cpus();
const GB = n => n / 1024 ** 3;
const total = GB(os.totalmem());
let free = GB(os.freemem());
if (process.platform === 'darwin') {
  // os.freemem() on macOS ignores reclaimable memory: add inactive + speculative pages
  try {
    const out = execFileSync('vm_stat', { encoding: 'utf8' });
    const page = Number(/page size of (\d+)/.exec(out)?.[1] || 16384);
    const get = k => Number(new RegExp(`${k}:\\s+(\\d+)`).exec(out)?.[1] || 0);
    free = ((get('Pages free') + get('Pages inactive') + get('Pages speculative')) * page) / 1024 ** 3;
  } catch {}
}
const cores = cpus.length;
const load = os.loadavg()[0];
// One worker ≈ one Chrome page (~1 GB) + an x264 ffmpeg (~0.5 GB, multi-threaded); keep 25% of the CPU for the OS
const byCpu = Math.floor(cores * 0.75 / 1.25);
const byRam = Math.floor((free - 4) / 1.5);
const suggest = Math.max(1, Math.min(scenes, byCpu, byRam));
const info = {
  cpuModel: cpus[0]?.model, cores, loadAvg1m: +load.toFixed(2),
  ramTotalGB: +total.toFixed(1), ramFreeGB: +free.toFixed(1),
  scenes, byCpu, byRam, suggestedWorkers: suggest, maxUseful: scenes,
};
if (process.argv.includes('--json')) console.log(JSON.stringify(info));
else {
  console.log(`CPU     : ${info.cpuModel} · ${cores} cores (1-min load: ${info.loadAvg1m})`);
  console.log(`RAM     : ${info.ramTotalGB} GB total · ${info.ramFreeGB} GB available`);
  console.log(`Scenes  : ${scenes} (useful workers: at most ${scenes})`);
  console.log(`Suggest : ${suggest} workers  (by CPU: ${byCpu}, by RAM: ${byRam})`);
}
