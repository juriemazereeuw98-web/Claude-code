// usage: node render.js video <startFrame> <endFrame> <out.mp4>
//        node render.js stills <out_prefix> t1 t2 ...
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const FPS = 30;
(async () => {
  const [mode, ...rest] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto('http://127.0.0.1:8765/scene.html');
  await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
  if (mode === 'stills') {
    const [prefix, ...ts] = rest;
    for (const t of ts) {
      const d = await page.evaluate(`renderFrame(${t})`);
      fs.writeFileSync(`${prefix}_${String(t).padStart(6, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
    }
  } else {
    const [s, e, outFile] = rest; const start = +s, end = +e;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = start; f < end; f++) {
      const d = await page.evaluate(`renderFrame(${(f / FPS).toFixed(5)})`);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - start) % 150 === 0) console.log(`${outFile}: frame ${f} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
