const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('http://localhost:8765/web/cover.html'); await p.waitForFunction(() => window.DONE);
  await p.locator('#c').screenshot({ path: 'out/capa_geladeira_9x16.png' }); await br.close(); })();
