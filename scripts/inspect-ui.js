const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.type('#cotizacionId', 'COT-001');
  await page.click('.search-box button');

  await page.waitForSelector('#tabla-cotizaciones tr', { timeout: 10000 });

  const rows = await page.$$eval('#tabla-cotizaciones tr', trs =>
    trs.map(tr => Array.from(tr.cells).map(td => td.innerText.trim()))
  );

  const cardsHidden = await page.$eval('#device-comparison', el => el.classList.contains('hidden'));
  const legendHidden = await page.$eval('#reference-legend', el => el.classList.contains('hidden'));

  console.log(JSON.stringify({ rows, cardsHidden, legendHidden }, null, 2));

  await browser.close();
})();
