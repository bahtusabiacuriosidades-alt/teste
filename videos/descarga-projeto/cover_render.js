const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('http://localhost:8765/web/index.html?clean=1');
  await p.waitForFunction(() => window.READY, null, { timeout: 60000 });
  for (const t of (process.argv[2] || '1.0,2.0,30.6,31.2').split(',').map(Number)) {
    const d = await p.evaluate(t => { renderAt(t); return document.getElementById('out').toDataURL('image/png'); }, t);
    fs.writeFileSync(`work/qa/bg_${t}.png`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await br.close();
})();
