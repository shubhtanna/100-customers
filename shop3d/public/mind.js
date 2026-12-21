// How one shopper decides in a D2C store.
// 1. Their role and story decide what they must know. 2. They read what the shop really says. 3. They judge it for themselves.
// Nobody leaves by chance: every exit points at a missing answer or a promise that does not work for that person.
import {days} from './terms.js';import {level,wanted,aboutProduct} from './depth.js';import {segment,roleAge,noReturnsNormal} from './segments.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

/* ---------- what a story tells us ---------- */
// [words in the role or story, what that person must know, how careful (+) and how price-aware (+) it makes them]
const RULES=[
 [/did not fit|between two sizes|plus-size|tall shopper|wide feet|already too small|large dog/i,['sizechart','shoesize','babysize','modelfit','sizeswap','shoeswap','petage','dimensions'],.2],
 [/feet hurt|long shifts|all day|commuter|every shift|light sleeper|back pain|stiff back/i,['comfort','footMaterial','fabric','specs','homeMaterial','dosage','warranty']],
 [/gym|runner|athlete|cyclist|lifter|race|marathon/i,['fabric','comfort','perserving','washcare','nutrition','timeline','thirdparty','specs']],
 [/wedding|bride|mother of the bride|reel|actor|pinterest/i,['colour','photos','modelfit','shade','tarnish','jewelSize','roomphotos','variation','evidence']],
 [/gift|present|birthday|anniversary|surprise|housewarming|baby shower|best friend|uncle|aunt|box to send/i,['gifting','returns','delivery','jewelSize','packsize','age','sizeswap','inbox','babysize']],
 [/forty gifts|corporate|cafe owner|day-care|small shop owner|architect|interior designer|nursery/i,['bulk','delivery','dimensions','craftMaterial','homeMaterial','certs','warranty','contact']],
 [/rash|acne|breakout|dry skin|oily scalp|eczema|scratches|nickel|green mark/i,['skintype','patch','beautyIngr','skinsafe','babysafe','petIngr','tarnish','purity','evidence'],.35],
 [/allergy|shocked|back of the old pack|read the label|cutting (?:down on )?sugar/i,['allergens','foodIngr','nutrition','ayuIngr','vegmark','skinsafe','avoid'],.35],
 [/vegetarian|yoga|fewer plastic/i,['vegmark','foodIngr','crueltyfree','perserving','babysafe','ayuIngr','craftMaterial']],
 [/fake|burned|machine copy|old tub|broke after|last one broke|split open|zip on the old|gave up|spend once|not again/i,['genuine','handmade','thirdparty','warranty','proof','hallmark','certs','homeMaterial','service','maker'],.45],
 [/first-time|new to skincare|first routine|first salary|beginner|something new|puppy|due in six weeks|expecting/i,['details','dosage','sideeffects','skintype','petage','age','sizechart','payment','hallmark','specs','compat','proof','clarity'],.3],
 [/parent|mother|grandparent|children|child|toddler|twins|teenager/i,['babysafe','age','avoid','sideeffects','allergens','sizechart','certs','patch','jewelSize','returns'],.25],
 [/retired|teacher|banker|army|nurse|homemaker/i,['contact','policy','proof','hallmark','purity','ayuLicence','suppLicence','expiry','clarity','payment','service'],.3],
 [/student|hostel|bargain|payday|first salary|sharing a flat|renter|good deal|making charges|daughter/i,['price','packsize','returns','delivery','buyback'],0,.45],
 [/comparing|other tabs|sites open|two (?:brands|serums|other)|two of|protein per scoop|battery life/i,['price','perserving','specs','beautyIngr','petIngr','fabric','proof','warranty','ayuIngr','thirdparty'],.05,.2],
 [/ran out|is empty|almost empty|died yesterday|this morning|guests tonight|shop ran out/i,['start','delivery','packsize','price']],
 [/frequent (?:flyer|traveller)|flight|backpacker|trip|abroad|nri|visiting/i,['washcare','dimensions','storage','footMaterial','delivery','packsize','breakage','compat']],
 [/collector|museum|weaver|no one else|reach the maker|documentary/i,['maker','handmade','variation','craftMaterial','craftCare']],
 [/new flat|furnishing|small balcony|first flat|newly married/i,['dimensions','assembly','delivery','homeDamage','breakage','roomphotos']],
 [/pet owner|cat owner|two cats|dog|breeder|vet|fussy/i,['pettype','petage','petIngr','vet','homeMaterial']],
 [/tired every|low energy|low vitamin|sleeps badly|doctor|trainer|neighbour|asked for it/i,['sideeffects','avoid','dosage','labtest','thirdparty','timeline','proof','ayuLicence'],.15],
 [/engineer|gamer|creator|remote worker|calls all day|writer|freelancer/i,['specs','compat','clarity','contact','details','inbox']],
 [/saw|heard|friend|colleague|cousin|swears/i,['proof','photos','evidence']],
 [/lost one earring|favourite pair|changed its formula|refuses the old/i,['jewelSize','variation','beautyIngr','petIngr','returns']],
 [/manager|office worker|office clothes|ten minutes|scrolling/i,['clarity','start','washcare','delivery','policy']]];
// When do they need it? Days from now, and how they would say it.
const DUE=[[/guests tonight/i,1,'tonight'],[/ran out this morning|is empty|almost empty|broke this morning|died yesterday/i,4,'this week'],[/by monday|on a? ?monday/i,4,'by Monday'],[/by friday/i,4,'by Friday'],[/by saturday|on saturday/i,4,'by Saturday'],[/is on sunday/i,4,'by Sunday'],[/birthday is this week/i,5,'this week'],[/flight next week/i,7,'before my flight next week'],[/diwali|dhanteras/i,10,'before the festival'],[/breakout before a wedding/i,10,'before the wedding'],[/in two weeks/i,14,'within two weeks'],[/this month/i,21,'this month'],[/in six weeks/i,42,'within six weeks']];
/* ---------- names, life stage, and who the shop is for ---------- */
const MEN='Arjun,Kabir,Dev,Ishaan,Rohan,Nikhil,Vikram,Aditya,Farhan,Manav,Omar,Ken,Jonas,Tariq,Samir,Harsh,Yash,Imran,Varun,Mateo,Felix,Pablo,Raj'.split(','),WOMEN='Riya,Meera,Ananya,Tara,Zoya,Priya,Sana,Neha,Kavya,Diya,Maya,Lucia,Amara,Mei,Sofia,Elena,Pooja,Nisha,Leela,Gauri,Aisha,Chloe,Hana,Ines'.split(',');
const FEM=/\b(?:bride(?!'s)|bride-to-be|bride's sister|sister|mother|aunt|daughter)\b/i,MASC=/\b(?:husband|man new|working father|uncle|son buying)\b/i,GIFT=/gift|present|surprise|buying for|shower|aunt|uncle|daughter|son\b/i;
const STAGE=[[/student|hostel|college/i,'Student'],[/first[- ]salary|first job|beginner/i,'Starting out'],[/new (?:mother|parent)|first-time parent|expecting|twins|puppy/i,'New parent'],[/parent|mother|father|toddler/i,'Parent'],[/retired|grandparent|retiree/i,'Retired'],[/bride|newly married|wedding in|anniversary/i,'Wedding or milestone'],[/owner|corporate|freelancer|interior designer|architect|shop|make-up artist|creator|collector|breeder|teacher|nurse/i,'Working'],[/office|engineer|manager|writer|commuter|worker|desk/i,'Working']];
// Read from the title, the menu and the first lines: men, women, or everyone.
export function audience(site){const p=site.pages[0],t=(p.title||'')+' \n '+(p.desc||'')+' \n '+(p.blocks||[]).filter(b=>b.z=='nav'||b.y<1600&&b.z!='foot').map(b=>b.t).join(' \n '),n=re=>(t.match(re)||[]).length,w=n(/\b(?:women|womens|women's|women’s|ladies|for her|sarees?|kurtis?|lehengas?|lingerie|blouses?|dupattas?)\b/gi),m=n(/\b(?:men|mens|men's|men’s|menswear|for him|gents|beard)\b/gi);return w>=3&&m*6<w?'women':m>=3&&w*6<m?'men':'all'}
const reads=t=>{const A={};let care=0,thrift=0;for(const[re,L,c=0,m=0]of RULES)if(re.test(t)){L.forEach((q,i)=>A[q]=(A[q]||0)+1-i*.06);care+=c;thrift+=m}return{A,care,thrift,due:DUE.find(d=>d[0].test(t))||null}};

// Give each person a deciding question, then the role and story that make that question matter to them.
export function persona(P,X,commonWho,commonWhy,A){const T=A?.target||{},aud=T.sex=='F'?'women':T.sex=='M'?'men':T.sex=='A'?'all':A?.audience||'all',cat=A?.catalogue||[];const k=X.pack,deck=a=>a.flatMap(([q,n])=>Array(n).fill(q)),D={common:deck(X.common),domain:deck(X.domain)},at={common:0,domain:0},seen=[0,0,0,0],used={},memo={},R=t=>memo[t]??=reads(t);
 P.forEach(p=>{p.side=seen[p.ti]++%2?'domain':'common';const i=at[p.side]++;p.q=D[p.side][(i*37+11)%50];const roles=(p.side=='common'?commonWho:k.who).filter(r=>aud!='men'||!FEM.test(r)||GIFT.test(r)),pick=(L,tag)=>L.map((t,j)=>{const a=R(t);return[(a.A[p.q]||0)*3-(used[tag+t]||0)*(/forty gifts|guests tonight/i.test(t)?3:1.15)+(p.ti<1&&a.due?.8:0)-(p.ti==3&&a.due&&a.due[1]<8?1.2:0)+((p.id*7+j*5)%11)*.02+(T.age&&tag=='r'?(x=>!x?0:x==T.age?.6:-6)(roleAge(t)):0),t]}).sort((a,b)=>b[0]-a[0])[0][1];
  p.who=pick(roles,'r');used['r'+p.who]=(used['r'+p.who]||0)+1;p.because=pick(p.side=='common'?[...commonWhy,...k.why]:k.why,'s');used['s'+p.because]=(used['s'+p.because]||0)+1;
  const a=R(p.who),b=R(p.because),keys=X.keys,aff={};for(const x of[a,b])for(const q in x.A)if(keys.includes(q))aff[q]=(aff[q]||0)+x.A[q];
  p.care=clamp(.18+a.care+b.care+(p.temper-.5)*.3);p.thrift=clamp(.2+a.thrift+b.thrift+(p.will-.5)*.35);p.due=b.due||null;p.choosy=p.depth;
  // needs: what must be settled before they pay. 1 decides alone, small numbers only add up.
  const N={},add=(q,w)=>{if(keys.includes(q)&&q!='what')N[q]=Math.max(N[q]||0,w)};add(p.q,1);
  Object.entries(aff).filter(([q])=>q!=p.q).sort((x,y)=>y[1]-x[1]).slice(0,[1,2,3,1][p.ti]).forEach(([q],i)=>add(q,.5-i*.1));
  if(p.due&&p.due[1]<15)add('delivery',p.due[1]<8?.85:.6);add('price',p.ti==3?.35:.6);add('proof',.16+p.care*.55);add('returns',.15+p.care*.25);p.needs=N;
  p.minor={};const rest=keys.filter(q=>!N[q]);for(const q of rest)p.minor[q]=.2/rest.length;
  const life=(STAGE.find(x=>x[0].test(p.who))||STAGE.find(x=>x[0].test(p.because))||[])[1];p.stage=life||''});
 name(P,aud);P.forEach(p=>p.wish=want(p,cat));
 // Who they are (age, generation, gender) changes what they need to see. The table and its sources are in segments.js.
 P.forEach(p=>{const first=p.name.split(' ')[0],sex=GIFT.test(p.who+' '+p.because)||p.forOther?'':MEN.includes(first)?'M':WOMEN.includes(first)?'F':'',s=segment(p,X.keys,sex,k.id,T.age);
  // the base worries (price, reviews, returns, payment) are not the same size for everyone: scale them by age and gender first
  for(const q of['price','proof','returns','payment'])if(p.needs[q]&&q!=p.q)p.needs[q]=clamp(p.needs[q]*(s.scale[q]||1)*(s.sexScale[q]||1),0,.9);
  for(const q in s.add)if(q!=p.q){p.needs[q]=Math.max(p.needs[q]||0,clamp((p.needs[q]||0)+s.add[q]*.6,0,.65));delete p.minor[q]}
  // food, supplements, innerwear: nobody comes to these for the return policy
  p.noReturns=noReturnsNormal(k.id,p.wish?.n);if(p.noReturns&&p.q!='returns'&&p.needs.returns)p.needs.returns*=.45
  p.care=clamp(p.care+s.care);p.thrift=clamp(p.thrift+s.thrift)});
 }
// A name that fits the role. In a shop for women or men, most shoppers buy for themselves and a few buy for someone else.
function name(P,aud){const n={M:0,F:0},used={};P.forEach((p,i)=>{const g=FEM.test(p.who)?'F':MASC.test(p.who)?'M':GIFT.test(p.who+' '+p.because)?'':aud=='women'?'F':aud=='men'?'M':'';p.forOther=aud!='all'&&!GIFT.test(p.who)&&(aud=='women'?'M':'F')==(g||(MEN.includes(p.name.split(' ')[0])?'M':'F'))&&!FEM.test(p.who);
  const had=p.name.split(' ')[0],is=MEN.includes(had)?'M':WOMEN.includes(had)?'F':'';let f=had;if(g&&is!=g)f=(g=='M'?MEN:WOMEN)[(n[g]++*7+3)%(g=='M'?MEN:WOMEN).length];used[f]=(used[f]||0)+1;p.name=f+(used[f]==1?'':' '+'KSMBTRDPLNAGHJVC'[(used[f]-2)%16]+'.')})}
// The product that caught their eye: words from their story first, then their budget, then simply something different from the next person.
function want(p,cat){const first=p.name.split(' ')[0],skip=GIFT.test(p.who+' '+p.because)||p.forOther?null:MEN.includes(first)?/\b(?:for (?:women|her|girls)|women'?s?|ladies|kurtis?|sarees?|lehengas?|dupattas?|blouses?|bras?|lingerie|dress(?:es)?|skirts?|anarkalis?|maxi)\b/i:WOMEN.includes(first)?/\b(?:for (?:men|him|boys)|men'?s?|beard|boxers?|briefs?|trunks?)\b/i:null;if(skip){const L=cat.filter(x=>!skip.test(x.n));if(L.length>2)cat=L;else if(cat.length>=4&&cat.length-L.length>=cat.length*.7)p.forOther=true}if(!cat.length)return null;const L=[...cat].sort((a,b)=>a.amt-b.amt),text=(p.who+' '+p.because).toLowerCase(),words=text.match(/[a-z]{4,}/g)||[],at=x=>words.filter(w=>x.n.toLowerCase().includes(w.replace(/s$/,''))).length;const hit=L.filter(x=>at(x)>0&&!/^(?:with|from|this|that)$/.test(x.n)),pool=hit.length>1?hit:p.thrift>.55?L.slice(0,Math.max(3,Math.ceil(L.length*.35))):p.ti==0&&p.thrift<.3?L.slice(Math.floor(L.length*.3)):L;return pool[(p.id*13+5)%pool.length]}

/* ---------- is it clear what this shop sells? ---------- */
// Judged the way a person does: by the words, the menu, the products and the prices on the first screens, not by the headline alone.
export function grasp(site,pack,topicKeys){const p=site.pages[0],B=(p.blocks||[]).filter(b=>b.y<2100&&b.z!='foot'),text=B.map(b=>b.t).join(' \n ').toLowerCase()+' '+(p.title||'').toLowerCase(),W=[...(pack.strong||[]),...(pack.weak||[]),...(topicKeys||[])],hit=new Set(W.filter(w=>new RegExp('(?:^|[^\\w])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:s|es)?(?![\\w])','i').test(text)));
 const prices=B.filter(b=>b.z=='main'&&/(?:₹|\$|€|£|\brs\.?)\s?\d/i.test(b.t)).length,pics=p.sections.slice(0,3).some(s=>s.img>.25);return{s:clamp(hit.size*.28+(prices>2?.25:0)+(pics?.1:0)),words:[...hit].slice(0,5)}}

/* ---------- is this answer good enough for this person? ---------- */
// Returns {st:'ok'|'part'|'miss'|'bad', f: the words it rests on, why: the reason key when it is bad or unclear}
export function judge(q,c,A,know){const T=A.terms,k=know[q],got=k&&k.s>=.5&&!k.other,fix=k&&k.t&&k.t[0]=='§',seen=x=>x&&know['@'+x.pg]!==undefined&&know['@'+x.pg]>=x.si?x:null,ok=f=>({st:'ok',f}),part=f=>({st:'part',f}),bad=(why,f)=>({st:'bad',why,f});
 if(fix)return ok(k);
 // a claim is enough for a small worry. For the thing that decides it, or for a careful person, it is not
 const picky=(c.needs[q]||0)>=.8||c.care>.5&&(c.needs[q]||0)>=.3,lv=k?level(q,k.t):0,good=f=>lv>=3||!picky&&lv>=2||k.pic?ok(f):{st:'part',f,vague:lv==2,label:lv<2};
 const unsure=()=>k&&k.s>=.3?part(k):A.maybe[q]?part(null):{st:'miss'};
 if(q=='delivery'){const d=seen(T.delivery),box=seen(T.pin);if(c.due&&c.due[1]<15){if(d&&d.hi<=c.due[1])return ok(d);if(box)return ok(box);if(d)return d.lo>=c.due[1]?bad('late',d):part(d);const s=seen(T.dispatch);if(s)return part(s);return got?part(k):unsure()}if(d||box)return ok(d||box);return got?good(k):unsure()}
 if(q=='returns'||q=='policy'){const R=c.needs.returns||0,o=seen(T.onlyDamaged),n=seen(T.noBack);if(c.noReturns){if(o)return ok(o);if(n)return c.care>.6&&R>=.3?part(n):ok(n)}if(n)return bad('norefund',n);const x=seen(T.credit);if(x&&(R>=.45||c.thrift>.6))return bad('norefund',x);if(o&&q=='returns')return R>=.5?bad('norefund',o):part(o);const b=seen(T.back);if(b)return b.days<3&&q=='returns'?part(b):ok(b);const y=seen(T.refunds);if(y)return ok(y);if(!got&&know['@'+A.rules]!==undefined)return part(null);return got?ok(k):unsure()}
 if(q=='sizeswap'||q=='shoeswap'){const n=seen(T.noBack);if(n&&!got)return bad('norefund',n);return got?ok(k):seen(T.back)?ok(T.back):know['@'+A.rules]!==undefined?part(null):unsure()}
 if(q=='proof'){const r=seen(T.rating);if(got&&/^[★☆⭐\s]+$/.test(k.t))return part(k);if(r){if(r.v&&r.v<3.7&&(r.n||0)>4)return r.v<3.3||c.care>.5?bad('lowrating',r):part(r);if((r.n||0)>4||r.v>=3.9&&r.n===null)return ok(r)}if(got&&k.s>=.7)return ok(k);const n=seen(T.noReviews);if(n)return T.ratedElsewhere||(c.needs.proof||0)<.55?part(n):bad('noreviews',n);if(r)return part(r);const box=seen(T.reviewBox);if(got)return ok(k);if(box)return part(box);
  // nothing about reviews at all on the pages we read: review widgets often load late, so only people for whom reviews decide it walk out over silence
  const u=unsure();return u.st=='miss'&&c.q!='proof'&&(c.needs.proof||0)<.7?{st:'part',f:null,quiet:true}:u}
 if(q=='payment'){const n=seen(T.noCod);if(n&&((c.needs.payment||0)>=.3||c.thrift>.65))return bad('nocod',n);const y=seen(T.cod);if(y)return ok(y);return got?good(k):unsure()}
 if(q=='price'){const w=c.wish&&know['@'+c.wish.pg]!==undefined?c.wish:null;if(w)return ok({t:w.price,pg:w.pg,si:w.si,s:1});const p=seen(T.price);if(p)return ok(p);return got?ok(k):unsure()}
 // an answer in the brand story or the reviews is not where a shopper looks for a product detail
 if(got&&aboutProduct(q)&&!A.solo&&/^(?:home|about)$/.test(A.pages[k.pg]?.kind)&&!k.pic)return{st:'part',f:k,place:true};
 return got?good(k):unsure()}
// Things nobody asks about first, but that stop a sale when they appear.
const same=(a,b)=>{a=a.toLowerCase().slice(0,24);b=b.toLowerCase();return a.length>6&&(b.includes(a)||a.includes(b.slice(0,24)))};
export function surprises(c,A,know){const T=A.terms,L=[],seen=x=>x&&know['@'+x.pg]!==undefined&&know['@'+x.pg]>=x.si?x:null,own=c.wish&&know['@'+c.wish.pg]!==undefined?{...c.wish,t:c.wish.price}:null,opened=seen(T.price),p=own||opened;
 if(seen(T.soldOut)&&!T.issues?.gone)L.push({q:'soldout',why:'soldout',f:T.soldOut,w:(c.wish?same(c.wish.n,T.product?.n||''):c.ti==0)?1.1:.15});
 // extra cost at the end is the most common reason to drop an order (Baymard 2026)
 const f=T.freeOver,fee=T.fee;if(p&&seen(f)&&f.min>p.amt)L.push({q:'shipcost',why:'shipcost',f,w:.15+c.thrift*.75});else if(p&&seen(fee)&&(!fee.below||p.amt<fee.below)&&!(f&&f.min<=p.amt))L.push({q:'shipcost',why:'shipcost',f:fee,w:.12+c.thrift*.7*Math.min(1,fee.amt/p.amt*5)});
 if(opened&&opened.off>=60&&c.care>.5&&judge('proof',c,A,know).st!='ok')L.push({q:'fakesale',why:'fakesale',f:opened.offAt||opened,w:.45});
 const X=T.clash;if(X&&seen(X.a)&&seen(X.b)&&c.care>.3)L.push({q:'clash',why:'clash',f:{...X.a,t2:X.b.t,other:X.b},w:.06+c.care*.42});
 /* problems read off the page. Each stops only the people the research says it stops, and only once they have seen that part */
 const I=T.issues||{},roll=(c.id*37+11)%100,see=f=>f&&seen(f);
 // whose size is gone: each person has one size. Of those who miss theirs, two in three go elsewhere and one waits
 if(see(I.gone)&&roll<I.gone.share*100)L.push({q:'gone',why:'gone',f:I.gone,w:c.id%3?1.15:.25});
 // the rest only reach the share the research gives: half of those who care about returns name a fee, about one in five worries over paying
 if(see(I.fees)&&!c.noReturns&&(c.needs.returns||0)>=.35&&c.id%2==0)L.push({q:'returnfee',why:'returnfee',f:I.fees,w:.26});
 if(see(I.nopayway)&&(c.needs.payment||0)>=.25&&c.id%5==0)L.push({q:'nopayway',why:'nopayway',f:I.nopayway,w:.3});
 if(see(I.manyoffers)&&c.thrift>.6&&c.id%4==0)L.push({q:'manyoffers',why:'manyoffers',f:I.manyoffers,w:.24});
 return L.filter(x=>!A.solved?.[x.q])}

/* ---------- the verdict, after looking around ---------- */
const COST={bad:1.25,miss:1,part:.42};
export function verdict(c,A,know){const led=Object.entries(c.needs).map(([q,w])=>{let j=judge(q,c,A,know);
 // no product page opened: we cannot hold a missing detail against the shop, only ask about it
 if(A.solo&&j.st!='ok'&&(aboutProduct(q)||q=='proof'&&j.st=='miss'))j={...j,st:'part',why:q,unseen:true};return{q,w,...j,why:j.why||q}}),extra=surprises(c,A,know).map(x=>({...x,st:'bad'})),all=[...led,...extra].map(x=>({...x,cost:x.st=='ok'?0:x.w*COST[x.st]})).sort((a,b)=>b.cost-a.cost||b.w-a.w);
 // one rule of the shop counts once, even when it touches two questions
 const once=new Set();for(const x of all)if(x.st=='bad'){if(once.has(x.why))x.cost=0;once.add(x.why)}
 const loss=all.reduce((s,x)=>s+x.cost,0),trust=all.find(x=>x.q=='proof')?.st=='ok'?1:0,help=(know.contact?.s||0)>=.5?1:0;
 // a trusted shop that can be asked gets the benefit of the doubt; a careful person gives less of it
 const room=.62+trust*.22+help*.1-c.care*.26+(c.ti==0?.1:0);
 return{led:all,loss,room,trust,// a reason we can prove goes before one we could not read for certain
 top:all.filter(x=>x.cost>0).sort((a,b)=>b.cost*(b.st=='part'&&(!b.f||b.unseen)?.6:1)-a.cost*(a.st=='part'&&(!a.f||a.unseen)?.6:1))[0]||null}}
export{days,level,wanted,aboutProduct};
