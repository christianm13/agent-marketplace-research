// Proves Chromium launches and renders JS-driven DOM locally, isolating the
// failure to network egress rather than the browser stack.
const { launch, newContext, capture } = require('./browser');
(async () => {
  const browser = await launch();
  console.log('chromium version :', browser.version());
  const ctx = await newContext(browser);
  const page = await ctx.newPage();
  await page.setContent('<h1 id="t">pending</h1>');
  await page.evaluate(() => { document.getElementById('t').textContent = 'client-side JS executed'; });
  console.log('rendered h1      :', await page.locator('#t').innerText());
  const rec = await capture(page, '_browsercheck', 'local-render-proof');
  console.log('artifacts        :', JSON.stringify(rec));
  await browser.close();
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
