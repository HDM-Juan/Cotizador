const { spawn } = require('child_process');
const puppeteer = require('puppeteer');

(async () => {
  const server = spawn('node', ['backend/server.js'], { stdio: 'inherit' });

  // Wait a moment for server
  await new Promise(resolve => setTimeout(resolve, 3000));

  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.type('#cotizacionId', 'COT-001');
  await page.click('.search-box button');
  await page.waitForSelector('#tabla-cotizaciones tr', { timeout: 10000 });

  const data = await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('#tabla-cotizaciones tr')).map(tr =>
      Array.from(tr.cells).map(td => td.textContent.trim())
    );
    const cardsHidden = document.getElementById('device-comparison')?.classList.contains('hidden');
    const legendHidden = document.getElementById('reference-legend')?.classList.contains('hidden');
    const platformCellHtml = document.querySelector('#tabla-cotizaciones tr td')?.innerHTML || '';
    const firstRowClass = document.querySelector('#tabla-cotizaciones tr')?.className || '';
    return { rows, cardsHidden, legendHidden, platformCellHtml, firstRowClass };
  });

  console.log(JSON.stringify(data, null, 2));

  await browser.close();

  server.kill('SIGINT');
})();
