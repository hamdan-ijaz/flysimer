const puppeteer = require('puppeteer');

async function run() {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.message));
  const url = process.argv[2] || 'http://127.0.0.1:3000/';
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1000));
  console.log('TITLE:', await page.title());
  console.log('ERRORS:', errors.length);
  errors.slice(0, 5).forEach((e) => console.log(' -', e));
  const h1 = await page.evaluate(() => document.querySelector('h1')?.innerText);
  console.log('H1:', h1);
  await browser.close();
}
run();
