// Opens a public website in the installed browser and returns its pages cut into sections.
const http=require('http'),https=require('https'),zlib=require('zlib'),fs=require('fs'),os=require('os'),path=require('path'),DNS=require('dns'),dns=DNS.promises,net=require('net'),crypto=require('crypto');
const puppeteer=require('puppeteer-core');
const{record,count}=require('./log.js');
// On Vercel only /tmp can be written, and another machine may answer the next request, so pictures travel inside the answer.
const CLOUD=!!process.env.VERCEL,BASE=CLOUD?'/tmp/shop3d':__dirname;
const PORT=+process.env.PORT||8200,HOME=module.path,PUB=HOME+path.sep+'public',CAP=path.join(BASE,'captures'),TMP=path.join(BASE,'tmp'),MAXPAGES=5,MAXH=5600,VW=1280;
// Browser scratch files stay beside the app, so they use this drive and not C:. Leftovers are cleared on start.
fs.mkdirSync(TMP,{recursive:true});for(const d of fs.readdirSync(TMP))if(d.startsWith('visit-'))try{fs.rmSync(path.join(TMP,d),{recursive:true,force:true})}catch{}
if(!CLOUD)process.env.TEMP=process.env.TMP=TMP;
const EXE=[process.env.BROWSER_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>p&&fs.existsSync(p));
async function openBrowser(prof){const args=['--disk-cache-size=120000000','--no-first-run','--mute-audio','--disable-gpu','--disable-features=IsolateOrigins,site-per-process,Translate,OptimizationHints,MediaRouter','--disable-site-isolation-trials','--disable-extensions','--disable-component-update'];if(!CLOUD)return puppeteer.launch({executablePath:EXE,headless:true,userDataDir:prof,args});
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
function isPublic(host){host=host.replace(/^\[|\]$/g,'');if(!hosts.has(host))hosts.set(host,(async()=>{try{const l=net.isIP(host)?[{address:host,family:net.isIP(host)}]:await dns.lookup(host,{all:true});return l.length>0&&l.every(a=>!blocked.check(a.address,a.family===6?'ipv6':'ipv4'))}catch{hosts.delete(host);return false}})());return hosts.get(host)}
async function checkUrl(s){let u;try{u=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s)?s:'https://'+s)}catch{throw Error('That does not look like a website address.')}
 if(!/^https?:$/.test(u.protocol)||u.username||u.password||(u.port&&!['80','443'].includes(u.port)))throw Error('Use a normal public website address.');
 if(!await isPublic(u.hostname))throw Error('That website could not be found on the public internet.');u.hash='';return u}
// Reads a page's code without a browser, which takes under a second. Every address is checked again at the moment we connect, redirects included.
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/150.0.0.0 Safari/537.36';
const safeLookup=(host,o,cb)=>DNS.lookup(host,{...o,all:true},(e,l)=>{if(e)return cb(e);if(!l.length||l.some(a=>blocked.check(a.address,a.family===6?'ipv6':'ipv4')))return cb(Error('private address'));o.all?cb(null,l):cb(null,l[0].address,l[0].family)});
const ask=(u,ms,type)=>new Promise((ok,no)=>{const q=(u.protocol==='https:'?https:http).get(u,{lookup:safeLookup,timeout:ms,headers:{'user-agent':UA,accept:type||'text/html,application/xhtml+xml','accept-language':'en-IN,en;q=0.9','accept-encoding':'gzip, deflate, br'}},ok);q.on('error',no);q.on('timeout',()=>q.destroy(Error('too slow')))});
async function grab(input,ms=6000,type){return limit((async()=>{let u=await checkUrl(input);for(let hop=0;hop<5;hop++){const r=await ask(u,ms,type);if(r.statusCode>=300&&r.statusCode<400&&r.headers.location){r.resume();u=await checkUrl(new URL(r.headers.location,u).href);continue}
  const z=({gzip:zlib.createGunzip,br:zlib.createBrotliDecompress,deflate:zlib.createInflate})[r.headers['content-encoding']],b=z?r.pipe(z()):r,bits=[];let size=0;r.on('error',()=>b.destroy());
  try{for await(const x of b){bits.push(x);if((size+=x.length)>5e6)break}}finally{r.destroy()}
  return{url:u.href,status:r.statusCode,html:Buffer.concat(bits).toString('utf8')}}throw Error('too many redirects')})(),ms+1500)}
const PRICE=/(?:₹|\$|€|£|\brs\.?)\s?\d/i;
const words=h=>h.replace(/<(script|style|svg|noscript)\b[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&rsquo;|&#8217;/g,"'").replace(/&nbsp;|&#160;/g,' ').replace(/\s+/g,' ').trim();
const titleOf=h=>words((h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'');
function linksOf(h,base){const L=[];h=h.replace(/<script\b[\s\S]*?<\/script>/gi,' ');for(const m of h.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)){const a=(m[1].match(/\bhref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i)||[]),href=a[2]??a[3]??a[4];if(!href)continue;try{const u=new URL(href.replace(/&amp;/g,'&').trim(),base);if(/^https?:$/.test(u.protocol)){u.hash='';const inner=words(m[2].slice(0,3000));L.push([(inner||words((m[1].match(/aria-label\s*=\s*"([^"]*)"/i)||[])[1]||'')).slice(0,60),u.href,PRICE.test(inner)?1:0])}}catch{}if(L.length>1500)break}return L}

// Runs inside the page.
// Pop-ups, chat bubbles and stuck bars cover the page in a picture, so they are put away first. Web components and dialogs are searched too.
function clear(VW){for(const d of document.querySelectorAll('dialog[open]'))try{d.close()}catch{}
 (function look(root){for(const e of root.querySelectorAll('*')){if(e.shadowRoot)look(e.shadowRoot);const s=getComputedStyle(e);if(s.position!='fixed'&&s.position!='sticky')continue;const r=e.getBoundingClientRect();if(s.position=='sticky')e.style.setProperty('position','relative','important');else if(r.top<60&&r.height<170&&r.width>VW*.4)e.style.setProperty('position','absolute','important');else e.style.setProperty('display','none','important')}})(document.body)}
function inspect({MAXH,VW}){
 const vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!='none'&&s.visibility!='hidden'&&+s.opacity>.05&&r.width>2&&r.height>2};
 clear(VW);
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
  // words inside a closed accordion are on the page, but not in the picture
  let shut=0;for(let x=e,k=0;x&&x!==document.body&&k<9;x=x.parentElement,k++){const c=getComputedStyle(x);if(/hidden|clip/.test(c.overflowY)){const q=x.getBoundingClientRect();if(r.top>=q.bottom-3||r.bottom<=q.top+3||q.height<6){shut=1;break}}}
  blocks.push({...(shut?{shut}:{}),t:t.slice(0,700),x:Math.max(0,Math.round(r.left)),y,w:Math.round(Math.min(r.width,VW)),h:Math.round(r.height),f:Math.round(fs||parseFloat(getComputedStyle(e).fontSize)),z:h?'main':e.closest('footer,[role=contentinfo]')?'foot':e.closest('nav,[role=navigation],[role=menu]')||(e.closest('header,[role=banner]')&&y<160)?'nav':'main',k:h&&!(act||a&&btn&&h.contains(a))?(h.tagName=='H1'?'h1':'head'):btn?'btn':a?'link':'text',s:at(y+r.height/2)})};
 const on=e=>{const c=getComputedStyle(e);return c.display!='none'&&+c.opacity>.05},stands=k=>{const d=getComputedStyle(k).display;if(!INLINE.test(d))return true;if(d!='inline'&&d!='contents'&&/^(A|BUTTON)$/.test(k.tagName))return true;return[...k.children].some(c=>!SKIP.test(c.tagName)&&flat(c.innerText||'')&&on(c)&&stands(c))};
 (function read(e,d){if(SKIP.test(e.tagName)||d>60||!on(e))return;const t=flat(e.innerText||'');if(!t)return;
  // a heading is one thought, even when it is built from several lines; a button inside it is not part of it
  if(/^H[1-4]$/.test(e.tagName)){const out=[...e.querySelectorAll('a,button')].filter(a=>flat(a.innerText||'')!==t&&on(a)&&(a.tagName=='BUTTON'||parseFloat(getComputedStyle(a).fontSize)<parseFloat(getComputedStyle(e).fontSize)*.7||getComputedStyle(a).backgroundColor!='rgba(0, 0, 0, 0)'));let h=t;for(const a of out)h=flat(h.replace(flat(a.innerText),' '));/* small labels or a demo drawn inside a heading are not part of the headline */const big=[];let max=0;const tw=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){const q=flat(n.textContent);if(!q||!on(n.parentElement)||out.some(a=>a.contains(n)))continue;const z=parseFloat(getComputedStyle(n.parentElement).fontSize);max=Math.max(max,z);big.push([n.textContent,z])}if(h.length>60&&big.some(b=>b[1]<max*.7))h=flat(big.filter(b=>b[1]>=max*.7).map(b=>b[0]).join(' '))||h;if(!/\s/.test(h)&&big.length>1)h=flat(big.map(b=>b[0]).join(' '));emit(h,e.getBoundingClientRect(),e);out.forEach(a=>emit(a.innerText,a.getBoundingClientRect(),a));return}
  const kids=[...e.children].filter(k=>!SKIP.test(k.tagName)&&flat(k.innerText||'')&&on(k)),block=kids.filter(stands),r=e.getBoundingClientRect();
  if(!block.length||(t.length<=44&&r.height<=84&&!e.querySelector('button,h1,h2,h3')&&e.querySelectorAll('a').length<2&&/\d/.test(t)))return emit(t,r,e);
  for(const n of e.childNodes){if(n.nodeType==3&&flat(n.textContent)){const g=document.createRange();g.selectNodeContents(n);emit(n.textContent,g.getBoundingClientRect(),e)}else if(n.nodeType==1)read(n,d+1)}})(document.body,0);
 // What sits inside closed tabs, folds and size-chart pop-ups. It is read from the page's own code; nothing is clicked.
 const told=new Set(blocks.map(b=>b.t.toLowerCase())),inside=(panel,trig,name)=>{const r=trig.getBoundingClientRect(),y=Math.round(r.top+scrollY);if(!panel||r.width<2||y<60||trig.closest('nav,header,footer,[role=navigation],[role=contentinfo]'))return;let n=0;const part=[...panel.querySelectorAll('p,li,tr,h3,h4,h5,dt,dd')].filter(e=>!e.querySelector('p,li,tr,dd'));for(const e of part.length?part:[panel]){const t=flat([...e.children].some(c=>/^T[DH]$/.test(c.tagName))?[...e.children].map(c=>c.textContent).join(' '):e.textContent);if(t.length<3||t.length>1200||/[{}]|function\s?\(/.test(t)||told.has(t.toLowerCase()))continue;told.add(t.toLowerCase());if(++n>26||blocks.length>=860)break;
  blocks.push({shut:1,in:flat(name).slice(0,50),t:t.slice(0,600),x:Math.max(0,Math.round(r.left)),y,w:Math.round(Math.min(r.width,VW)),h:Math.round(r.height),f:15,z:'main',k:'text',s:at(y+r.height/2)})}};
 for(const d of document.querySelectorAll('main details,details'))if(!d.open){const m=d.querySelector('summary');if(m)inside(d,m,m.textContent)}
 for(const t of document.querySelectorAll('[aria-controls],[role=tab]')){const id=t.getAttribute('aria-controls')||(t.getAttribute('href')||'').replace(/^#/,'');const p=id&&document.getElementById(id.split(' ')[0]);if(p&&!p.contains(t)&&p.textContent.length<9000&&!/cart|menu|search|filter|login|account|country|currency|wishlist|drawer/i.test(id+' '+p.className+' '+t.className)&&(getComputedStyle(p).display=='none'||getComputedStyle(p).visibility=='hidden'||p.getBoundingClientRect().height<6||p.hidden))inside(p,t,t.textContent||t.getAttribute('aria-label')||'')}
 for(const h of document.querySelectorAll('h2,h3,h4,button,[class*=accordion i][class*=title i],[class*=accordion i][class*=head i],[class*=tab i][class*=title i]')){const p=h.nextElementSibling;if(p&&!h.getAttribute('aria-controls')&&p.textContent.length>20&&p.textContent.length<6000&&flat(h.textContent).length<60&&(getComputedStyle(p).display=='none'||p.getBoundingClientRect().height<4)&&/accordion|collaps|toggle|tab|fold|content|panel/i.test(p.className+' '+h.className))inside(p,h,h.textContent)}
 const chart=[...document.querySelectorAll('table')].find(t=>/\b(?:chest|bust|waist|hips?|length|foot|uk|eu|size)\b/i.test(t.textContent)&&/\d/.test(t.textContent)&&t.textContent.length<5000&&t.getBoundingClientRect().height<5),sizer=chart&&[...document.querySelectorAll('a,button,span,summary,[role=button]')].find(e=>/^(?:view )?size (?:chart|guide)$|^sizing|^find (?:my|your) size/i.test(flat(e.innerText||''))&&vis(e));if(chart&&sizer)inside(chart,sizer,'Size chart');
 blocks.sort((a,b)=>a.y-b.y);
 for(const b of blocks)if(b.k=='btn'&&b.s>=0&&b.z!='foot'&&b.t.length<46)S[b.s].btn.push(b.t);
 for(const e of document.querySelectorAll('img,video,canvas,svg,picture')){if(!vis(e))continue;const r=e.getBoundingClientRect(),s=S[at(r.top+r.height/2)];if(s&&r.width>70&&r.height>50)s.img+=Math.min(1,r.width*r.height/(VW*s.h))}
 const links=[];for(const a of document.querySelectorAll('a[href]')){try{const u=new URL(a.href);if(/^https?:$/.test(u.protocol)){u.hash='';const t=flat(a.innerText||a.getAttribute('aria-label')||'');const money=/(?:₹|\$|€|£|\brs\.?)\s?\d/i;let cost=money.test(t)?1:0;
  // many shops print the price beside the link, inside the same small card
  if(!cost)for(let c=a.parentElement,k=0;c&&c!==document.body&&k<4;c=c.parentElement,k++){const w=c.textContent;if(w.length>320)break;if(money.test(w)&&new Set([...c.querySelectorAll('a[href]')].map(x=>x.href)).size<3&&c.querySelector('img,picture,[style*=url]')){cost=1;break}}
  links.push([t.slice(0,60),u.href,cost])}}catch{}}
 // every way to reach the shop and every policy link, with the words a person sees on it (icons have none)
 const reach=[];for(const a of document.querySelectorAll('a[href]')){if(reach.length>=60)break;const h=a.getAttribute('href')||'',ty=/^mailto:/i.test(h)?'email':/^tel:/i.test(h)?'phone':/wa\.me|whatsapp/i.test(h)?'whatsapp':/instagram\.com/i.test(h)?'instagram':/(?:facebook|twitter|x|linkedin|youtube)\.com\//i.test(h)?'social':/contact|support|help/i.test(h)?'contact':/refund|return|exchange|privacy|terms|shipping|polic/i.test(h)?'policy':'';if(!ty)continue;
  reach.push({type:ty,text:flat(a.innerText||'').slice(0,60),label:flat(a.getAttribute('aria-label')||a.title||'').slice(0,60),foot:a.closest('footer,[role=contentinfo]')?1:0,seen:vis(a)?1:0,href:h.slice(0,140)})}
 const meta=n=>flat(document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content||'').slice(0,300),brand=meta('og:site_name');
 const main=i=>blocks.filter(b=>b.s==i&&b.z=='main');
 return{H,reach,lang:(document.documentElement.lang||'').toLowerCase(),title:flat(document.title).slice(0,160),desc:meta('description')||meta('og:description'),brand,links,blocks,video:document.querySelectorAll('video,iframe[src*="youtube"],iframe[src*="vimeo"]').length,
  // a second, separate reading of the page, used only to double-check quotes
  raw:flat(document.body.innerText).slice(0,60000),
  sections:S.map((s,i)=>{const m=main(i),text=m.map(b=>b.t).join(' | '),good=b=>b.t.length>3&&!location.hostname.replace(/[^a-z0-9]/g,'').includes(b.t.toLowerCase().replace(/[^a-z0-9]/g,'')||'~')&&/[a-z\u0900-\u097f]{3}/i.test(b.t)&&!/^[₹$€£\d\s.,%+-]+$/.test(b.t),h=(!i&&m.filter(b=>b.k=='h1'&&good(b)&&b.t.split(' ').length>1).sort((a,b)=>b.f-a.f)[0])||m.filter(b=>(b.k=='h1'||b.k=='head')&&good(b)).sort((a,b)=>b.f-a.f||a.y-b.y)[0]||m.filter(b=>b.k=='text'&&good(b)&&b.f>=20&&b.t.length<160).sort((a,b)=>b.f-a.f||a.y-b.y)[0];
   return{y:s.y,h:s.h,head:h?h.t.slice(0,200):'',words:text?text.replace(/ \| /g,' ').split(' ').length:0,text:text.slice(0,6000),buttons:[...new Set(s.btn)].slice(0,14),img:Math.min(1,s.img)}})}}

// Which five pages to open: home, a list of products, one product, about, and returns or terms.
const LABEL={home:'Home',collection:'Product list',product:'Product',about:'About us',returns:'Returns',proof:'Reviews',help:'Help',pricing:'Pricing',signup:'Get started',other:'Page'};
const SLOTS=['collection','product','about','returns'];
// The other kinds are only looked for to know what the site links to.
const RE={pricing:/\b(pricing|price|prices|plans?|fees?|tariffs?|charges)\b/i,proof:/\b(customers?|reviews?|testimonials?|case stud\w+|success stor\w+|stories|clients|portfolio|our work|results)\b/i,about:/\b(about|our story|who we are|brand story|our journey|company|mission|founders?)\b/i,returns:/\b(shipping|delivery|returns?|refunds?|exchanges?|cancellations?|warranty|terms|conditions)\b/i,signup:/\b(get started|sign ?up|register|book|demo|contact|apply|quote)\b/i,collection:/\b(shop|shop all|collections?|category|categories|store|bestsellers?|best sellers?|new arrivals?|new in|all products|products|catalog(ue)?)\b/i,help:/\b(faqs?|help|help cent(?:er|re)|contact( us)?|support)\b/i};
const apex=h=>{const p=h.replace(/^www\./,'').split('.');return p.slice(p.length>2&&p.at(-1).length==2&&/^(co|com|org|net|ac|gov|edu|gen|firm)$/.test(p.at(-2))?-3:-2).join('.')};
const tidyPath=p=>p.replace(/\/(index\.\w+)?$/,'');
const ITEM=/\/(products?|p|item|items|dp|buy)\/(?!all\/?$|features?\/?$)[^/]+(\/[^/]+)?$|\/[^/]*[a-z][^/]*\/\d{6,}(\/buy)?$|-p-?\d{4,}(\.html)?$/i,LISTING=/\/(collections?|category|categories|product-category|c|shop)\/[^/]+(\/[^/]+)?$/i;
// products kept behind one address, such as /product?id=3
const BYID=/\/(?:product|item|shop)[\w-]*(?:\.\w+)?$/i,HASID=/[?&](?:p?id|product\w*|slug|sku|item|handle|name)=[^&]+/i;
const NOT=/log-?in|sign-?in|sign-?up|logout|\/(cart|checkout|account|blogs?|news|press|media|careers?|jobs|privacy|cookies?|wishlist|search|compare|track\w*)\b|privacy|cookie|track-?(your-?)?order|store-?(locator|finder|near\w*)|stores?-near|near-?me|find-?(a-?)?store|franchise|wholesale|\.(pdf|zip|png|jpe?g|svg|webp|xml)$/i;
function choose(links,home){const seen=new Map();
 for(const[t,h,cost]of links){let u;try{u=new URL(h)}catch{continue}const p=tidyPath(decodeURI2(u.pathname));if(apex(u.hostname)!==apex(home.hostname)||(u.hostname!==home.hostname&&/^(app|login|accounts?|dashboard|status|docs?|help|support|blog|careers?|jobs|returns?|track)\./i.test(u.hostname))||p===tidyPath(home.pathname)||p===''||NOT.test(p)||/^(log ?in|sign ?in)$/i.test(t)||u.search.length>60)continue;
  const byId=BYID.test(p)&&HASID.test(u.search),key=u.hostname+p+(byId?u.search:''),o=seen.get(key)||{url:u.origin+u.pathname+(!byId&&/variant|utm|ref|pos|_/.test(u.search)?'':u.search),byId,p,host:u.hostname,text:'',texts:[],n:0,cost:0};o.texts.push(t);o.cost|=cost;if(t.length>o.text.length&&t.length<46)o.text=t;o.n++;seen.set(key,o)}
 const all=[...seen.values()],rank={};
 const score={product:o=>(ITEM.test(o.p)||o.byId)&&!/gift.?card|e.?gift|sample|warranty|insurance|wrap/i.test(o.p+o.text)?6+Math.min(2,o.n)+o.cost+(/\bcombo|bundle|pack of/i.test(o.p+o.text)?-.5:0):o.cost&&!/polic|offer|sale|deal|about|contact|cart|collections?\/all|shop-?all|\/(?:shop|store|products?|collections?|menu)$/i.test(o.p)&&!/^(?:shop|view|see|explore|all|buy) (?:all|now|more|by)/i.test(o.text)&&!/\/collections?\/[^/]+$|\/categor/i.test(o.p)?(o.p.length>14?2:1.4):0};
 for(const k in RE)score[k]=o=>{const list=new RegExp(RE[k].source,'gi'),fit=t=>{t=t.trim();const m=t.match(list);return m?.6+3.6*Math.min(1,m.join(' ').length/t.length):0},end=o.p.split('/').at(-1).replace(/[-_]/g,' ').replace(/\.\w+$/,'');if(ITEM.test(o.p)||/gift.?card|sitemap/i.test(o.p))return 0;let s=Math.max(...o.texts.map(fit))+fit(end)*1.4;
  if(k=='collection'){if(/polic|about|term|return|shipping|contact|\/pages\/[^/]*stores?\b|our-?stores?/i.test(o.p)||/stores near|our stores?|visit (us|our)/i.test(o.text))return 0;if(LISTING.test(o.p))s=Math.max(s,2.6)+1.2;if(/\/(collections\/all|shop-all|all-products|products)$/i.test(o.p))s+=2}
  if(k!='collection'&&LISTING.test(o.p))return 0;
  if(k=='returns'){if(!s)return 0;const w=o.p+' '+o.text;s=/return|refund|exchange/i.test(w)?s+5:/shipping|delivery/i.test(w)?s+2:/warranty/i.test(w)?s:s*.5+.6}
  if(k=='proof'&&/support|service|care/i.test(end+o.text))s-=3;if(k=='help'&&/faq/i.test(o.p+o.text))s+=1;if(k=='about'&&/\babout( us)?$|our story$/i.test(end))s+=1.5;
  if(s<=0)return 0;return s-o.p.split('/').length*.4-o.text.split(' ').length*.12-(o.host!==home.hostname?.8:0)};
 for(const k in score)rank[k]=all.map(o=>[score[k](o),o]).filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
 return{rank,found:Object.keys(rank).filter(k=>rank[k].length&&k!='help')}}
const decodeURI2=p=>{try{return decodeURI(p)}catch{return p}};
// A returns page is called by what it really covers.
const named=(k,o)=>k!='returns'?LABEL[k]:/return|refund|exchange|cancel/i.test(o.url+' '+(o.text||''))?'Returns':/shipping|delivery/i.test(o.url)?'Shipping':/warranty/i.test(o.url)?'Warranty':/faq|help/i.test(o.url)?'FAQ':/term|condition|polic/i.test(o.url)?'Terms':'Returns';
const TRY={collection:['/collections/all','/shop','/products','/collections','/store','/all-products'],about:['/pages/about-us','/pages/about','/about-us','/about','/pages/our-story','/our-story'],returns:['/policies/refund-policy','/pages/return-policy','/pages/returns','/pages/refund-policy','/return-policy','/returns','/refund-policy','/pages/return-and-exchange','/policies/shipping-policy','/pages/shipping-policy','/shipping-policy','/policies/terms-of-service','/pages/terms-and-conditions','/terms-and-conditions','/terms']};
// Not linked anywhere we looked? Try the usual addresses. A page counts only if it really is its own page.
async function knock(home,kind,homeTitle){const L=TRY[kind];for(let i=0;i<L.length;i+=4){const got=await Promise.all(L.slice(i,i+4).map(async p=>{try{const g=await grab(home.origin+p,4500),q=tidyPath(new URL(g.url).pathname),t=titleOf(g.html);return g.status===200&&q&&q!==tidyPath(home.pathname)&&!NOT.test(q)&&t&&t!==homeTitle&&!/404|not found|error/i.test(t)&&words(g.html).length>250?{url:g.url,text:'',html:g.html}:null}catch{return null}}));const hit=got.find(Boolean);if(hit)return hit}return null}
async function shelf(home){try{const g=await grab(home.origin+'/products.json?limit=3',4500,'application/json'),p=JSON.parse(g.html).products.find(p=>!/gift.?card/i.test(p.handle));return p?{url:home.origin+'/products/'+encodeURIComponent(p.handle),text:''}:null}catch{return null}}
// Fills the four slots next to the homepage. Later steps only run for what is still missing.
async function five(links,home,homeTitle,have={}){const c=choose(links,home),slot={...have},used=new Set(Object.values(slot).map(o=>o.url));const put=(k,o)=>{if(o&&!slot[k]&&!used.has(o.url)){slot[k]=o;used.add(o.url)}};
 const sure=o=>ITEM.test(o.p)||o.byId;for(const k of SLOTS)put(k,c.rank[k].find(o=>!used.has(o.url)&&(k!='product'||sure(o))));
 await Promise.all(['collection','about','returns'].filter(k=>!slot[k]).map(async k=>put(k,await knock(home,k,homeTitle))));
 if(!slot.product&&slot.collection){try{const g=slot.collection.html?slot.collection:await grab(slot.collection.url,5000);put('product',choose(linksOf(g.html,g.url),home).rank.product.find(o=>!used.has(o.url)&&sure(o)))}catch{}}
 if(!slot.product)put('product',await shelf(home));
 return{slot,used,rank:c.rank,found:[...new Set([...c.found,...Object.keys(slot)])]}}
// The next best page when one of the five does not exist.
const NEXT={collection:['product','proof','help'],product:['collection','proof','help'],about:['proof','help','product','collection'],returns:['help','proof','product','collection']};
const standIn=(k,rank,used)=>{for(const q of NEXT[k]){const o=(rank[q]||[]).find(o=>!used.has(o.url));if(o){used.add(o.url);return{...o,kind:q=='help'?'other':q,label:q=='product'?'Another product':q=='collection'?'Another list':q=='help'?/faq/i.test(o.p+o.text)?'FAQ':/contact/i.test(o.p+o.text)?'Contact':'Help':LABEL[q]}}}return null};
const isShop=h=>{const t=h.sections.map(s=>s.text+' '+s.buttons.join(' ')).join(' ')+' '+h.links.map(l=>l.join(' ')).join(' ').slice(0,20000);return /\/cart\b|add to (cart|bag)|\/collections\//i.test(t)&&(t.match(/add to (cart|bag)|\/collections?\/|\/products\/[\w-]+|shop (now|all|men|women)|free shipping|\/cart\b/gi)||[]).length>5};
const soldHere=h=>/cdn\.shopify\.com|woocommerce|\/cart\b|bigcommerce|magento/i.test(h)&&(h.match(/\/collections?\/|\/products?\/|add.to.(cart|bag)|product-category/gi)||[]).length>8;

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
// Trackers, ads, chat bubbles and pop-ups: shoppers do not need them, and they never stop loading.
const TRACK=/(^|\.)(google-analytics|googletagmanager|googleadservices|googlesyndication|doubleclick|google|hotjar|clarity|bing|facebook|snapchat|sc-static|tiktok|pinterest|linkedin|licdn|twitter|ads-twitter|criteo|taboola|outbrain|trackier|branch|appsflyer|adjust|mixpanel|amplitude|segment|intercom|intercomcdn|haptikapi|haptik|gokwik|bikayi|easyinsights|auditzy|webengage|moengage|clevertap|smartech|netcoresmartech|shopifysvc|klaviyo|omnisend|privy|attn|tawk|zendesk|zdassets|freshchat|freshworks|gorgias|crisp|drift|driftt|tidio|onesignal|pushowl|pushengage|izooto|wisepops|optimonk|sentry|sentry-cdn|newrelic|nr-data|bugsnag|datadoghq|fullstory|mouseflow|luckyorange|visualwebsiteoptimizer|optimizely|quantserve|scorecardresearch|razorpay)\.(com|io|net|ms|app|me|to|co|chat|in|ai|co\.in)$/i;
// Pay buttons, visitor tracking and the like, served from the shop's own address.
const EXTRA=/\/(wpm@|web-pixels|shopifycloud\/(web-pixels|shop-js|portable-wallets|perf-kit|checkout-web|consent|trekkie|storefront-forms|privacy-banner|shopify_pay))|trekkie|shop_events_listener|preview-bar|\/sandbox\/|\/monorail|\/(gtm|gtag|fbevents|pixel)\.js|boomerang|consent-tracking/i;
async function open1(browser,url,dir,name){
 // every page gets its own window: a tab in the background does not draw, so its lazy pictures would never load
 const page=CLOUD?await browser.newPage():await browser.newPage({type:'window'}).catch(()=>browser.newPage()),own=apex(new URL(url).hostname);
 try{await page.setViewport({width:VW,height:800});await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await page.setRequestInterception(true);await page.setCacheEnabled(true);const top=page.mainFrame();
  page.on('request',async q=>{try{const u=new URL(q.url());if(/^(media|ping|eventsource|prefetch|manifest|cspviolationreport)$/.test(q.resourceType())||q.resourceType()==='document'&&q.frame()!==top||EXTRA.test(u.pathname)||TRACK.test(u.hostname)&&apex(u.hostname)!==own)return await q.abort();if(u.protocol==='data:'||u.protocol==='blob:')return await q.continue();if(!/^(https?|wss?):$/.test(u.protocol)||!await isPublic(u.hostname))return await q.abort();await q.continue()}catch{q.abort().catch(()=>{})}});
  page.on('dialog',d=>d.dismiss().catch(()=>{}));
  const r=await page.goto(url,{waitUntil:[],timeout:25000});await page.waitForFunction(()=>document.readyState!=='loading'&&document.body,{timeout:20000,polling:100});
  const title=await page.title();
  if(!r||r.status()>=400||/just a moment|access denied|attention required|are you a robot|captcha/i.test(title))throw Error('blocked');
  // Wait for the words to stop changing, walk down the page so pictures load, then wait for the pictures we will show. Each wait has an end.
  await page.evaluate(async m=>{const nap=t=>new Promise(r=>setTimeout(r,t)),now=()=>performance.now();let t=now(),a=-1,same=0;while(now()-t<3200&&same<2){const b=(document.body.innerText||'').length;same=b>500&&Math.abs(b-a)<60?same+1:0;a=b;await nap(180)}
   const deep=()=>Math.min(m,document.documentElement.scrollHeight),grey=()=>[...document.querySelectorAll('[class*=skeleton i],[class*=shimmer i],[class*=placeholder i]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>80&&r.height>60&&r.top+scrollY<m&&!e.querySelector('img')&&!(e.innerText||'').trim()&&getComputedStyle(e).visibility!='hidden'&&+getComputedStyle(e).opacity>.1}).length;
   const walk=async t=>{for(let y=0;y<deep();y+=640){scrollTo(0,y);await nap(t)}};t=now();const size=()=>[deep(),(document.body.innerText||'').length,document.images.length],far=(a,b)=>a.some((v,i)=>Math.abs(v-b[i])>Math.max(v,b[i])*.06);let was=size();await walk(70);await nap(250);
   // product grids often fill only after we pass them, so walk again while grey boxes are left
   for(let k=0;k<5&&now()-t<9000;k++){const is=size();if(!far(was,is)&&grey()<3)break;was=is;await walk(90);await nap(350)}
   const todo=()=>[...document.images].filter(i=>{const r=i.getBoundingClientRect(),y=r.top+scrollY;return r.width>60&&r.height>40&&y<m&&r.right>0&&r.left<innerWidth&&(!i.complete||!i.naturalWidth||i.dataset.src&&!i.currentSrc.includes(i.dataset.src.split(/[?{]/)[0].slice(-20)))});// keep waiting while pictures keep arriving, but never for long
   t=now();let most=1e9,moved=now();while(now()-t<8000){const n=todo().length;if(n<2)break;if(n<most){most=n;moved=now()}if(now()-moved>2500)break;await nap(120)}
   // pictures still waiting for a script get their address directly
   for(const i of todo())if(i.dataset.src&&/^(https?:)?\//.test(i.dataset.src))i.src=i.dataset.src.replace('{width}','720');if(todo().length)await nap(400);scrollTo(0,0);await nap(160)},MAXH);
  await page.addStyleTag({content:'*,*::before,*::after{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important;caret-color:transparent!important}html{scroll-behavior:auto!important}'}).catch(()=>{});
  // Words and picture must match to the pixel, or a quote would point at the wrong line. So loading stops here, and if anything still moves we read and photograph again.
  await page.evaluate(()=>window.stop());
  const spots=()=>page.evaluate(()=>[document.documentElement.scrollHeight,...[...document.querySelectorAll('h1,h2,h3,h4,p,button,img,li')].slice(0,600).map(e=>Math.round(e.getBoundingClientRect().top+scrollY))]),same=(a,b)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<4);
  let info;for(let k=0;k<3;k++){info=await page.evaluate(`(()=>{${clear};return(${inspect})(${JSON.stringify({MAXH,VW})})})()`);if(!k&&info.blocks.length<7&&/couldn.t load|something went wrong|application error|enable javascript|try again later/i.test(info.raw))throw Error('failed');if(!dir)break;
   const a=await spots();await page.screenshot({path:path.join(dir,name+'.jpg'),type:'jpeg',quality:72,captureBeyondViewport:true,clip:{x:0,y:0,width:VW,height:info.H}});if(same(a,await spots()))break}
  return{...info,url:page.url()}
 }finally{await page.close().catch(()=>{})}}

// The address is built at run time on purpose: Vercel rewrites files it sees being imported, and these must stay as they are.
const packs=(dir='packs')=>import(require('url').pathToFileURL(PUB+'/'+dir+'/index.js').href);
const shut=async(browser,prof)=>{if(browser?.connected)await limit(browser.close(),8000).catch(()=>browser.process()?.kill('SIGKILL'));if(prof){if(CLOUD)fs.rmSync(prof,{recursive:true,force:true,maxRetries:3});else setTimeout(()=>fs.rm(prof,{recursive:true,force:true,maxRetries:5,retryDelay:400},()=>{}),600)}};
// The homepage's code, read without a browser. Empty when the site needs a browser to show anything.
async function peek(home){try{const g=await grab(home.href,7000);if(g.status!==200)return null;const links=linksOf(g.html,g.url);return{url:new URL(g.url),html:g.html,title:titleOf(g.html),links}}catch{return null}}
// Shopify stores publish which sizes can be bought, at /products/<name>.js. Public, read only; other shops are left alone.
async function stockOf(p){try{const u=new URL(p.url),m=u.pathname.match(/^(.*\/products\/[^/.]+)\/?$/);if(!m)return;
  const g=await grab(u.origin+m[1]+'.js',5000,'application/json');if(g.status!==200)return;const j=JSON.parse(g.html),V=j.variants||[];
  const names=(j.options||[]).map(o=>typeof o==='string'?o:o.name),si=names.findIndex(n=>/size/i.test(n));
  /* the option a shopper lands on (Shopify opens the first one that can be bought) and the cheapest one */
  const first=V.find(v=>String(v.id)===u.searchParams.get('variant'))||V.find(v=>v.available)||V[0],cheap=V.reduce((a,v)=>v.price<a.price?v:a,V[0]);
  if(V.length>1&&first)p.offer={title:String(first.title||'').slice(0,80),price:Math.round(first.price/100),low:Math.round(cheap.price/100),lowTitle:String(cheap.title||'').slice(0,80)};
  if(si<0||V.length<2)return;
  const picked=V.find(v=>String(v.id)===u.searchParams.get('variant'))||V[0],same=V.filter(v=>v.options.every((x,i)=>i===si||x===picked.options[i]));
  p.stock={total:same.length,out:same.filter(v=>!v.available).map(v=>v.options[si]),in:same.filter(v=>v.available).map(v=>v.options[si]),price:Math.round(picked.price/100)}}catch{}}

// Only the pages the person pasted, one to five, of any kind. Nothing is added, guessed or swapped.
const kindOf=u=>{const p=u.pathname.toLowerCase();return p==='/'?'home':/\/(products?|p|dp)\//.test(p)?'product':/\/(collections?|category|categories|shop)(\/|$)/.test(p)?'collection':/return|refund|exchange|shipping|terms/.test(p)?'returns':/about|our-story/.test(p)?'about':'other'};
async function only(home,urls,send){
 const list=[];for(const x of urls){const u=await checkUrl(x);if(apex(u.hostname)!==apex(home.hostname))throw Error(`All pages must be from ${apex(home.hostname)}. Check: ${u.hostname}`);if(list.length<5&&!list.some(v=>v.href===u.href))list.push(u)}
 const id=crypto.createHash('sha1').update('v28|only|'+list.map(u=>u.href).join()).digest('hex').slice(0,12),dir=path.join(CAP,id),file=path.join(dir,'site.json'),t0=Date.now();
 if(fs.existsSync(file)&&Date.now()-fs.statSync(file).mtimeMs<36e5)return send({done:pack(JSON.parse(fs.readFileSync(file,'utf8')))});
 if(!SELF)await enter(send);
 let prof,browser,stop=false;send.off=()=>{stop=true;browser?.process()?.kill('SIGKILL')};
 try{prof=fs.mkdtempSync(path.join(TMP,'visit-'));fs.mkdirSync(dir,{recursive:true});if(!SELF)browser=await openBrowser(prof);
  const pages=[];for(let n=0;n<list.length&&!stop;n++){send({step:`Opening your page ${n+1} of ${list.length}`,slot:n,label:'Page '+(n+1)});
   const read=()=>capture(browser,list[n].href,dir,String(n),SELF?55000:45000);// a slow page or a dropped connection gets one more try
   let p;try{p=await read().catch(e=>{if(stop)throw e;console.error('retrying page:',e.message);return read()})}catch(e){console.error('page:',e.message);throw Error(`We could not open ${list[n].href}. Check the link, or take it out.`)}
   delete p.links;const kind=kindOf(new URL(p.url)),page={kind,label:LABEL[kind]||'Page',img:`/captures/${id}/${n}.jpg`,...p,slot:n};
   if(kind==='product')await stockOf(page);pages.push(page);send({page:{slot:n,label:page.label,img:pack({pages:[page]}).pages[0].img}})}
  const out={host:new URL(pages[0].url).hostname.replace(/^www\./,''),shop:true,chosen:true,pages,found:[...new Set(pages.map(p=>p.kind))],failed:[],swaps:[]};
  fs.writeFileSync(file,JSON.stringify(out));console.log(out.host,'chosen',pages.length+' pages',((Date.now()-t0)/1000).toFixed(1)+'s');
  send({done:{...out,pages:pages.map(p=>({...p,img:''}))}});
 }finally{stop=true;await shut(browser,prof);if(!SELF)leave()}}

// list: pages the person chose themselves as [kind, url]. We find the ones they left out.
async function visit(input,list,sure,send){
 const home=await checkUrl(input),mine={};
 const picked=list.filter(([k])=>k==='page').map(x=>x[1]);if(picked.length)return only(home,picked,send);
 for(const[k,x]of list){const u=await checkUrl(x);if(apex(u.hostname)!==apex(home.hostname))throw Error(`All pages must be from ${apex(home.hostname)}. Check: ${u.hostname}`);if(SLOTS.includes(k)&&u.href!==home.href&&!Object.values(mine).some(m=>m.url===u.href))mine[k]={url:u.href,text:'',own:1}}
 const id=crypto.createHash('sha1').update('v28|'+home.href+'|'+(sure?'sure|':'')+JSON.stringify(mine)).digest('hex').slice(0,12),dir=path.join(CAP,id),file=path.join(dir,'site.json'),t0=Date.now();
 if(fs.existsSync(file)&&Date.now()-fs.statSync(file).mtimeMs<36e5){const old=JSON.parse(fs.readFileSync(file,'utf8'));if(!old.failed.length)return send({done:pack(old)})}
 if(!SELF)await enter(send);
 let prof,browser,stop=false;send.off=()=>{stop=true;browser?.process()?.kill('SIGKILL')};const spent=()=>Date.now()-t0;
 try{prof=fs.mkdtempSync(path.join(TMP,'visit-'));fs.mkdirSync(dir,{recursive:true});send({step:'Opening the homepage'});
  // the browser starts while we read the homepage's code
  const start=SELF?Promise.resolve(null):openBrowser(prof).then(b=>{if(stop)b.process()?.kill('SIGKILL');return browser=b});start.catch(()=>{});
  // on this computer, open all five together unless memory is nearly gone
  const free=os.freemem()/1e9,most=SELF||free>.8?9:3,queue=[];let open=0;
  const shot=async(url,n,ms)=>{const b=await start;if(open>=most)await new Promise(ok=>n==='0'?queue.unshift(ok):queue.push(ok));open++;try{if(stop)throw Error('stopped');return await capture(b,url,dir,n,ms)}finally{open--;queue.shift()?.()}},left=()=>SELF?Math.max(5000,Math.min(55000,125000-spent())):70000;
  const front=shot(home.href,'0',SELF?55000:80000).catch(e=>{if(e.message==='blocked'||stop||spent()>60000)throw e;console.error('retrying:',e.message);return shot(home.href,'0',left())});front.catch(()=>{});
  const raw=await peek(home),early=raw&&raw.links.length>12&&soldHere(raw.html);
  const got={},failed=[],swaps=[],shown=new Set();let plan=null;
  const tell=(slot,p)=>{if(stop)return;const o=pack({pages:[p]}).pages[0];shown.add(slot);send({page:{slot,label:p.label,img:o.img}})};
  const load=async(k,o,kind=k,label=o.own&&k!='returns'?LABEL[k]:named(k,o))=>{if(stop)return;const n=1+SLOTS.indexOf(k);send({step:'Opening '+label.toLowerCase(),slot:n,label});const p=await shot(o.url,String(n),left());const to=new URL(p.url);if(tidyPath(to.pathname)===''||NOT.test(to.pathname)||p.blocks.length<6)throw Error('moved');got[k]={kind,label,link:o.text||'',img:`/captures/${id}/${n}.jpg`,...p};if(ok||early)tell(n,got[k])};
  // when a page will not open, the next best one takes its place
  const fill=async(k,rank,used,why)=>{for(let i=0;i<2&&!stop&&spent()<80000;i++){const s=standIn(k,rank,used);if(!s)break;try{await load(k,s,s.kind,s.label);swaps.push({want:k,got:s.label,why});return}catch{}}swaps.push({want:k,got:null,why})};
  let ok=false;const jobs={},begin=(k,o)=>jobs[k]??=load(k,o).catch(e=>{if(stop||/moved|blocked/.test(e.message)||spent()>60000)throw e;return load(k,o)}).then(()=>true,()=>false);// a slow page gets a second try before another takes its place
  // a clear shop: open the other pages at the same time as the homepage
  let soon=null;if(early)soon=five(raw.links,raw.url,raw.title,mine).then(f=>{plan=f;for(const k of SLOTS)if(f.slot[k])begin(k,f.slot[k])});soon?.catch(()=>{});
  let h;try{h=await front}catch(e){throw Error(e.message==='blocked'?'This site blocked our customers at the door. Try another one.':'The homepage did not open. Check the address and try again.')}
  const real=new URL(h.url),host=real.hostname.replace(/^www\./,''),{d2c}=await packs(),is=d2c({host,shop:isShop(h),pages:[{...h,kind:'home'}]});
  if(!is.ok&&!sure){console.log(host,'not a D2C store:',is.why,(spent()/1000).toFixed(1)+'s');return send({not:{host,why:is.why,looks:is.looks}})}
  ok=true;const first={kind:'home',label:'Home',img:`/captures/${id}/0.jpg`,...h};tell(0,first);if(!early)for(const k in got)tell(1+SLOTS.indexOf(k),got[k]);
  await soon?.catch(()=>{});
  // menus built by scripts only show up in the browser, so look again for whatever is missing
  if(!plan||SLOTS.some(k=>!plan.slot[k])){send({step:'Looking for the other pages'});const was=plan;plan=await five(h.links,real,h.title,{...mine,...was?.slot});if(was)plan.found=[...new Set([...was.found,...plan.found])]}
  for(const k of SLOTS)if(plan.slot[k])begin(k,plan.slot[k]);
  // still no product? The list we just opened shows some
  // a guess by price is only kept when the page really sells one product
  if(!plan.slot.product||!await jobs.product){const from=[...(jobs.collection&&await jobs.collection?got.collection.links:[]),...h.links],sells=p=>/(?:₹|\$|€|£|\brs\.?)\s?\d/i.test(p.raw||'')&&/add to (?:cart|bag|basket)|buy (?:it )?now|quantity|\bqty\b|out of stock|sold out/i.test(p.raw||'');
   for(const o of choose(from,real).rank.product.filter(o=>!plan.used.has(o.url)).slice(0,3)){if(stop||spent()>70000)break;plan.used.add(o.url);if(await load('product',o).then(()=>sells(got.product),()=>false)){plan.slot.product=o;jobs.product=Promise.resolve(true);break}delete got.product}}
  await Promise.all(SLOTS.map(async k=>{if(!plan.slot[k])return fill(k,plan.rank,plan.used,'missing');if(!await jobs[k]){failed.push(k);await fill(k,plan.rank,plan.used,'closed')}}));
  if(got.product)await stockOf(got.product);
  const pages=[first];first.slot=0;SLOTS.forEach((k,i)=>{const p=got[k];if(p&&!pages.some(q=>q.url===p.url))pages.push({...p,slot:i+1})});pages.forEach(p=>delete p.links);
  const out={host,shop:true,chosen:Object.keys(mine).length>0,pages,found:plan.found,failed,swaps};fs.writeFileSync(file,JSON.stringify(out));console.log(out.host,pages.length+' pages',(spent()/1000).toFixed(1)+'s');
  send({done:{...out,pages:pages.map(p=>shown.has(p.slot)?{...p,img:''}:pack({pages:[p]}).pages[0])}});
 }finally{stop=true;await shut(browser,prof);if(!SELF)leave()}}
// Reads only the homepage, so people can see and change our page choice first.
async function scout(input,send){const home=await checkUrl(input),raw=await peek(home);let prof,browser,h=raw&&raw.links.length>12?raw:null;
 if(!h){if(!SELF)await enter(send);try{prof=fs.mkdtempSync(path.join(TMP,'visit-'));browser=SELF?null:await openBrowser(prof);const g=await capture(browser,home.href,null,'0').catch(()=>{throw Error('We could not read that homepage. You can still paste the pages yourself.')});h={url:new URL(g.url),title:g.title,links:g.links}}finally{await shut(browser,prof);if(!SELF)leave()}}
 const f=await five(h.links,h.url,h.title);send({scout:{home:h.url.href,picks:SLOTS.map(k=>f.slot[k]?{kind:k,url:f.slot[k].url}:null)}})}

process.on('unhandledRejection',e=>console.error('late error:',e&&e.message));
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.jpg':'image/jpeg','.json':'application/json','.css':'text/css'};
const handle=async(q,r)=>{const u=new URL(q.url,'http://x');
 if(CLOUD&&u.pathname.startsWith('/api/page/')){let o;try{o=await onePage((u.searchParams.get('url')||'').slice(0,600))}catch(e){console.error('page:',e.message);o={error:/^(blocked|busy)$/.test(e.message)?e.message:'failed'}}
  r.writeHead(200,{'content-type':'application/json','cache-control':'no-store',...(o.error?{}:{'vercel-cdn-cache-control':'max-age=3600'})});return r.end(JSON.stringify(o))}
 if(u.pathname==='/api/visit'||u.pathname==='/api/scout'){if(q.headers['sec-fetch-site']==='cross-site'){r.writeHead(403);return r.end()}
  r.writeHead(200,{'content-type':'application/x-ndjson','cache-control':'no-store'});const send=o=>{if(!r.destroyed)r.write(JSON.stringify(o)+'\n')};r.on('close',()=>{if(!r.writableEnded)send.off?.()});
  const url=(u.searchParams.get('url')||'').trim().slice(0,400),list=u.searchParams.getAll('page').slice(0,8).map(x=>{const i=x.indexOf('|');return[x.slice(0,i),x.slice(i+1).trim().slice(0,400)]}).filter(x=>x[1]);
  /* only a scan that finished is counted */
  let logged=null;const sendVisit=o=>{if(o.done&&!logged)logged=record(url);send(o)};
  try{if(u.pathname==='/api/scout')await scout(url,send);else await visit(url,list,u.searchParams.get('sure')==='1',sendVisit)}catch(e){console.error(e.message);send({error:e.message})}
  if(logged)await Promise.race([logged,new Promise(ok=>setTimeout(ok,2500).unref())]);return r.end()}
 if(u.pathname==='/api/count'){const n=await count();r.writeHead(200,{'content-type':'application/json','cache-control':'no-store',...(n===null?{}:{'vercel-cdn-cache-control':'max-age=15'})});return r.end(JSON.stringify(n===null?{}:{scans:n}))}
 const root=u.pathname.startsWith('/captures/')?__dirname:PUB,f=path.normalize(path.join(root,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname)));
 if(!f.startsWith(root+path.sep)||(root===__dirname&&!f.startsWith(CAP+path.sep))){r.writeHead(403);return r.end()}
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end('Not found')}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});r.end(b)})
};
module.exports=handle;
if(require.main===module)http.createServer(handle).listen(PORT,'127.0.0.1',()=>console.log('100 Customers 3D: http://localhost:'+PORT));
