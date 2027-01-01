const { chromium } = require('playwright');
const fs = require('fs');
const [,, mode, a, b] = process.argv; // stills "t1,t2" | frames start end
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('http://localhost:8765/videos3d/piada02/web/index.html' + (process.env.Q || ''));
  await p.waitForFunction(() => window.READY, null, { timeout: 90000 });
  const grab = async (t, file) => {
    const d = await p.evaluate(t => { renderAt(t); return document.getElementById('out').toDataURL('image/jpeg', .92); }, t);
    fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64'));
  };
  if (mode === 'stills') { fs.mkdirSync('qa', { recursive: true }); for (const t of a.split(',').map(Number)) await grab(t, `qa/s_${t.toFixed(2)}.jpg`); }
  else { const FD = process.env.FD || 'frames'; fs.mkdirSync(FD, { recursive: true }); const t0 = Date.now();
    for (let f = +a; f < +b; f++) { await grab(f / 30, `${FD}/f${String(f).padStart(5, '0')}.jpg`); if (f % 150 === 0) console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }
  await br.close();
})();
