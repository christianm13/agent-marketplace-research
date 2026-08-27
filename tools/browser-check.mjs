import { chromium } from 'playwright';
const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--no-sandbox','--disable-dev-shm-usage','--proxy-server=http://127.0.0.1:34843'],
});
const ctx = await browser.newContext({ viewport: {width:1440,height:1000} });
const page = await ctx.newPage();
const resp = await page.goto('https://example.com', { waitUntil:'load', timeout: 60000 });
console.log('HTTP status:', resp.status());
console.log('URL:', page.url());
console.log('title:', await page.title());
console.log('h1 (JS-read from live DOM):', await page.locator('h1').innerText());
console.log('userAgent:', await page.evaluate(()=>navigator.userAgent));
console.log('JS executed marker:', await page.evaluate(()=>1+1));
await page.screenshot({ path:'/home/user/agent-marketplace-research/evidence/_browser-check.png', fullPage:true });
await browser.close();
console.log('screenshot written');
