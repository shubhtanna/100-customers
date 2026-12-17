// How one shopper decides in a D2C store.
// 1. Their role and story decide what they must know. 2. They read what the shop really says. 3. They judge it for themselves.
// Nobody leaves by chance: every exit points at a missing answer or a promise that does not work for that person.
import {days} from './terms.js';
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
const reads=t=>{const A={};let care=0,thrift=0;for(const[re,L,c=0,m=0]of RULES)if(re.test(t)){L.forEach((q,i)=>A[q]=(A[q]||0)+1-i*.06);care+=c;thrift+=m}return{A,care,thrift,due:DUE.find(d=>d[0].test(t))||null}};

// Give each person a deciding question, then the role and story that make that question matter to them.
export function persona(P,X,commonWho,commonWhy){const k=X.pack,deck=a=>a.flatMap(([q,n])=>Array(n).fill(q)),D={common:deck(X.common),domain:deck(X.domain)},at={common:0,domain:0},seen=[0,0,0,0],used={},memo={},R=t=>memo[t]??=reads(t);
 P.forEach(p=>{p.side=seen[p.ti]++%2?'domain':'common';const i=at[p.side]++;p.q=D[p.side][(i*37+11)%50];const roles=p.side=='common'?commonWho:k.who,pick=(L,tag)=>L.map((t,j)=>{const a=R(t);return[(a.A[p.q]||0)*3-(used[tag+t]||0)*(/forty gifts|guests tonight/i.test(t)?3:1.15)+(p.ti<1&&a.due?.8:0)-(p.ti==3&&a.due&&a.due[1]<8?1.2:0)+((p.id*7+j*5)%11)*.02,t]}).sort((a,b)=>b[0]-a[0])[0][1];
  p.who=pick(roles,'r');used['r'+p.who]=(used['r'+p.who]||0)+1;p.because=pick(p.side=='common'?[...commonWhy,...k.why]:k.why,'s');used['s'+p.because]=(used['s'+p.because]||0)+1;
  const a=R(p.who),b=R(p.because),keys=X.keys,aff={};for(const x of[a,b])for(const q in x.A)if(keys.includes(q))aff[q]=(aff[q]||0)+x.A[q];
  p.care=clamp(.18+a.care+b.care+(p.temper-.5)*.3);p.thrift=clamp(.2+a.thrift+b.thrift+(p.will-.5)*.35);p.due=b.due||null;p.choosy=p.depth;
  // needs: what must be settled before they pay. 1 decides alone, small numbers only add up.
  const N={},add=(q,w)=>{if(keys.includes(q)&&q!='what')N[q]=Math.max(N[q]||0,w)};add(p.q,1);
  Object.entries(aff).filter(([q])=>q!=p.q).sort((x,y)=>y[1]-x[1]).slice(0,[1,2,3,1][p.ti]).forEach(([q],i)=>add(q,.5-i*.1));
  if(p.due&&p.due[1]<15)add('delivery',p.due[1]<8?.85:.6);add('price',p.ti==3?.35:.6);add('proof',.16+p.care*.55);add('returns',.15+p.care*.25);p.needs=N;
  p.minor={};const rest=keys.filter(q=>!N[q]);for(const q of rest)p.minor[q]=.2/rest.length})}

/* ---------- is it clear what this shop sells? ---------- */
// Judged the way a person does: by the words, the menu, the products and the prices on the first screens, not by the headline alone.
export function grasp(site,pack,topicKeys){const p=site.pages[0],B=(p.blocks||[]).filter(b=>b.y<2100&&b.z!='foot'),text=B.map(b=>b.t).join(' \n ').toLowerCase()+' '+(p.title||'').toLowerCase(),W=[...(pack.strong||[]),...(pack.weak||[]),...(topicKeys||[])],hit=new Set(W.filter(w=>new RegExp('(?:^|[^\\w])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:s|es)?(?![\\w])','i').test(text)));
 const prices=B.filter(b=>b.z=='main'&&/(?:₹|\$|€|£|\brs\.?)\s?\d/i.test(b.t)).length,pics=p.sections.slice(0,3).some(s=>s.img>.25);return{s:clamp(hit.size*.28+(prices>2?.25:0)+(pics?.1:0)),words:[...hit].slice(0,5)}}

/* ---------- is this answer good enough for this person? ---------- */
// Returns {st:'ok'|'part'|'miss'|'bad', f: the words it rests on, why: the reason key when it is bad or unclear}
export function judge(q,c,A,know){const T=A.terms,k=know[q],got=k&&k.s>=.5&&!k.other,fix=k&&k.t&&k.t[0]=='§',seen=x=>x&&know['@'+x.pg]!==undefined&&know['@'+x.pg]>=x.si?x:null,ok=f=>({st:'ok',f}),part=f=>({st:'part',f}),bad=(why,f)=>({st:'bad',why,f});
 if(fix)return ok(k);
 const unsure=()=>k&&k.s>=.3?part(k):A.maybe[q]?part(null):{st:'miss'};
 if(q=='delivery'){const d=seen(T.delivery),box=seen(T.pin);if(c.due&&c.due[1]<15){if(d&&d.hi<=c.due[1])return ok(d);if(box)return ok(box);if(d)return d.lo>=c.due[1]?bad('late',d):part(d);const s=seen(T.dispatch);if(s)return part(s);return got?part(k):unsure()}if(d||box)return ok(d||box);return got?ok(k):unsure()}
 if(q=='returns'||q=='policy'){const n=seen(T.noBack);if(n)return bad('norefund',n);const x=seen(T.credit);if(x&&c.care>.45)return bad('norefund',x);const o=seen(T.onlyDamaged);if(o&&q=='returns')return c.care>.55?bad('norefund',o):part(o);const b=seen(T.back);if(b)return b.days<3&&q=='returns'?part(b):ok(b);const y=seen(T.refunds);if(y)return ok(y);if(!got&&know['@'+A.rules]!==undefined)return part(null);return got?ok(k):unsure()}
 if(q=='sizeswap'||q=='shoeswap'){const n=seen(T.noBack);if(n&&!got)return bad('norefund',n);return got?ok(k):seen(T.back)?ok(T.back):know['@'+A.rules]!==undefined?part(null):unsure()}
 if(q=='proof'){const r=seen(T.rating);if(got&&/^[★☆⭐\s]+$/.test(k.t))return part(k);if(r){if(r.v&&r.v<3.7&&(r.n||0)>4)return r.v<3.3||c.care>.5?bad('lowrating',r):part(r);if((r.n||0)>4||r.v>=3.9&&r.n===null)return ok(r)}if(got&&k.s>=.7)return ok(k);const n=seen(T.noReviews);if(n)return T.ratedElsewhere||c.care<.42?part(n):bad('noreviews',n);if(r)return part(r);const box=seen(T.reviewBox);return got?ok(k):box?part(box):unsure()}
 if(q=='payment'){const n=seen(T.noCod);if(n&&c.care>.35)return bad('nocod',n);const y=seen(T.cod);if(y)return ok(y);return got?ok(k):unsure()}
 if(q=='price'){const p=seen(T.price);if(p)return ok(p);return got?ok(k):unsure()}
 return got?ok(k):unsure()}
// Things nobody asks about first, but that stop a sale when they appear.
export function surprises(c,A,know){const T=A.terms,L=[],seen=x=>x&&know['@'+x.pg]!==undefined&&know['@'+x.pg]>=x.si?x:null,p=seen(T.price);
 if(seen(T.soldOut))L.push({q:'soldout',why:'soldout',f:T.soldOut,w:c.ti==0?1.1:c.due?.8:.4});
 // extra cost at the end is the most common reason to drop an order (Baymard 2026)
 const f=T.freeOver,fee=T.fee;if(p&&seen(f)&&f.min>p.amt)L.push({q:'shipcost',why:'shipcost',f,w:.15+c.thrift*.75});else if(p&&seen(fee)&&(!fee.below||p.amt<fee.below)&&!(f&&f.min<=p.amt))L.push({q:'shipcost',why:'shipcost',f:fee,w:.12+c.thrift*.7*Math.min(1,fee.amt/p.amt*5)});
 if(p&&p.off>=60&&c.care>.5&&judge('proof',c,A,know).st!='ok')L.push({q:'fakesale',why:'fakesale',f:p.offAt||p,w:.45});
 return L.filter(x=>!A.solved?.[x.q])}

/* ---------- the verdict, after looking around ---------- */
const COST={bad:1.25,miss:1,part:.42};
export function verdict(c,A,know){const led=Object.entries(c.needs).map(([q,w])=>{const j=judge(q,c,A,know);return{q,w,...j,why:j.why||q}}),extra=surprises(c,A,know).map(x=>({...x,st:'bad'})),all=[...led,...extra].map(x=>({...x,cost:x.st=='ok'?0:x.w*COST[x.st]})).sort((a,b)=>b.cost-a.cost||b.w-a.w);
 // one rule of the shop counts once, even when it touches two questions
 const once=new Set();for(const x of all)if(x.st=='bad'){if(once.has(x.why))x.cost=0;once.add(x.why)}
 const loss=all.reduce((s,x)=>s+x.cost,0),trust=all.find(x=>x.q=='proof')?.st=='ok'?1:0,help=(know.contact?.s||0)>=.5?1:0;
 // a trusted shop that can be asked gets the benefit of the doubt; a careful person gives less of it
 const room=.62+trust*.22+help*.1-c.care*.26+(c.ti==0?.1:0);
 return{led:all,loss,room,trust,// a reason we can prove goes before one we could not read for certain
 top:all.filter(x=>x.cost>0).sort((a,b)=>b.cost*(b.st=='part'&&!b.f?.6:1)-a.cost*(a.st=='part'&&!a.f?.6:1))[0]||null}}
export{days};
