// Uso: node render.mjs <fps> <salida_dir> [t0 t1]   (preview: node render.mjs 0 dir t1 t2 ... con tiempos sueltos en segundos)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , mode, outDir, ...rest] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const url = 'file://' + path.resolve('index.html');

async function open() {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.goto(url);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  });
  return page;
}

if (mode === 'stills') {
  const page = await open();
  for (const t of rest.map(Number)) {
    await page.evaluate((t) => window.seek(t), t);
    await page.screenshot({ path: path.join(outDir, `t${String(t).padStart(6, '0')}.png`) });
  }
} else {
  const fps = Number(mode);
  const probe = await open();
  const total = await probe.evaluate(() => window.TOTAL);
  const frames = Math.round(total * fps);
  const workers = 4;
  console.log('frames', frames);
  let done = 0;
  await Promise.all(
    Array.from({ length: workers }, async (_, w) => {
      const page = w === 0 ? probe : await open();
      for (let f = w; f < frames; f += workers) {
        await page.evaluate((t) => window.seek(t), f / fps);
        await page.screenshot({ path: path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 94 });
        if (++done % 300 === 0) console.log(done, '/', frames);
      }
    })
  );
}
await browser.close();
