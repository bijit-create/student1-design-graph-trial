const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE);
const [preview, screenshot] = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1080,height:820}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(/^https?:\/\//, route => route.abort());
    await page.goto(pathToFileURL(path.resolve(preview)).href);
    await page.locator('#start').click();
    if (await page.locator('#next').isVisible()) throw new Error('A reply appeared before submission');
    for (let i=0;i<5;i++) await page.locator('[data-step="1"] path').click();
    await page.locator('#decide').click();
    await page.locator('#next').click();
    await page.locator('#start').click();
    for (let i=0;i<4;i++) await page.locator('[data-step="1"] path').click();
    await page.locator('#decide').click();
    const responses = await page.locator('#rows td.ok').allTextContents();
    if (responses.length !== 2) throw new Error('Expected two correct submitted endpoints');
    await page.locator('#replay').click();
    const replay = await page.locator('#paired tr').allTextContents();
    if (replay.length !== 6 || !replay[1].endsWith('yes') || replay.slice(2).some(row=>!row.endsWith('no'))) throw new Error(JSON.stringify(replay));
    await page.screenshot({path:screenshot,fullPage:true});
    const body = await page.locator('body').innerText();
    if (!body.trim() || errors.length) throw new Error(errors.join('\n') || 'Blank preview');
    console.log(body.slice(0,1800));
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
