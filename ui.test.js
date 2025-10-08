const puppeteer = require('puppeteer');
const { fork } = require('child_process');

describe('Cotizador UI', () => {
  let browser;
  let page;
  let serverProcess;

  beforeAll(async () => {
    // Start the server
    serverProcess = fork('./backend/server.js');
    // Give the server a moment to start
    await new Promise(resolve => setTimeout(resolve, 2000));

    browser = await puppeteer.launch();
    page = await browser.newPage();
  });

  afterAll(async () => {
    await browser.close();
    serverProcess.kill();
  });

  it('should display results when searching for a cotizacion and analyzing prices', async () => {
    await page.goto('http://localhost:3000');

    // 1. Search for a cotizacion
    await page.type('#cotizacionId', 'COT-001');
    await page.click('.search-box button');
    
    // Wait for the cotizacion data to be displayed first, which indicates the first API call is done.
    await page.waitForSelector('#output .result');

    // 2. Now, wait for the automatic analysis results to appear.
  await page.waitForSelector('#tabla-cotizaciones tr');

  // Ensure device comparison cards become visible when references exist
  const cardsVisible = await page.$eval('#device-comparison', el => !el.classList.contains('hidden'));
  expect(cardsVisible).toBe(true);
  }, 20000); // 20 second timeout for this test
});