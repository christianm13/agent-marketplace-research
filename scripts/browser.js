// Shared browser harness. Launches real Chromium via Playwright, routed through
// the session egress proxy. Used by every crawl step; no data is ever authored here.
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const PROXY = process.env.HTTPS_PROXY || 'http://127.0.0.1:39567';
const EXEC = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

async function launch() {
  return chromium.launch({
    executablePath: EXEC,
    headless: true,
    proxy: { server: PROXY },
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--ignore-certificate-errors',
      '--disable-blink-features=AutomationControlled',
    ],
  });
}

async function newContext(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 1600, height: 1200 },
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles',
  });
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });
  return ctx;
}

// Saves the fully-rendered DOM + full-page screenshot for one page.
async function capture(page, siteSlug, pageSlug) {
  const dir = path.join('evidence', siteSlug);
  fs.mkdirSync(dir, { recursive: true });
  const html = path.join(dir, pageSlug + '.html');
  const png = path.join(dir, pageSlug + '.png');
  fs.writeFileSync(html, await page.content());
  try {
    await page.screenshot({ path: png, fullPage: true });
  } catch (e) {
    await page.screenshot({ path: png });
  }
  return { url: page.url(), html_file: html, screenshot: png };
}

module.exports = { launch, newContext, capture, PROXY, EXEC };
