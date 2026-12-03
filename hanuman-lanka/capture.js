// Renders hanuman-lanka/index.html to an MP4: frames from window.render(t) at 30 fps piped to ffmpeg, audio from window.renderAudio().
const { chromium } = require('playwright'); const fs = require('fs'); const { spawn } = require('child_process');
const [page, out, wavPath] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  await p.goto('file://' + page + '?capture'); await p.waitForFunction(() => window.READY);
  fs.writeFileSync(wavPath, Buffer.from(await p.evaluate(() => window.renderAudio()), 'base64'));
  const dur = await p.evaluate(() => DUR), n = Math.round(dur * 30);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-i', wavPath, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) { const d = await p.evaluate(t => { render(t); return document.getElementById('cv').toDataURL('image/jpeg', .93) }, i / 30);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (i % 300 === 0) console.log('frame', i, '/', n) }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
})();
