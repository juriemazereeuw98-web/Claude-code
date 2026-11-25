// Renders reel.html frame-by-frame with headless Chromium and pipes the frames to ffmpeg.
//   node render.js                      -> frames.mp4 (silent video) + sfx.json
//   node render.js --stills 1,5.5,9 DIR -> PNG stills for checking
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const FPS = 30;
const here = __dirname;
const args = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(here, 'reel.html'));
  await page.evaluate(() => document.fonts.load('900 80px "Inter Display"'));
  const duration = await page.evaluate(() => window.DURATION);
  const canvas = await page.$('canvas');

  if (args[0] === '--stills') {
    const outDir = args[2] || here;
    for (const t of args[1].split(',').map(Number)) {
      await page.evaluate(t => window.render(t), t);
      await canvas.screenshot({ path: path.join(outDir, `still_${t.toFixed(2)}.png`) });
    }
    await browser.close();
    return;
  }

  const outDir = args[0] || here;
  fs.writeFileSync(path.join(outDir, 'sfx.json'), JSON.stringify(await page.evaluate(() => ({ duration: window.DURATION, sfx: window.SFX }))));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', path.join(outDir, 'frames.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.round(duration * FPS);
  for (let f = 0; f < total; f++) {
    await page.evaluate(t => window.render(t), f / FPS);
    const buf = await canvas.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${total}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('done', total, 'frames');
})();
