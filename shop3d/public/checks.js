/* Problems that can be read straight off a store's own pages, separate from the 100 shoppers. Works for any shop.
   Every problem carries the exact words that show it, and the page they are on. If there are no words to show, we say nothing. */
const blocks=p=>p.blocks||(p.sections||[]).flatMap((s,i)=>s.text.split(' | ').map(t=>({t,s:i,y:s.y,z:'main'})));
const clip=(t,n=140)=>(t=t.replace(/\s+/g,' ').trim()).length>n?t.slice(0,n-1).trim()+'…':t;
const rupees=t=>[...t.matchAll(/(?:₹|\brs\.?|\binr)\s?(\d[\d,]*)/gi)].map(m=>+m[1].replace(/,/g,''));
import {PACKS,detect} from './packs/index.js';
const LABEL={home:'home page',collection:'product list',product:'product page',about:'about page',returns:'returns page'};
// a policy page is named by what it is about, so a quote says "shipping policy", not just "returns page"
const pname=p=>{const u=String(p?.url||'').toLowerCase();return p?.kind==='returns'?(/shipping|delivery/.test(u)?'shipping policy':/privacy/.test(u)?'privacy policy':/terms/.test(u)?'terms page':/refund/.test(u)?'refund policy':'returns page'):LABEL[p?.kind]||p?.label||'page'};

export function pageChecks(site){
 const pages=site.pages||[],out=[],good=[];
 if(!pages.length)return{problems:[],good:[]};
 const all=(kind,re,filter)=>{const L=[];pages.forEach((p,pg)=>{if(kind&&p.kind!==kind)return;for(const b of blocks(p))if(re.test(b.t)&&(!filter||filter(b,p)))L.push({...b,pg,page:pname(p)})});return L};
 const q=b=>({full:b.t,t:clip(b.t),page:b.page,pg:b.pg,si:b.s??0,shut:!!b.shut});
 const add=(id,level,title,detail,quotes)=>out.push({id,level,title,detail,quotes});
 const prod=pages.findIndex(p=>p.kind==='product'),P=pages[prod];

 /* 1. stock, on every product page given. Shops grey out a size that is gone and stay on one that is left, so "in stock"
    is true while any size remains. It is only a contradiction when nothing can be bought and the page still says it ships. */
 const products=pages.map((p,pg)=>({p,pg})).filter(x=>x.p.kind==='product'),CLAIM=/\bin stock\b|\bships? (?:in|within)\b|\bready to ship\b|\bdispatch(?:ed|es)? (?:in|within)\b/i;
 products.forEach(({p,pg},i)=>{const st=p.stock;if(!(st?.total>1)||!st.out.length)return;const n=st.out.length,name=products.length>1?` (${clip(String(p.title||'').split(/[|–-]/)[0],40)})`:'';
  const c=blocks(p).find(b=>CLAIM.test(b.t)&&b.z!=='foot'&&!/out of stock|not in stock/i.test(b.t));
  if(n===st.total&&c)add('stock','high','Every size is sold out, but the page says it ships'+name,'No size could be bought on the day we read it, yet the page still promises stock. Change the line while it is sold out.',[q({...c,pg,page:'product page'})]);
  else if(n/st.total>=.5)add('stock','mid',(n===st.total?'Every size is sold out':`${n} of ${st.total} sizes are sold out`)+name,`On the day we read it, only ${st.in.join(', ')||'none'} could be bought. A restock date or back-in-stock alert keeps these shoppers.`,[])});

 /* 2. payment: the page promises safe payment but never says, in words, how you can pay */
 if(P){const WAY=/\bUPI\b|google ?pay|g ?pay\b|phone ?pe|paytm|cash on delivery|\bCOD\b|credit|debit|net ?banking|\bEMI\b|visa|mastercard|rupay|wallet|prepaid/i;
  const hid=all('product',/\b(?:secure|safe|100% secure) (?:payments?|checkout)\b/i,b=>b.z!=='foot'&&b.t.length<140&&!/\bwith\W*$/i.test(b.t))[0];
  if(hid&&!all('product',WAY,b=>b.z!=='nav').length)add('payment','mid','“Secure payments”, but no way to pay is named',
   `We read no UPI, card or cash on delivery in words anywhere on the product page${hid.shut?', and this line sits inside a closed section':''}. Name them beside the buy button. (Payment logos drawn as pictures are not read.)`,[q(hid)])}

 /* 3. offers: many at once, and a threshold the product only just misses. Only banners near the top: product names further down are not offers */
 const OFFER=/\bbuy \d+,? (?:and )?get \d+(?:% off| free)?|\bbuy (?:any )?\d+ (?:at|for) ₹?\d+|\bflat \d+% off\b|\d+% off\b[^|]{0,30}\b(?:above|over|on orders?)\b[^|]{0,14}\d[\d,]*|\b(?:above|over)\s*(?:₹|rs\.?)\s?\d[\d,]*[^|]{0,16}\d+% off/i;
 const offers=[],seen=new Set();for(const b of all(null,OFFER,(b,p)=>b.t.length<110&&(b.y||0)<900&&(p.kind==='home'||p.kind==='product'))){const k=b.t.match(OFFER)[0].toLowerCase().replace(/\W+/g,'');if(!seen.has(k)){seen.add(k);offers.push(b)}}
 if(offers.length>=3&&!all(null,/can(?:not|'t) be (?:combined|clubbed)|not (?:be )?(?:combined|clubbed|valid with)/i).length)
  add('offers','mid',`${offers.length} offers at once, with no word on whether they combine`,'A shopper cannot tell what they will actually pay. Show one main offer, or say which ones stack.',offers.slice(0,4).map(q));
 if(P){/* the price beside the buy button, never an amount from an offer line */
  const buy=all('product',/^\W*(?:add to (?:cart|bag|basket)|buy (?:it )?now)\W*$/i)[0];
  const price=P?.stock?.price||(buy&&blocks(P).filter(b=>Math.abs((b.y||0)-buy.y)<450&&b.t.length<60&&!/off|above|over|save|emi|ship|code|cashback|reward/i.test(b.t)).map(b=>rupees(b.t)[0]).find(Boolean))||0;
  const miss=price&&offers.find(b=>{const m=b.t.match(/\b(?:above|over|more than)\s*(?:₹|rs\.?|inr)\s?(\d[\d,]*)/i);return m&&!/and above|or more/i.test(b.t)&&+m[1].replace(/,/g,'')===price});
  if(miss)add('threshold','high',`The offer starts “above ₹${price}”, and this product costs exactly ₹${price}`,'Going by the words, buying this one item does not qualify. Say “₹'+price+' and above” if that is what you mean.',[q(miss)])}

 /* 4. returns: an easy or free promise, with fees further down */
 const promise=all('product',/\b(?:easy|free|hassle[- ]free|no[- ]questions?)\b[^|.]{0,30}\b(?:returns?|exchanges?)\b|\b(?:returns?|exchanges?)\b[^|.]{0,20}\b(?:easy|free|hassle[- ]free)\b/i,b=>b.z!=='foot'&&b.t.length<120)[0];
 if(promise){const fee=all('returns',/(?:return|exchange|reverse pick ?up|pick ?up|logistics)\s*(?:shipping |handling |processing )?(?:fee|charges?)\b|\b(?:fee|charge) of (?:₹|rs\.?)\s?\d+[^.|]{0,50}\b(?:return|exchange|pick ?up)|\bexchange:\s*(?:₹|rs\.?)\s?\d/i,
    b=>b.z!=='foot'&&b.z!=='nav'&&rupees(b.t).some(v=>v>0&&v<=1000)&&!/\b(?:cod|cash on delivery|delivery (?:fee|charge))\b|free of (?:cost|charge)|no (?:fee|charge)|without any (?:fee|charge)/i.test(b.t));
  if(fee.length&&!/₹|fee|charge/i.test(promise.t))add('fees',/\bfree\b/i.test(promise.t)?'high':'mid','The product page promises easy returns, but the policy has fees','Say the fee next to the promise, so nobody finds out after ordering.',[promise,...fee.slice(0,2)].map(q))}

 /* 5. two different refund times in one policy */
 const times=all('returns',/refund[^.|]{0,80}\b\d+\s*(?:–|-|to)\s*\d+\s*(?:business |working )?days/i,b=>b.z!=='foot');
 const span=b=>b.t.match(/(\d+)\s*(?:–|-|to)\s*(\d+)\s*(?:business |working )?days/i)?.slice(1).join('-');
 const other=times.find(b=>span(b)!==span(times[0]));
 if(other)add('refundtime','mid','The policy gives two different refund times','A shopper cannot tell when the money comes back. State one time, and say what it is counted from.',[times[0],other].map(q));

 /* ---------- what a shopper needs and cannot find in words. General rules: they read the page text, never a brand name ---------- */
 const cat=PACKS[site.pack]?site.pack:(()=>{try{return detect(site).id}catch{return'general'}})(),
  eats=/^(?:food|supplements|ayurveda)$/.test(cat),shelf=eats||/^(?:beauty|baby|pet)$/.test(cat),worn=/^(?:clothing|footwear|home|jewellery|handicraft|baby)$/.test(cat),
  where=`${pages.length==1?'the page':`the ${pages.length} pages`} we read`,text=p=>blocks(p).map(b=>b.t).join(' \n '),ALL=pages.map(text).join(' \n '),
  india=/₹|\brs\.?\s?\d|\binr\b/i.test(ALL)||/\.in$/.test(site.host||''),soon=/\bcoming soon\b|\blaunching soon\b|\bjoin (?:the |our )?wait ?-?list\b|\bpre-?launch\b|\bget early access\b/i.test(ALL),
  shopish=PACKS[cat]?.shop!==false||soon,pg0=pages.indexOf(P),
  name=x=>pname(pages[x.pg])||x.page;
 const buyAt=P&&(all('product',/^\W*(?:add to (?:cart|bag|basket)|buy (?:it )?now)\W*$/i)[0]?.y??900);
 // a sentence (not a whole paragraph) that holds both kinds of words, so "returns in 7 days" never counts as delivery
 const says=(b,re,not)=>b.t.split(/[.;!?•]\s+|\s+\|\s+/).some(x=>re.every(r=>r.test(x))&&!(not&&not.test(x)));

 /* 6. when it arrives: the days are only in a policy, inside a closed section, or nowhere */
 if(P){const SHIP=/\b(?:deliver(?:y|ed|s)?|ship(?:s|ping|ped)?|dispatch(?:ed|es)?|arriv(?:e|es|al)|transit|courier)\b/i,
   SPAN=/\b\d+\s*(?:–|-|to)\s*\d+\s*(?:business |working )?(?:days?|hours?|hrs)\b|\bwithin\s+\d+\s*(?:business |working )?(?:days?|hours?|hrs)\b|\b\d+\s*(?:business |working )?(?:days?|hours?|hrs)\b|\b(?:same|next)[- ]day\b/i,NOT=/\b(?:refund|return|exchange|cancel)\w*/i,
   time=b=>says(b,[SHIP,SPAN],NOT)&&b.t.length<500,mine=blocks(P).filter(time),pin=/\bpin ?code\b|\bcheck (?:delivery|availability)\b|\b(?:estimated|expected) delivery\b|\bdelivery date\b|\benter (?:your )?(?:pin|zip)/i.test(text(P));
  const free=all('product',/\bfree (?:shipping|delivery)\b/i,b=>b.t.length<120)[0];
  if(!pin&&!mine.some(b=>!b.shut&&b.z!=='nav')){const sh=mine[0],far=sh?null:all(null,/./,(b,p)=>p!==P&&time(b))[0];
   if(sh)add('deliverytime','mid','Delivery time is only inside a closed section of the product page','A shopper has to open it to learn when the order arrives. Put the days, or an arrival date, beside the price or buy button.',[q({...sh,pg:pg0,page:'product page'})]);
   else if(far)add('deliverytime','mid',`Delivery time is only on the ${name(far)}, not on the product page`,(free?'The product page says free delivery, but not when it arrives. ':'')+'People with a date in mind decide on the product page. Put the days, or an arrival date, beside the price or buy button.',[free,far].filter(Boolean).map(q));
   else{const link=pages.some(p=>(p.reach||[]).some(r=>r.type==='policy'&&/shipping|delivery/i.test(r.href+r.text))||blocks(p).some(b=>b.z==='foot'&&/^\W*shipping(?: policy| info\w*)?\W*$/i.test(b.t)));
    add('deliverytime','mid','We did not find a delivery time',`No number of days or hours for delivery in the words of ${where}.${link?' Your site links a shipping page we did not open; if the days are there, shoppers on the product page still do not see them.':''} Say when it arrives beside the buy button.`,free?[q(free)]:[])}}}

 /* 7. free delivery starts above what one product costs */
 const FREE=/free (?:shipping|delivery)\b[^|]{0,40}?\b(?:above|over|on (?:all )?orders? (?:above|over|of|worth)|orders? (?:above|over)|for orders? (?:above|over|of))\s*(?:rs\.?|₹|inr)\s?(\d[\d,]*)|\b(?:orders?|purchases?|shopping) (?:above|over|of|worth)\s*(?:rs\.?|₹|inr)\s?(\d[\d,]*)[^|]{0,40}\bfree (?:shipping|delivery)\b/i;
 if(P){const one=P.offer?.low||P.stock?.price||(()=>{const b=blocks(P).find(b=>Math.abs((b.y||0)-buyAt)<450&&b.t.length<60&&!/off|above|over|save|emi|ship|code|cashback|reward/i.test(b.t)&&rupees(b.t)[0]);return b?rupees(b.t)[0]:0})(),
   lim=all(null,FREE)[0],L=lim&&+(lim.t.match(FREE).slice(1).find(Boolean)||'0').replace(/,/g,'');
  if(one&&L&&one<L){const fee=all(null,/(?:delivery|shipping) (?:charges?|fees?)[^|.]{0,20}(?:rs\.?|₹)\s?\d|(?:rs\.?|₹)\s?\d+\s*(?:delivery|shipping) (?:charges?|fees?)/i,b=>b.t.length<200)[0];
   add('freeship','mid',`Free delivery starts at ₹${L.toLocaleString('en-IN')}; one of this product costs ₹${one.toLocaleString('en-IN')}`,'A shopper buying just this one pays for delivery, and often finds out only at checkout. Show the delivery cost beside the price, or bring the limit within one product.',[lim,fee].filter(Boolean).map(q))}}

 /* 7b. what delivery costs is written only in a policy, and the product page says nothing about delivery cost */
 if(P&&!out.some(o=>o.id==='freeship')){const FEE=/(?:delivery|shipping) (?:charges?|fees?)[^|.]{0,25}(?:rs\.?|₹|inr)\s?\d|(?:rs\.?|₹|inr)\s?\d+\s*(?:as )?(?:delivery|shipping) (?:charges?|fees?)|\b(?:delivery|shipping) (?:charge|fee) of (?:rs\.?|₹|inr)\s?\d/i,
   el=all(null,FEE,(b,p)=>p!==P&&b.z!=='nav'&&b.t.length<300&&b.t.split(/[.;!?•]\s+/).some(x=>FEE.test(x)&&!/\b(?:return|refund|exchange|reverse|cod|cash on delivery)\w*/i.test(x)))[0];
  if(el&&!all('product',/\b(?:delivery|shipping) (?:charges?|fees?|cost)\b|\bfree (?:doorstep )?(?:delivery|shipping)\b|\b(?:delivery|shipping):?\s*(?:₹|rs)/i).length)
   add('deliverycost','mid',`What delivery costs is only on the ${name(el)}`,'The product page says nothing about delivery cost, so shoppers meet it at checkout. Extra costs at checkout are the most common reason people drop an order. Show it beside the price.',[q(el)])}

 /* 8. the option a shopper lands on costs much more than the cheapest one (Shopify opens the first option that can be bought) */
 if(P?.offer&&P.offer.price>=P.offer.low*1.5){const has=v=>b=>rupees(b.t).includes(v),hi=blocks(P).find(has(P.offer.price)),lo=blocks(P).find(has(P.offer.low));
  if(hi)add('picked','mid',`The page opens on a ₹${P.offer.price.toLocaleString('en-IN')} option; the cheapest is ₹${P.offer.low.toLocaleString('en-IN')}`,`The option picked when the page opens is “${P.offer.title}”, not the cheapest (“${P.offer.lowTitle}”). If the price people saw first is not what Add to cart adds, it feels like a trick. Open the page on the single item, or make the pick obvious.`,[lo,hi].filter(Boolean).map(b=>q({...b,pg:pg0,page:'product page'})))}

 /* 9. payment: no way to pay named at all (the “secure payments” case above is the stronger one) */
 const WAY=/\bUPI\b|google ?pay|g ?pay\b|phone ?pe|paytm|cash on delivery|\bCOD\b|credit card|debit card|\bcards?\b|net ?banking|\bEMI\b|visa|mastercard|rupay|\bwallets?\b|prepaid|paypal|apple pay/i;
 if(P&&!out.some(o=>o.id==='payment')&&rupees(text(P)).length&&!all('product',WAY,b=>b.z!=='nav').length){const el=all(null,WAY,(b,p)=>p!==P&&b.z!=='nav')[0];
  add('payname','mid','The product page names no way to pay',`We read no UPI, card, net banking or cash on delivery in words on the product page${el?`; it is only on the ${name(el)}`:''}. Name them near the buy button. (Payment logos drawn as pictures are not read, and checkout was not opened.)`,el?[q(el)]:[])}

 /* 10. food and supplements: expiry, licence, allergens, nutrition, in words on the product page */
 if(P&&shelf){const EXP=/\bexpir(?:y|es|ation)\b|\bbest before\b|\buse (?:by|before)\b|\bshelf[- ]?life\b|\bmonths? from (?:the )?(?:date of )?(?:mfg|manufactur\w*|packing|packaging)\b|\bmfg\.? date\b|\bmanufactur(?:ed|ing) (?:on|date)\b/i;
  if(!all('product',EXP).length){const el=all(null,EXP,(b,p)=>p!==P&&/^(?:returns|about|other)$/.test(p.kind))[0];add('expiry','mid','No expiry or shelf life in the product page text',`We did not find “best before”, “expiry” or “shelf life” in the words of the product page${el?`; it is only on the ${name(el)}`:''}. If it is printed on a pack photo, we cannot read pictures: write it in words too.`,el?[q(el)]:[])}}
 if(P&&eats&&india){const LIC=cat==='ayurveda'?/\blic(?:ence|ense)\b|\bayush\b|\bdrug lic/i:/\bfssai\b|\blic(?:ence|ense)\.?\s*(?:no|number|#)/i;
  if(!all('product',LIC).length){const el=all(null,LIC,(b,p)=>p!==P)[0],w=cat==='ayurveda'?'licence number':'FSSAI licence number';
   add('licence','mid',`No ${w} in the product page text`,`Shoppers buying something they will eat look for it. We did not find it in the words of the product page${el?`; it is only on the ${name(el)}`:''}. If it is on a pack photo, we cannot read pictures: write it in words too.`,el?[q(el)]:[])}}
 if(P&&/^(?:food|supplements)$/.test(cat)){
  const ALG=/\b(?:wheat|gluten|barley|rye|oats?|milk|dairy|whey|casein|lactose|soy(?:a|abean)?|peanuts?|groundnuts?|nuts|almonds?|cashews?|walnuts?|pistachios?|hazelnuts?|eggs?|sesame|fish|shellfish|prawns?|shrimps?|crabs?|sulphites?)\b/i,
   SAFE=/\ballergen|\bmay contain\b|\btraces? of\b|\bcontains\s*:|\b(?:gluten|nut|dairy|soy|egg|allergen|lactose)[- ]free\b|\bfree (?:from|of) (?:gluten|nuts?|dairy|soy|allergens|lactose)\b|\b(?:produced|made|processed|packed) in a (?:facility|unit|plant)\b/i,
   ING=/\bingredients?\b|\bmade (?:with|from)\b|\bcomposition\b|\bwhat'?s inside\b/i,PB=blocks(P),alg=b=>ALG.test(b.t.replace(/\bcoconut milk\b/gi,'')),
   ing=PB.find(b=>ING.test(b.t)&&alg(b))||PB.filter(b=>ING.test(b.t)&&b.t.length<40).map(h=>PB.find(b=>b!==h&&(b.y||0)>=(h.y||0)&&(b.y||0)-(h.y||0)<260&&alg(b))).find(Boolean),
   ingq=ing&&{...ing,pg:pg0,page:'product page'};
  if(ing&&!all('product',SAFE).length){const w=ing.t.replace(/\bcoconut milk\b/gi,'').match(ALG)[0].toLowerCase();
   add('allergen','mid',`The ingredients name ${w}, but there is no allergen line`,`We found no “Contains: …” or “May contain …” statement on the product page. A shopper with an allergy who has to read the full ingredients list often just leaves. Add one line near the ingredients.`,[q(ingq)])}
  const NUT=/\d[\d.]*\s*k?cal\b|\b(?:calories|energy)\b[^|]{0,20}\d|\bprotein\b\s*:?\s*\d[\d.]*\s*g\b|\d[\d.]*\s*g\s*(?:of )?protein\b|\bnutrition(?:al)? (?:facts|information|info|values?)\b|\bsupplement facts\b|\bper (?:serving|serve|100 ?g|sachet|scoop)\b/i;
  if(!all('product',NUT).length)add('nutrition','mid','No nutrition values in the product page text','We did not find calories, protein grams or a nutrition table in the words of the product page. If they are on a pack photo, we cannot read pictures: write them as text, per serving.',[])}

 /* 11. clothing, shoes, home: what it is made of is there, but only far down or inside a closed section */
 if(P&&worn){const MAT=/\b(?:made (?:of|from|with|in)|materials?|fabric|upper|outsole|cotton|linen|polyester|nylon|leather|suede|eva|rubber|bamboo|wool|silk|viscose|rayon|modal|spandex|elastane|lycra|memory foam|solid wood|wood|steel|brass|silver|ceramic|terracotta)\b/i,
   M=all('product',MAT,b=>b.z!=='nav'&&b.z!=='foot'&&b.t.length<600),SAYS=/\d+\s?%|made (?:of|from|with)|materials?\s*:|fabric\s*:|upper\s*:|composition/i,
   near=M.filter(b=>!b.shut&&(b.y||0)<=buyAt+1500),top=near.find(b=>b.t.split(/\s+/).length>4||SAYS.test(b.t));
  if(M.length&&!top){const far=M.filter(b=>!near.includes(b)),b=far.find(b=>SAYS.test(b.t))||far[0];
   if(b)add('material','mid',`What it is made of is only ${b.shut?'inside a closed section':'far down the page'}`,`Most shoppers decide near the price and never reach it.${near.length?` Near the price we read only “${clip(near[0].t,60)}”.`:''} Name the main materials in one line beside the price.`,[q(b)])}}
 /* 12. shoes: the size guide gives length, but no width or sole height */
 if(P&&cat==='footwear'){const len=all('product',/\b(?:foot|insole|heel to toe)?\s*length\b|\bsize (?:guide|chart)\b/i,b=>/\bcm\b|\bmm\b|\binch|\buk\b/i.test(b.t))[0];
  if(len&&!all('product',/\bwidth\b|\bwide\b|\bnarrow\b|\bsole (?:height|thickness)\b|\bheel height\b|\bplatform height\b|\bheight\b[^|]{0,12}\b(?:cm|mm)\b/i).length)
   add('dimensions','mid','The size guide gives length, but no width or sole height','People with wide feet, or who wear them all day, need more than the length. Add width and sole height to the guide.',[q(len)])}

 /* 13. one product, two review counts */
 if(P){const h1=blocks(P).find(b=>b.k==='h1')||blocks(P)[0],nm=h1&&h1.t.toLowerCase().replace(/\s+/g,' ').trim(),COUNT=/\b(\d[\d,]*)\s*reviews?\b/i,
   num=b=>+(b.t.match(COUNT)?.[1]||'').replace(/,/g,'')||0,own=h1&&blocks(P).find(b=>!b.shut&&Math.abs((b.y||0)-(h1.y||0))<450&&num(b));
  if(own&&nm&&nm.length>5)for(const [pg,p] of pages.entries()){if(p===P||!/^(?:collection|home)$/.test(p.kind))continue;
   const B=blocks(p),card=B.find(b=>b.t.toLowerCase().replace(/\s+/g,' ').trim()===nm),c=card&&B.find(b=>num(b)&&Math.abs((b.y||0)-(card.y||0))<260&&(b.x??0)>=(card.x??0)-30&&(b.x??0)<=(card.x??0)+(card.w||300));
   if(c&&num(c)!==num(own)){add('reviewcount','mid',`One product, two review counts: ${num(c)} on the ${LABEL[p.kind]}, ${num(own)} on the product page`,'Shoppers who notice wonder which one is real. Show the same count everywhere.',[q({...c,pg,page:LABEL[p.kind]}),q({...own,pg:pg0,page:'product page'})]);break}}}

 /* 13b. two review counts at the top of the product page */
 if(P&&!out.some(o=>o.id==='reviewcount')){const h1=blocks(P).find(b=>b.k==='h1'),C=/\b(\d[\d,]*)\s*reviews?\b/i,top=h1?blocks(P).filter(b=>!b.shut&&b.z==='main'&&C.test(b.t)&&Math.abs((b.y||0)-(h1.y||0))<700):[],
   n=b=>+b.t.match(C)[1].replace(/,/g,''),a=top[0],b=a&&top.find(x=>n(x)!==n(a));
  if(b)add('reviewcount','mid',`Two review counts at the top of the product page: ${n(a)} and ${n(b)}`,'Shoppers who notice wonder which one is real. Show one count, from one source.',[a,b].map(x=>q({...x,pg:pg0,page:'product page'})))}

 /* 13c. the price on the buy button is not the price at the top */
 if(P){const h1=blocks(P).find(b=>b.k==='h1'),top=h1&&blocks(P).find(b=>!b.shut&&(b.y||0)>=(h1.y||0)-200&&(b.y||0)-(h1.y||0)<500&&b.t.length<60&&rupees(b.t).length&&!/off|save|emi|upi|cashback|above|over|mrp/i.test(b.t)),
   btn=blocks(P).find(b=>b.k==='btn'&&/add to (?:cart|bag)|buy (?:it )?now/i.test(b.t)&&rupees(b.t).length);
  if(top&&btn){const a=rupees(top.t)[0],z=rupees(btn.t)[0];if(a&&z&&(z>=a*1.5||a>=z*1.5)&&!out.some(o=>o.id==='picked'))
   add('picked','mid',`The price at the top is ₹${a.toLocaleString('en-IN')}; the buy button says ₹${z.toLocaleString('en-IN')}`,'If what Add to cart adds is not the price people saw first, it feels like a trick. Open the page on the single item, or make the chosen option obvious.',[top,btn].map(x=>q({...x,pg:pg0,page:'product page'})))}}

 /* 14. reaching a person: in words, not only as icons */
 const EMAIL=/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/,PHONE=/(?:\+?91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b|\b1800[\s-]?\d{3}[\s-]?\d{3,4}\b/,
  REACH=/\bcontact(?: us)?\b|\bget in touch\b|\bwhats ?app\b|\bcall us\b|\bwrite to us\b|\be-?mail us\b|\bmail us\b|\breach (?:us|out)\b|\bhelp ?(?:desk|cent(?:er|re))\b|\bcustomer (?:care|support|service)\b|\bchat with us\b|\btalk to us\b/i;
 if(!all(null,{test:t=>EMAIL.test(t)||PHONE.test(t)||REACH.test(t)}).length){const R=pages.flatMap(p=>p.reach||[]),icons=R.filter(r=>/^(?:email|phone|whatsapp|instagram|social|contact)$/.test(r.type)),kinds=[...new Set(icons.map(r=>r.type==='social'?'social media':r.type))].sort((a,b)=>['email','phone','whatsapp','contact','instagram','social media'].indexOf(a)-['email','phone','whatsapp','contact','instagram','social media'].indexOf(b));
  if(icons.length)add('contact','mid',icons.some(r=>r.text)?`The only ways to reach you are ${kinds.join(' and ')} links`:`The only ways to reach you are ${icons.every(r=>r.foot)?'footer ':''}icons with no words`,`We found ${kinds.join(', ')} links, but no email, phone or “Contact us” written out on ${where}. Many shoppers miss icons and decide nobody is home. Write one way to reach you in words.`,[]);
  else add('contact','high','We did not find a way to reach you',`No email, phone, WhatsApp or “Contact us” in the words of ${where}. Shoppers who cannot reach a person do not risk their money. Add one, in words.`,[])}

 /* 15. a shop with no price, and no rules pages */
 const MONEY=/(?:₹|\brs\.?\s?|\binr\s?|\$|€|£)\s?\d/i,NOTSELL=/\bspen(?:d|ds|ding|t)\b|\bsav(?:e|es|ed|ing|ings)\b|\braised?\b|\bfunding\b|\bworth\b|\bturnover\b|\brevenue\b|\b(?:above|over|orders? of)\s*(?:₹|rs)/i;
 // an amount people spend today, or a delivery limit, is not the price of anything you sell
 if(shopish&&!pages.some(p=>blocks(p).some(b=>b.t.split(/[.;!?•]\s+/).some(x=>MONEY.test(x)&&!NOTSELL.test(x)))))add('noprice','high','We did not find a price',`There is no price in the words of ${where}.${soon?' Before launch, an indicative price or range (“from ₹…”) tells people whether to wait for you.':' People who cannot see a price assume it is expensive.'}`,[]);
 if(shopish&&!pages.some(p=>p.kind==='returns')&&!all(null,/\b(?:refunds?|returns?|exchanges?|privacy|terms(?: of (?:service|use))?|shipping) polic(?:y|ies)\b|\bterms (?:&|and) conditions\b|\bterms of (?:service|use)\b|\bprivacy\b|\brefunds?\b|\breturns?\b/i).length&&!pages.some(p=>(p.reach||[]).some(r=>r.type==='policy')))
  add('nopolicy','mid','We did not find refund, privacy or terms pages',`No link or words about refunds, returns, privacy or terms on ${where}. If the rules are hard to find, people expect the worst${soon?', even before launch':''}.`,[]);

 /* 16. the about page: thin, or silent on who started the brand */
 const ab=pages.findIndex(p=>p.kind==='about');
 if(ab>=0){const A=pages[ab],T=blocks(A).filter(b=>b.z==='main'&&/^(?:text|h1|head)$/.test(b.k||'text')&&!rupees(b.t).length&&!/subscribe|newsletter|sign ?up|cookie|e-?mail (?:address|list)|join our (?:list|newsletter|community)|add to (?:cart|bag)|sold out|view all|shop now/i.test(b.t)&&!/^\W*(?:about(?: us)?|our story|who we are)\W*$/i.test(b.t)&&!/[→›»]/.test(b.t)&&(b.k!=='head'||b.t.split(/\s+/).length>=4)),words=T.reduce((a,b)=>a+b.t.split(/\s+/).length,0),
   STORY=/\b(?:founders?|co-?founders?|founded (?:by|in)|started (?:by|in)|our story|my story|why we (?:started|built|made)|the (?:people|team) behind)\b/i,
   else_=all(null,STORY,(b,p)=>p!==A&&b.z!=='nav'&&b.z!=='foot'&&b.t.length>30).sort((a,b)=>Math.min(b.t.length,200)-Math.min(a.t.length,200))[0];
  if(T.length&&words<40)add('about','mid',`The about page is ${words} word${words==1?'':'s'} long`,`Shoppers open About to see who is behind the brand.${else_?` Your story is on the ${name(else_)} instead; move it here.`:' Tell your story there: who started it and why.'}`,[q({...T.sort((a,b)=>(/[a-z]/.test(b.t)-/[a-z]/.test(a.t))||b.t.length-a.t.length)[0],pg:ab,page:'about page'}),...(else_?[q(else_)]:[])]);
  else if(T.length&&!T.some(b=>/\b(?:founders?|co-?founders?|founded by|started by|ceo|managing director)\b/i.test(b.t)||/\b(?:I|I'm|I am|my)\b/.test(b.t)))
   add('founder','mid','The about page does not say who started the brand',`We did not find the words founder, co-founder, founded by or started by on it, or anyone speaking as “I”. If a person is named there in other words, ignore this. A name and a face are what make strangers trust a new brand.${else_?` The ${name(else_)} does mention it.`:''}`,else_?[q(else_)]:[])}

 /* what is already there, so nobody is told to add something they have */
 const rating=all('product',/\b[3-5]\.\d\b[^|]{0,14}\b\d[\d,]*\s*(?:reviews?|ratings?)\b|\b\d[\d,]*\s*(?:reviews?|ratings?)\b[^|]{0,14}\b[3-5]\.\d\b/i,b=>b.z!=='foot')[0];
 if(rating)good.push({title:'Rating and review count on the product page',quotes:[q(rating)]});
 const size=all('product',/\bsize (?:guide|chart)\b/i)[0];if(size)good.push({title:'A size guide beside the sizes',quotes:[q(size)]});
 return{problems:out.sort((a,b)=>(a.level==='high'?0:1)-(b.level==='high'?0:1)),good}}
