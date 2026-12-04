const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  await p.goto('file://' + __dirname + '/logo.html');
  await p.waitForTimeout(1500);
  await p.locator('#v1').screenshot({ path: __dirname + '/o-curioso-perfil.png' });
  // circle preview
  await p.evaluate(() => { document.querySelector('#v1').style.clipPath = 'circle(50%)'; });
  await p.locator('#v1').screenshot({ path: __dirname + '/preview-circulo.png', omitBackground: true });
  await b.close();
})();
