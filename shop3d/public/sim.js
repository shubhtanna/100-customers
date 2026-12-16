import {readFacts,topic,onPage,norm} from './facts.js';
// The 100 customers: who they are, what they need to know, and why each one stays or leaves.
// Evidence behind the numbers: see ../../RESEARCH.md. Lines marked GUESS are our own assumptions.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- how ready they are ---------- */
// 42% "just looking" echoes Baymard (42% of US shoppers abandoned a cart because they were only browsing). The other shares are GUESS.
// drive: how much friction they forgive. read: share of words read (people read about 20%, at most 28%). buy: chance to act when every question is answered.
export const TYPES=[
 {n:'Ready to buy',c:8,drive:2.5,read:.24,buy:.6,pages:4,shirt:'#ff6fa3'},
 {n:'Comparing',c:24,drive:1.65,read:.26,buy:.2,pages:4,shirt:'#23b5a4'},
 {n:'Researching',c:26,drive:1.35,read:.28,buy:.07,pages:4,shirt:'#f4ecff'},
 {n:'Just looking',c:42,drive:.8,read:.16,buy:.02,pages:1,shirt:'#ffc21a'}];

/* ---------- the questions in their heads ---------- */
export const QS={
 what:{n:'What is this?',need:'what it actually does'},
 fit:{n:'Is it for someone like me?',need:'whether it is meant for someone like me'},
 value:{n:'What will I get?',need:'what result I would get'},
 how:{n:'How does it work?',need:'how it works in practice'},
 price:{n:'What does it cost?',need:'the price'},
 proof:{n:'Can I trust it?',need:'proof that real people use it'},
 risk:{n:'What if it goes wrong?',need:'a trial, refund or easy way out'},
 start:{n:'How do I start?',need:'a clear way to start'}};
// Each person has one question that decides it. Price comes first because NN/g found it is the top information need. Exact split is GUESS.
const DECIDER=[['price',27],['proof',20],['fit',15],['how',14],['value',11],['risk',8],['start',5]];

/* ---------- who they are, by kind of website ---------- */
const CAST={
 software:{l:'a software website',re:/\b(teams?|workflow|software|app|dashboard|integrations?|projects?|crm|automation|saas|workspace|collaborat\w+|api|agents?)\b/gi,
  who:['Founder of a six-person startup','HR manager','Operations lead','Marketing manager','Freelance designer','Sales head','Agency owner','IT admin','Product manager','Finance controller','Support team lead','Consultant'],
  why:['{boss} asked for three options by Friday.','The current tool got too expensive.','The team is growing and the spreadsheet broke.','A friend mentioned it over lunch.','Lost a whole day to manual work last week.','A renewal is coming up next month.','Saw a screenshot of it in a group chat.','New in the job and fixing the tool mess.']},
 shop:{l:'a shopping website',re:/\b(add to (?:cart|bag)|cart|shipping|delivery|free returns?|shop now|collections?|bestsellers?|size|sale|buy now|checkout)\b/gi,
  who:['College student','New parent','Office worker','Gift buyer','Homemaker','Bargain hunter','First-time online buyer','Repeat online shopper','Retired teacher','Hostel roommate','Freelancer','Small shop owner'],
  why:['Needs a gift by Saturday.','Saw a reel about it last night.','The old one broke this morning.','Has the same thing open in two other tabs.','Payday was yesterday.','A cousin swears by it.','Got burned by a fake shop last year.','Scrolling in bed.']},
 money:{l:'a money or payments service',re:/\b(payments?|bank\w*|loans?|invoices?|upi|payroll|settlements?|insurance|invest\w*|tax|accounts?|cards?|credit)\b/gi,
  who:['Shop owner','Freelancer','Finance manager','D2C brand founder','Accountant','Tutor who takes online fees','Restaurant owner','NGO treasurer','Startup CFO','Travel agent','Clinic manager','Online seller'],
  why:['Customers keep asking for another way to pay.','The current provider held money for a week.','The accountant said to switch before the quarter ends.','Opening a second branch.','Fees felt too high last month.','A client refused to pay by cash.','Comparing three providers tonight.','Read about it in a newsletter.']},
 learn:{l:'an education website',re:/\b(courses?|learn\w*|students?|curriculum|certificat\w+|lessons?|mentors?|admissions?|classes|batch|teachers?|school|university)\b/gi,
  who:['Final-year student','Parent of a teenager','Career switcher','Team trainer','School teacher','Working professional','First-year student','Self-taught coder','Hobby learner','Placement coordinator','Recent graduate','Homeschooling parent'],
  why:['Placements start in two months.','Wants a job that is not this one.','A classmate joined last year.','Got a discount code in the mail.','Failed the last exam.','The boss will pay for one course.','Comparing four programmes.','Curious after a podcast.']},
 service:{l:'a service business',re:/\b(our services|book (?:a|an|your)|appointment|quote|clinic|agency|studio|restaurant|menu|location|opening hours|call us|consultation|clients?)\b/gi,
  who:['Homeowner','Office manager','Small shop owner','Busy parent','Event planner','New in town','Property manager','Startup founder','Marketing head','Retired engineer','Cafe owner','Bride-to-be'],
  why:['Needs someone this week.','The last one never showed up.','A neighbour recommended them.','Collecting three quotes.','Found them on the map.','The boss wants it sorted by Monday.','Planning for next month.','Just checking who is around.']},
 general:{l:'a general website',re:/$^/g,
  who:['Student','Founder','Office worker','Freelancer','Parent','Shop owner','Teacher','Designer','Manager','Engineer','Writer','Retired banker'],
  why:['A friend sent the link.','Saw it on social media.','Searching for something like this.','Clicked an ad by accident.','Comparing a few options.','Read about it this morning.','Heard the name at work.','Has ten minutes to spare.']}};
const NAMES='Riya,Arjun,Meera,Kabir,Ananya,Dev,Ishaan,Tara,Rohan,Zoya,Nikhil,Priya,Vikram,Sana,Aditya,Neha,Farhan,Kavya,Manav,Diya,Maya,Omar,Lucia,Ken,Amara,Jonas,Mei,Sofia,Tariq,Elena,Samir,Pooja,Harsh,Nisha,Yash,Leela,Imran,Gauri,Varun,Aisha,Chloe,Mateo,Hana,Felix,Noor,Pablo,Ines,Raj,Simran,Kiran'.split(',');
export function people(){const r=rng(101),P=[],dec=DECIDER.flatMap(([q,n])=>Array(n).fill(q));
 const mix=a=>{for(let i=a.length-1;i;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};mix(dec);
 TYPES.forEach((t,ti)=>{for(let i=0;i<t.c;i++)P.push({ti,skin:['#f3c9a2','#d99f6c','#b97a48','#8a5530','#6b3f24'][r()*5|0],hair:['#1c1014','#3a1d12','#5b2e12','#8f8790'][r()*r()*4|0],mood:r(),temper:r(),will:r(),depth:r(),drive:t.drive*(.75+r()*.5),read:t.read*(.7+r()*.6),trust:r(),role:r()*12|0,story:r()*8|0})});
 mix(P);P.forEach((p,i)=>{p.id=i;p.q=dec[i];p.name=NAMES[i%50]+(i<50?'':' '+'KSMBTRDPLN'[i%10]+'.')});return P}
// Shoppers care about price, trust and returns first (Baymard); business buyers weigh fit and how it works more. Exact splits are GUESS.
const ASKS={shop:[['price',32],['proof',24],['risk',19],['value',14],['start',5],['fit',4],['how',2]],service:[['price',28],['proof',28],['value',12],['how',10],['start',10],['fit',6],['risk',6]],learn:[['price',26],['proof',24],['value',20],['fit',10],['how',8],['risk',6],['start',6]]};
const MINOR={shop:{fit:.02,how:.02,risk:.11,proof:.11,value:.07,price:.12,start:.05},service:{fit:.03},learn:{fit:.05}};
export function casting(P,cat){const k=CAST[cat];const dec=(ASKS[cat]||DECIDER).flatMap(([q,n])=>Array(n).fill(q));P.forEach((p,i)=>{p.q=dec[(i*37+11)%100];p.minor=MINOR[cat]||{}});P.forEach(p=>{p.who=k.who[p.role];p.because=k.why[p.story].replace('{boss}',['The boss','Their manager','The founder'][p.id%3])})}

/* ---------- reading the website ---------- */
const JARGON=/\b(reimagin\w*|future of|intelligent|synerg\w*|revolution\w*|seamless\w*|next[- ]gen\w*|empower\w*|innovat\w*|ecosystem|holistic|disrupt\w*|leverag\w*|cutting[- ]edge|world[- ]class|transform\w*|paradigm|unlock\w*|elevat\w*|ai[- ]powered|redefin\w*|scalable|frictionless|supercharg\w*|orchestrat\w*|best[- ]in[- ]class|end[- ]to[- ]end|robust|streamlin\w*)\b/gi;
const VERB=/^(run|send|sell|get|book|make|track|pay|learn|build|find|order|hire|save|buy|ship|write|fix|cook|eat|watch|turn|stop|grow|create|plan|share|meet|rent|try|manage|launch|design|collect|accept|start|see)\b/i;
const wc=s=>s.trim()?s.trim().split(/\s+/).length:0;
const syl=w=>{w=w.toLowerCase().replace(/[^a-z]/g,'');if(w.length<4)return 1;return Math.max(1,(w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').match(/[aeiouy]{1,2}/g)||[]).length)};
export function hard(t){const w=t.split(/\s+/).filter(x=>/^[a-z'’-]{2,}[.,!?:;]?$/i.test(x));return w.length<12?0:w.filter(x=>syl(x)>=3).length/w.length}
export function clarity(head,sub=''){const k=wc(head);if(!k)return .2;const both=head+' '+sub;return clamp((50-(head.match(JARGON)||[]).length*16-(sub.match(JARGON)||[]).length*6+(k>4&&VERB.test(head.trim())?14:0)+(/\d/.test(head)?8:0)+(/\b(you|your)\b/i.test(both)?6:0)+(/\bfor (?:\w+ ){0,3}\w*(?:s|people|business|work)\b/i.test(both)?10:0)+(wc(sub)>5&&wc(sub)<45?12:0)-Math.max(0,k-13)*3-(k<3?26:k<5?14:0)-Math.max(0,hard(both)-.22)*70)/100,.02,.98)}
// Plain-language notes on one headline, using the same rules the crowd uses.
export function headline(t){const k=wc(t),j=[...new Set((t.match(JARGON)||[]).map(x=>x.toLowerCase()))],o=[];if(!k)return{score:0,notes:['Type a headline first.']};if(j.length)o.push(`Buzzword: "${j.slice(0,2).join('", "')}". Say it the way a customer would.`);if(k<5)o.push('Too short to explain what you sell.');if(k>13)o.push(`${k} words is long. Aim for twelve or fewer.`);if(!/\b(you|your)\b|\bfor (?:\w+ ){0,3}\w+/i.test(t))o.push('It does not say who it is for.');if(!/\d/.test(t)&&!VERB.test(t.trim()))o.push('Add a number or a clear action, such as "in 12 minutes" or "Send invoices".');const score=clarity(t);if(!o.length)o.push(score>.62?'Clear and specific. Keep it.':'Close. Make the result more concrete.');return{score,notes:o.slice(0,2)}}
// Older test pages have no blocks; build them from the section text so every page goes through the same checks.
const blocksOf=p=>p.blocks||(p.blocks=p.sections.flatMap((s,i)=>s.text.split(' | ').map((t,k)=>({t,x:60,y:s.y+40+k*60,w:700,h:40,f:t===s.head?40:17,z:'main',k:t===s.head?(i?'head':'h1'):(s.buttons||[]).includes(t)?'btn':'text',s:i}))));
// Which kinds of visitor a job belongs to, so "for students" does not count for a sales head.
const AUD=[[/founder|startup/i,/start-?up|founder|small|entrepreneur|compan|business|team/],[/student|graduate|hostel|coder|switcher/i,/student|graduate|beginner|learner|developer/],[/parent|homemaker|bride/i,/parent|famil|kids|women|school/],[/teacher|trainer|tutor|coordinator/i,/teacher|school|student|team|professional/],[/freelanc|consultant|designer|writer/i,/freelanc|creator|designer|professional|small|agenc/],[/shop|cafe|restaurant|seller|brand|clinic|travel/i,/shop|seller|brand|merchant|retail|restaurant|clinic|small|business/],[/hr|head|lead|manager|cfo|finance|admin|accountant|treasurer|agency|office|engineer|it /i,/team|compan|business|enterprise|organi|manager|professional|agenc|developer/]];
const suits=(who,aud)=>AUD.some(([a,b])=>a.test(who)&&b.test(aud));
export function analyse(site){site.pages.forEach(blocksOf);const F=readFacts(site),T=topic(site),all=site.pages.map(p=>p.sections.map(s=>s.text).join(' ')).join(' ').slice(0,30000),self=((site.pages[0].title||'')+' '+(site.pages[0].desc||'')+' ').repeat(6);
 let cat='general',best=7;if(site.shop||/\bonline shopping\b|\bshop (?:for|online)\b|\bbuy \w+ online\b/i.test(self))cat='shop';else for(const k in CAST){const n=((self+all).match(CAST[k].re)||[]).length*(k=='shop'?1.6:k=='software'?.75:1);if(n>best){best=n;cat=k}}
 if(F.flatMap(p=>p.facts).filter(x=>x.q=='price').length>14&&/\b(deals?|coupons?|shop|store|buy|shoes|fashion|discounts?)\b/i.test(self))cat='shop';
 const pages=site.pages.map((p,pg)=>({kind:p.kind,label:p.label,secs:p.sections.map((s,i)=>{const mine=F[pg].facts.filter(f=>f.si==i),A={};for(const f of mine)if(f.q!='diff'&&f.q!='fit'&&(!A[f.q]||f.s>A[f.q].s))A[f.q]=f;const alts={};for(const q in A)alts[q]=mine.filter(f=>f.q==q&&f.s>=A[q].s-.12).slice(0,40);const fits=mine.filter(f=>f.q=='fit');if(fits[0])A.fit=fits[0];
   if((s.img>.35&&i||p.kind=='product'&&!i)&&!(A.how?.s>=.6))A.how={q:'how',s:.6,t:'',pic:true,pg,si:i};
   const at=s.head?s.text.indexOf(s.head.slice(0,24)):-1,sub=s.text.slice(at<0?0:at+s.head.length,at<0?200:at+s.head.length+230).replace(/\|/g,' ');
   // how clear is it? Half is the wording, half is whether the first screen uses the words the site uses to describe itself
   let clar=clarity(s.head,sub);if(!pg&&!i){if(T.share!==null)clar=clamp(clar*.5+T.share*.5,.02,.98);if(!s.head&&s.img>.4)clar=Math.max(clar,.5)}// words inside a picture cannot be read, so do not punish them
   const jw=[...new Set((s.text.slice(0,900).match(JARGON)||[]).map(x=>x.toLowerCase()))];
   return{y:s.y/900,clar,jar:jw.length,jw,hard:hard(s.text.replace(/\|/g,' ')),words:s.words,img:s.img,A,alts,fits,diff:mine.some(f=>f.q=='diff'),head:s.head}})}));
 const facts=F.flatMap(p=>p.facts),has=(...k)=>k.some(x=>site.found.includes(x));
 return{cat,label:CAST[cat].l,thin:site.pages.reduce((a,p)=>a+p.sections.reduce((x,s)=>x+s.words,0),0)<120,pages,facts,topic:T,near:q=>F.map(p=>p.near(q)).find(Boolean)||null,hint:q=>F.some(p=>p.hint(q)),linked:{price:has('pricing'),proof:has('proof','about'),how:has('product'),value:has('product'),fit:has('product'),start:has('signup'),risk:has('returns','pricing')}}}
// Where people go to get each answer, best page first.
const GO={price:['pricing','product','collection'],risk:['returns','pricing','product'],proof:['proof','about','home'],how:['product','home'],value:['product','proof','home'],fit:['product','proof','collection','about','home'],start:['signup','pricing','product','home']};
// The one job each page has to do, and the questions that prove it.
export const JOB={home:['Say what this is and who it is for',['what','fit']],product:['Show how it works and what people get',['how','value']],collection:['Help people find the right thing',['fit','price']],pricing:['Make the cost clear and safe',['price','risk']],proof:['Prove that real people are happy',['proof']],about:['Show who is behind it',['proof']],returns:['Take the fear out of buying',['risk']],signup:['Make the first step easy',['start']],other:['Answer one question well',[]]};

/* ---------- one visit ---------- */
// Leaving follows a falling-risk curve: the danger is highest in the first 10 seconds and flattens after about 30 (Liu, White & Dumais 2010).
const SHAPE=.6,SCALE=88,risk=(a,b)=>Math.pow(b/SCALE,SHAPE)-Math.pow(a/SCALE,SHAPE);
const SHORT={ // what they blurt out as they walk
 ok:{what:['Oh, I get it.','Right, clear enough.','Okay, that makes sense.'],fit:['That sounds like me.','So it is for people like me.'],value:['That would help.','Nice result, if true.'],how:['So that is how it works.','Now I can picture it.'],price:['{t}. Good to know.','{t}? Okay.','At least they show it: {t}.'],proof:['Okay, real people use this.','That helps me trust it.'],risk:['I can try it safely.','Low risk. Good.'],start:['I see where to start.','Found the button.']},
 bad:{what:['What is this?','I do not get it.','So what do you sell?'],jargon:['In plain words, please.','Buzzword alert.'],long:['Not reading all that.','Is this an essay?'],price:['Where is the price?','Why hide the price?','Contact sales? No thanks.'],proof:['Says who?','Any real customers?'],fit:['Is this even for me?','Feels made for someone else.'],value:['But what do I get?','So what?'],how:['But how does it work?','Show me, do not tell me.'],risk:['What if I hate it?','Can I cancel?'],start:['Where do I click?','Now what?'],same:['Looks like all the others.','How is this different?'],busy:['Not today.','Just looking.','Phone is ringing.','Maybe some other day.']},
 later:['Saving this for later.','I will come back.','Sending this to a friend.'],yes:['Okay, I am in.','Signing up.','Let us try it.']};
function visit(c,A,site){
 const T=TYPES[c.ti],r=rng(4000+c.id*29),stops=[],know={},cause={},end=-Math.log(Math.max(1e-6,c.temper)),w={what:.24,[c.q]:.36};
 for(const q of Object.keys(QS))if(!w[q])w[q]=c.minor?.[q]??.4/6;
 // one in three visits to a shop starts on a product page (Contentsquare 2026); elsewhere we start everyone on the homepage
 const pi=site.shop?A.pages.findIndex(p=>p.kind=='product'):-1,E=pi>0&&c.trust<.33?pi:0;
 let H=0,t=0,fog=0,same=true,cur=null,pagesSeen=[E];const pick=a=>a[(c.id*5+stops.length*3)%a.length],gone=(why)=>{cur.flag=why=='busy'?'grey':'red';cur.why=why;cur.say=pick(SHORT.bad[why]);return done('left',why)};
 const add=(k,v)=>{cause[k]=(cause[k]||0)+v};
 function done(out,why){const cov=cover();return{stops,out,why,know,t:Math.round(t),cov,pg:cur.pg,si:cur.si,pagesSeen,blame:cause}}
 const cover=()=>Object.entries(w).reduce((s,[q,k])=>s+k*(know[q]?.s||0),0);
 function walk(pg,si){const s=A.pages[pg].secs[si],hero=pg==E&&!si,clar=E&&hero?Math.max(s.clar,.75):s.clar;cur={pg,si};stops.push(cur);let op=null;
  const secs=clamp(2.2+s.words*c.read/4.1,2.2,T.n=='Just looking'?9:20);
  if(hero){know.what={s:clar>.62?1:clar>.42?.65:.2,t:s.head,pg,si};fog=Math.max(0,.72-clar);if(clar>.62&&r()<.5)op=['ok','what'];else if(clar<.45)op=['bad','what']}
  else if(pg==E&&know.what.s<.65&&(s.A.how||s.clar>.6)){know.what={...know.what,s:.65};fog*=.5}
  for(const q in s.A){if(q!=c.q&&r()>.45+c.read)continue;let a=s.A[q];if(s.alts?.[q]?.length>1&&a.t[0]!='§'&&!a.pic)a=s.alts[q][(c.id*7+si)%s.alts[q].length];if(q=='fit'&&a.t[0]!='§'){const me=s.fits.find(f=>suits(c.who,f.aud||''));a=me||{...a,s:.35,other:true}}if(!know[q]||a.s>know[q].s){const fresh=!know[q]&&a.s>.5;know[q]={...a,pg,si};if(fresh&&(q==c.q||r()<.16))op=['ok',q]}}
  if(s.diff)same=false;
  const F={what:fog*(hero?3.4:1.7),jargon:s.jar?Math.min(1.2,s.jar*.22)+Math.max(0,s.hard-.25)*2:0,long:clamp((s.words-130)/220,0,1.3)};
  const screens=pg!=E?2:s.y,miss=!know[c.q]||know[c.q].s<.5;if(miss&&screens>1.2)F[c.q]=(A.linked[c.q]?.25:.6)*Math.min(3,screens)*.6;
  if(know[c.q]?.weak)F[c.q]=1.1;
  const b=risk(t,t+secs)/c.drive;H+=b*(1+Object.values(F).reduce((x,y)=>x+y,0));t+=secs;add('busy',b*(T.n=='Just looking'?.9:.22));for(const k in F)add(k,b*F[k]);
  if(!op){if(F.jargon>.6&&r()<.45)op=['bad','jargon'];else if(F.long>.5&&r()<.5)op=['bad','long'];else if(F[c.q]>.8&&r()<.3)op=['bad',c.q]}
  if(op){cur.flag=op[0]=='ok'?'green':'yellow';cur.why=op[1];cur.say=pick(SHORT[op[0]][op[1]]).replace('{t}',(know.price?.t||'').replace('§','')).replace(/^./,x=>x.toUpperCase())}
  return H<end}
 const worst=()=>{const k=Object.entries(cause).sort((a,b)=>b[1]-a[1])[0][0];return k=='busy'&&T.n!='Just looking'&&c.mood>.3&&(know[c.q]?.s||0)<.5?c.q:k};
 // most attention goes to the first two screens; few people go past the third (NN/g 2018)
 const home=A.pages[E].secs,reach=T.n=='Just looking'?1+c.depth*2.6:T.n=='Ready to buy'?1.6+c.depth*3:2+c.depth*5;
 for(let i=0;i<home.length;i++){if(i&&home[i].y>reach)break;if(!walk(E,i))return gone(worst());if(i>1&&know[c.q]?.s>.8&&know.start&&r()<.3)break}
 // then they follow the scent: the menu link that promises their missing answer
 const open=()=>Object.entries(w).filter(([q])=>q!='what'&&(know[q]?.s||0)<.6).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 for(let k=0;k<T.pages;k++){if(T.n=='Just looking'&&c.mood<.72)break;const next=q=>{for(const k of GO[q].concat('other')){const i=A.pages.findIndex((p,i)=>p.kind==k&&!pagesSeen.includes(i));if(i>=0)return i}return -1},q=open().find(q=>next(q)>=0);if(!q)break;
  const i=next(q);pagesSeen.push(i);const max=T.n=='Researching'?5:3;for(let j=0;j<Math.min(max,A.pages[i].secs.length);j++){if(!walk(i,j))return gone(worst());if((know[q]?.s||0)>.8&&j>0&&r()<.6)break}}
 if(know.what.s<.5)return gone('what');
 const k=know[c.q];if(!k||k.s<.5){if(!(A.linked[c.q]&&!A.pages.some(p=>GO[c.q].includes(p.kind)&&p.kind!='home')))return gone(c.q)}
 const cov=cover();
 if(c.will<T.buy*Math.pow(cov,1.7)*(know.start?1:.35)){cur.flag='gold';cur.why='yes';cur.say=pick(SHORT.yes);return done('signed','yes')}
 if(T.n!='Just looking'?cov>.62:cov>.7&&c.mood>.6){if(T.n=='Comparing'&&same&&c.mood<.45)return gone('same');cur.flag='blue';cur.why='later';cur.say=pick(SHORT.later);return done('later',open()[0]||'busy')}
 return gone(T.n=='Just looking'?'busy':open()[0]||'busy')}

/* ---------- the whole crowd, and what would change if you fixed one thing ---------- */
const copy=o=>({...JSON.parse(JSON.stringify(o)),near:o.near,hint:o.hint});
const ADDED={fit:'the new line about who it is for',value:'the new result you promise',how:'the new demo',price:'the new starting price',proof:'the new customer story',risk:'the new refund line',start:'the new main button'};
const FIX={
 what:A=>{const s=A.pages[0].secs[0];s.clar=Math.max(s.clar,.9);s.fixed=true},
 jargon:A=>A.pages.forEach(p=>p.secs.forEach(s=>{s.jar=0;s.hard=Math.min(s.hard,.15)})),
 long:A=>A.pages.forEach(p=>p.secs.forEach(s=>{s.words=Math.min(s.words,110)})),
 same:A=>{A.pages[0].secs[0].diff=true}};
for(const q of['fit','value','how','price','proof','risk','start'])FIX[q]=A=>{const s=A.pages[0].secs[Math.min(1,A.pages[0].secs.length-1)];s.A[q]={s:1,t:'§'+ADDED[q]};A.linked[q]=true;A.facts.push({q,s:1,t:s.A[q].t,pg:0,si:A.pages[0].secs.indexOf(s)})};
export const ADVICE={what:['Make the first headline say what you sell','Name the thing, who it is for and what it does, in under twelve plain words.'],jargon:['Replace the buzzwords','Use the words a customer would say out loud. Easier copy goes with higher conversion in Unbounce\'s data.'],long:['Cut the longest sections','People read about a fifth of the words. Keep one idea per section.'],same:['Say how you are different','Add one line that a rival could not copy, with proof.'],fit:['Say who it is for','Name two or three kinds of customer near the top.'],value:['Promise one clear result','Use a number or a time, such as hours saved or days to deliver.'],how:['Show it working','Add three steps, a short demo or a real screenshot near the top.'],price:['Show a price near the top','A starting price or a typical example is enough. It is the first thing people look for.'],proof:['Put real proof near the top','Use a named customer, a review or a true number.'],risk:['Make it safe to try','Show the trial, refund or cancel policy next to the main button.'],start:['Make the first step obvious','Use one main button that says what happens next.']};
const crowd=(P,A,site)=>P.map(c=>visit(c,A,site)),sum=V=>({signed:V.filter(v=>v.out=='signed').length,later:V.filter(v=>v.out=='later').length});
export function simulate(site,P,{patch=[],deep=true}={}){const A=analyse(site);patch.forEach(q=>FIX[q](A));casting(P,A.cat);const V=crowd(P,A,site),n=sum(V),left=100-n.signed-n.later;
 const reach=A.pages.map((_,i)=>V.filter(v=>v.pagesSeen.includes(i)).length);
 const found={};for(const q in QS){if(q=='what'){const s=A.pages[0].secs[0];found.what={state:s.clar>.62?'yes':s.clar>.42?'part':'no',t:s.head,pg:0,si:0};continue}
  const L=A.facts.filter(f=>f.q==q&&f.s>=.5).concat(q=='how'?A.pages.flatMap((p,pg)=>p.secs.flatMap((x,si)=>x.A.how?.pic?[{...x.A.how,pg,si}]:[])):[]),rank=f=>(f.low?50:0)+f.pg*6+(f.si<0?9:A.pages[f.pg].secs[f.si].y)-f.s*2-(f.t?1:0),b=L.sort((a,b)=>rank(a)-rank(b))[0],saw=V.filter(v=>(v.know[q]?.s||0)>=.5).length;
  const n=b||A.near(q);found[q]=b?{...b,saw,state:b.low||b.pg||A.pages[b.pg].secs[Math.max(0,b.si)].y>2?'late':'yes'}:n?{...n,saw:0,state:'part'}:{state:A.hint(q)?'part':'no',saw:0}}
 found.what.saw=V.filter(v=>v.know.what.s>=.6).length;
 const fixes=!deep?[]:Object.keys(FIX).map(q=>{const B=copy(A);FIX[q](B);const m=sum(crowd(P,B,site)),hit=V.filter(v=>v.out!='signed'&&v.why==q);
   const where={};hit.forEach(v=>{const k=v.pg+':'+v.si;where[k]=(where[k]||0)+1});const w=Object.entries(where).sort((a,b)=>b[1]-a[1])[0],at=w?w[0].split(':').map(Number):found[q]?.pg!==undefined?[found[q].pg,found[q].si]:[0,0];
   return{q,signed:m.signed-n.signed,later:m.later-n.later,keep:m.signed+m.later-n.signed-n.later,blamed:hit.length,ids:hit.map(v=>V.indexOf(v)),pg:at[0],si:at[1]}}).filter(f=>f.keep>0||f.blamed>7).sort((a,b)=>b.keep*2+b.blamed*.5-a.keep*2-a.blamed*.5).slice(0,3);
 const all=fixes.length?(()=>{const B=copy(A);fixes.forEach(f=>FIX[f.q](B));return sum(crowd(P,B,site))})():n;
 const pages=A.pages.map((p,i)=>{const[job,qs]=JOB[p.kind]||JOB.other,have=qs.map(q=>q=='what'?(p.secs[0].clar>.62?1:p.secs[0].clar>.42?.5:0):Math.max(0,...p.secs.map(s=>s.A[q]?.s||0))*(p.secs.findIndex(s=>(s.A[q]?.s||0)>.5&&s.y>2)>=0&&!p.secs.some(s=>(s.A[q]?.s||0)>.5&&s.y<=2)?.6:1)),score=have.length?have.reduce((a,b)=>a+b,0)/have.length:.5,lost=V.filter(v=>v.out=='left'&&v.pg==i),w={};lost.forEach(v=>w[v.why]=(w[v.why]||0)+1);
  return{job,qs:qs.map((q,j)=>({q,s:have[j]})),grade:score>.75?'yes':score>.35?'part':'no',reach:reach[i],lost:lost.length,why:Object.entries(w).filter(x=>x[0]!='busy').sort((a,b)=>b[1]-a[1])[0]?.[0]}});
 const why={};V.forEach(v=>{if(v.out=='left')why[v.why]=(why[v.why]||0)+1});
 return{V,A,all,pages,patch,...n,left,fixable:left-(why.busy||0),why,reach,found,fixes}}

/* ---------- exit interviews: what each person says afterwards ---------- */
export const REASON={what:'Never understood what it is',jargon:'Too much jargon',long:'Too much to read',price:'Could not find a price',proof:'Not enough proof',fit:'Not sure it was for them',value:'No clear benefit',how:'Could not see how it works',risk:'Felt risky to try',start:'No clear next step',same:'Looked the same as rivals',busy:'Was only looking'};
const WANT={
 price:['First thing I look for is the price.','I needed a rough cost before reading any further.','Tell me what it costs and then I will listen.','My budget is fixed, so price comes first.'],
 proof:['I check who else uses something before I trust it.','I have been let down before, so I look for real customers first.','I was looking for one name or number I could believe.'],
 fit:['I was checking if this is meant for a {who}.','My question was simple: is this for a {who}?','I wanted to see someone like me mentioned.'],
 value:['I wanted to know what would actually get better for me.','I was looking for the result, not the features.','Give me one good reason to change what I do now. That was my test.'],
 how:['I wanted to see it working.','I need to picture myself using something before I care.','I was looking for a demo or a few simple steps.'],
 risk:['I wanted to know how easily I could back out.','I was looking for a trial or a refund. I do not like being stuck.','What happens if I hate it? That was my question.'],
 start:['I had already half decided. I just needed to know how to begin.','I was looking for the button, honestly.','I wanted to get going without talking to anyone.']};
// Opinions only. Nothing in here makes a claim about the website.
const FEEL={
 what:['I could not repeat to a friend what you sell.','I was not going to dig for the meaning.','It could be about anything.','I needed one plain sentence and did not get it.'],
 jargon:['I stopped taking it in.','Nobody I know talks like that.','It sounded like a company talking to other companies.'],
 long:['I skimmed, lost the thread and left.','I was not going to read all that.','There may be a good point in there. I did not hunt for it.'],
 price:['So I assumed it was expensive.','I could not compare it with anything, so I dropped it.','I am not going to ask someone for a price.','Without a number I cannot decide anything.'],
 proof:['It might be great. I had no way to tell.','I am not going to be the first to try it.','I need to hear it from someone who is not you.'],
 fit:['I did not see myself in it.','It felt like a meeting meant for someone else.','Maybe it is for me. I should not have to guess.'],
 value:['So I kept thinking: so what?','It was fine. Fine is not a reason to switch.','I could not see what changes for me.'],
 how:['I could not picture my first day with it.','Show me, do not tell me.','I left still guessing.'],
 risk:['So I did not go in.','It felt like a commitment, and I was not there yet.','I do not sign up for things I cannot undo.'],
 start:['I was ready, and then I was stuck.','I should not have to look for the next step.'],
 same:['I could not tell my team why this one and not the others.','The other two tabs felt the same.'],
 busy:['Nothing was wrong. I was never going to buy today.','I was passing the time. Do not read too much into it.','Then my phone rang.','Nice enough. I forgot about it a minute later.','I open a lot of tabs. This was one of them.','I was curious, that is all.','Right thing, wrong day.','I do not need one right now.']};
const SAW={price:['I saw {t}.','I noticed the price: {t}.'],proof:['I noticed {t}. That helped.','I read {t}. Good sign.'],fit:['I saw {t}. Fair enough, that includes me.'],value:['{t} caught my eye.','I liked the line {t}.'],how:['I found {t}.'],risk:['{t} made it feel safer.','I spotted {t}. Good.'],start:['The {t} button was easy to find.']};
const NOUN={price:'a price',proof:'a customer or a review',fit:'anything saying who it is for',value:'a clear result I would get',how:'anything showing how it works',risk:'a trial, refund or cancel option',start:'a clear button to begin'};
const FACTLINE={ // each line is only used when its condition has been checked
 absent:['I looked on {pages} and did not find {noun}.','I did not find {noun} on {pages}.'],
 page:['{t} is on your {label} page. I left before I opened it.','You do answer it, on the {label} page: {t}. I never got that far.'],
 below:['{t} is on {page}, further down than I went.','You do say {t}, but lower on {page} than I scrolled.'],
 passed:['{t} was on {page}. I scrolled straight past it.','I missed {t} on {page}.'],
 missed:['I did not notice {noun} on {pages}.'],
 other:['What I saw was {t}. I am a {who}.']};
// One person's answer. Every quote and every claim about the site is checked before it is spoken; if a check fails, the sentence is dropped.
export function interview(c,v,res,site){const A=res.A,pages=site.pages,who=c.who.charAt(0).toLowerCase()+c.who.slice(1),k=v.know,q=c.q,proof=[],depth={};
 v.stops.forEach(s=>depth[s.pg]=Math.max(depth[s.pg]??-1,s.si));const pl=i=>i?`the ${A.pages[i].label} page`:'the homepage',opened=v.pagesSeen.filter(i=>depth[i]!==undefined),nP=opened.length,where=nP==1?pl(opened[0]):`the ${nP} pages I opened`;
 let n=c.id*7+11;const g=a=>{n=(n*31+v.t+c.id)%9973;return a[n%a.length]},cap=x=>x.charAt(0).toUpperCase()+x.slice(1),Q=x=>x[0]=='§'?x.slice(1):`"${x.replace(/"/g,"'")}"`;
 const real=f=>f&&f.t&&(f.t[0]=='§'||onPage(pages[f.pg],f.t)),keep=(f,role)=>{if(f.t[0]!='§'&&!proof.some(p=>p.t==f.t&&p.pg==f.pg))proof.push({t:f.t,pg:f.pg,si:f.si,box:f.box,by:f.by,lab:f.lab,role})};
 const fill=(a,o={})=>cap(g(a).replaceAll('{who}',who).replaceAll('{t}',o.t?Q(o.t):'').replaceAll('{noun}',o.noun||'').replaceAll('{pages}',where).replaceAll('{label}',o.label||'').replaceAll('{page}',o.page||''));
 const seen=f=>f.si>=0&&depth[f.pg]!==undefined&&f.si<=depth[f.pg];
 // something this person really passed and noticed
 const likes=Object.entries(k).filter(([x,a])=>x!='what'&&x!=v.why&&a.s>=.55&&!a.other&&!a.pic&&(x!='start'||q=='start')&&real(a)&&seen(a)).sort((a,b)=>(b[0]==q)-(a[0]==q)||((c.id+a[0].length)%3)-((c.id+b[0].length)%3))[0];
 const liked=()=>{if(!likes)return'';const[x,a]=likes;keep(a,'What they noticed');const by=a.by?`${a.by.split(',')[0]} says ${Q(a.t)}. That helped.`:fill(SAW[x],a);return a.lab&&onPage(pages[a.pg],a.lab)?by.replace(Q(a.t),`${Q(a.t)} next to ${Q(a.lab)}`):by};
 // the truth about a missing answer, for this exact visit
 function truth(y){const L=A.facts.filter(f=>f.q==y&&f.s>=.5&&real(f)),f1=L.filter(seen),f2=L.filter(f=>depth[f.pg]===undefined),f3=L.filter(f=>depth[f.pg]!==undefined&&!seen(f)),top=a=>a.sort((x,z)=>z.s-x.s||x.pg-z.pg||x.si-z.si)[0];
  if(y=='fit'){const o=k.fit?.other&&real(k.fit)&&seen(k.fit)?k.fit:null;if(o){keep(o,'What they saw instead');return fill(FACTLINE.other,o)}}
  if(y=='how'&&k.how?.pic)return'';
  const say=(list,o,role)=>{keep(o,role);return fill(list,{...o,label:A.pages[o.pg].label,page:pl(o.pg)})};
  if(f1.length)return say(FACTLINE.passed,top(f1),'They scrolled past this');if(f3.length)return say(FACTLINE.below,top(f3),'Further down than they went');if(f2.length)return say(FACTLINE.page,top(f2),'On a page they never opened');
  const m=res.found[y];return m?fill(m.state=='no'?FACTLINE.absent:FACTLINE.missed,{noun:NOUN[y]}):''}
 function reason(y){if(y=='busy')return['',g(FEEL.busy)];
  if(y=='what'){const h=k.what.t&&real({t:k.what.t,pg:k.what.pg})?k.what.t:'';if(h)proof.push({t:h,pg:k.what.pg,si:k.what.si,box:pages[k.what.pg].blocks.find(b=>norm(b.t)==norm(h))&&(b=>[b.x,b.y,b.w,b.h])(pages[k.what.pg].blocks.find(b=>norm(b.t)==norm(h))),role:'The first thing they read'});return[h?`The first thing I read was ${Q(h)}.`:A.pages[opened[0]||0].secs[0].img>.4?'The first screen is mostly a picture. I did not catch a line that says what this is.':'I did not see a headline on the first screen.',g(FEEL.what)]}
  if(y=='jargon'){const w=[];v.stops.forEach(s=>A.pages[s.pg].secs[s.si].jw.forEach(x=>{if(!w.some(y=>norm(y.x)==norm(x)))w.push({x,s})}));w.slice(0,2).forEach(({x,s})=>{const b=pages[s.pg].blocks.find(b=>b.s==s.si&&norm(b.t).includes(norm(x)));if(b)proof.push({t:x,pg:s.pg,si:s.si,box:[b.x,b.y,b.w,b.h],role:'Buzzword they read'})});return[w.length?`I read ${w.slice(0,2).map(y=>Q(y.x)).join(' and ')}.`:'',g(FEEL.jargon)]}
  if(y=='long'){const s=v.stops.map(s=>({s,w:A.pages[s.pg].secs[s.si].words})).sort((a,b)=>b.w-a.w)[0];return[`One section of ${pl(s.s.pg)} has about ${Math.round(s.w/10)*10} words.`,g(FEEL.long)]}
  if(y=='same'){const d=A.facts.find(f=>f.q=='diff'&&real(f)&&!seen(f));if(d)keep(d,'On the site, but they never saw it');return[d?`You do say ${Q(d.t)} on ${pl(d.pg)}. I never saw it.`:`I looked on ${where} for one line on how you differ from the others.`,g(FEEL.same)]}
  return[truth(y),g(FEEL[y])]}
 const T=A.topic,better=T.line&&!T.lineShown&&onPage(pages[0],T.line)?T.line:'',spot=y=>A.facts.filter(f=>f.q==y&&f.s>=.5&&real(f)&&f.t[0]!='§').sort((a,b)=>b.s-a.s)[0];
 const todo=y=>{if(y=='busy')return'Probably nothing, today.';if(y=='what')return better?`Your own page title is clearer: ${Q(better)}. Put that on the first screen.`:g(ASK.what);const f=spot(y);return f?`Move ${Q(f.t)} higher. It is ${f.pg?`on ${pl(f.pg)}`:'too far down the homepage'} now.`:g(ASK[y])};
 const pack=o=>({...o,text:o.text.filter(Boolean),proof,checked:{pages:pages.length,words:pages.reduce((a,p)=>a+p.sections.reduce((x,s)=>x+s.words,0),0)}});
 if(v.out=='signed'){const a=k[q];if(a&&real(a))keep(a,'What settled it');return pack({head:'Signed up',tone:'gold',text:[fill(WANT[q]),a&&real(a)&&!a.pic?`I found ${Q(a.t)} on ${pl(a.pg)}, and that settled it.`:liked()||'I saw enough to give it a go.',g(['I was choosing something this week anyway.','If it is bad, I will leave. Simple.','So I took the next step.'])],keep:g(['Make the first five minutes after signup easy.','Now do what the page promised.','Send me one useful email, not ten.']),back:g(['I am already in. Do not lose me on day two.','A quick hello from a real person.','Show me one thing to do first.'])})}
 if(v.out=='later'){const l=liked();return pack({head:'Would come back',tone:'blue',text:[fill(WANT[q]),l||'Most of my questions were answered.',v.why!='busy'&&v.why!='what'?truth(v.why):'',g(['I need to show it to someone else first.','I want to look at one more option.','Not today, but I saved the link.','It is on my shortlist.'])],keep:v.why=='busy'?'Give me a reason to act now, or an easy way to save this.':todo(v.why),back:g(T2[c.ti])})}
 const l=v.why=='what'?'':liked(),[fact,feel]=reason(v.why);return pack({head:REASON[v.why],tone:v.why=='busy'?'grey':'red',text:[v.why=='busy'?'':fill(WANT[q]),l,fact,feel],keep:todo(v.why),back:g(BACK[v.why])})}
// Returning visitors convert better than new ones (2.9% against 1.7%, Contentsquare 2026), so every exit also says what would bring that person back.
const T2=[['Answer my question within a day and I will buy.','Keep my place, so I do not have to start again.'],['Send me one page that compares you with the other two.','Tell me before the price changes.'],['One short email in a week, with the answer and nothing else.','A page I can forward to my boss.'],['Post something worth sharing. I will click it.','A good reason to act this month.']];
const BACK={what:['If a friend explained it in one line, I would look again.','A 15-second video that shows what it is.'],jargon:['Rewrite it in plain words and I will give it another minute.','A short note from a real person, not a brochure.'],long:['Send me the short version.','A one-minute summary I can read on my phone.'],price:['Tell me when there is a price on the page.','Send me a rough cost for someone like me.'],proof:['Show me a customer I have heard of.','One honest review from someone in my situation.'],fit:['Show me a page made for people like me.','Tell me the moment it works for my kind of job.'],value:['Send me one before-and-after with real numbers.','Show me what changed for someone after a month.'],how:['Let me try a demo without signing up.','Send me a two-minute walkthrough.'],risk:['Offer a trial I can leave with one click.','Put the refund promise in writing.'],start:['Send me the link that starts it. Just that.','Reply to me with the first step.'],same:['Show me the one thing the others cannot do.','Send me an honest comparison, weak points included.'],busy:['Remind me once, in a month.','Make me laugh on social media and I might click.','If I ever need one, I hope I remember your name.','Nothing to fix. Catch me on a better day.']};
// After the fixes, the same person explains what changed.
export function changed(c,before,after){if(before.out=='signed'||before.out==after.out&&before.why==after.why)return'';const was=before.out=='later'?'Last time I only saved it.':before.why=='busy'?'Last time I drifted off.':`Last time I left because I ${({what:'could not tell what it was',jargon:'got tired of the big words',long:'did not want to read all that',price:'could not find a price',proof:'saw no proof',fit:'was not sure it was for me',value:'saw no clear benefit',how:'could not see how it worked',risk:'thought it was risky',start:'could not see the next step',same:'could not tell you apart from the others'})[before.why]}.`;return was+' '+(after.out=='signed'?'This time I signed up.':after.out=='later'?'This time I saved it, and I will be back.':before.out=='later'?'This time I left.':'This time I got further, but I still left.')}
const ASK={what:['One plain sentence at the top: what it is and who it is for.','Tell me what it does in words my mother would understand.'],jargon:['Write it the way you would say it.','Drop the big words.'],long:['Half the words, and a heading I can skim.','One point per section.'],same:['One thing you do that the others do not.','Tell me who you are not for.'],fit:['Name the kind of person it is for.','Show me someone like me using it.'],value:['One result with a number on it.','Tell me what gets better, and how soon.'],how:['A 30-second demo near the top.','Three steps and a real screenshot.'],price:['A starting price. Even a rough one.','A price I can see without talking to sales.'],proof:['One real customer with a name.','Reviews I can check somewhere else.'],risk:['A free trial or a clear refund line.','Tell me how to cancel before I sign up.'],start:['One big button that says what happens next.']};

export const SOURCES=[
 ['People decide fast','The chance of leaving is highest in the first 10 seconds and flattens after about 30. Based on 2 billion page visits.','Nielsen Norman Group on Microsoft Research','https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/'],
 ['The top gets the attention','57% of viewing time goes to the first screen and 74% to the first two.','Nielsen Norman Group, 2018','https://www.nngroup.com/articles/scrolling-and-attention/'],
 ['People barely read','Visitors read about 20% of the words on a page, 28% at most.','Nielsen Norman Group, 2008','https://www.nngroup.com/articles/how-little-do-users-read/'],
 ['Price is the first question','Price was the top information need, and people left sites that hid it.','Nielsen Norman Group, 2013','https://www.nngroup.com/articles/show-price/'],
 ['Many were never going to buy','42% of US shoppers abandoned a cart because they were just browsing. 19% did not trust the site with their card.','Baymard, 2026','https://baymard.com/blog/cart-abandonment-rate'],
 ['Simple words win','Software pages written at a 5th to 7th grade level converted at 12.9%. Professional-level pages converted at 2.1%.','Unbounce','https://unbounce.com/conversion-benchmark-report/saas-conversion-rate/'],
 ['Rivals blur together','64% of B2B buyers found it hard to tell vendors apart from their websites.','Wynter, 2026 (100 people)','https://wynter.com/research/b2b-vendor-differentiation-survey'],
 ['Other people matter','97% of consumers read reviews for local businesses.','BrightLocal, 2026','https://www.brightlocal.com/research/local-consumer-review-survey/'],
 ['Some pages matter more','B2B buyers said they look first at products (47%), then the homepage (33%), then company information (16%). 78% called pricing a must-have.','KoMarketing B2B usability report, 2015','https://www.huffindustrialmarketing.com/wp-content/uploads/2012/05/b2b-report-2015.pdf'],
 ['Not everyone starts at home','One in three visits starts on a product page, and nearly two-thirds of those leave from it.','Contentsquare, 2026','https://contentsquare.com/blog/digital-experience-benchmark-statistics-2026/'],
 ['Showing prices keeps people looking','Software sites with visible prices got 4.26 pages per visit. Sites that hid them got 2.57.','HockeyStack, 80 companies','https://www.hockeystack.com/lab-blog-posts/state-of-pricing-demo-case-study-pages'],
 ['Shoppers check returns early','60% of surveyed shoppers look for the returns policy on the product page. 44% of sites do not show it there.','Baymard','https://baymard.com/research/product-page'],
 ['Second visits are worth more','Returning visitors converted at 2.9%, new visitors at 1.7%.','Contentsquare, 2026','https://contentsquare.com/blog/digital-experience-benchmark-statistics-2026/'],
 ['Simulated people are too nice','AI-simulated users were more cooperative and positive than 451 real people. So ours follow rules and can simply lose interest.','Zhou and others, 2026','https://arxiv.org/abs/2603.11245']];
