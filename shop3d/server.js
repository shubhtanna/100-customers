// Opens a public website in the installed browser and returns its pages cut into sections.
const http=require('http'),fs=require('fs'),path=require('path'),dns=require('dns').promises,net=require('net'),crypto=require('crypto');
const puppeteer=require('puppeteer-core');
// On Vercel only /tmp can be written, and another machine may answer the next request, so pictures travel inside the answer.
const CLOUD=!!process.env.VERCEL,BASE=CLOUD?'/tmp/shop3d':__dirname;
const PORT=+process.env.PORT||8200,PUB=path.join(__dirname,'public'),CAP=path.join(BASE,'captures'),TMP=path.join(BASE,'tmp'),MAXPAGES=5,MAXH=5600,VW=1280;
// Browser scratch files stay beside the app, so they use this drive and not C:. Leftovers are cleared on start.
fs.mkdirSync(TMP,{recursive:true});for(const d of fs.readdirSync(TMP))if(d.startsWith('visit-'))try{fs.rmSync(path.join(TMP,d),{recursive:true,force:true})}catch{}
if(!CLOUD)process.env.TEMP=process.env.TMP=TMP;
const EXE=[process.env.BROWSER_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>p&&fs.existsSync(p));
async function openBrowser(prof){const args=['--disk-cache-size=10000000','--no-first-run','--mute-audio'];if(!CLOUD)return puppeteer.launch({executablePath:EXE,headless:true,userDataDir:prof,args});
 const c=(await import('@sparticuz/chromium')).default;c.setGraphicsMode=false;return puppeteer.launch({executablePath:await c.executablePath(),headless:'shell',userDataDir:prof,args:[...c.args.filter(a=>!/disable-web-security|allow-running-insecure|^--headless/.test(a)),...args]})}
// A few visits at a time; everyone else waits in line and is told so.
const ROOM=1,line=[];let inside=0;
async function enter(send){if(inside<ROOM){inside++;return}if(line.length>=8)throw Error('The shop is full right now. Try again in a minute.');send({step:'Waiting in line',n:0,of:MAXPAGES});
 await new Promise((ok,no)=>{const w={ok:()=>{clearTimeout(t);ok()}},t=setTimeout(()=>{line.splice(line.indexOf(w),1);no(Error('The shop is full right now. Try again in a minute.'))},75000);line.push(w)})}
const leave=()=>{const w=line.shift();if(w)w.ok();else inside--};
const pack=o=>!CLOUD?o:{...o,pages:o.pages.map(p=>({...p,img:p.img.startsWith('data:')?p.img:'data:image/jpeg;base64,'+fs.readFileSync(path.join(BASE,p.img)).toString('base64')}))};

// Only public addresses: never let a pasted link reach this computer or its network.
const blocked=new net.BlockList();
for(const[a,n]of[['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],['192.0.0.0',24],['192.168.0.0',16],['198.18.0.0',15],['224.0.0.0',3]])blocked.addSubnet(a,n,'ipv4');
for(const[a,n]of[['::',127],['fc00::',7],['fe80::',10],['ff00::',8],['64:ff9b::',96]])blocked.addSubnet(a,n,'ipv6');
const hosts=new Map();
function isPublic(host){host=host.replace(/^\[|\]$/g,'');if(!hosts.has(host))hosts.set(host,(async()=>{try{const l=net.isIP(host)?[{address:host,family:net.isIP(host)}]:await dns.lookup(host,{all:true});return l.length>0&&l.every(a=>!blocked.check(a.address,a.family===6?'ipv6':'ipv4'))}catch{return false}})());return hosts.get(host)}
async function checkUrl(s){let u;try{u=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s)?s:'https://'+s)}catch{throw Error('That does not look like a website address.')}
 if(!/^https?:$/.test(u.protocol)||u.username||u.password||(u.port&&!['80','443'].includes(u.port)))throw Error('Use a normal public website address.');
 if(!await isPublic(u.hostname))throw Error('That website could not be found on the public internet.');u.hash='';return u}

// Runs inside the page.
function inspect({MAXH,VW}){
 const vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!='none'&&s.visibility!='hidden'&&+s.opacity>.05&&r.width>2&&r.height>2};
 for(const e of document.querySelectorAll('body *')){const s=getComputedStyle(e);if(s.position=='fixed'||s.position=='sticky'){const r=e.getBoundingClientRect();if(s.position=='sticky')e.style.setProperty('position','relative','important');else if(r.top<60&&r.height<170&&r.width>VW*.4)e.style.setProperty('position','absolute','important');else e.style.setProperty('display','none','important')}}
 scrollTo(0,0);
 const H=Math.min(MAXH,Math.max(document.documentElement.scrollHeight,document.body.scrollHeight));
 const boxes=[];
 (function walk(e,d){const kids=[...e.children].filter(vis).filter(k=>{const r=k.getBoundingClientRect();return r.width>VW*.45&&r.height>20&&r.top<H});
  const r=e.getBoundingClientRect();
  if(d>14||(!kids.length)||(r.height<=980&&e!==document.body)){if(r.height>20)boxes.push([r.top,r.bottom]);return}
  for(const k of kids)walk(k,d+1)})(document.body,0);
 boxes.sort((a,b)=>a[0]-b[0]);
 // turn the boxes into back-to-back strips
 let cuts=[0];for(const[t]of boxes)if(t>cuts.at(-1)+(cuts.length<2?430:230)&&t<H-160)cuts.push(Math.round(t));cuts.push(H);
 let out=[];for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1],n=Math.max(1,Math.ceil((b-a)/1050));for(let k=0;k<n;k++)out.push([Math.round(a+(b-a)*k/n),Math.round(a+(b-a)*(k+1)/n)])}
 while(out.length>9){let m=0;for(let i=1;i<out.length-1;i++)if(out[i+1][1]-out[i][0]<out[m+1][1]-out[m][0])m=i;out.splice(m,2,[out[m][0],out[m+1][1]])}
 const S=out.map(([y,y2])=>({y,h:y2-y,btn:[],img:0}));
 const at=y=>S.findIndex(s=>y>=s.y&&y<s.y+s.h),flat=t=>t.replace(/\s+/g,' ').trim();
 // Read whole sentences, the way a person does: one block per paragraph, heading, price or button.
 const blocks=[],seen=new Set(),INLINE=/^(inline|contents|ruby)/,SKIP=/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|IFRAME|SELECT|TEXTAREA)$/i;
 const emit=(t,r,e)=>{t=flat(t);if(!t||r.width<2||r.height<2||r.right<=0||r.left>=VW||blocks.length>=700)return;const y=Math.round(r.top),key=t+'|'+Math.round(y/40)+'|'+Math.round(r.left/60);if(seen.has(key))return;seen.add(key);
  const h=e.closest('h1,h2,h3,h4,[role=heading]'),act=e.closest('button,[role=button]'),a=e.closest('a[href]'),cs=getComputedStyle(act||a||e),solid=cs.backgroundColor!='rgba(0, 0, 0, 0)'||parseFloat(cs.borderTopWidth)>0||cs.backgroundImage!='none',rr=(act||a||e).getBoundingClientRect(),btn=act||(a&&solid&&rr.height>25&&rr.height<120&&t.length<45);
  let fs=0;for(const x of[e,...e.querySelectorAll('*')])if(x.childNodes.length&&[...x.childNodes].some(n=>n.nodeType==3&&n.textContent.trim()))fs=Math.max(fs,parseFloat(getComputedStyle(x).fontSize));
  blocks.push({t:t.slice(0,700),x:Math.max(0,Math.round(r.left)),y,w:Math.round(Math.min(r.width,VW)),h:Math.round(r.height),f:Math.round(fs||parseFloat(getComputedStyle(e).fontSize)),z:h?'main':e.closest('footer,[role=contentinfo]')?'foot':e.closest('nav,[role=navigation],[role=menu]')||(e.closest('header,[role=banner]')&&y<160)?'nav':'main',k:h&&!(act||a&&btn&&h.contains(a))?(h.tagName=='H1'?'h1':'head'):btn?'btn':a?'link':'text',s:at(y+r.height/2)})};
 const on=e=>{const c=getComputedStyle(e);return c.display!='none'&&+c.opacity>.05},stands=k=>{const d=getComputedStyle(k).display;if(!INLINE.test(d))return true;if(d!='inline'&&d!='contents'&&/^(A|BUTTON)$/.test(k.tagName))return true;return[...k.children].some(c=>!SKIP.test(c.tagName)&&flat(c.innerText||'')&&on(c)&&stands(c))};
 (function read(e,d){if(SKIP.test(e.tagName)||d>60||!on(e))return;const t=flat(e.innerText||'');if(!t)return;
  // a heading is one thought, even when it is built from several lines; a button inside it is not part of it
  if(/^H[1-4]$/.test(e.tagName)){const out=[...e.querySelectorAll('a,button')].filter(a=>flat(a.innerText||'')!==t&&on(a)&&(a.tagName=='BUTTON'||parseFloat(getComputedStyle(a).fontSize)<parseFloat(getComputedStyle(e).fontSize)*.7||getComputedStyle(a).backgroundColor!='rgba(0, 0, 0, 0)'));let h=t;for(const a of out)h=flat(h.replace(flat(a.innerText),' '));/* small labels or a demo drawn inside a heading are not part of the headline */const big=[];let max=0;const tw=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){const q=flat(n.textContent);if(!q||!on(n.parentElement)||out.some(a=>a.contains(n)))continue;const z=parseFloat(getComputedStyle(n.parentElement).fontSize);max=Math.max(max,z);big.push([n.textContent,z])}if(h.length>60&&big.some(b=>b[1]<max*.7))h=flat(big.filter(b=>b[1]>=max*.7).map(b=>b[0]).join(' '))||h;if(!/\s/.test(h)&&big.length>1)h=flat(big.map(b=>b[0]).join(' '));emit(h,e.getBoundingClientRect(),e);out.forEach(a=>emit(a.innerText,a.getBoundingClientRect(),a));return}
  const kids=[...e.children].filter(k=>!SKIP.test(k.tagName)&&flat(k.innerText||'')&&on(k)),block=kids.filter(stands),r=e.getBoundingClientRect();
  if(!block.length||(t.length<=44&&r.height<=84&&!e.querySelector('button,h1,h2,h3')&&e.querySelectorAll('a').length<2&&/\d/.test(t)))return emit(t,r,e);
  for(const n of e.childNodes){if(n.nodeType==3&&flat(n.textContent)){const g=document.createRange();g.selectNodeContents(n);emit(n.textContent,g.getBoundingClientRect(),e)}else if(n.nodeType==1)read(n,d+1)}})(document.body,0);
 for(const b of blocks)if(b.k=='btn'&&b.s>=0&&b.z!='foot'&&b.t.length<46)S[b.s].btn.push(b.t);
 for(const e of document.querySelectorAll('img,video,canvas,svg,picture')){if(!vis(e))continue;const r=e.getBoundingClientRect(),s=S[at(r.top+r.height/2)];if(s&&r.width>70&&r.height>50)s.img+=Math.min(1,r.width*r.height/(VW*s.h))}
 const links=[];for(const a of document.querySelectorAll('a[href]')){try{const u=new URL(a.href);if(/^https?:$/.test(u.protocol)){u.hash='';links.push([flat(a.innerText||a.getAttribute('aria-label')||'').slice(0,60),u.href])}}catch{}}
 const meta=n=>flat(document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content||'').slice(0,300),brand=meta('og:site_name');
 const main=i=>blocks.filter(b=>b.s==i&&b.z=='main');
 return{H,lang:(document.documentElement.lang||'').toLowerCase(),title:flat(document.title).slice(0,160),desc:meta('description')||meta('og:description'),brand,links,blocks,video:document.querySelectorAll('video,iframe[src*="youtube"],iframe[src*="vimeo"]').length,
  // a second, separate reading of the page, used only to double-check quotes
  raw:flat(document.body.innerText).slice(0,60000),
  sections:S.map((s,i)=>{const m=main(i),text=m.map(b=>b.t).join(' | '),good=b=>b.t.length>3&&!location.hostname.replace(/[^a-z0-9]/g,'').includes(b.t.toLowerCase().replace(/[^a-z0-9]/g,'')||'~')&&/[a-z\u0900-\u097f]{3}/i.test(b.t)&&!/^[₹$€£\d\s.,%+-]+$/.test(b.t),h=(!i&&m.filter(b=>b.k=='h1'&&good(b)&&b.t.split(' ').length>1).sort((a,b)=>b.f-a.f)[0])||m.filter(b=>(b.k=='h1'||b.k=='head')&&good(b)).sort((a,b)=>b.f-a.f||a.y-b.y)[0]||m.filter(b=>b.k=='text'&&good(b)&&b.f>=20&&b.t.length<160).sort((a,b)=>b.f-a.f||a.y-b.y)[0];
   return{y:s.y,h:s.h,head:h?h.t.slice(0,200):'',words:text?text.replace(/ \| /g,' ').split(' ').length:0,text:text.slice(0,6000),buttons:[...new Set(s.btn)].slice(0,14),img:Math.min(1,s.img)}})}}

// Which five pages to open. Order comes from research on what buyers look for first (see RESEARCH.md).
const LABEL={home:'Home',product:'Product',collection:'Shop',pricing:'Pricing',proof:'Customers',about:'About',returns:'Delivery and returns',signup:'Get started',other:'Page'};
const RE={pricing:/\b(pricing|price|prices|plans?|fees?|tariffs?|charges)\b/i,product:/\b(products?|features?|how it works|solutions?|platform|services?|courses?|programmes?|programs?|menu|tour|overview)\b/i,proof:/\b(customers?|reviews?|testimonials?|case stud\w+|success stor\w+|stories|clients|portfolio|our work|placements?|outcomes?|alumni|results)\b/i,about:/\b(about|our story|who we are|team|company|mission|founders?)\b/i,returns:/\b(shipping|delivery|returns?|refunds?|exchanges?|warranty)\b/i,signup:/\b(get started|sign ?up|register|book|demo|free trial|start|contact|apply|admissions?|quote|enrol+)\b/i,collection:/\b(shop|collections?|category|categories|store|bestsellers?|new arrivals?|all products)\b/i};
const SLOTS={shop:['product','collection','returns','proof','about'],other:['product','pricing','proof','signup','about']};
const apex=h=>{const p=h.replace(/^www\./,'').split('.');return p.slice(p.length>2&&p.at(-1).length==2&&/^(co|com|org|net|ac|gov|edu|gen|firm)$/.test(p.at(-2))?-3:-2).join('.')};
const tidyPath=p=>p.replace(/\/(index\.\w+)?$/,'');
function guess(u){const p=u.pathname.replace(/[-_/]/g,' ');if(tidyPath(u.pathname)==='')return'home';if(/\/(products?|p|item|dp)\/[^/]+/i.test(u.pathname)&&!/\/products?\/(all|features?)/i.test(u.pathname))return'product';for(const k of['pricing','returns','proof','signup','about','collection','product'])if(RE[k].test(p))return k;return'other'}
function choose(links,home,shop){const seen=new Map();
 for(const[t,h]of links){let u;try{u=new URL(h)}catch{continue}const p=tidyPath(u.pathname);if(apex(u.hostname)!==apex(home.hostname)||(u.hostname!==home.hostname&&/^(app|login|accounts?|dashboard|status|docs?|help|support|blog|careers?|jobs)\./i.test(u.hostname))||p===tidyPath(home.pathname)||/log-?in|sign-?in|logout|\/(cart|checkout|account|blog|news|press|careers?|jobs|legal|privacy|terms|cookies?)\b|\.(pdf|zip|png|jpe?g|svg)$/i.test(p)||/^(log ?in|sign ?in)$/i.test(t)||u.search.length>60)continue;
  const key=u.hostname+p,o=seen.get(key)||{url:u.origin+u.pathname+u.search,p,host:u.hostname,text:'',texts:[],n:0};o.texts.push(t);if(t.length>o.text.length&&t.length<46)o.text=t;o.n++;seen.set(key,o)}
 const all=[...seen.values()],rank={};
 for(const k in RE)rank[k]=all.map(o=>{const words=o.p.replace(/[-_/]/g,' '),last=words.trim().split(' ').slice(-3).join(' ');const all=new RegExp(RE[k].source,'gi'),fit=t=>{t=t.trim();const m=t.match(all);return m?.6+3.6*Math.min(1,m.join(' ').length/t.length):0},end=o.p.split('/').at(-1).replace(/[-_]/g,' ').replace(/\.\w+$/,'');let s=Math.max(...o.texts.map(fit))+fit(end)*1.4;if(k==='proof'&&/support|service|care/i.test(end+o.text))s-=3;const item=/\/(products?|p|item|dp)\/[^/]+$/i.test(o.p);
   if(/gift.?card|e.?gift|sample/i.test(o.p+o.text))return[0,o];if(k==='product'&&shop)s=item?6+Math.min(2,o.n):0;else if(k==='product'&&/\b(products?|features?|how it works|courses?|services?)\b/i.test(o.text+' '+last))s+=1.5;if(k==='collection'&&!shop)s=0;if(k!=='product'&&shop&&item)s=0;if(k==='signup'&&/contact/i.test(o.p+o.text))s-=1;if(!s)return[0,o];
   return[s-o.p.split('/').length*.7-o.text.split(' ').length*.12-(o.host!==home.hostname?.8:0),o]}).filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
 const used=new Set(),picks=[];for(const k of SLOTS[shop?'shop':'other']){const o=rank[k].find(o=>!used.has(o.url));if(o){used.add(o.url);picks.push({kind:k,label:LABEL[k],url:o.url,text:o.text})}}
 return{picks,found:Object.keys(RE).filter(k=>rank[k].length)}}
const isShop=h=>{const t=h.sections.map(s=>s.text+' '+s.buttons.join(' ')).join(' ')+' '+h.links.map(l=>l.join(' ')).join(' ').slice(0,20000);return /\/cart\b|add to (cart|bag)|\/collections\//i.test(t)&&(t.match(/add to (cart|bag)|\/collections?\/|\/products\/[\w-]+|shop (now|all|men|women)|free shipping|\/cart\b/gi)||[]).length>5};

// A slow page must never hold up the whole visit.
const limit=(p,ms)=>{let t;return Promise.race([p,new Promise((_,n)=>t=setTimeout(()=>n(Error('too slow')),ms))]).finally(()=>clearTimeout(t))};
const capture=(browser,url,dir,name,ms=45000)=>browser?limit(open1(browser,url,dir,name),ms):far(url,ms);
// Live on Vercel, every page is opened by its own machine, so five pages load side by side and busy sites get a whole processor.
const SELF=process.env.VERCEL_ENV==='production'&&process.env.VERCEL_PROJECT_PRODUCTION_URL;
// There are eight identical page openers. A link always tries the same one first, so a kept copy is found; if that one is busy, the next takes it.
const DOORS=8;
async function far(url,ms){const end=Date.now()+ms,first=crypto.createHash('sha1').update(url).digest()[0];for(let k=0;;k++){const r=await fetch(`https://${SELF}/api/page/${(first+k)%DOORS}?url=${encodeURIComponent(url)}`,{signal:AbortSignal.timeout(Math.max(1000,end-Date.now()))}),o=await r.json().catch(()=>({error:'failed'}));
 if(o.error==='busy'&&end-Date.now()>12000){await new Promise(ok=>setTimeout(ok,(k+1)%DOORS?60:1500+Math.random()*1000));continue}if(o.error)throw Error(o.error);return o}}
async function onePage(input){const u=await checkUrl(input);if(inside)throw Error('busy');inside++;let prof,browser;
 try{prof=fs.mkdtempSync(path.join(TMP,'visit-'));browser=await openBrowser(prof);const p=await capture(browser,u.href,prof,'0',48000);return{...p,img:'data:image/jpeg;base64,'+fs.readFileSync(path.join(prof,'0.jpg')).toString('base64')}}
 finally{if(browser)await limit(browser.close(),4000).catch(()=>browser.process()?.kill('SIGKILL'));leave();if(prof)fs.rmSync(prof,{recursive:true,force:true,maxRetries:3})}}
async function open1(browser,url,dir,name){
 const page=await browser.newPage();
 try{await page.setViewport({width:VW,height:800});await page.setRequestInterception(true);
  page.on('request',async q=>{try{const u=new URL(q.url());if(q.resourceType()==='media'||/google-analytics|googletagmanager|doubleclick|hotjar|clarity\.ms|facebook\.net|intercom|segment\.(io|com)/.test(u.hostname))return await q.abort();if(u.protocol==='data:'||u.protocol==='blob:')return await q.continue();if(!/^(https?|wss?):$/.test(u.protocol)||!await isPublic(u.hostname))return await q.abort();await q.continue()}catch{q.abort().catch(()=>{})}});
  page.on('dialog',d=>d.dismiss().catch(()=>{}));
  const r=await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
  await page.waitForNetworkIdle({idleTime:700,timeout:7000}).catch(()=>{});
  const title=await page.title();
  if(!r||r.status()>=400||/just a moment|access denied|attention required|are you a robot|captcha/i.test(title))throw Error('blocked');
  await page.evaluate(async m=>{for(let y=0;y<Math.min(m,document.documentElement.scrollHeight);y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,110))}scrollTo(0,0);await new Promise(r=>setTimeout(r,250))},MAXH);
  await page.addStyleTag({content:'*,*::before,*::after{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important;caret-color:transparent!important}html{scroll-behavior:auto!important}'}).catch(()=>{});
  const info=await page.evaluate(inspect,{MAXH,VW});
  if(info.blocks.length<7&&/couldn.t load|something went wrong|application error|enable javascript|try again later/i.test(info.raw))throw Error('failed');
  if(dir)await page.screenshot({path:path.join(dir,name+'.jpg'),type:'jpeg',quality:72,captureBeyondViewport:true,clip:{x:0,y:0,width:VW,height:info.H}});
  return{...info,url:page.url()}
 }finally{await page.close().catch(()=>{})}}

// list: pages the person chose themselves as [kind, url]; empty means we pick
async function visit(input,list,send){
 const home=await checkUrl(input),mine=[];
 for(const[k,x]of list){const u=await checkUrl(x);if(apex(u.hostname)!==apex(home.hostname))throw Error(`All pages must be from ${apex(home.hostname)}. Check: ${u.hostname}`);if(u.href!==home.href&&!mine.some(m=>m.url===u.href))mine.push({kind:LABEL[k]&&k!=='home'?k:guess(u)==='home'?'other':guess(u),url:u.href,text:''})}
 mine.splice(MAXPAGES-1);mine.forEach(m=>m.label=m.kind==='other'?(new URL(m.url).pathname.split('/').filter(Boolean).at(-1)||'Page').replace(/[-_]/g,' ').slice(0,22):LABEL[m.kind]);
 const id=crypto.createHash('sha1').update('v11|'+home.href+'|'+JSON.stringify(mine)).digest('hex').slice(0,12),dir=path.join(CAP,id),file=path.join(dir,'site.json'),t0=Date.now();
 if(fs.existsSync(file)&&Date.now()-fs.statSync(file).mtimeMs<36e5){const old=JSON.parse(fs.readFileSync(file,'utf8'));if(!old.failed.length)return send({done:pack(old)})}
 if(!SELF)await enter(send);
 let prof,browser;
 try{prof=fs.mkdtempSync(path.join(TMP,'visit-'));fs.mkdirSync(dir,{recursive:true});send({step:'Opening the homepage',n:0,of:MAXPAGES});
  browser=SELF?null:await openBrowser(prof);const left=()=>SELF?Math.min(55000,125000-(Date.now()-t0)):45000;
  let h;try{h=await capture(browser,home.href,dir,'0',SELF?55000:45000).catch(e=>{if(e.message==='blocked'||SELF&&Date.now()-t0>40000)throw e;console.error('retrying:',e.message);return capture(browser,home.href,dir,'0',SELF?40000:45000)})}catch(e){throw Error(e.message==='blocked'?'This site blocked our customers at the door. Try another one.':'The homepage did not open. Check the address and try again.')}
  const real=new URL(h.url),shop=isShop(h),c=choose(h.links,real,shop),want=(mine.length?mine:c.picks).slice(0,MAXPAGES-1),got=[],failed=[];
  let i=0,ok=1;const worker=async()=>{while(i<want.length){if(Date.now()-t0>70000){failed.push(want[i++].kind);continue}const n=i++,w=want[n];send({step:`Opening ${w.label.toLowerCase()}`,n:ok,of:want.length+1});try{const p=await capture(browser,w.url,dir,String(n+1),left());got[n]={kind:w.kind,label:w.label,link:w.text,img:`/captures/${id}/${n+1}.jpg`,...p};ok++}catch{failed.push(w.kind)}}};
  await Promise.all(Array.from({length:SELF?4:2},worker));
  const pages=[{kind:'home',label:'Home',img:`/captures/${id}/0.jpg`,...h}];for(const p of got)if(p&&!pages.some(q=>q.url===p.url))pages.push(p);
  pages.forEach(p=>delete p.links);
  const out={host:real.hostname.replace(/^www\./,''),shop,chosen:mine.length>0,pages,found:[...new Set([...c.found,...mine.map(m=>m.kind)])],failed};fs.writeFileSync(file,JSON.stringify(out));console.log(out.host,pages.length+' pages',((Date.now()-t0)/1000).toFixed(1)+'s');send({done:pack(out)});
 }finally{if(browser)await limit(browser.close(),8000).catch(()=>browser.process()?.kill('SIGKILL'));if(!SELF)leave();if(prof){if(CLOUD)fs.rmSync(prof,{recursive:true,force:true,maxRetries:3});else setTimeout(()=>fs.rm(prof,{recursive:true,force:true,maxRetries:5,retryDelay:400},()=>{}),600)}}}
// Reads only the homepage, so people can see and change our page choice first.
async function scout(input,send){const home=await checkUrl(input);if(!SELF)await enter(send);let prof,browser;
 try{prof=fs.mkdtempSync(path.join(TMP,'visit-'));browser=SELF?null:await openBrowser(prof);const h=await capture(browser,home.href,null,'0').catch(()=>{throw Error('We could not read that homepage. You can still paste the pages yourself.')});const shop=isShop(h);send({scout:{home:h.url,shop,picks:choose(h.links,new URL(h.url),shop).picks.slice(0,MAXPAGES-1)}})}
 finally{if(browser)await limit(browser.close(),8000).catch(()=>browser.process()?.kill('SIGKILL'));if(!SELF)leave();if(prof){if(CLOUD)fs.rmSync(prof,{recursive:true,force:true,maxRetries:3});else setTimeout(()=>fs.rm(prof,{recursive:true,force:true,maxRetries:5,retryDelay:400},()=>{}),600)}}}

process.on('unhandledRejection',e=>console.error('late error:',e&&e.message));
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.jpg':'image/jpeg','.json':'application/json','.css':'text/css'};
const handle=async(q,r)=>{const u=new URL(q.url,'http://x');
 if(CLOUD&&u.pathname.startsWith('/api/page/')){let o;try{o=await onePage((u.searchParams.get('url')||'').slice(0,600))}catch(e){console.error('page:',e.message);o={error:/^(blocked|busy)$/.test(e.message)?e.message:'failed'}}
  r.writeHead(200,{'content-type':'application/json','cache-control':'no-store',...(o.error?{}:{'vercel-cdn-cache-control':'max-age=3600'})});return r.end(JSON.stringify(o))}
 if(u.pathname==='/api/visit'||u.pathname==='/api/scout'){if(q.headers['sec-fetch-site']==='cross-site'){r.writeHead(403);return r.end()}
  r.writeHead(200,{'content-type':'application/x-ndjson','cache-control':'no-store'});const send=o=>r.write(JSON.stringify(o)+'\n');
  const url=(u.searchParams.get('url')||'').trim().slice(0,400),list=u.searchParams.getAll('page').slice(0,8).map(x=>{const i=x.indexOf('|');return[x.slice(0,i),x.slice(i+1).trim().slice(0,400)]}).filter(x=>x[1]);
  try{if(u.pathname==='/api/scout')await scout(url,send);else await visit(url,list,send)}catch(e){console.error(e.message);send({error:e.message})}return r.end()}
 const root=u.pathname.startsWith('/captures/')?__dirname:PUB,f=path.normalize(path.join(root,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname)));
 if(!f.startsWith(root+path.sep)||(root===__dirname&&!f.startsWith(CAP+path.sep))){r.writeHead(403);return r.end()}
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end('Not found')}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});r.end(b)})
};
module.exports=handle;
if(require.main===module)http.createServer(handle).listen(PORT,'127.0.0.1',()=>console.log('100 Customers 3D: http://localhost:'+PORT));
