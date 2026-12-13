// Optional end-to-end check. Requires playwright-core and Microsoft Edge.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { join } = require('node:path');

async function run(browser) {
  const page = await browser.newPage({
    hasTouch: true, isMobile: true, viewport: {width:375,height:812}
  });
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const find = s => page.locator(s);
  const tap = s => find(s).tap();
  const note = () => find('#notice').innerText();
  const edit = () => tap('.active button:last-child');
  const escape = () => page.keyboard.press('Escape');
  const set = (field, value) => find('[name='+field+']').selectOption(value);
  const route = find('[name=number]');
  async function place(key,country,city,code){
    await set(key+'Country',country);
    await set(key+'City',city);
    if(code) await tap('[name='+key+'Airport][value='+code+']');
  }
  const confirmed = find('[name=confirmed]');
  const inputs = find('#dims input');
  await page.goto(pathToFileURL(join(__dirname,'index.html')).href);
  assert.deepEqual(await inputs.evaluateAll(items=>items.map(x=>x.value)),['','','']);
  assert.equal(await find('.flight').count(),0);
  assert(!await find('#result').isVisible());
  await tap('#first');
  assert.equal(await find('[name=fromCountry]').inputValue(),'');
  await place('from','CN','Beijing','PEK');
  await place('to','CN','Beijing','PEK');
  assert(!await find('#edit').evaluate(form=>form.checkValidity()));
  await place('to','CN','Shanghai','SHA');
  assert(await find('#edit').evaluate(form=>form.checkValidity()));
  assert.equal(await find('[name=toAirport]').count(),2);
  await set('toCountry','AU');
  assert.equal(await find('[name=toCity]').inputValue(),'');
  assert.equal(await find('[name=toAirport]').count(),0);
  await set('before','A330');
  await tap('#same');
  assert.equal(await find('[name=after]').inputValue(),'A330');
  await place('to','US','New York','EWR');
  await set('carrier','Qantas');
  await set('after','B787');
  await tap('#edit .primary');
  for(const input of await inputs.all()) await input.fill('100');
  assert.match(await note(),/international route/);
  assert(!await find('#numbers').isVisible());
  assert(!await find('#message').isVisible());
  const limits=find('#manual input');
  for(const input of await limits.all()) await input.fill('110');
  assert.match(await note(),/Chair fits/);
  await limits.nth(1).fill('84');
  assert.match(await note(),/16 cm over height/);
  await page.reload();
  await inputs.first().fill('72');
  await tap('#mode');
  assert.match(await note(),/16 cm over height/);
  await tap('#mode');
  assert.equal(await inputs.first().inputValue(),'72');
  await tap('#mode');
  assert.equal(await find('.flight').count(),2);
  assert.match(await find('#flightTitle').innerText(),/CBR/);
  const stripes=async()=>find('#diagram figure').evaluateAll(nodes=>nodes.map(node=>node.querySelectorAll('.excess').length));
  assert.deepEqual(await stripes(),[0,1]);
  await inputs.nth(1).fill('84');
  assert.deepEqual(await stripes(),[0,0]);
  await inputs.first().fill('90');
  assert.deepEqual(await stripes(),[2,0]);
  await inputs.nth(2).fill('120');
  assert.equal(await find('.length i').count(),1);
  await inputs.nth(2).fill('130');
  assert.equal(await find('.length i').count(),2);
  await inputs.nth(2).fill('');
  assert.equal(await find('.length').count(),0);
  await inputs.nth(2).fill('110');
  await inputs.nth(1).fill('100');
  await inputs.first().fill('105');
  assert.match(await find('#queue').innerText(),/Width .*Still over.*Height .*New conflict/);
  await inputs.first().fill('90');
  assert.match(await note(),/New conflict.*Cleared/);
  assert.doesNotMatch(await find('#options').innerText(),/Dash/);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: {writeText: async text => {window.captured = text}}
  }));
  await tap('#prepare');
  const draft = await find('textarea').inputValue();
  assert.match(draft,/previous conflict cleared/);
  await tap('#helper');
  assert.match(await find('textarea').inputValue(),/on behalf of the traveller/);
  assert.doesNotMatch(await find('textarea').inputValue(),/my chair|my powered/i);
  await tap('#helper');
  await tap('#copy');
  assert.equal(await page.evaluate(() => window.captured),draft);
  await page.evaluate(() => { navigator.clipboard.writeText = async () => {throw Error()} });
  await tap('#copy');
  assert.match(await find('#copied').innerText(),/selected/);
  await escape();
  await inputs.first().fill('70');
  await tap('#update');
  assert(!await find('#other').isVisible());
  await set('carrier','Other');
  assert(await find('#other').isVisible());
  assert.equal(await find('[name=before]').inputValue(),'B737');
  assert(!await confirmed.isChecked());
  await set('carrier','Qantas');
  await set('after','Dash 8');
  await confirmed.tap();
  await tap('#edit .primary');
  assert.match(await note(),/Cleared/);
  await edit();
  await set('before','');
  assert(!await confirmed.isChecked());
  await confirmed.tap();
  await tap('#edit .primary');
  assert.match(await note(),/Change unknown/);
  assert.match(await find('#result').ariaSnapshot(),/After Dash 8/);
  await edit();
  await place('to','US','Los Angeles');
  assert(!await confirmed.isChecked());
  assert(await confirmed.isDisabled());
  await tap('#edit .primary');
  assert.match(await note(),/Confirmation needed/);
  await tap('#prepare');
  assert.doesNotMatch(await find('textarea').inputValue(),/Table 1/);
  await escape();
  await edit();
  await set('carrier','');
  await set('after','');
  await tap('#edit .primary');
  await tap('#prepare');
  await tap('#helper');
  assert.match(await find('textarea').inputValue(),/Which airline will operate/);
  assert.match(await find('textarea').inputValue(),/on behalf of the traveller/);
  await escape();

  for (const [card,base,size,aircraft,excess] of [
    ['A','A330',[72,98,112],['A330','B737',''],14],
    ['B','B787',[74,96,114],['','B787','B737'],12]
  ]) {
    await page.reload();
    for (const [i,after] of aircraft.entries()) {
      await tap(i ? '#add' : '#first');
      if(!i) await place('from','AU','Perth');
      else assert.equal(await find('[name=fromCity]').inputValue(),i===1?'Melbourne':'Sydney');
      await place('to','AU',['Melbourne','Sydney','Brisbane'][i],['MEL','SYD',null][i]);
      await route.fill(card+(i+1));
      await set('carrier','Qantas');
      await set('before',base);
      await set('after',after);
      if (after) await confirmed.tap();
      await tap('#edit .primary');
      if (!i) for (const [j,value] of size.entries()) await inputs.nth(j).fill(String(value));
    }
    await find('#queue button').first().tap();
    assert.match(await note(),new RegExp(excess+' cm over'));
    assert((await find('#flightTitle').innerText()).includes(card+(aircraft.indexOf('B737')+1)));
    await tap('#prepare');
    assert((await find('textarea').inputValue()).includes('by '+excess+' cm'));
    await tap('#message [data-close]');
    await find('#queue button').last().tap();
    assert.match(await note(),/Confirmation needed/);
    await tap('[data-open=files]');
    const download=page.waitForEvent('download');
    await tap('#download');
    const saved=JSON.parse(await require('node:fs/promises').readFile(await (await download).path(),'utf8'));
    assert.equal(saved.flights.length,3);
    assert(!('confirmed' in saved.flights[0]));
    await escape();
    await page.reload();
    await tap('[data-open=files]');
    const upload=data=>find('#upload').setInputFiles({
      name:'trip.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))
    });
    await upload({format:'bad'});
    await page.getByText(/Cannot open this file/).waitFor();
    assert(await find('#restore').isDisabled());
    saved.flights[0].confirmed=true;
    saved.flights[0].domestic=true;
    await upload(saved);
    await tap('#restore');
    assert.equal(await find('.flight').count(),3);
    assert.equal(await inputs.nth(1).inputValue(),String(size[1]));
    assert.match(await note(),/Confirmation needed/);
    assert.equal(await find('#queue button').count(),3);
    assert.match(await find('#queue button').first().innerText(),/Find current aircraft/);
    await find('#queue button').last().tap();
    assert(await find('#editor').isVisible());
    assert.equal(await find('[name=toCountry]').inputValue(),'AU');
    await escape();
    console.log('Simulated task',card,'passed');
  }
  await page.reload();
  await tap('[data-open=files]');
  await find('#upload').setInputFiles({
    name:'legacy.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({format:'second-gate',size:['70','100','110'],flights:[
      {route:'SYD → CBR',carrier:'Qantas',before:'Dash 8',after:'B737'}
    ]}))
  });
  await tap('#restore');
  await edit();
  assert.equal(await find('[name=fromCity]').inputValue(),'Sydney');
  assert.equal(await find('[name=toCity]').inputValue(),'Canberra');
  assert(!await confirmed.isChecked());
  await escape();
  await page.reload();
  for (const width of [320,360,390,768,920,921,1280]) {
    await page.setViewportSize({width,height:740});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width);
  }
  assert.deepEqual(errors,[]);
  console.log('Browser checks passed');
}
async function main(){
  const browser=await chromium.launch({channel:'msedge'});
  try { await run(browser); } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1});
