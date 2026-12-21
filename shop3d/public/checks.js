/* Problems that can be read straight off a store's own pages, separate from the 100 shoppers. Works for any shop.
   Every problem carries the exact words that show it, and the page they are on. If there are no words to show, we say nothing. */
const blocks=p=>p.blocks||(p.sections||[]).flatMap((s,i)=>s.text.split(' | ').map(t=>({t,s:i,y:s.y,z:'main'})));
const clip=(t,n=140)=>(t=t.replace(/\s+/g,' ').trim()).length>n?t.slice(0,n-1).trim()+'…':t;
const rupees=t=>[...t.matchAll(/(?:₹|\brs\.?|\binr)\s?(\d[\d,]*)/gi)].map(m=>+m[1].replace(/,/g,''));
const LABEL={home:'home page',collection:'product list',product:'product page',about:'about page',returns:'returns page'};

export function pageChecks(site){
 const pages=site.pages||[],out=[],good=[];
 const all=(kind,re,filter)=>{const L=[];pages.forEach((p,pg)=>{if(kind&&p.kind!==kind)return;for(const b of blocks(p))if(re.test(b.t)&&(!filter||filter(b,p)))L.push({...b,pg,page:LABEL[p.kind]||p.label})});return L};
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

 /* what is already there, so nobody is told to add something they have */
 const rating=all('product',/\b[3-5]\.\d\b[^|]{0,14}\b\d[\d,]*\s*(?:reviews?|ratings?)\b|\b\d[\d,]*\s*(?:reviews?|ratings?)\b[^|]{0,14}\b[3-5]\.\d\b/i,b=>b.z!=='foot')[0];
 if(rating)good.push({title:'Rating and review count on the product page',quotes:[q(rating)]});
 const size=all('product',/\bsize (?:guide|chart)\b/i)[0];if(size)good.push({title:'A size guide beside the sizes',quotes:[q(size)]});
 return{problems:out.sort((a,b)=>(a.level==='high'?0:1)-(b.level==='high'?0:1)),good}}
