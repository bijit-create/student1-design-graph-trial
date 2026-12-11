const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const source = process.argv[2];
const screenshots = process.argv[3];
const html = fs.readFileSync(source, 'utf8');

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1080,height:820}});
    let loadEngine = true;
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.hostname === 'screen.invalid' && url.pathname === '/sitting.html') {
        await route.fulfill({contentType:'text/html; charset=utf-8',body:html});return;
      }
      if (loadEngine && url.hostname === 'screen.invalid' && url.pathname === '/assets/journey-rules.js') {
        const file = path.join(path.dirname(source), 'assets', 'journey-rules.js');
        if (fs.existsSync(file)) {
          await route.fulfill({contentType:'application/javascript',body:fs.readFileSync(file)});return;
        }
      }
      await route.abort();
    });
    for (const [q,name] of [[6,'before-worked-pair'],[10,'before-destination'],[16,'before-displacement']]) {
      await page.goto('https://screen.invalid/sitting.html?sitting=11&screens=1&wait_ms=0&q='+q);
      await page.waitForFunction(id=>window.__page?.it?.id===id,'s11-'+String(q).padStart(2,'0'));
      const start = page.locator('#start');
      if (await start.isVisible()) await start.click();
      await page.screenshot({path:path.join(screenshots,name+'.png'),fullPage:true});
      console.log(await page.evaluate(()=>({id:window.__page.it.id, phase:window.__page.S.ph, words:window.__page.it.words})));
    }
    const results = [];
    for (const [question, endpoint, expected] of [[10,4,true],[10,3,false],[16,3,true],[16,4,false]]) {
      await page.goto('https://screen.invalid/sitting.html?sitting=11&screens=1&wait_ms=0&q='+question);
      await page.waitForFunction(() => !!window.__page?.it);
      await page.locator('#start').click();
      for (let position=-1; position<endpoint; position++) await page.locator('[data-step="1"] path').click();
      if (await page.evaluate(()=>window.__page.S.cur)!==endpoint) throw new Error('Dot failed to move to '+endpoint);
      await page.locator('#decide').click();
      const result = await page.evaluate(() => {
        const {rec, it, S} = window.__page;
        const record = rec.rows.at(-1);
        return {item:it.id, endpoint:S.cur, feedback:rec.cur.line, row:record};
      });
      if (result.row.right!==expected) throw new Error(JSON.stringify(result));
      results.push({item:result.item, submitted:endpoint, correct:result.row.right, feedback:result.feedback});
      if (!expected) await page.screenshot({path:path.join(screenshots,'probe-'+question+'.png'),fullPage:true});
    }
    fs.writeFileSync(path.join(path.dirname(screenshots),'baseline-check.json'),JSON.stringify(results,null,2));
    const routes = [];
    for (const engine of [true,false]) {
      loadEngine = engine;
      for (const [question, direction, presses] of [[13,-1,5],[16,1,5]]) {
        await page.goto('https://screen.invalid/sitting.html?sitting=11&screens=1&wait_ms=0&q='+question);
        await page.waitForFunction(() => !!window.__page?.it);
        await page.locator('#start').click();
        for (let i=0;i<presses;i++) await page.locator(`[data-step="${direction}"] path`).click();
        await page.locator('#decide').click();
        const observation = await page.evaluate(() => {
          const {rec,it}=window.__page;
          return {engine:typeof JourneyRules!=='undefined', item:it.id, submitted:rec.cur.lastAns,
                  next:rec.cur.next, q16StillPlanned:rec.plan.includes(15), reply:rec.cur.line};
        });
        if (observation.engine!==engine) throw new Error('Engine mode did not match');
        routes.push(observation);
      }
    }
    fs.writeFileSync(path.join(path.dirname(screenshots),'engine-check.json'),JSON.stringify(routes,null,2));
    console.log(routes);
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
