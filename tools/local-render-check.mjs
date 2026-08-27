import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium', args:['--no-sandbox','--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.goto('file:///tmp/claude-0/-home-user-agent-marketplace-research/33cb1b22-25a4-592e-b5fc-08dc0d499eae/scratchpad/local.html');
console.log('rendered h1 after JS:', await p.locator('#t').innerText());
console.log('chromium version:', b.version());
await p.screenshot({ path:'evidence/_local-render-check.png', fullPage:true });
await b.close();
