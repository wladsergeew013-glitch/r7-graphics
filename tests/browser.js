const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
async function check(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium-browser'});
  try {
    const page=await browser.newPage({viewport:{width:960,height:600}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    page.setDefaultTimeout(8000);
    await page.goto(pathToFileURL('dist/app/index.html').href);
    const click=selector=>page.locator(selector).click();
    for(const value of ['cpu','gpu']) {
      if(value==='gpu'&&await page.locator('#backend option').last().isDisabled())continue;
      await page.selectOption('#backend',value);
      await click('#test');
      await page.waitForSelector('#rows td');
      await click('#test');
    }
    assert.deepEqual(errors,[]);
    console.log('OK: graphics');
  } finally {await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
