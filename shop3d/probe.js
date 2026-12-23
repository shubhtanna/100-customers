/* The click bot. It looks at every button and link on a page the way a shopper does, works out what each one should do from
   its words, tries it, and says which ones do nothing, go nowhere or cannot be clicked.
   Works on any shop: it reads labels and behaviour, never a brand name.

   Safety, always: it never submits a form, never types, never signs in and never pays. Buttons that would add to a cart or
   go to checkout are only clicked when the caller asks (cart:true), and then every request that is not a plain read and every
   move to another page is stopped before it leaves the browser, so nothing is ever added or bought. */

const SOCIAL=/(?:^|\.)(instagram|facebook|twitter|x|linkedin|youtube|youtu|pinterest|threads|snapchat|tiktok|telegram|t|wa|whatsapp)\.(?:com|be|me|net)$/i;
/* buttons the bot never presses, whatever the page says: accounts, mailing lists, payments, anything that sends or saves */
const NEVER=/log ?in|sign ?in|sign ?up|register|create account|subscribe|newsletter|submit|send|apply (?:coupon|code)|place (?:your )?order|pay(?:ment)? now|pay securely|continue to pay|verify|otp|save|delete|remove|clear|unsubscribe/i;
/* a ping to an analytics service is sent by dead and working buttons alike: it shows nothing about the button */
const PING=/collect|analytics|track|telemetry|beacon|pixel|monorail|clarity|gtm|gtag|facebook|doubleclick|\/events?\b|\/logs?\b/i;
const BLOCKED=/\/cart\/(?:add|change|update|clear)|add[-_]?to[-_]?cart|\/checkouts?(?:[/?#]|$)/i;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),dbg=m=>{if(process.env.PROBE_DEBUG)console.log('   signal:',String(m).slice(0,300))};
const OPENED='[role=dialog]:not([hidden]),[aria-modal=true],[class*=drawer i][class*=open i],[class*=cart i][class*=open i],[class*=modal i][class*=open i],[class*=toast i],[class*=notification i],[class*=snackbar i],[class*=error i],.mini-cart';

/* Called by the page's own request handler, first. Returns true when it stopped the request. */
function guard(page,q){const s=page.__probe;if(!s||!s.block)return false;let u;try{u=new URL(q.url())}catch{return false}
 const nav=q.isNavigationRequest&&q.isNavigationRequest()&&q.frame()===page.mainFrame();
 if(q.method()!=='GET'||BLOCKED.test(u.pathname+u.search)||nav&&u.href.split('#')[0]!==s.home){s.blocked.push({url:u.pathname+u.search,full:u.href,method:q.method(),nav:!!nav});q.abort().catch(()=>{});return true}
 return false}

/* Call this when the page is created, before it loads. A page whose own scripts did not load cannot be judged: a button can look dead
   only because the code behind it never arrived. Requests we stopped on purpose (page.__stopped) do not count. */
function watch(page){page.__fails=[];page.on('requestfailed',r=>{try{if(r.resourceType()!=='script')return;if(page.__stopped&&page.__stopped.has(r.url()))return;page.__fails.push(r.url().slice(0,120))}catch{}})}

/* ---- runs inside the page ---- */
function collect(){
 const txt=e=>(e.innerText||e.value||'').replace(/\s+/g,' ').trim(),lab=e=>{const words=(txt(e).match(/[\p{L}]/gu)||[]).length>=3?txt(e):'';/* a symbol or two letters ("☰", "IG") is no name: use what a screen reader says */return(words||e.getAttribute('aria-label')||e.getAttribute('title')||e.querySelector('img[alt]')?.alt||e.querySelector('svg title')?.textContent||txt(e)||'').replace(/\s+/g,' ').trim().slice(0,70)};
 const seen=new Set(),out=[];let n=0;
 const vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!='none'&&s.visibility!='hidden'&&+s.opacity>.05&&r.width>=8&&r.height>=8};
 for(const e of document.querySelectorAll('a[href],button,[role=button],[role=tab],[role=menuitem],summary,input[type=button],input[type=submit],[aria-expanded],[aria-haspopup]')){
  if(seen.has(e)||!vis(e)||e.closest('[hidden],[aria-hidden=true]')&&!e.closest('nav,header'))continue;seen.add(e);
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)&&!(e.tagName=='INPUT'&&e.type=='button'))continue;/* typing boxes, lists and form buttons are never touched */
  if(e.closest('form')&&e.tagName=='BUTTON'&&(e.type||'submit')=='submit'&&!/add to (?:cart|bag|basket)|buy (?:it )?now|check ?out|proceed to checkout/i.test(lab(e)))continue;
  const href=e.tagName=='A'?e.getAttribute('href')||'':'',label=lab(e),l=label.toLowerCase();let host='';try{if(href&&!/^(#|javascript:|mailto:|tel:)/i.test(href))host=new URL(href,location.href).hostname.replace(/^www\./,'')}catch{}
  let role='other';
  const social=SOCIAL_RE.test(host)||/\b(instagram|facebook|twitter|linkedin|youtube|pinterest|whatsapp|tiktok|telegram|snapchat|threads)\b/.test(l)&&(e.tagName=='A');
  if(/add to (?:cart|bag|basket)|buy (?:it )?now|order now/i.test(label)&&!href.startsWith('mailto:'))role='cart';
  else if(/check ?out|proceed to checkout|go to checkout/i.test(label)||/\/checkouts?(?:[/?#]|$)/i.test(href))role='checkout';
  else if(social)role='social';
  else if(e.getAttribute('role')=='tab')role='tab';
  else if(e.hasAttribute('aria-expanded')||e.tagName=='SUMMARY'||e.hasAttribute('aria-controls')||e.hasAttribute('aria-haspopup')||/^(?:menu|open menu|close menu|navigation|toggle (?:menu|navigation))$/.test(l)||/hamburger|nav-?toggle|menu-?toggle|dropdown-?toggle|accordion/i.test(e.className+' '+e.id))role=e.tagName=='A'&&href&&!/^(#|javascript:)/.test(href)?'link':'toggle';
  else if(href.startsWith('#')&&href.length>1)role='anchor';
  else if(e.tagName=='A'&&href)role=/^(#|javascript:)/i.test(href.trim())?'plink':'link';
  else if(!href&&(e.tagName=='BUTTON'||e.getAttribute('role')=='button'))role='button';
  if(!label&&role!=='social')continue;/* without words we cannot say which control it is, so we say nothing */
  e.setAttribute('data-pr',String(n));
  const r=e.getBoundingClientRect();
  out.push({n:n++,role,label,tag:e.tagName.toLowerCase(),href:href.slice(0,200),host,x:Math.round(r.left+scrollX),y:Math.round(r.top+scrollY),w:Math.round(r.width),h:Math.round(r.height),foot:!!e.closest('footer,[role=contentinfo]'),
   disabled:!!(e.disabled||e.getAttribute('aria-disabled')=='true'),selected:e.getAttribute('aria-selected')=='true'||e.getAttribute('aria-pressed')=='true'})}
 return out}

/* what a shopper would see change: open state, the part it controls, how much of the page shows, how tall it is */
function snap(n){const e=document.querySelector(`[data-pr="${n}"]`);if(!e)return null;
 const id=e.getAttribute('aria-controls'),panel=id&&document.getElementById(id.split(' ')[0])||(e.tagName=='SUMMARY'?e.parentElement:null)||(e.nextElementSibling&&e.nextElementSibling.matches('[class*=panel i],[class*=content i],[class*=menu i],[class*=dropdown i],[class*=drawer i],ul,div')?e.nextElementSibling:null);
 const hh=x=>{if(!x)return -1;const s=getComputedStyle(x),r=x.getBoundingClientRect();return s.display=='none'||s.visibility=='hidden'?0:Math.round(r.height)};
 let v=0;for(const x of document.body.querySelectorAll('*')){const r=x.getBoundingClientRect();if(r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight*3)v++}
 return{pills:e.hasAttribute('aria-pressed')||!!e.className&&typeof e.className==='string'&&[...document.querySelectorAll('[aria-controls]')].filter(x=>x.className===e.className).length>1,exp:e.getAttribute('aria-expanded'),sel:e.getAttribute('aria-selected'),open:e.closest('details')?e.closest('details').open:null,panel:hh(panel),cls:(panel||e).className+'|'+e.className,v,h:document.documentElement.scrollHeight,tl:document.body.innerText.length,u:location.href}}
const diff=(a,b)=>!a||!b?false:a.exp!==b.exp||a.sel!==b.sel||a.open!==b.open||a.panel!==b.panel||a.cls!==b.cls||Math.abs(a.v-b.v)>=3||Math.abs(a.h-b.h)>=8||Math.abs(a.tl-b.tl)>=3;

function place(n){const e=document.querySelector(`[data-pr="${n}"]`);if(!e)return null;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);
 const SL='[class*=slide i],[class*=carousel i],[class*=swiper i],[class*=slick i],[class*=splide i],[class*=flickity i],[class*=marquee i],[aria-roledescription=carousel],[aria-roledescription=slide]';
 return{x,y,covered:!!t&&t!==e&&!e.contains(t)&&!t.contains(e),by:t&&t!==e?(t.tagName+(t.id?'#'+t.id:'')).toLowerCase():'',inView:x>=0&&y>=0&&x<=innerWidth&&y<=innerHeight,
  media:!!t&&/^(IMG|VIDEO|CANVAS|PICTURE|SVG|IFRAME)$/i.test(t.tagName)||!!t&&t instanceof SVGElement,slide:!!(e.closest(SL)||t&&t.closest(SL))}}

function targetMissing(href){const id=decodeURIComponent(href.slice(1));return!document.getElementById(id)&&!document.getElementsByName(id).length}
function textHint(){return/sold out|out of stock|unavailable|select (?:a )?(?:size|option|variant)|choose (?:a )?(?:size|option)/i.test(document.body.innerText)}

/* ---- the bot ---- */
const LATE=/cart|bag|basket|search|menu|account|log ?in|sign ?in|filter|sort|currency|country|language|region|location|pincode|chat/i;
async function probe(page,opts={}){
 const cart=!!opts.cart,quick=!!opts.quick,found=[],R=['cart','checkout','social','toggle','tab','anchor','link','plink','button'],tried=Object.fromEntries(R.map(k=>[k,0])),worked=Object.fromEntries(R.map(k=>[k,0]));
 const errors=[];/* a failed fetch is our own doing (we stop orders and pings), not the shop's mistake */
 const onerr=e=>{const m=String(e&&e.message||e);if(!/failed to fetch|networkerror|load failed|aborted|err_failed/i.test(m))errors.push(m.slice(0,160))};page.on('pageerror',onerr);
 const say=(id,level,role,c,title,detail)=>found.push({id,level,role,label:c.label,title,detail,at:{x:c.x,y:c.y,w:c.w,h:c.h},tag:c.tag});
 const key=async()=>{await page.keyboard.press('Escape').catch(()=>{});await wait(200)};
 try{
  await page.evaluate(`window.SOCIAL_RE=${SOCIAL.toString()}`);
  const list=await page.evaluate(collect);
  const cap={cart:5,checkout:4,social:8,toggle:14,tab:8,anchor:8,link:20,plink:8,button:8};const use={};
  /* a tab that is already selected has nothing to show when clicked */
  const picked=list.filter(c=>(!opts.only||opts.only.includes(c.label))&&c.role!=='other'&&!((c.role==='tab'||c.role==='toggle')&&c.selected)&&(use[c.role]=(use[c.role]||0)+1)<=cap[c.role]);
  const home=page.url().split('#')[0];page.__probe={block:false,blocked:[],home};
  const hint=await page.evaluate(textHint),t0=Date.now(),budget=opts.budget||(quick?30000:16000),todo=[];
  const labels={};for(const c of picked)labels[c.label]=(labels[c.label]||0)+1;
  /* pass 1: everything that can be judged without clicking, before any click can change the page */
  for(const c of picked){tried[c.role]++;
   const q=await page.evaluate(place,c.n);if(!q){continue}
   if(c.role==='social'){
    if(!c.href||/^(#|javascript:)/i.test(c.href)){say('social-placeholder','mid','social',c,`The “${c.label||c.host||'social'}” icon goes nowhere`,'It has no real address behind it, so tapping it does nothing. Link it to your profile, or take it away.');continue}
    let u;try{u=new URL(c.href,page.url())}catch{say('social-bad','mid','social',c,`The “${c.label}” link is broken`,'Its address is not a valid web address.');continue}
    if(!/^(?:\/?|\/#.*)$/.test(u.pathname+u.hash)||u.search){worked.social++;continue}
    say('social-root','mid','social',c,`The “${c.label||u.hostname}” link goes to the front page of ${u.hostname.replace(/^www\./,'')}, not to your profile`,'A shopper who taps it lands on a site they have to search again. Link your own profile page.');continue}
   if(c.role==='anchor'){
    if(await page.evaluate(targetMissing,c.href)){c.missing=true;todo.push(c);continue}
    worked.anchor++;continue}
   if((c.role==='checkout'||c.role==='link')&&c.href&&!/^(#|javascript:)/i.test(c.href.trim())){
    if(/^(mailto:|tel:)/i.test(c.href)){worked.link++;continue}
    if(/log ?in|sign ?in|sign ?up|account|register/i.test(c.label)){worked[c.role==='checkout'?'checkout':'link']++;continue}/* account pages differ by country and sign-in */
    const st=await page.evaluate(async u=>{try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),5000),r=await fetch(u,{credentials:'omit',redirect:'follow',signal:ctl.signal});clearTimeout(t);return{s:r.status,url:r.url}}catch(e){return{s:0}}},new URL(c.href,page.url()).href);
    if(st.s===404||st.s===410||st.s>=500&&c.role==='checkout'){say(c.role==='checkout'?'checkout-404':'link-404',c.role==='checkout'?'high':'mid',c.role,c,`“${c.label}” leads to a page that does not exist`,`The link opens an error page (${st.s}) instead of the page a shopper expects.`);continue}
    worked[c.role==='checkout'?'checkout':'link']++;continue}
   /* a control with something on top of it: ignore stacked slides, pictures and the other half of the same component */
   if(q.covered&&q.inView&&['cart','checkout','toggle','tab','button','plink'].includes(c.role)&&!q.media&&!q.slide){c.coveredBy=q.by||'another element'}
   if(c.role==='toggle'&&/\b(?:slide|carousel|next|prev(?:ious)?)\b/i.test(c.label))continue;/* slider arrows move pictures sideways, which we cannot judge */
   if(c.role==='toggle'&&c.foot)continue;/* footer headings fold only on small screens */
   if(c.disabled){if(c.role==='cart'&&!hint)say('disabled','mid','cart',c,`“${c.label}” is greyed out and nothing says why`,'A shopper cannot tell whether the item is sold out or they missed a step. Say why, next to the button.');else worked[c.role]++;continue}
   if(q.covered&&q.inView&&!c.coveredBy)continue;/* covered by a picture or a stacked slide: not judged */
   if(NEVER.test(c.label)&&c.role!=='cart'){continue}
   if(c.role==='cart'||c.role==='checkout'){if(cart)todo.push(c);continue}
   todo.push(c)}
  /* pass 2: the clicks. Controls that open a layer over the page (cart, search, menu) go last, and are closed again */
  let dirty=false,reloads=0;const rank=c=>c.role==='cart'||c.role==='checkout'?0:c.role==='anchor'||c.role==='plink'?1:LATE.test(c.label)?3:2;todo.sort((a,b)=>rank(a)-rank(b));
  for(const c of todo){if(Date.now()-t0>budget)break;
   try{
   let q=await page.evaluate(place,c.n);if(!q)continue;
   /* something opened by an earlier click may be in the way, or the last click changed the page: start again from a clean page */
   if(dirty||q.covered&&!c.coveredBy){if(reloads<8){reloads++;dirty=false;page.__probe.block=false;await page.goto(home,{waitUntil:'load',timeout:8000}).catch(()=>{});await wait(quick?250:900);await page.evaluate(`window.SOCIAL_RE=${SOCIAL.toString()}`);await page.evaluate(collect);q=await page.evaluate(place,c.n);if(!q)continue}
    if(q.covered&&!c.coveredBy)continue}
   if(!q.inView)continue;/* off the side of the screen, as in a slider: a shopper cannot press it there, so it is not judged */
   /* many menus open when the mouse rests on them: that counts as working */
   const hoverable=c.role==='toggle'||c.role==='plink'||c.role==='tab';
   let rest=null;if(hoverable){await page.mouse.move(1,1);await wait(120);rest=await page.evaluate(snap,c.n)}
   /* hover first, so a colour change from the mouse alone is not mistaken for the click working */
   await page.evaluate(()=>{const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur()});await page.mouse.move(q.x,q.y);await wait(160);
   const sy0=await page.evaluate(()=>scrollY);
   if(hoverable){await wait(quick?100:700);const h=await page.evaluate(snap,c.n);if(diff(rest,h)){worked[c.role]++;continue}
    if(c.tag==='summary'&&h&&h.open===true){worked[c.role]++;continue}/* already open on this screen size */}
   const s=page.__probe,before=await page.evaluate(snap,c.n);if(!before)continue;const e0=errors.length,sawBefore=await page.evaluate(o=>document.querySelectorAll(o).length,OPENED);
   const pic0=await shot(page);await wait(180);const pic1=await shot(page),still=pic0&&pic1&&Buffer.compare(pic0,pic1)===0;/* if the page moves by itself, the picture proves nothing */
   s.block=true;s.blocked=[];await page.mouse.click(q.x,q.y);
   /* stopped requests that show the button did something: leaving the page, or (for shopping buttons) an order being sent */
   const shopping=c.role==='cart'||c.role==='checkout',acted=()=>s.blocked.some(x=>x.nav||shopping&&(BLOCKED.test(x.url)||x.method!=='GET'&&!PING.test(x.full)));
   const moved=await settle(page,c.n,before,acted,c.role==='cart'||c.role==='checkout'?(quick?900:2500):(quick?900:3000),sawBefore,still&&c.tag!=='a'?pic1:null,sy0);/* a link that was clicked turns the visited colour: not a sign that it worked */
   const after=await page.evaluate(snap,c.n);s.block=false;
   if(moved)dirty=true;
   if(c.role==='anchor'){const jumped=Math.abs(await page.evaluate(()=>scrollY)-sy0)>40,opened=before&&after&&(after.sel!==before.sel||after.exp!==before.exp||after.tl-before.tl>=15);if(jumped||opened){worked.anchor++;await key()}else say('anchor-missing','mid','anchor',c,`“${c.label}” jumps to a place that is not on the page`,'The link points at a section that does not exist, and when we clicked it nothing moved or opened.');continue}
   if(c.role==='cart'||c.role==='checkout'){
    if(c.coveredBy&&!moved)say('covered','high',c.role,c,`“${c.label}” cannot be clicked`,`Something else (${c.coveredBy}) sits on top of it, and when we clicked, nothing happened.`);
    else if(errors.length>e0&&!moved)say('click-error','high',c.role,c,`“${c.label}” breaks when it is clicked`,`Clicking it makes the page throw an error (${errors[errors.length-1]}) and nothing else happens.`);
    else if(!moved)say(c.role+'-dead','high',c.role,c,`“${c.label}” does nothing when clicked`,'We clicked it as a shopper would: no cart opened, no page loaded, nothing changed on screen. (Nothing was added or bought: we stop the order before it leaves the browser.)');
    else worked[c.role]++;
    await key();if(page.url().split('#')[0]!==home)await page.goto(home).catch(()=>{});continue}
   if(c.coveredBy&&!moved){say('covered',c.role==='cart'||c.role==='checkout'?'high':'mid',c.role==='plink'?'link':c.role,c,`“${c.label}” cannot be clicked`,`Something else (${c.coveredBy}) sits on top of it, and when we clicked, nothing happened.`);await key();continue}
   if(errors.length>e0&&!moved){say('click-error','mid',c.role==='plink'?'link':c.role,c,`“${c.label}” breaks when it is clicked`,`Clicking it makes the page throw an error (${errors[errors.length-1]}) and nothing else happens.`);continue}
   if(!moved){if(c.role==='button')continue;/* a plain button can do something we cannot see; only openers, tabs and empty links are judged */
    if(c.role==='plink'){say('link-dead','mid','link',c,`The “${c.label}” link goes nowhere`,'It has no real address, and when we clicked it nothing opened or changed, so tapping it does nothing.');continue}
    say(c.role+'-dead','mid',c.role,c,c.role==='tab'?`The “${c.label}” tab does not switch`:`“${c.label}” does not open anything`,c.role==='tab'?'We clicked the tab and the page did not change, so the content behind it cannot be reached.':'We clicked it and nothing opened or changed on the page, so what it should show cannot be reached.');continue}
   worked[c.role]++;
   /* an opener must also close again: only judged when the opener is still within reach (a drawer or search layer on top is closed with Escape) */
   if(c.role==='toggle'&&!before.pills&&(before.exp!==null||before.open!==null)){
    const q2=await page.evaluate(place,c.n);
    if(q2&&!q2.covered){await page.mouse.click(q2.x,q2.y);await wait(quick?350:500);let back=await page.evaluate(snap,c.n);
     const stillOpen=b=>b&&b.exp===after.exp&&b.open===after.open&&b.panel===after.panel&&(before.exp!==b.exp||before.open!==b.open);
     if(stillOpen(back)){await key();back=await page.evaluate(snap,c.n)}
     if(stillOpen(back))say('toggle-stuck','mid','toggle',c,`“${c.label}” opens but does not close again`,'We opened it and clicked it a second time; it stayed open. A shopper cannot get it out of the way.')}
    else await key()}
   else if(c.role==='plink'||c.role==='toggle')await key()
   }catch(e){break}/* a click moved the page somewhere else: keep what we already know */}
 }finally{page.off('pageerror',onerr);if(page.__probe)page.__probe.block=false}
 /* one look is never enough to call a button broken. The first look is on the scanner's page, where we block trackers to load
    faster, and a shop's button can depend on one. So anything suspicious is tried again on a fresh page, loaded as a real visitor gets it. */
 const DOUBT=/-dead$|^covered$|^click-error$|^toggle-stuck$|^anchor-missing$/,doubt=opts.fresh?found.filter(f=>DOUBT.test(f.id)):[];let second=[];
 if(doubt.length){let again=null;try{const p2=await opts.fresh();if(p2)again=await probe(p2,{cart,quick,only:doubt.map(f=>f.label),budget:opts.budget})}catch(e){}
  for(const f of doubt){const same=x=>x.id===f.id&&x.label===f.label;if(again&&again.problems.some(same))continue;found.splice(found.indexOf(f),1);if(!again||again.unsure.some(same))second.push(f)}}
 /* some of the page's scripts did not load: say what we saw, but never call a button dead */
 const partial=!opts.fresh&&!!(page.__fails&&page.__fails.length),/* with a second look, that page's own scripts decide */SOFT=/-dead$|^covered$|^click-error$|^toggle-stuck$/;
 const unsure=partial?found.filter(f=>SOFT.test(f.id)):[];if(partial)for(const f of unsure)found.splice(found.indexOf(f),1);
 const order={high:0,mid:1};found.sort((a,b)=>order[a.level]-order[b.level]);
 const t=Object.values(tried).reduce((a,b)=>a+b,0),w=Object.values(worked).reduce((a,b)=>a+b,0);
 return{problems:found,unsure:[...unsure,...second],partial:partial||second.length>0,failedScripts:page.__fails?page.__fails.length:0,tried,worked,total:t,ok:w}}

/* wait for a change, up to a few seconds: a pop-up that opens after a moment is not a dead button */
async function shot(page){try{return await page.screenshot({type:'jpeg',quality:35})}catch{return null}}
async function settle(page,n,before,stopped,ms,sawBefore,pic,sy0){const end=Date.now()+ms;for(;;){await wait(120);
 if(stopped()){dbg('blocked request');return true}const a=await page.evaluate(snap,n);if(diff(before,a)){dbg('dom '+JSON.stringify([before,a]));return true}
 if(pic){await page.evaluate(y=>{if(scrollY!==y)scrollTo(0,y)},sy0);/* a link to "#" jumps to the top: that is not the control working */const now=await shot(page);if(now&&Buffer.compare(pic,now)!==0){dbg('picture');return true}}
 if(await page.evaluate((o,k)=>document.querySelectorAll(o).length>k,OPENED,sawBefore)){dbg('opened layer');return true}
 if(Date.now()>end)return false}}

module.exports={probe,guard,watch};
