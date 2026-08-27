const { launch, newContext, capture } = require('./browser');
(async () => {
  const browser = await launch();
  const ctx = await newContext(browser);
  const page = await ctx.newPage();
  const resp = await page.goto('https://example.com', { waitUntil: 'networkidle', timeout: 60000 });
  const rec = await capture(page, '_browsercheck', 'example-com');
  console.log('HTTP status :', resp && resp.status());
  console.log('final url   :', page.url());
  console.log('title       :', await page.title());
  console.log('h1 text     :', await page.locator('h1').first().innerText());
  console.log('artifacts   :', JSON.stringify(rec));
  await browser.close();
})().catch(e => { console.error('BROWSER CHECK FAILED:', e.message); process.exit(1); });
