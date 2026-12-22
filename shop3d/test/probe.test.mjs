// The click bot must find every broken button and link on a deliberately broken shop, say nothing on a shop where all works,
// and never add anything to a cart, even when it is asked to click "Add to cart".
import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import http from'node:http';import path from'node:path';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),{probe,guard,watch}=require('../probe.js'),puppeteer=require('puppeteer-core');
const DIR=new URL('./probe-site/',import.meta.url).pathname,EXE=[process.env.BROWSER_PATH,'/opt/pw-browsers/chromium','/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>p&&fs.existsSync(p));
const skip=EXE?false:'no browser on this computer';
const posts=[];
const server=http.createServer((q,r)=>{if(q.method==='POST'){posts.push(q.url);r.writeHead(200,{'content-type':'application/json'});return r.end('{}')}
 const f=path.join(DIR,q.url.split('?')[0].replace(/^\//,'')||'good.html');if(f.startsWith(DIR)&&fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200,{'content-type':'text/html'});return r.end(fs.readFileSync(f))}r.writeHead(404,{'content-type':'text/html'});r.end('<h1>Not found</h1>')});
let base,browser;
test.before(async()=>{if(skip)return;await new Promise(ok=>server.listen(0,'127.0.0.1',ok));base='http://127.0.0.1:'+server.address().port;browser=await puppeteer.launch({executablePath:EXE,headless:true,args:['--no-sandbox','--disable-gpu']})});
test.after(async()=>{await browser?.close();server.close()});
async function run(name,opts){const page=await browser.newPage();await page.setViewport({width:1280,height:800});await page.setRequestInterception(true);watch(page);
 page.on('request',q=>{if(guard(page,q))return;q.continue().catch(()=>{})});await page.goto(base+'/'+name,{waitUntil:'load'});const r=await probe(page,{quick:true,...opts});r.title=await page.title();await page.close();return r}
const by=r=>Object.fromEntries(r.problems.map(p=>[p.label,p.id]));

test('a shop where everything works gets no complaint',{skip},async()=>{posts.length=0;
 const r=await run('good.html',{cart:true});assert.deepEqual(r.problems.map(p=>`${p.label}: ${p.id}`),[]);
 assert.ok(r.total>=10,'it should have tried the buttons and links: '+r.total);assert.equal(r.ok,r.total,'every control worked');
 assert.deepEqual(posts,[],'nothing was added to a cart')});

test('every broken button and link on the broken shop is found, by its own words',{skip},async()=>{posts.length=0;
 const r=await run('broken.html',{cart:true}),f=by(r);
 assert.deepEqual({'Add to cart':f['Add to cart'],'Buy now':f['Buy now'],'Order now':f['Order now'],Checkout:f.Checkout,'Proceed to checkout':f['Proceed to checkout']},
  {'Add to cart':'cart-dead','Buy now':'click-error','Order now':'covered',Checkout:'checkout-dead','Proceed to checkout':'checkout-404'});
 assert.equal(f.Contact,'link-dead');assert.equal(f['Returns policy'],'link-404');assert.equal(f['Size guide'],'anchor-missing');
 assert.equal(f['Shipping details'],'toggle-dead');assert.equal(f.Returns,'toggle-stuck');assert.equal(f.Reviews,'tab-dead');assert.equal(f.Menu,'toggle-dead');
 assert.equal(f['Quick add to cart'],'cart-dead','an analytics ping is not an order');assert.equal(f['Size finder'],'toggle-dead','nor is it a menu opening');
 assert.equal(f.Instagram,'social-placeholder');assert.equal(f.Facebook,'social-root');
 for(const ok of['Add to bag','Washing instructions','Details','Twitter','About us','Description'])assert.equal(f[ok],undefined,ok+' works and must not be flagged');
 assert.deepEqual(posts,[],'even the working "Add to bag" added nothing: the order is stopped before it leaves the browser')});

test('without permission to click carts, the bot never presses Add to cart or Checkout',{skip},async()=>{posts.length=0;
 const r=await run('broken.html',{cart:false}),f=by(r);
 assert.equal(f['Add to cart'],undefined);assert.equal(f['Buy now'],undefined);assert.equal(f.Checkout,undefined);
 assert.equal(f.Reviews,'tab-dead','it still tries tabs and menus, which are safe');assert.deepEqual(posts,[])});

test('every finding quotes the control by its words and tells the shopper-side effect',{skip},async()=>{
 const r=await run('broken.html',{cart:true});for(const p of r.problems){assert.ok(p.label,'has the words on the button');assert.ok(p.title.length>10&&p.detail.length>20);assert.match(p.level,/^(high|mid)$/)}
 assert.equal(r.problems[0].level,'high','the most serious come first')});

test('buttons that work in unusual ways are not called broken: pop-ups after a delay, "select a size" notes, animated folds, sold-out buttons',{skip},async()=>{posts.length=0;
 const r=await run('tricky.html',{cart:true});assert.deepEqual(r.problems.map(p=>`${p.label}: ${p.id}`),[]);assert.ok(r.total>=6,'it tried them: '+r.total);assert.deepEqual(posts,[]);assert.equal(r.title,'Tricky but fine','Subscribe, Log in, Pay now and Send message were never pressed')});

test('when the shop\'s own scripts did not load, nothing is called dead: it is reported as unsure',{skip},async()=>{
 const r=await run('offline.html',{cart:true});assert.equal(r.partial,true);assert.ok(r.failedScripts>=1);
 assert.deepEqual(r.problems.map(p=>p.id),[],'no firm claim');assert.ok(r.unsure.some(p=>p.id==='toggle-dead'),'what we saw is kept apart: '+JSON.stringify(r.unsure.map(p=>p.id)))});

test('a button that only fails because our scanner blocked a tracker is not reported: the second look decides',{skip},async()=>{
 const open=async block=>{const page=await browser.newPage();await page.setViewport({width:1280,height:800});await page.setRequestInterception(true);watch(page);
  page.on('request',q=>{if(guard(page,q))return;if(block&&q.url().endsWith('tracker.js')){(page.__stopped??=new Set()).add(q.url());return q.abort()}q.continue().catch(()=>{})});await page.goto(base+'/needs-tracker.html',{waitUntil:'load'});return page};
 const one=await open(true),alone=await probe(one,{quick:true,cart:true});await one.close();assert.ok(alone.problems.length>0,'one look alone would have accused it');
 let two;const first=await open(true),r=await probe(first,{quick:true,cart:true,fresh:async()=>two=await open(false)});await first.close();await two?.close();
 assert.deepEqual(r.problems,[],'on the visitor\'s page it works, so nothing is claimed')});

test('a button that really is broken is still reported after the second look',{skip},async()=>{
 let two;const page=await browser.newPage();await page.setViewport({width:1280,height:800});await page.setRequestInterception(true);watch(page);page.on('request',q=>{if(!guard(page,q))q.continue().catch(()=>{})});await page.goto(base+'/broken.html');
 const fresh=async()=>{two=await browser.newPage();await two.setViewport({width:1280,height:800});await two.setRequestInterception(true);watch(two);two.on('request',q=>{if(!guard(two,q))q.continue().catch(()=>{})});await two.goto(base+'/broken.html');return two};
 const r=await probe(page,{quick:true,cart:true,fresh});await page.close();await two?.close();const f=by(r);
 assert.equal(f['Add to cart'],'cart-dead');assert.equal(f['Order now'],'covered');assert.equal(f.Reviews,'tab-dead');assert.equal(f['Size guide'],'anchor-missing')});
