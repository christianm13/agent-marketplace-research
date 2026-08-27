const { launch, newContext } = require('./browser');
const targets = [
  'https://example.com',
  'https://console.cloud.google.com/marketplace',
  'https://marketplace.microsoft.com',
  'https://aws.amazon.com/marketplace',
  'https://n8n.io/workflows',
  'https://www.g2.com',
  'https://www.capterra.com',
  'https://store.servicenow.com',
];
(async () => {
  const browser = await launch();
  const ctx = await newContext(browser);
  for (const t of targets) {
    const page = await ctx.newPage();
    try {
      const r = await page.goto(t, { waitUntil: 'domcontentloaded', timeout: 30000 });
      console.log(String(r && r.status()).padEnd(6), t, '->', page.url());
    } catch (e) {
      console.log('ERR   ', t, '->', e.message.split('\n')[0]);
    }
    await page.close();
  }
  await browser.close();
})();
