import { chromium } from 'playwright';
const targets = [
  'https://example.com',
  'https://console.cloud.google.com/marketplace',
  'https://marketplace.microsoft.com',
  'https://aws.amazon.com/marketplace',
  'https://www.salesforce.com/agentforce/agentexchange/',
  'https://store.servicenow.com/store/ai-marketplace',
  'https://marketplace.atlassian.com',
  'https://n8n.io/workflows',
  'https://zapier.com/templates',
  'https://www.make.com/en/templates',
  'https://www.g2.com',
  'https://www.capterra.com',
  'https://github.com',
];
const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--no-sandbox','--disable-dev-shm-usage','--proxy-server=http://127.0.0.1:34843'],
});
const ctx = await browser.newContext({ viewport:{width:1440,height:900} });
for (const t of targets) {
  const page = await ctx.newPage();
  try {
    const r = await page.goto(t, { waitUntil:'domcontentloaded', timeout: 30000 });
    console.log(`OK    ${r.status()}  ${t}  -> ${page.url()}`);
  } catch (e) {
    console.log(`FAIL  ${t}  :: ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
}
await browser.close();
