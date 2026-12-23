#!/usr/bin/env node
/* Try the click bot on any page from your own computer:   node probe-cli.js https://store.com/products/x
   Add --cart to also test "Add to cart" and "Checkout" (orders are stopped before they leave the browser; nothing is added or bought).
   Needs Chrome, Edge or Chromium installed. Set BROWSER_PATH if it is somewhere unusual. Reads only: never types, signs in or pays. */
const fs=require('fs'),puppeteer=require('puppeteer-core'),{probe,guard,watch}=require('./probe.js');
const args=process.argv.slice(2),cart=args.includes('--cart'),urls=args.filter(a=>!a.startsWith('--'));
const exe=[process.env.BROWSER_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>p&&fs.existsSync(p));
if(!urls.length||!exe){console.log(exe?'Usage: node probe-cli.js <url> [<url> ...] [--cart]':'No Chrome/Edge found. Set BROWSER_PATH to its file.');process.exit(1)}
(async()=>{const b=await puppeteer.launch({executablePath:exe,headless:true,args:['--no-sandbox']});
 for(const u of urls){const page=await b.newPage();await page.setViewport({width:1280,height:800});await page.setRequestInterception(true);watch(page);
  page.on('request',q=>{if(guard(page,q))return;q.continue().catch(()=>{})});page.on('dialog',d=>d.dismiss().catch(()=>{}));
  try{await page.goto(u,{waitUntil:'networkidle2',timeout:40000}).catch(()=>{});const t=Date.now(),r=await probe(page,{cart});
   console.log(`\n${u}\n  tried ${r.total} controls, ${r.ok} worked, ${((Date.now()-t)/1000).toFixed(1)}s${cart?'':'  (carts and checkout not clicked: add --cart)'}`);
   if(r.partial)console.log(`  note: ${r.failedScripts} of the page's own scripts did not load, so dead buttons are listed as "unsure", not as problems`);
   for(const p of r.problems)console.log(`  [${p.level}] ${p.title}\n         ${p.detail}`);for(const p of r.unsure)console.log(`  [unsure] ${p.label}: ${p.id}`);
   if(!r.problems.length&&!r.unsure.length)console.log('  nothing wrong found')}catch(e){console.log(u,'could not be tested:',e.message)}
  await page.close()}
 await b.close()})()
