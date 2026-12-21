import {readFacts,topic,onPage,norm} from './facts.js';
import {PACKS,QUESTIONS,moods,commonWho,commonWhy,plan,detect} from './packs/index.js';
import {readTerms,voices,catalogue} from './terms.js';import {persona,grasp,judge,verdict,audience,level,wanted,aboutProduct} from './mind.js';import {limits} from './packs/limits.js';import {pageChecks} from './checks.js';
export {PACKS,detect};
// The 100 customers: who they are, what they need to know, and why each one stays or leaves.
// Evidence behind the numbers: see ../../RESEARCH.md. Lines marked GUESS are our own assumptions.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- how ready they are ---------- */
// Everyone here came for something this kind of shop sells. The four shares are our GUESS; the research names the groups but not their sizes (Moe 2003).
// drive: how much friction they forgive. read: share of words read (people read about 20%, at most 28%). buy: chance to act when every question is answered.
export const TYPES=[
 {n:'Ready to buy',c:20,drive:2.5,read:.24,buy:.6,pages:4,shirt:'#ff6fa3'},
 {n:'Comparing',c:30,drive:1.65,read:.26,buy:.2,pages:4,shirt:'#23b5a4'},
 {n:'Researching',c:30,drive:1.35,read:.28,buy:.07,pages:4,shirt:'#f4ecff'},
 {n:'Discovering',c:20,drive:.8,read:.16,buy:.02,pages:1,shirt:'#ffc21a'}];

/* ---------- the questions in their heads ---------- */
const ALL={...QUESTIONS,...moods,...limits},field=(f,from=ALL)=>Object.fromEntries(Object.entries(from).filter(([,q])=>q[f]!==undefined).map(([k,q])=>[k,q[f]]));
export const QS=QUESTIONS;

/* ---------- who they are, by kind of website ---------- */
const NAMES='Riya,Arjun,Meera,Kabir,Ananya,Dev,Ishaan,Tara,Rohan,Zoya,Nikhil,Priya,Vikram,Sana,Aditya,Neha,Farhan,Kavya,Manav,Diya,Maya,Omar,Lucia,Ken,Amara,Jonas,Mei,Sofia,Tariq,Elena,Samir,Pooja,Harsh,Nisha,Yash,Leela,Imran,Gauri,Varun,Aisha,Chloe,Mateo,Hana,Felix,Noor,Pablo,Ines,Raj,Simran,Kiran'.split(',');
export function people(){const r=rng(101),P=[];
 const mix=a=>{for(let i=a.length-1;i;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};mix(Array.from({length:100}));// keeps the same faces as before
 TYPES.forEach((t,ti)=>{for(let i=0;i<t.c;i++)P.push({ti,skin:['#f3c9a2','#d99f6c','#b97a48','#8a5530','#6b3f24'][r()*5|0],hair:['#1c1014','#3a1d12','#5b2e12','#8f8790'][r()*r()*4|0],mood:r(),temper:r(),will:r(),depth:r(),drive:t.drive*(.75+r()*.5),read:t.read*(.7+r()*.6),trust:r(),role:r()*12|0,story:r()*8|0})});
 mix(P);P.forEach((p,i)=>{p.id=i;p.name=NAMES[i%50]+(i<50?'':' '+'KSMBTRDPLN'[i%10]+'.')});casting(P,'general');return P}
// 50 common visitors check what every website needs; 50 domain visitors come from the pack. Each half keeps the same mix of ready, comparing, researching and discovering (10, 15, 15, 10).
export function casting(P,cat,X=plan(cat),A){if(X.pack.shop)return persona(P,X,commonWho,commonWhy,A);const k=X.pack,deck=a=>a.flatMap(([q,n])=>Array(n).fill(q)),D={common:deck(X.common),domain:deck(X.domain)},at={common:0,domain:0},seen=[0,0,0,0];
 P.forEach(p=>{p.side=seen[p.ti]++%2?'domain':'common';const i=at[p.side]++,mine=p.side=='common';p.q=D[p.side][(i*37+11)%50];const who=mine?commonWho:k.who,why=mine?commonWhy:k.why;p.who=who[p.role%who.length];p.because=why[p.story%why.length].replace('{boss}',['The boss','Their manager','The founder'][p.id%3]);
  // what else this person would like to know, besides "what is this?" and their deciding question
  const set=(L,v)=>{L=L.filter(q=>q!=p.q&&q!='what');for(const q of L)p.minor[q]=(p.minor[q]||0)+v/L.length};p.minor={};if(mine)set(X.common.map(x=>x[0]),.4);else{set(X.domain.map(x=>x[0]),.2);set(['price','proof','start'],.2)}})}

/* ---------- reading the website ---------- */
const JARGON=/\b(reimagin\w*|future of|intelligent|synerg\w*|revolution\w*|seamless\w*|next[- ]gen\w*|empower\w*|innovat\w*|ecosystem|holistic|disrupt\w*|leverag\w*|cutting[- ]edge|world[- ]class|transform\w*|paradigm|unlock\w*|elevat\w*|ai[- ]powered|redefin\w*|scalable|frictionless|supercharg\w*|orchestrat\w*|best[- ]in[- ]class|end[- ]to[- ]end|robust|streamlin\w*)\b/gi;
const VERB=/^(run|send|sell|get|book|make|track|pay|learn|build|find|order|hire|save|buy|ship|write|fix|cook|eat|watch|turn|stop|grow|create|plan|share|meet|rent|try|manage|launch|design|collect|accept|start|see)\b/i;
const wc=s=>s.trim()?s.trim().split(/\s+/).length:0;
const syl=w=>{w=w.toLowerCase().replace(/[^a-z]/g,'');if(w.length<4)return 1;return Math.max(1,(w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').match(/[aeiouy]{1,2}/g)||[]).length)};
export function hard(t){const w=t.split(/\s+/).filter(x=>/^[a-z'’-]{2,}[.,!?:;]?$/i.test(x));return w.length<12?0:w.filter(x=>syl(x)>=3).length/w.length}
export function clarity(head,sub=''){const k=wc(head);if(!k)return .2;const both=head+' '+sub;return clamp((50-(head.match(JARGON)||[]).length*16-(sub.match(JARGON)||[]).length*6+(k>4&&VERB.test(head.trim())?14:0)+(/\d/.test(head)?8:0)+(/\b(you|your)\b/i.test(both)?6:0)+(/\bfor (?:\w+ ){0,3}\w*(?:s|people|business|work)\b/i.test(both)?10:0)+(wc(sub)>5&&wc(sub)<45?12:0)-Math.max(0,k-13)*3-(k<3?26:k<5?14:0)-Math.max(0,hard(both)-.22)*70)/100,.02,.98)}
// Plain-language notes on one headline, using the same rules the crowd uses.
export function headline(t){const k=wc(t),j=[...new Set((t.match(JARGON)||[]).map(x=>x.toLowerCase()))],o=[];if(!k)return{score:0,notes:['Type a headline first.']};if(j.length)o.push(`Buzzword: "${j.slice(0,2).join('", "')}". Say it the way a customer would.`);if(k<5)o.push('Too short to explain what you sell.');if(k>13)o.push(`${k} words is long. Aim for twelve or fewer.`);if(!/\b(you|your)\b|\bfor (?:\w+ ){0,3}\w+/i.test(t))o.push('It does not say who it is for.');if(!/\d/.test(t)&&!VERB.test(t.trim()))o.push('Add a number or a clear action, such as "in 3 days" or "for oily skin".');const score=clarity(t);if(!o.length)o.push(score>.62?'Clear and specific. Keep it.':'Close. Make the result more concrete.');return{score,notes:o.slice(0,2)}}
// Older test pages have no blocks; build them from the section text so every page goes through the same checks.
const blocksOf=p=>p.blocks||(p.blocks=p.sections.flatMap((s,i)=>s.text.split(' | ').map((t,k)=>({t,x:60,y:s.y+40+k*60,w:700,h:40,f:t===s.head?40:17,z:'main',k:t===s.head?(i?'head':'h1'):(s.buttons||[]).includes(t)?'btn':'text',s:i}))));
// Which kinds of visitor a job belongs to, so "for students" does not count for a sales head.
const AUD=[[/founder|startup/i,/start-?up|founder|small|entrepreneur|compan|business|team/],[/student|graduate|hostel|coder|switcher/i,/student|graduate|beginner|learner|developer/],[/parent|homemaker|bride/i,/parent|famil|kids|women|school/],[/teacher|trainer|tutor|coordinator/i,/teacher|school|student|team|professional/],[/freelanc|consultant|designer|writer/i,/freelanc|creator|designer|professional|small|agenc/],[/shop|cafe|restaurant|seller|brand|clinic|travel/i,/shop|seller|brand|merchant|retail|restaurant|clinic|small|business/],[/hr|head|lead|manager|cfo|finance|admin|accountant|treasurer|agency|office|engineer|it /i,/team|compan|business|enterprise|organi|manager|professional|agenc|developer/]];
const suits=(who,aud)=>AUD.some(([a,b])=>a.test(who)&&b.test(aud));
// a menu word such as "Shipping" points to an answer, it is not one
const BARE=/^(?!.*(?:\d|free|easy|fast|hassle|express|same))[^]{0,24}$/i;
/* the page problems that research says change what people do, each tied to the words that show it */
function issuesOf(site){const pg=site.pages.findIndex(p=>p.kind=='product'),found=pageChecks(site).problems,out={},st=site.pages[pg]?.stock;
 if(st?.total>1&&st.out.length){const B=site.pages[pg].blocks||[],b=B.find(b=>/size (?:guide|chart)|^size\b/i.test(b.t))||B.find(b=>/add to (?:cart|bag)|notify me|buy (?:it )?now/i.test(b.t));/* how common each size is among shoppers: our assumption, the middle sizes most. Unknown names count equally */
  const SIZE={XXS:3,XS:8,S:17,M:27,L:27,XL:16,XXL:7,'2XL':7,'3XL':3,'4XL':1},of=n=>SIZE[String(n).toUpperCase()]??12,all=[...st.out,...st.in].reduce((a,n)=>a+of(n),0);
  if(b)out.gone={share:st.out.reduce((a,n)=>a+of(n),0)/all,t:b.t,pg,si:b.s||0}}
 for(const[k,id]of[['fees','fees'],['nopayway','payment'],['manyoffers','offers']]){const x=found.find(f=>f.id==id)?.quotes[0];if(x)out[k]={t:x.full,pg:x.pg,si:x.si}}
 return out}
export function analyse(site){site.pages.forEach(blocksOf);const T=topic(site),all=site.pages.map(p=>p.blocks.map(b=>b.t).join(' ')+' '+(p.title||'')).join(' '),guess=PACKS[site.pack]?null:detect(site),cat=guess?guess.id:site.pack,sells=!!site.shop||/(?:₹|\$|€|£|\brs\.?)\s?\d|\b(?:add to (?:cart|bag)|buy now|checkout)\b/i.test(all),X=plan(cat,all,sells),F=readFacts(site,X.keys);
 if(PACKS[cat].shop)for(const v of voices(site))F[v.pg].facts.push(v);
 // grade every answer, drop look-alikes, and do not let another product's details answer for the one on the product page
 if(PACKS[cat].shop){const pi=site.pages.findIndex(p=>p.kind=='product');F.forEach((x,pg)=>{x.facts=x.facts.filter(f=>{f.lv=f.q=='price'||f.q=='proof'?3:level(f.q,f.t);if(!f.lv)return false;if(f.lv==1)f.s=Math.min(f.s,.5);if(pi>=0&&pg!=pi&&aboutProduct(f.q)&&/home|collection/.test(site.pages[pg].kind))f.s=Math.min(f.s,.45);return true})})}
 const pages=site.pages.map((p,pg)=>({kind:p.kind,label:p.label,secs:p.sections.map((s,i)=>{const mine=F[pg].facts.filter(f=>f.si==i),A={};for(const f of mine)if(f.q!='diff'&&f.q!='fit'&&(!A[f.q]||f.s>A[f.q].s))A[f.q]=f;const alts={};for(const q in A)alts[q]=mine.filter(f=>f.q==q&&(f.s>=A[q].s-.12||f.lv==3&&f.s>=.5)).slice(0,40);const fits=mine.filter(f=>f.q=='fit');if(fits[0])A.fit=fits[0];
   if((s.img>.35&&i||p.kind=='product'&&!i)&&!(A.how?.s>=.6))A.how={q:'how',s:.6,t:'',pic:true,pg,si:i};
   const at=s.head?s.text.indexOf(s.head.slice(0,24)):-1,sub=s.text.slice(at<0?0:at+s.head.length,at<0?200:at+s.head.length+230).replace(/\|/g,' ');
   // how clear is it? Half is the wording, half is whether the first screen uses the words the site uses to describe itself
   let clar=clarity(s.head,sub);if(!pg&&!i){if(T.share!==null)clar=clamp(clar*.5+T.share*.5,.02,.98);if(!s.head&&s.img>.4)clar=Math.max(clar,.5)}// words inside a picture cannot be read, so do not punish them
   const jw=[...new Set((s.text.slice(0,900).match(JARGON)||[]).map(x=>x.toLowerCase()))];
   if(jw.length<2&&s.words<=130&&s.words>3)A.clarity={q:'clarity',s:.8,t:'',plain:true,pg,si:i};
   return{y:s.y/900,clar,jar:jw.length,jw,hard:hard(s.text.replace(/\|/g,' ')),words:s.words,img:s.img,A,alts,fits,diff:mine.some(f=>f.q=='diff'),head:s.head}})}));
 const terms=PACKS[cat].shop?readTerms(site):null;if(terms)terms.issues=issuesOf(site);let G=null;if(terms){G=grasp(site,PACKS[cat],T.key);const h=pages[0].secs[0];h.said=h.clar;h.clar=Math.max(h.clar,G.s>=.75?.63:G.s>=.5?.5:0)}
 // price filters such as "₹500 - ₹1,000 (14)" are not prices, and a newsletter button is not a way to buy
 if(terms)for(const p of pages)for(const s of p.secs){const no=(q,re)=>{if(s.alts[q])s.alts[q]=s.alts[q].filter(f=>!re.test(f.t));if(s.A[q]&&re.test(s.A[q].t)){if(s.alts[q]?.length)s.A[q]=s.alts[q][0];else delete s.A[q]}};no('price',/\d\s?(?:-|–|to)\s?(?:₹|\$|€|£|rs\.?)?\s?[\d,.]+(?:\s?\(?\d*\)?)?$|^(?:under|below|above|over)\b/i);for(const q of['delivery','returns','sizeswap','shoeswap'])no(q,BARE);no('payment',/you agree|confirm that|initiat|billing and|fraud|terms|charges?, typically/i);no('footMaterial',/^\W*water[- ]?(?:resist|proof|repel)/i);no('start',/subscribe|sign ?up|log ?in|notify|learn more|explore/i)}
 const maybe={},solo=terms&&!site.pages.some(p=>p.kind=='product');if(terms)for(const q of X.keys)if(QS[q].img||solo&&((QS[q].go||[]).includes('product')||q=='proof')||(QS[q].link||[]).some(k=>(site.failed||[]).includes(k)))maybe[q]=true;
 const facts=F.flatMap(p=>p.facts).filter(f=>!(terms&&/^(?:delivery|returns|sizeswap|shoeswap)$/.test(f.q)&&BARE.test(f.t))),has=(...k)=>k.some(x=>site.found.includes(x));
 return{cat,shop:!!terms,solo,audience:terms?byGoods(audience(site),catalogue(site)):'all',target:site.target||{},catalogue:terms?catalogue(site):[],terms,rules:site.pages.findIndex(p=>p.kind=='returns'),grasp:G,maybe,solved:{},nears:terms?Object.fromEntries(X.keys.map(q=>{const n=F.map(p=>p.near(q)).find(Boolean)||null;if(n&&level(q,n.t)<3){maybe[q]=true;return[q,null]}return[q,n]})):{},plan:X,qs:X.keys,label:PACKS[cat].l,thin:site.pages.reduce((a,p)=>a+p.sections.reduce((x,s)=>x+s.words,0),0)<120,pages,facts,topic:T,near:q=>F.map(p=>p.near(q)).find(Boolean)||null,hint:q=>F.some(p=>p.hint(q)),linked:Object.fromEntries(Object.entries(QS).filter(([,q])=>q.link).map(([k,q])=>[k,has(...q.link)]))}}
// Where people go to get each answer, best page first.
const GO=field('go');
// The one job each page has to do, and the questions that prove it.
export const JOB={home:['Say what this is and who it is for',['what','fit']],product:['Show how it works and what people get',['how','value']],collection:['Help people find the right thing',['fit','price']],pricing:['Make the cost clear and safe',['price','risk','policy']],proof:['Prove that real people are happy',['proof']],about:['Show who is behind it',['proof','contact']],returns:['Take the fear out of buying',['returns','delivery','policy']],signup:['Make the first step easy',['start','contact']],other:['Answer one question well',[]]};
// Which questions a page is marked on: the pack's main questions for that kind of page first, then the usual ones this crowd asks.
export function jobQs(kind,X){const own=X.domain.map(x=>x[0]).filter(q=>(QS[q].go||[])[0]==kind),usual=(JOB[kind]||JOB.other)[1].filter(q=>X.keys.includes(q));return[...new Set(kind=='product'||kind=='collection'||kind=='returns'?[...own,...usual]:[...usual,...own])].slice(0,kind=='product'?3:2)}

/* ---------- one visit ---------- */
// Leaving follows a falling-risk curve: the danger is highest in the first 10 seconds and flattens after about 30 (Liu, White & Dumais 2010).
const SHAPE=.6,SCALE=88,risk=(a,b)=>Math.pow(b/SCALE,SHAPE)-Math.pow(a/SCALE,SHAPE);
const SHORT={ // what they blurt out as they walk
 ok:field('ok'),bad:field('bad'),
 later:['Saving this for later.','I will come back.','Sending this to a friend.'],yes:['Okay, I am in.','Signing up.','Let us try it.']};
function visit(c,A,site){if(A.shop)return shopVisit(c,A,site);
 const T=TYPES[c.ti],r=rng(4000+c.id*29),stops=[],know={},cause={},end=-Math.log(Math.max(1e-6,c.temper)),w={what:.24,...c.minor,[c.q]:.36};
 // one in three visits to a shop starts on a product page (Contentsquare 2026); elsewhere we start everyone on the homepage
 const pi=site.shop?A.pages.findIndex(p=>p.kind=='product'):-1,E=pi>0&&c.trust<.33?pi:0;
 let H=0,t=0,fog=0,same=true,cur=null,pagesSeen=[E];const pick=a=>a[(c.id*5+stops.length*3)%a.length],plain=why=>why!='clarity'?why:stops.some(s=>A.pages[s.pg].secs[s.si].words>130)?'long':stops.some(s=>A.pages[s.pg].secs[s.si].jar)?'jargon':'busy',gone=(why)=>{why=plain(why);cur.flag=why=='busy'?'grey':'red';cur.why=why;cur.say=pick(SHORT.bad[why]);return done('left',why)};
 const add=(k,v)=>{cause[k]=(cause[k]||0)+v};
 function done(out,why){const cov=cover();return{stops,out,why,know,t:Math.round(t),cov,pg:cur.pg,si:cur.si,pagesSeen,blame:cause}}
 const cover=()=>Object.entries(w).reduce((s,[q,k])=>s+k*(know[q]?.s||0),0);
 function walk(pg,si){const s=A.pages[pg].secs[si],hero=pg==E&&!si,clar=E&&hero?Math.max(s.clar,.75):s.clar;cur={pg,si};stops.push(cur);let op=null;
  const secs=clamp(2.2+s.words*c.read/4.1,2.2,T.n=='Discovering'?9:20);
  if(hero){know.what={s:clar>.62?1:clar>.42?.65:.2,t:s.head,pg,si};fog=Math.max(0,.72-clar);if(clar>.62&&r()<.5)op=['ok','what'];else if(clar<.45)op=['bad','what']}
  else if(pg==E&&know.what.s<.65&&(s.A.how||s.clar>.6)){know.what={...know.what,s:.65};fog*=.5}
  for(const q in s.A){if(q!=c.q&&r()>.45+c.read)continue;let a=s.A[q];if(s.alts?.[q]?.length>1&&a.t[0]!='§'&&!a.pic)a=s.alts[q][(c.id*7+si)%s.alts[q].length];if(q=='fit'&&a.t[0]!='§'){const me=s.fits.find(f=>suits(c.who,f.aud||''));a=me||{...a,s:.35,other:true}}if(!know[q]||a.s>know[q].s){const fresh=!know[q]&&a.s>.5;know[q]={...a,pg,si};if(fresh&&(q==c.q||r()<.16))op=['ok',q]}}
  if(s.diff)same=false;
  const F={what:fog*(hero?3.4:1.7),jargon:s.jar?Math.min(1.2,s.jar*.22)+Math.max(0,s.hard-.25)*2:0,long:clamp((s.words-130)/220,0,1.3)};
  const screens=pg!=E?2:s.y,miss=!know[c.q]||know[c.q].s<.5;if(miss&&screens>1.2)F[c.q]=(A.linked[c.q]?.25:.6)*Math.min(3,screens)*.6;
  if(know[c.q]?.weak)F[c.q]=1.1;
  const b=risk(t,t+secs)/c.drive;H+=b*(1+Object.values(F).reduce((x,y)=>x+y,0));t+=secs;add('busy',b*(T.n=='Discovering'?.9:.22));for(const k in F)add(k,b*F[k]);
  if(!op){if(F.jargon>.6&&r()<.45)op=['bad','jargon'];else if(F.long>.5&&r()<.5)op=['bad','long'];else if(F[c.q]>.8&&r()<.3)op=['bad',c.q]}
  if(op){cur.flag=op[0]=='ok'?'green':'yellow';cur.why=op[1];cur.say=pick(SHORT[op[0]][op[1]]).replace('{t}',(know.price?.t||'').replace('§','')).replace(/^./,x=>x.toUpperCase())}
  return H<end}
 const worst=()=>{const k=Object.entries(cause).sort((a,b)=>b[1]-a[1])[0][0];return k=='busy'&&T.n!='Discovering'&&c.mood>.3&&(know[c.q]?.s||0)<.5?c.q:k};
 // most attention goes to the first two screens; few people go past the third (NN/g 2018)
 const home=A.pages[E].secs,reach=T.n=='Discovering'?1+c.depth*2.6:T.n=='Ready to buy'?1.6+c.depth*3:2+c.depth*5;
 for(let i=0;i<home.length;i++){if(i&&home[i].y>reach)break;if(!walk(E,i))return gone(worst());if(i>1&&know[c.q]?.s>.8&&know.start&&r()<.3)break}
 // people who want the rules or a phone number know to look at the very bottom
 if(QS[c.q].foot&&(know[c.q]?.s||0)<.5&&c.depth>.25){const i=home.findIndex((s,i)=>i>cur.si&&s.A[c.q]?.z=='foot');if(i>=0&&!walk(E,i))return gone(worst())}
 // then they follow the scent: the menu link that promises their missing answer
 const open=()=>Object.entries(w).filter(([q])=>q!='what'&&q!='clarity'&&(know[q]?.s||0)<.6).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 for(let k=0;k<T.pages;k++){if(T.n=='Discovering'&&c.mood<.72)break;const next=q=>{for(const k of(GO[q]||[]).concat('other')){const i=A.pages.findIndex((p,i)=>p.kind==k&&!pagesSeen.includes(i));if(i>=0)return i}return -1},q=open().find(q=>next(q)>=0);if(!q)break;
  const i=next(q);pagesSeen.push(i);const max=T.n=='Researching'?5:3;for(let j=0;j<Math.min(max,A.pages[i].secs.length);j++){if(!walk(i,j))return gone(worst());if((know[q]?.s||0)>.8&&j>0&&r()<.6)break}}
 if(know.what.s<.5)return gone('what');
 const k=know[c.q];if(!k||k.s<.5){if(!(A.linked[c.q]&&!A.pages.some(p=>GO[c.q].includes(p.kind)&&p.kind!='home')))return gone(c.q)}
 const cov=cover();
 if(c.will<T.buy*Math.pow(cov,1.7)*(know.start?1:.35)){cur.flag='gold';cur.why='yes';cur.say=pick(SHORT.yes);return done('signed','yes')}
 if(T.n!='Discovering'?cov>.62:cov>.7&&c.mood>.6){if(T.n=='Comparing'&&same&&c.mood<.45)return gone('same');cur.flag='blue';cur.why='later';cur.say=pick(SHORT.later);return done('later',open()[0]||'busy')}
 return gone(T.n=='Discovering'?'busy':open()[0]||'busy')}

/* ---------- one visit to a shop: look, judge, decide ---------- */
// people who watch the price notice the cheapest one
const cheap=t=>{const m=t.match(/(?:₹|\$|€|£|rs\.?)\s?([\d,]+)/i);return m?+m[1].replace(/,/g,''):1e9};
const REACH=[2.6,3.2,4.6,2.6],TRIPS=[4,4,4,2];
// Where a shopper expects an answer. Questions about the product belong on the product page, beside the price and the buy button,
// not in the footer, the reviews or the brand story. A missing answer is held against the shop at that place only.
const kindOf=(A,pg)=>A.pages[pg]?.kind;
const placeBonus=(A,q,pg)=>!aboutProduct(q)?0:kindOf(A,pg)=='product'?.6:/^(?:home|about)$/.test(kindOf(A,pg))?-.3:0;
// Where a shopper of a shop looks for each answer, in order. From our survey of where 33 Indian stores put them (size, fabric, care: product page;
// delivery and returns: top of the product page, then the returns page; contact: about page, returns page or footer) and Baymard's finding
// that shoppers look for the return policy on the product page.
export const RESEARCH=field('src');
export const PLACE={gone:['product'],returnfee:['product','returns'],nopayway:['product'],manyoffers:['home','product'],price:['product'],fakesale:['product'],proof:['product'],noreviews:['product'],lowrating:['product'],start:['product'],soldout:['product'],
 returns:['product','returns'],norefund:['product','returns'],delivery:['product','returns'],late:['product','returns'],shipcost:['product','returns'],payment:['product','returns'],nocod:['product','returns'],
 policy:['returns','product'],clash:['returns','product'],contact:['about','returns','foot'],service:['product','returns','about'],
 maker:['product','about'],handmade:['product','about'],crueltyfree:['product','about'],genuine:['product','about'],certs:['product','about'],thirdparty:['product','about'],suppLicence:['product','about'],ayuLicence:['product','about'],fssai:['product','about'],buyback:['product','returns'],bulk:['about','product','foot'],gifting:['product','about']};
export const placeOf=q=>PLACE[q]||(QS[q]&&aboutProduct(q)?['product']:null);
// If the menu does not say who the shop is for, the products do: when 7 in 10 products are named for women (or men), so is the shop.
const FOR_W=/\b(?:women'?s?|womens|ladies|for her|girls?|kurtis?|sarees?|lehengas?|dupattas?|blouses?|bras?|lingerie|anarkali)\b/i,FOR_M=/\b(?:men'?s|mens|for him|boys?|beard|boxers?|briefs?|trunks?)\b/i;
function byGoods(aud,cat){if(aud!='all'||!cat||cat.length<4)return aud;const w=cat.filter(x=>FOR_W.test(x.n)&&!FOR_M.test(x.n)).length,m=cat.filter(x=>FOR_M.test(x.n)&&!FOR_W.test(x.n)).length;return w>=cat.length*.7?'women':m>=cat.length*.7?'men':'all'}
export function homeOf(A,q,trip){if(!A.shop)return null;const L=placeOf(q);if(!L)return null;
 for(const k of L){if(k=='foot'){const pg=trip&&trip.length?trip[trip.length-1]:0,n=A.pages[pg].secs.length;return{pg,si:n-1}}
  const pg=A.pages.findIndex(p=>p.kind==k);if(pg<0||trip&&!trip.includes(pg))continue;const S=A.pages[pg].secs,i=S.findIndex(s=>s.A[q]&&s.A[q].s>=.5),j=k=='product'?S.findIndex(s=>s.A.price||s.A.start):0;return{pg,si:i>=0?i:Math.max(0,j)}}
 return null}
function shopVisit(c,A,site){const T=TYPES[c.ti],r=rng(4000+c.id*29),stops=[],know={},trip=[],at=k=>A.pages.findIndex(p=>p.kind==k),pi=at('product'),li=at('collection'),E=pi>0&&c.trust<.33&&c.ti<3?pi:0;let t=0,cur=null,diff=0;
 const pick=a=>a[(c.id*5+stops.length*3)%a.length],cap=x=>x.charAt(0).toUpperCase()+x.slice(1),need=q=>c.needs[q]||0,state=q=>judge(q,c,A,know).st,open=q=>{const s=state(q);return s=='miss'||s=='part'};
 const end=(out,why,o={})=>{const v=verdict(c,A,know);cur.flag=out=='signed'?'gold':out=='later'?'blue':'red';cur.why=out=='signed'?'yes':out=='later'&&o.kind?'later':why;cur.say=out=='signed'?pick(['Okay, I will take it.','Adding this to my bag.','This is the one.']):out=='later'?pick(SHORT.later):cap(pick(SHORT.bad[why]||['Not for me.']));
  return{stops,out,why,know,t:Math.round(t),cov:1-Math.min(1,v.loss/2),pg:cur.pg,si:cur.si,pagesSeen:trip,blame:{},led:v.led,room:v.room,loss:v.loss,...o}};
 function walk(pg,si){const s=A.pages[pg].secs[si];if(!trip.includes(pg))trip.push(pg);cur={pg,si};stops.push(cur);const was=Object.keys(c.needs).filter(q=>state(q)=='ok');know['@'+pg]=Math.max(know['@'+pg]??-1,si);
  t+=clamp(2.2+s.words*c.read/4.1,2.2,c.ti==3?9:18);if(pg==E&&!si)know.what={s:E||s.clar>.62?1:s.clar>.42?.65:.2,t:s.head,pg,si};
  for(const q in s.A){const w=need(q);if(!w&&r()>.35+c.read)continue;let a=s.A[q];if(s.alts?.[q]?.length>1&&a.t[0]!='§'&&!a.pic)a=q=='price'&&c.thrift>.45?[...s.alts[q]].sort((x,y)=>cheap(x.t)-cheap(y.t))[0]:s.alts[q][(c.id*7+si)%s.alts[q].length];if((a.lv||3)<3&&s.alts?.[q]){const L=s.alts[q].filter(f=>f.lv>a.lv);if(L.length)a=L[(c.id*7+si)%L.length]}const rank=(f,p)=>f.s+(f.lv||3)*.2+placeBonus(A,q,p);if(!know[q]||rank(a,pg)>rank(know[q],know[q].pg))know[q]={...a,pg,si}}
  for(const q in c.needs){const n=A.nears[q];if(n&&n.pg==pg&&n.si==si&&!know[q])know[q]={...n,s:.35}}
  if(s.diff)diff=1;const J=Object.keys(c.needs).filter(q=>!was.includes(q)),good=J.find(q=>state(q)=='ok'&&need(q)>.3),b=J.map(q=>judge(q,c,A,know)).find(x=>x.st=='bad');
  if(b){cur.flag='yellow';cur.why=b.why;cur.say=cap(pick(SHORT.bad[b.why]))}else if(good&&(need(good)>=.9||r()<.45)){const j=judge(good,c,A,know);cur.flag='green';cur.why=good;cur.say=cap(pick(SHORT.ok[good]).replace('{t}',(j.f?.t||know.price?.t||'').replace('§','')))}
  else if(si&&s.words>420&&r()<.25){cur.flag='yellow';cur.why='long';cur.say=pick(SHORT.bad.long)}
  else if(pg==E&&!si&&know.what.s<.5){cur.flag='yellow';cur.why='what';cur.say=pick(SHORT.bad.what)}}
 const down=(pg,max,stop)=>{const L=A.pages[pg].secs;for(let i=0;i<L.length;i++){if(i&&L[i].y>max)break;walk(pg,i);if(stop&&stop(i))return}};
 const foot=q=>{if(!QS[q].foot||!open(q))return;const L=A.pages[cur.pg].secs,i=L.findIndex((s,i)=>i>cur.si&&s.A[q]?.z=='foot');if(i>=0)walk(cur.pg,i)};
 // the page they land on
 down(E,E?5:REACH[c.ti]-1+c.depth*1.6);if(!E&&know.what.s<.5)return end('left','what');
 // then the way a person shops: the list, one product, and whatever page should hold the missing answer
 const settled=()=>!Object.keys(c.needs).some(q=>need(q)>=.5&&open(q));
 if(!E&&li>0&&(c.ti!=3||c.mood>.35))down(li,c.ti==2?3:1.8);
 if(!E&&pi>0)down(pi,c.ti==3?2.4:6,i=>i>1&&settled());
 const seenAll=()=>trip.length>=TRIPS[c.ti]+(c.due?1:0)+1;
 for(const[q]of Object.entries(c.needs).sort((a,b)=>b[1]-a[1])){if(c.needs[q]<.3||!open(q))continue;for(const k of[...(GO[q]||[]),...(q=='delivery'||q=='policy'||q=='returns'?['returns']:[]),'other']){if(seenAll()&&c.needs[q]<.8||!open(q))break;const i=at(k);if(i<0||trip.includes(i))continue;down(i,k=='returns'||k=='other'?9:5,()=>!open(q))}foot(q)}
 // for the question that decides it, most people scroll on until they find it; a few do not have the patience
 for(const[q,w]of Object.entries(c.needs)){if(w<.3||!open(q)||c.depth<.9-w*.8)continue;let best=null;A.pages.forEach((p,pg)=>{if(!trip.includes(pg)&&seenAll())return;p.secs.forEach((s,si)=>{const a=s.A[q];if(a&&a.s>=.55&&si>(know['@'+pg]??-1)&&s.y<9&&(!best||a.s>best.s))best={s:a.s,pg,si}})});if(best)walk(best.pg,best.si);
  // answers at the very end of a long page are found only by people who scroll all the way
  else if(c.depth>1.15-w*.8){const f=A.facts.find(f=>f.q==q&&f.si<0&&f.s>=.5&&(trip.includes(f.pg)||!f.pg));if(f){walk(f.pg,A.pages[f.pg].secs.length-1);know[q]={...f,si:A.pages[f.pg].secs.length-1};cur.flag='green';cur.why=q;cur.say=cap(pick(SHORT.ok[q]).replace('{t}',f.t))}}}
 const v=verdict(c,A,know),x=v.top;
 // go back to where the answer should be, so the red flag stands there and not wherever they happened to stop
 if(x&&(v.loss>v.room||x.cost>=.3)){const h=x.st=='bad'&&x.f&&x.f.pg!=null&&x.f.si>=0?{pg:x.f.pg,si:x.f.si}:homeOf(A,x.why&&PLACE[x.why]?x.why:x.q,trip);if(h&&(cur.pg!=h.pg||Math.abs(cur.si-h.si)>1))walk(h.pg,h.si)}
 // too much is missing, or something is wrong for this person
 // only what we can point at may cost a sale: a doubt we could not check makes a question, not an exit
 const sure=v.led.filter(l=>l.st!='part'||l.f&&!l.unseen).reduce((s,l)=>s+l.cost,0);
 if(x&&v.loss>v.room&&sure>v.room*.6&&!(x.st=='part'&&(!x.f||x.unseen)))return end('left',x.why);
 // one question is still open: they like it, but they will not pay yet
 if(x&&x.cost>=.3)return end('later',x.why);
 // everything they needed is settled
 if(c.ti==0)return end('signed','yes');
 const win=[A.terms.delivery&&A.terms.delivery.hi<=4,A.terms.freeAll||A.terms.freeOver&&A.terms.price&&A.terms.freeOver.min<=A.terms.price.amt,A.terms.back?.days>=7,v.trust,diff].filter(Boolean).length;
 if(c.ti==1)return win>=3||win==2&&c.will<.5?end('signed','yes'):end('later','same',{kind:'compare'});
 if(c.ti==2)return v.loss<.12&&win>=3&&c.will<.45?end('signed','yes'):end('later','busy',{kind:'research'});
 return v.loss<.12&&c.thrift>.4&&win>=2&&c.will<.4?end('signed','yes'):end('later','busy',{kind:'save'})}

/* ---------- the whole crowd, and what would change if you fixed one thing ---------- */
const copy=o=>({...JSON.parse(JSON.stringify(o)),near:o.near,hint:o.hint});// a person is better off when they buy, or at least plan to come back
const STEP={left:0,later:1,signed:2};
const ADDED=field('added');
const FIX={
 what:A=>{const s=A.pages[0].secs[0];s.clar=Math.max(s.clar,.9);s.fixed=true},
 jargon:A=>A.pages.forEach(p=>p.secs.forEach(s=>{s.jar=0;s.hard=Math.min(s.hard,.15)})),
 long:A=>A.pages.forEach(p=>p.secs.forEach(s=>{s.words=Math.min(s.words,110)})),
 same:A=>{A.pages[0].secs[0].diff=true}};
FIX.clarity=A=>{FIX.jargon(A);FIX.long(A);A.pages.forEach((p,pg)=>p.secs.forEach((s,si)=>s.A.clarity={q:'clarity',s:1,t:'',plain:true,pg,si}))};
for(const q in QS)if(!FIX[q])FIX[q]=A=>{const s=A.pages[0].secs[Math.min(1,A.pages[0].secs.length-1)];s.A[q]={s:1,t:'§'+ADDED[q]};A.linked[q]=true;A.facts.push({q,s:1,t:s.A[q].t,pg:0,si:A.pages[0].secs.indexOf(s)})};
// the limits: what a better promise would do
const everywhere=(A,k,t)=>A.pages.forEach(p=>{p.secs[0].A[k]={s:1,t}});for(const q in FIX){const was=FIX[q];if(QS[q]&&q!='what'&&q!='clarity')FIX[q]=A=>{was(A);if(A.shop)everywhere(A,q,'§'+ADDED[q])}}
for(const q in limits)FIX[q]=A=>{if(!A.terms)return;A.solved[q]=true;const T=A.terms,put=k=>everywhere(A,k,'§'+limits[q].added);if(q=='late')put('delivery');if(q=='norefund')for(const k of['returns','policy','sizeswap','shoeswap'])put(k);if(q=='noreviews'||q=='lowrating')put('proof');if(q=='nocod')put('payment');if(q=='soldout')delete T.soldOut};
export const ADVICE=field('advice');
const crowd=(P,A,site)=>P.map(c=>visit(c,A,site)),sum=V=>({signed:V.filter(v=>v.out=='signed').length,later:V.filter(v=>v.out=='later').length});
export function simulate(site,P,{patch=[],deep=true}={}){const A=analyse(site);patch.forEach(q=>FIX[q](A));casting(P,A.cat,A.plan,A);const V=crowd(P,A,site),n=sum(V),left=100-n.signed-n.later;
 const reach=A.pages.map((_,i)=>V.filter(v=>v.pagesSeen.includes(i)).length);
 const found={};for(const q of A.qs){if(q=='clarity'){const L=A.pages.flatMap(p=>p.secs),k=L.filter(s=>s.A.clarity).length/Math.max(1,L.length);found.clarity={state:k>.75?'yes':'part',plain:true,t:'',pg:0,si:0,saw:V.filter(v=>(v.know.clarity?.s||0)>=.5).length};continue}if(q=='what'){const s=A.pages[0].secs[0];found.what={state:s.clar>.62?'yes':s.clar>.42?'part':'no',t:s.head,pg:0,si:0};continue}
  const L=A.facts.filter(f=>f.q==q&&f.s>=.5).concat(q=='how'?A.pages.flatMap((p,pg)=>p.secs.flatMap((x,si)=>x.A.how?.pic?[{...x.A.how,pg,si}]:[])):[]),rank=f=>(f.low?50:0)-(q=='proof'&&/\d[\d,]*\s*(?:reviews|ratings)\b|\d\.\d\s?\(\s?\d/i.test(f.t)?30:0)+f.pg*6+(f.si<0?9:A.pages[f.pg].secs[f.si].y)-f.s*2-(f.t?1:0),b=L.sort((a,b)=>rank(a)-rank(b))[0],saw=V.filter(v=>(v.know[q]?.s||0)>=.5).length;
  const n=b||A.near(q);found[q]=b?{...b,saw,state:b.low||b.pg||b.z=='foot'||A.pages[b.pg].secs[Math.max(0,b.si)].y>2?'late':'yes'}:n?{...n,saw:0,state:'part'}:{state:A.hint(q)||QS[q].img?'part':'no',saw:0}}
 found.what.saw=V.filter(v=>v.know.what.s>=.6).length;
 const turn=V.map(()=>null),ranked=!deep?[]:Object.keys(FIX).filter(q=>A.shop?V.some(v=>v.out!='signed'&&v.why==q):moods[q]||A.qs.includes(q)&&q!='clarity').map(q=>{const B=copy(A);FIX[q](B);const W=crowd(P,B,site),m=sum(W);W.forEach((w,i)=>{if(V[i].why==q&&STEP[w.out]>STEP[V[i].out])turn[i]=w.out});const hit=V.filter(v=>v.out!='signed'&&v.why==q);
   const where={};hit.forEach(v=>{const k=v.pg+':'+v.si;where[k]=(where[k]||0)+1});const w=Object.entries(where).sort((a,b)=>b[1]-a[1])[0],at=w?w[0].split(':').map(Number):found[q]?.pg!==undefined?[found[q].pg,found[q].si]:[0,0];
   const say=A.shop&&limits[q]?V.map(v=>(v.led||[]).find(x=>x.why==q&&x.f?.t)?.f).find(Boolean):null;return{q,say:say?.t||'',signed:m.signed-n.signed,later:m.later-n.later,keep:m.signed+m.later-n.signed-n.later,blamed:hit.length,ids:hit.map(v=>V.indexOf(v)),pg:at[0],si:at[1]}}).filter(f=>f.keep>0||f.blamed>7||A.shop&&f.signed>0).sort((a,b)=>b.keep*2+b.blamed*.5+(A.shop?b.signed:0)-a.keep*2-a.blamed*.5-(A.shop?a.signed:0)),fixes=ranked.slice(0,3);
 // half the crowd came for this kind of website, so the best fix from its own pack always gets a place if it helps anyone
 const own=ranked.find(f=>A.plan.domain.some(x=>x[0]==f.q)&&f.keep>0);if(own&&fixes.length==3&&!fixes.some(f=>A.plan.domain.some(x=>x[0]==f.q)))fixes[2]=own;
 const all=fixes.length?(()=>{const B=copy(A);fixes.forEach(f=>FIX[f.q](B));return sum(crowd(P,B,site))})():n;
 const pages=A.pages.map((p,i)=>{const job=(JOB[p.kind]||JOB.other)[0],qs=jobQs(p.kind,A.plan),have=qs.map(q=>q=='what'?(p.secs[0].clar>.62?1:p.secs[0].clar>.42?.5:0):Math.max(0,...p.secs.map(s=>s.A[q]?.s||0))*(p.secs.findIndex(s=>(s.A[q]?.s||0)>.5&&s.y>2)>=0&&!p.secs.some(s=>(s.A[q]?.s||0)>.5&&s.y<=2)?.6:1)),score=have.length?have.reduce((a,b)=>a+b,0)/have.length:.5,lost=V.filter(v=>v.out=='left'&&v.pg==i),w={};lost.forEach(v=>w[v.why]=(w[v.why]||0)+1);
  return{job,qs:qs.map((q,j)=>({q,s:have[j]})),grade:score>.75?'yes':score>.35?'part':'no',reach:reach[i],lost:lost.length,why:Object.entries(w).filter(x=>x[0]!='busy').sort((a,b)=>b[1]-a[1])[0]?.[0]}});
 const why={};V.forEach(v=>{if(v.out=='left')why[v.why]=(why[v.why]||0)+1});
 V.forEach((v,i)=>v.turn=turn[i]);
 return{V,A,all,pages,patch,...n,left,fixable:left-(why.busy||0),why,reach,found,fixes}}

/* ---------- exit interviews: what each person says afterwards ---------- */
export const REASON=field('reason');
const WANT=field('want');
// Opinions only. Nothing in here makes a claim about the website.
const FEEL=field('feel'),SAW=field('saw'),NOUN=field('noun');
const FACTLINE={ // each line is only used when its condition has been checked
 absent:['I looked on {pages} and did not find {noun}.','I did not find {noun} on {pages}.'],
 page:['{t} is on your {label} page. I left before I opened it.','You do answer it, on the {label} page: {t}. I never got that far.'],
 below:['{t} is on {page}, further down than I went.','You do say {t}, but lower on {page} than I scrolled.'],
 passed:['{t} was on {page}. I scrolled straight past it.','I missed {t} on {page}.'],
 missed:['I did not notice {noun} on {pages}.'],
 other:['What I saw was {t}. I am a {who}.']};
// One person's answer. Every quote and every claim about the site is checked before it is spoken; if a check fails, the sentence is dropped.
export function interview(c,v,res,site){if(res.A.shop)return shopTalk(c,v,res,site);const A=res.A,pages=site.pages,who=c.who.charAt(0).toLowerCase()+c.who.slice(1),k=v.know,q=c.q,proof=[],depth={};
 v.stops.forEach(s=>depth[s.pg]=Math.max(depth[s.pg]??-1,s.si));const pl=i=>i?`the ${A.pages[i].label} page`:'the homepage',opened=v.pagesSeen.filter(i=>depth[i]!==undefined),nP=opened.length,where=nP==1?pl(opened[0]):`the ${nP} pages I opened`;
 let n=c.id*7+11;const g=a=>{n=(n*31+v.t+c.id)%9973;return a[n%a.length]},cap=x=>x.charAt(0).toUpperCase()+x.slice(1),Q=x=>x[0]=='§'?x.slice(1):`"${x.replace(/"/g,"'").replace(/(?<!\.)\.\.(?!\.)/g,'.').replace(/\s{2,}/g,' ')}"`;
 const real=f=>f&&f.t&&(f.t[0]=='§'||onPage(pages[f.pg],f.t)),keep=(f,role)=>{if(f.t[0]!='§'&&!proof.some(p=>p.t==f.t&&p.pg==f.pg))proof.push({t:f.t,pg:f.pg,si:f.si,box:f.box,by:f.by,lab:f.lab,role})};
 const fill=(a,o={})=>cap(g(a).replaceAll('a {who}',(/^[aeiou]/.test(who)?'an ':'a ')+who).replaceAll('{t}',o.t?Q(o.t):'').replaceAll('{noun}',o.noun||'').replaceAll('{pages}',where).replaceAll('{label}',o.label||'').replaceAll('{page}',o.page||''));
 const seen=f=>f.si>=0&&depth[f.pg]!==undefined&&f.si<=depth[f.pg];
 // something this person really passed and noticed
 const likes=Object.entries(k).filter(([x,a])=>x!='what'&&x!=v.why&&a.s>=.55&&!a.other&&!a.pic&&SAW[x]&&(a.z!='foot'||x==q)&&(x!='start'||q=='start')&&real(a)&&seen(a)).sort((a,b)=>(b[0]==q)-(a[0]==q)||((c.id+a[0].length)%3)-((c.id+b[0].length)%3))[0];
 const liked=()=>{if(!likes)return'';const[x,a]=likes;keep(a,'What they noticed');const by=a.by?`${a.by.split(',')[0]} says ${Q(a.t)}. That helped.`:fill(SAW[x],a);return a.lab&&onPage(pages[a.pg],a.lab)?by.replace(Q(a.t),`${Q(a.t)} next to ${Q(a.lab)}`):by};
 // the truth about a missing answer, for this exact visit
 function truth(y){const L=A.facts.filter(f=>f.q==y&&f.s>=.5&&real(f)),f1=L.filter(seen),f2=L.filter(f=>depth[f.pg]===undefined),f3=L.filter(f=>depth[f.pg]!==undefined&&!seen(f)),top=a=>a.sort((x,z)=>z.s-x.s||x.pg-z.pg||x.si-z.si)[0];
  if(y=='fit'){const o=k.fit?.other&&real(k.fit)&&seen(k.fit)?k.fit:null;if(o){keep(o,'What they saw instead');return fill(FACTLINE.other,o)}}
  if(y=='how'&&k.how?.pic)return'';
  const say=(list,o,role)=>{keep(o,role);return fill(list,{...o,label:A.pages[o.pg].label,page:pl(o.pg)})};
  if(f1.length)return say(FACTLINE.passed,top(f1),'They scrolled past this');if(f3.length)return say(FACTLINE.below,top(f3),'Further down than they went');if(f2.length)return say(FACTLINE.page,top(f2),'On a page they never opened');
  const m=res.found[y];return m?fill(m.state=='no'?FACTLINE.absent:FACTLINE.missed,{noun:NOUN[y]}):''}
 function reason(y){if(y=='busy')return['',g(FEEL.busy)];
  if(y=='what'){const h=k.what.t&&real({t:k.what.t,pg:k.what.pg})?k.what.t:'';if(h)proof.push({t:h,pg:k.what.pg,si:k.what.si,box:pages[k.what.pg].blocks.find(b=>norm(b.t)==norm(h))&&(b=>b.shut?null:[b.x,b.y,b.w,b.h])(pages[k.what.pg].blocks.find(b=>norm(b.t)==norm(h))),role:'The first thing they read'});return[h?`The first thing I read was ${Q(h)}.`:A.pages[opened[0]||0].secs[0].img>.4?'The first screen is mostly a picture. I did not catch a line that says what this is.':'I did not see a headline on the first screen.',g(FEEL.what)]}
  if(y=='jargon'){const w=[];v.stops.forEach(s=>A.pages[s.pg].secs[s.si].jw.forEach(x=>{if(!w.some(y=>norm(y.x)==norm(x)))w.push({x,s})}));w.slice(0,2).forEach(({x,s})=>{const b=pages[s.pg].blocks.find(b=>b.s==s.si&&norm(b.t).includes(norm(x)));if(b)proof.push({t:x,pg:s.pg,si:s.si,box:b.shut?null:[b.x,b.y,b.w,b.h],role:'Buzzword they read'})});return[w.length?`I read ${w.slice(0,2).map(y=>Q(y.x)).join(' and ')}.`:'',g(FEEL.jargon)]}
  if(y=='long'){const s=v.stops.map(s=>({s,w:A.pages[s.pg].secs[s.si].words})).sort((a,b)=>b.w-a.w)[0];return[`One section of ${pl(s.s.pg)} has about ${Math.round(s.w/10)*10} words.`,g(FEEL.long)]}
  if(y=='same'){const d=A.facts.find(f=>f.q=='diff'&&real(f)&&!seen(f));if(d)keep(d,'On the site, but they never saw it');return[d?`You do say ${Q(d.t)} on ${pl(d.pg)}. I never saw it.`:`I looked on ${where} for one line on how you differ from the others.`,g(FEEL.same)]}
  return[truth(y),g(FEEL[y])]}
 const T=A.topic,better=T.line&&!T.lineShown&&onPage(pages[0],T.line)?T.line:'',spot=y=>A.facts.filter(f=>f.q==y&&f.s>=.5&&real(f)&&f.t[0]!='§').sort((a,b)=>b.s-a.s)[0];
 const todo=y=>{if(y=='busy')return'Probably nothing, today.';if(y=='what')return better?`Your own page title is clearer: ${Q(better)}. Put that on the first screen.`:g(ASK.what);const f=spot(y);return f?`Move ${Q(f.t)} higher. It is ${f.pg?`on ${pl(f.pg)}`:'too far down the homepage'} now.`:g(ASK[y])};
 const pack=o=>({...o,text:o.text.filter(Boolean),proof,checked:{pages:pages.length,words:pages.reduce((a,p)=>a+p.sections.reduce((x,s)=>x+s.words,0),0)}});
 if(v.out=='signed'){const a=k[q];if(a&&real(a))keep(a,'What settled it');return pack({head:'Signed up',tone:'gold',text:[fill(WANT[q]),a&&real(a)&&!a.pic?`I found ${Q(a.t)} on ${pl(a.pg)}, and that settled it.`:liked()||'I saw enough to give it a go.',g(['I was choosing something this week anyway.','If it is bad, I will leave. Simple.','So I took the next step.'])],keep:g(['Make the first five minutes after signup easy.','Now do what the page promised.','Send me one useful email, not ten.']),back:g(['I am already in. Do not lose me on day two.','A quick hello from a real person.','Show me one thing to do first.'])})}
 if(v.out=='later'){const l=liked();return pack({head:'Would come back',tone:'blue',text:[fill(WANT[q]),l||'Most of my questions were answered.',v.why!='busy'&&v.why!='what'?truth(v.why):'',g(['I need to show it to someone else first.','I want to look at one more option.','Not today, but I saved the link.','It is on my shortlist.'])],keep:v.why=='busy'?'Give me a reason to act now, or an easy way to save this.':todo(v.why),back:g(T2[c.ti])})}
 const l=v.why=='what'?'':liked(),[fact,feel]=reason(v.why);return pack({head:REASON[v.why],tone:v.why=='busy'?'grey':'red',text:[v.why=='busy'?'':fill(WANT[q]),l,fact,feel],keep:todo(v.why),back:g(BACK[v.why])})}
// A shopper explains the decision from their own list: what they needed, what they read, and what that meant for them.
function shopTalk(c,v,res,site){const A=res.A,pages=site.pages,proof=[],T=A.terms;let n=c.id*7+11;const g=a=>{n=(n*31+v.t+c.id)%9973;return a[n%a.length]},cap=x=>x.charAt(0).toUpperCase()+x.slice(1),Q=x=>x[0]=='§'?x.slice(1):`"${x.replace(/"/g,"'").replace(/(?<!\.)\.\.(?!\.)/g,'.').replace(/\s{2,}/g,' ').replace(/(?<!\.)[.,;:]+$/,'')}"`,pl=i=>i?`the ${A.pages[i].label} page`:'the homepage',deep=p=>v.know['@'+p]??-1;
 const real=f=>f&&f.t&&(f.t[0]=='§'||onPage(pages[f.pg],f.t)),keep=(f,role)=>{if(f.t[0]!='§'&&!proof.some(p=>p.t==f.t&&p.pg==f.pg))proof.push({t:f.t,pg:f.pg,si:f.si,box:f.box,by:f.by,lab:f.lab,role})};
 const wish=c.wish&&deep(c.wish.pg)>=0?c.wish:null,told=wish&&(c.id%5<2||c.q=='price'),item=T.price?(T.price.cur.length>1?T.price.cur+' ':T.price.cur)+T.price.amt.toLocaleString('en-IN'):'this price',where=v.pagesSeen.length==1?pl(v.pagesSeen[0]):`the ${v.pagesSeen.length} pages I opened`,fill=(a,o={})=>cap(g(a).replaceAll('{who}',c.who.toLowerCase()).replaceAll('{t}',o.t?Q(o.t):'').replaceAll('{due}',c.due?c.due[2]:'soon').replaceAll('{item}',wish?wish.price:item).replaceAll('{thing}',told?'It':wish?Q(wish.n):'The one I opened').replaceAll('{t2}',o.t2?Q(o.t2):'').replaceAll('{noun}',o.noun||'').replaceAll('{pages}',o.where||where).replaceAll('{label}',o.label||'').replaceAll('{page}',o.page||''));
 const goods=v.led.filter(x=>x.st=='ok'&&real(x.f)&&!x.f.pic&&!(told&&x.q=='price')).sort((a,b)=>b.w-a.w),say=x=>x.f.by?`${x.f.by.split(',')[0]} says ${Q(x.f.t)}`:Q(x.f.t),liked=(k=1)=>{const L=goods.filter((x,i,a)=>a.findIndex(y=>norm(y.f.t)==norm(x.f.t))==i).slice(0,k);if(!L.length)return'';L.forEach(x=>keep(x.f,'What they liked'));return L.length>1?`I found ${say(L[0])} and ${say(L[1])}.`:L[0].f.by?say(L[0])+'. That helped.':`I found ${say(L[0])} on ${pl(L[0].f.pg)}.`};
 // the exact truth about what is missing, for this visit
 const gap=q=>{const x=v.led.find(x=>x.why==q||x.q==q),f=x?.f;if(limits[q]&&real(f)){keep(f,'What decided it');if(f.other)keep(f.other,'The other page');return fill(limits[q].line,f)}
  if(q=='delivery'&&real(f)&&c.due){keep(f,'What they read');return`I read ${Q(f.t)}. That does not tell me if it arrives ${c.due[2]}.`}
  // a claim or a bare heading is not the answer they came for
  if(x?.unseen){if(real(f))keep(f,'The closest thing they found');return`${real(f)?`I read ${Q(f.t)}. `:''}I wanted ${wanted(q)||NOUN[q]||'one more detail'}, and no product page opened for me.`}
  if(x?.place&&real(f)){keep(f,'Found, but not where they looked');return`${Q(f.t)} is on ${pl(f.pg)}. I looked at the product details first and it was not there.`}
  if(x?.vague&&real(f)&&wanted(q)){keep(f,'A claim, not an answer');return`You say ${Q(f.t)}. I wanted ${wanted(q)}.`}
  const L=A.facts.filter(a=>a.q==q&&a.s>=.5&&a.lv!=1&&real(a)),more=L.filter(a=>a.si>deep(a.pg)).sort((a,b)=>b.s-a.s)[0];if(more){keep(more,'On the site, but they did not reach it');return deep(more.pg)<0?fill(FACTLINE.page,{...more,label:A.pages[more.pg].label}):fill(FACTLINE.below,{...more,page:pl(more.pg)})}
  if(x?.label&&real(f)&&wanted(q)){keep(f,'Only a heading');return`There is a heading that says ${Q(f.t)}, but I could not see ${wanted(q)}.`}
  if(real(f)){keep(f,'The closest thing they found');return`The closest I found was ${Q(f.t)} on ${pl(f.pg)}. It did not settle it.`}
  const m=res.found[q],h=homeOf(A,q,v.pagesSeen);return fill(m&&m.state!='no'?FACTLINE.missed:FACTLINE.absent,{noun:NOUN[q]||'an answer',where:h?'the product details':''})};
 const spot=q=>A.facts.filter(f=>f.q==q&&f.s>=.5&&real(f)&&f.t[0]!='§'&&f.si>deep(f.pg)).sort((a,b)=>b.s-a.s)[0],todo=q=>{if(v.led.some(x=>x.q==q&&x.unseen))return`Check that your product page shows ${wanted(q)||NOUN[q]||'this'}.`;const x=v.led.find(x=>x.q==q&&x.st=='part'&&(x.vague||x.label));if(x&&wanted(q))return`Show ${wanted(q)}.`;if(q=='what')return A.topic.line&&!A.topic.lineShown&&onPage(pages[0],A.topic.line)?`Your own page title is clearer: ${Q(A.topic.line)}. Put that on the first screen.`:g(ASK.what);const f=spot(q);return f?`Move ${Q(f.t)} higher. It is ${f.pg?`on ${pl(f.pg)}`:'too far down the homepage'} now.`:g(ASK[q]||['Nothing to fix.'])};
 const also=v.led.filter(x=>x.cost>=.3&&x.why!=v.why&&x.why!=v.led[0]?.why)[0],list=v.led.map(x=>({q:x.q,n:QS[x.q]?.n||cap(limits[x.q]?.reason||x.q),st:x.st,w:x.w,want:x.vague||x.label?wanted(x.q):'',t:real(x.f)&&x.f.t[0]!='§'?x.f.t:'',box:x.f?.box,pg:x.f?.pg,si:x.f?.si,why:x.why}));
 const pack=o=>({...o,text:o.text.filter(Boolean),proof,list,turn:v.turn,checked:{pages:pages.length,words:pages.reduce((a,p)=>a+p.sections.reduce((x,s)=>x+s.words,0),0)}}),asked=WANT[c.q]?fill(WANT[c.q]):'',want=told?`${c.forOther?'I wanted':'I had my eye on'} ${Q(wish.n)} at ${wish.price}${c.forOther?' for someone at home':''}. ${asked}`:asked;
 if(v.out=='signed')return pack({head:'Would buy',tone:'gold',text:[want,liked(2)||'Everything I checked was clear.',g(['That was all I needed, so I would buy it.','Nothing left to ask. I would order.','It does what I came for. I am in.'])],keep:g(['Deliver what the page promised.','Keep the answers this easy to find.','Send me one useful update, not ten.']),back:g(['A good first order.','An easy way to order the same thing again.','Remember what I bought.'])});
 const dated=v.why=='delivery'&&c.due&&c.due[1]<15;
 if(v.out=='later'){if(v.kind)return pack({head:'Would come back',tone:'blue',text:[want,liked(2),v.kind=='compare'?g(['It is on my shortlist. I have one more shop to check before I pay.','Good so far. I want to put it next to the other one.']):v.kind=='research'?g(['I have what I need. I will buy when I am ready.','I learned enough to decide later.']):g(['I was not buying today, but I saved this one.','I like it. I will remember this shop.'])],keep:v.kind=='compare'?(A.facts.some(f=>f.q=='diff')?'Show me how you compare with the others, honestly.':g(ASK.same)):v.kind=='research'?'Let me save my choice, so I can pick it up again.':'Give me an easy way to save it.',back:g(T2[c.ti])});
  return pack({head:'Would come back',tone:'blue',text:[want,liked(),gap(v.why),g(['I like it. I just need that answered before I pay.','That is the only thing stopping me today.','If someone answers that, I will order.'])],keep:dated?limits.late.ask[1]:todo(v.why),back:g(BACK[v.why]||T2[c.ti])})}
 if(v.why=='what'){const h=v.know.what;if(h?.t&&real(h))keep({...h,box:(b=>b&&!b.shut?[b.x,b.y,b.w,b.h]:null)(pages[h.pg].blocks.find(b=>norm(b.t)==norm(h.t)))},'The first thing they read');return pack({head:REASON.what,tone:'red',text:[h?.t&&real(h)?`The first thing I read was ${Q(h.t)}.`:'I did not see a line that says what this shop sells.','I looked at the menu and the first products too.',g(FEEL.what)],keep:todo('what'),back:g(BACK.what)})}
 return pack({head:REASON[v.why],tone:'red',text:[want,c.ti&&goods[0]&&goods[0].w>=.5?liked():'',also&&also.st!='part'?(limits[also.why]&&real(also.f)?(keep(also.f,'Also counted against it'),fill(limits[also.why].line,also.f)):`I was looking for ${NOUN[also.q]||'one more answer'} too.`):'',gap(v.why),g(dated?limits.late.feel:FEEL[v.why])],keep:dated?limits.late.ask[1]:todo(v.why),back:g(BACK[v.why])})}
// Returning visitors convert better than new ones (2.9% against 1.7%, Contentsquare 2026), so every exit also says what would bring that person back.
const T2=[['Answer my question within a day and I will buy.','Keep my place, so I do not have to start again.'],['Send me one page that compares you with the other two.','Tell me before the price changes.'],['One short email in a week, with the answer and nothing else.','A page I can forward to my boss.'],['Post something worth sharing. I will click it.','A good reason to act this month.']];
const BACK=field('back');
// After the fixes, the same person explains what changed.
export function changed(c,before,after){if(before.out=='signed'||before.out==after.out&&before.why==after.why)return'';const was=before.out=='later'?'Last time I only saved it.':before.why=='busy'?'Last time I drifted off.':`Last time I left because I ${ALL[before.why].was}}.`;return was+' '+(after.out=='signed'?'This time I would buy.':after.out=='later'?'This time I saved it, and I will be back.':before.out=='later'?'This time I left.':'This time I got further, but I still left.')}
const ASK=field('ask');

export const SOURCES=[
 ['People decide fast','The chance of leaving is highest in the first 10 seconds and flattens after about 30. Based on 2 billion page visits.','Nielsen Norman Group on Microsoft Research','https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/'],
 ['The top gets the attention','57% of viewing time goes to the first screen and 74% to the first two.','Nielsen Norman Group, 2018','https://www.nngroup.com/articles/scrolling-and-attention/'],
 ['People barely read','Visitors read about 20% of the words on a page, 28% at most.','Nielsen Norman Group, 2008','https://www.nngroup.com/articles/how-little-do-users-read/'],
 ['Price is the first question','Price was the top information need, and people left sites that hid it.','Nielsen Norman Group, 2013','https://www.nngroup.com/articles/show-price/'],
 ['Many were never going to buy','42% of US shoppers abandoned a cart because they were just browsing. 19% did not trust the site with their card.','Baymard, 2026','https://baymard.com/blog/cart-abandonment-rate'],
 ['Simple words win','Software pages written at a 5th to 7th grade level converted at 12.9%. Professional-level pages converted at 2.1%.','Unbounce','https://unbounce.com/conversion-benchmark-report/saas-conversion-rate/'],
 ['Rivals blur together','64% of B2B buyers found it hard to tell vendors apart from their websites.','Wynter, 2026 (100 people)','https://wynter.com/research/b2b-vendor-differentiation-survey'],
 ['Other people matter','97% of consumers read reviews for local businesses.','BrightLocal, 2026','https://www.brightlocal.com/research/local-consumer-review-survey/'],
 ['Why carts are dropped','Extra costs 40%, slow delivery 20%, no trust in the site 19%, a poor returns policy 13%. So our shoppers weigh delivery cost, dates, trust and returns against their own situation.','Baymard, 2026','https://baymard.com/blog/cart-abandonment-rate'],
 ['Not everyone starts at home','One in three visits starts on a product page, and nearly two-thirds of those leave from it.','Contentsquare, 2026','https://contentsquare.com/blog/digital-experience-benchmark-statistics-2026/'],
 ['Reviews matter most when it costs more','Showing reviews raised sales by 190% for cheaper products and 380% for expensive ones. Buying peaked at ratings between 4.0 and 4.7.','Spiegel Research Center, Northwestern','https://spiegel.medill.northwestern.edu/How-Online-Reviews-Influence-Sales'],
 ['Shoppers check returns early','60% of surveyed shoppers look for the returns policy on the product page. 44% of sites do not show it there.','Baymard','https://baymard.com/research/product-page'],
 ['Second visits are worth more','Returning visitors converted at 2.9%, new visitors at 1.7%.','Contentsquare, 2026','https://contentsquare.com/blog/digital-experience-benchmark-statistics-2026/'],
 ['Simulated people are too nice','AI-simulated users were more cooperative and positive than 451 real people. So ours follow rules and can simply lose interest.','Zhou and others, 2026','https://arxiv.org/abs/2603.11245']];

// Every lookup a question needs, so one test can prove nothing is missing.
export const TABLES={QS,REASON,ADVICE,FIX,OK:SHORT.ok,BAD:SHORT.bad,WANT,FEEL,SAW,NOUN,ASK,BACK,GO,ADDED,WAS:field('was')};
