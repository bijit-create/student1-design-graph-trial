const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE);

const [folder, resultFolder] = process.argv.slice(2);
const html = fs.readFileSync(path.join(folder, 'sitting.html'), 'utf8');
const original = fs.readFileSync(path.join(folder, 'sitting-original.html'), 'utf8');
const itemData = source => JSON.parse(source.match(/window\.SITTING_ITEMS\s*=\s*(\{[^\n]*\});\s*<\/script>/)[1]);
const before = itemData(original), after = itemData(html);
const changed = after.items_11.filter((item, index)=>JSON.stringify(item)!==JSON.stringify(before.items_11[index])).map(item=>item.id);
assert.deepEqual(changed,['s11-24','s11-27','s11-28']);
for (const key of Object.keys(before).filter(key=>/^items(?:_\d+)?$/.test(key) && key!=='items_11')) {
  assert(JSON.stringify(before[key])===JSON.stringify(after[key]),'Other item bank changed: '+key);
}
const marker = 'window.__page={';
assert(html.includes(marker), 'Local preview hook is missing');
// Select an exact variant for isolated UI checks. Separate retry checks use normal navigation.
const instrumented = html.replace(marker, `window.__reviewVariant=(phase,index)=>{
  const original=base.s6[phase];
  if(Array.isArray(original)) base.s6[phase]=original[index];
  try {stage6(phase==="slip"?"s6-slip":"s6-fresh");}
  finally {base.s6[phase]=original;}
};
${marker}`);
const browserEngine = fs.readFileSync(path.join(folder, 'assets', 'journey-rules.js'));
const results = [];

async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1180, height: 850 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    let engine = true;
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if(url.origin==='https://sitting-test.invalid'){
        if(url.pathname==='/sitting.html') return route.fulfill({contentType:'text/html; charset=utf-8',body:instrumented});
        if(url.pathname==='/assets/journey-rules.js' && engine) return route.fulfill({contentType:'text/javascript',body:browserEngine});
      }
      await route.abort();
    });
    const shot = name => page.screenshot({path:path.join(resultFolder,name+'.png')});
    async function start() {
      const button=page.locator('#start');
      if(await button.isVisible()) await button.click();
    }
    async function open(q, variant, index=0) {
      await page.goto('https://sitting-test.invalid/sitting.html?sitting=11&screens=1&wait_ms=0&q='+q);
      const id='s11-'+String(q).padStart(2,'0');
      await page.waitForFunction(expected=>window.__page?.it?.id===expected,id);
      assert.equal(await page.evaluate(()=>typeof JourneyRules!=='undefined'),engine);
      if(variant) {
        await page.evaluate(([phase,i])=>window.__reviewVariant(phase,i),[variant,index]);
        assert.equal(await page.evaluate(()=>window.__page.it.id),id+'-'+variant);
      }
      await start();
    }
    async function submit(label, expected, answer) {
      await page.locator('#decide').click();
      const data=await page.evaluate(()=>{
        const {rec,it}=window.__page;
        const row=rec.rows.at(-1);
        return {item:it.id, answer:row.answer, right:row.right, feedback:rec.cur.line, next:rec.cur.next};
      });
      assert.equal(data.right,expected,label+': '+JSON.stringify(data));
      if(answer!==undefined) assert.equal(data.answer,answer,label+' preserves the raw submission');
      results.push({label,engine,...data});
      return data;
    }
    async function enterFraction(a,b) {
      for (const [field,value] of [['top',a],['bot',b]]) {
        await page.locator(`[data-box="${field}"]`).click();
        for (const digit of value) await page.locator(`[data-k="${digit}"]`).click();
      }
    }
    async function fraction(label,variant,a,b,right) {
      await open(24,variant);
      await enterFraction(a,b);
      return submit(label,right,a+'/'+b);
    }
    for (engine of [true,false]) {
      await fraction('canonical whole item',null,'3','8',true);
      const equivalent=await fraction('equivalent whole item',null,'6','16',true);
      assert.equal(equivalent.next,'item');
      assert.match(equivalent.feedback,/6\/16 and 3\/8 name the same amount/);
      if(engine) await shot('s11-24-equivalent-accepted');
      await fraction('inverted fraction',null,'8','3',false);
      await open(24);
      await enterFraction('1','0');
      if (await page.locator('#decide').isDisabled()) {
        results.push({label:'zero denominator',engine,item:'s11-24',answer:'1/0',right:false,blocked:true});
      } else {
        const zero=await submit('zero denominator',false,'1/0');
        assert.match(zero.feedback,/bottom number cannot be 0/);
      }
      const retry=await fraction('equivalent retry item','slip','4','10',true);
      assert.match(retry.feedback,/4\/10 and 2\/5 name the same amount/);
      if(engine) await shot('s11-24-new-retry');
      await open(27,'fresh',0);
      const first=await page.evaluate(()=>window.__page.it.picture);
      assert.equal(first.long,undefined,'first fresh comparison uses equal arms');
      assert(first.a>first.b);
      if(engine) await shot('s11-27-equal-arms');
      await page.getByRole('button',{name:'A',exact:true}).click();
      await submit('greater turn with equal arms',true,'A');
      await open(27,'fresh',2);
      const last=await page.evaluate(()=>window.__page.it.picture);
      assert.equal(last.long,'a'); assert(last.a>last.b);
      if(engine) await shot('s11-27-longer-arms');
      await page.getByRole('button',{name:'B',exact:true}).click();
      await submit('shorter-arm shortcut',false,'B');
      const choosePair=(i,choice)=>page.locator(`[data-pair="${i}"][data-pchoice="${choice}"]`).click();
      await open(28);
      if(engine) await shot('s11-28-first-attempt');
      await choosePair(0,'Yes');
      const beforeSubmit=await page.evaluate(()=>({phase:window.__page.S.ph, rows:window.__page.rec.rows.length}));
      assert.deepEqual(beforeSubmit,{phase:'work',rows:0},'choice alone gives no feedback');
      if(await page.locator('#decide').isEnabled()) {
        await page.locator('#decide').click();
        assert.equal(await page.evaluate(()=>window.__page.S.ph),'work','one response cannot complete the item');
        assert.equal(await page.evaluate(()=>window.__page.rec.rows.at(-1)?.right??null),null);
      }
      await choosePair(1,'Yes');
      const shortcut=await submit('always Yes first attempt',false,'Pair 1: Yes, Pair 2: Yes');
      if(engine) await shot('s11-28-always-yes-rejected');
      assert.equal(shortcut.next,'s6-slip','the first wrong pair judgment should open the revised retry');
      await page.locator('#next').click();
      await start();
      assert.equal(await page.evaluate(()=>window.__page.it.id),'s11-28-slip');
      assert.equal(await page.locator('[data-pair]').count(),0,'the retry uses its single comparison');
      await page.getByRole('button',{name:'No',exact:true}).click();
      await submit('normal route reaches and accepts the revised retry',true,'No');
      await open(28);
      await choosePair(0,'Yes');
      await choosePair(1,'No');
      const paired=await submit('different first-attempt judgments',true,'Pair 1: Yes, Pair 2: No');
      assert.equal(paired.next,'item');
      await open(28);
      await choosePair(0,'No');
      await choosePair(1,'No');
      await submit('always No first attempt',false,'Pair 1: No, Pair 2: No');
      await open(28,'slip');
      if(engine) await shot('s11-28-new-retry');
      await page.getByRole('button',{name:'No',exact:true}).click();
      await submit('correct retry judgment of unlike amounts',true,'No');
      await open(4);
      await page.getByRole('button',{name:'negative',exact:true}).click();
      await submit('existing single-choice screen',true,'negative');
      await open(26);
      await page.locator('[data-k="6"]').click();
      await submit('existing integer entry',true,6);
    }
    assert.deepEqual(errors,[]);
    const testedSha256=createHash('sha256').update(html).digest('hex');
    fs.writeFileSync(path.join(resultFolder,'browser-results.json'),JSON.stringify({testedSha256,results},null,2));
    console.log('Verified '+results.length+' browser submissions');
  } finally {
    await browser.close();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1});
